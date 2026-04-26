from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from pydantic import BaseModel
from app.db.base import get_db
from app.core.deps import get_current_user
from app.models.models import User, Subscription
from app.services.stripe_service import stripe_service, SUBSCRIPTION_PLANS
from app.services.email_service import email_service

router = APIRouter(prefix="/subscription", tags=["Subscription"])


class UpgradeRequest(BaseModel):
    plan: str  # "pro" or "premium"


@router.get("/plans")
async def get_plans():
    """Return all subscription plans with pricing."""
    return {
        "plans": [
            {
                "tier": tier,
                "price": info["price"],
                "conversation_limit": info.get("conversation_limit"),
                "session_limit_minutes": info.get("session_limit_minutes"),
                "features": info.get("features", []),
            }
            for tier, info in SUBSCRIPTION_PLANS.items()
        ]
    }


@router.post("/upgrade")
async def upgrade_subscription(
    data: UpgradeRequest,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create a Stripe checkout session for upgrading."""
    if data.plan not in ["pro", "premium"]:
        raise HTTPException(status_code=400, detail="Invalid plan. Choose 'pro' or 'premium'.")

    plan_info = SUBSCRIPTION_PLANS.get(data.plan, {})
    price_id = plan_info.get("stripe_price_id")

    if not price_id:
        raise HTTPException(status_code=503, detail="Payment system not configured. Contact support.")

    if not current_user.stripe_customer_id:
        try:
            customer_id = await stripe_service.create_customer(
                current_user.email, f"{current_user.first_name} {current_user.last_name}"
            )
            current_user.stripe_customer_id = customer_id
            db.commit()
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Payment customer creation failed: {str(e)}")

    origin = str(request.base_url).rstrip("/")
    try:
        checkout_url = await stripe_service.create_checkout_session(
            customer_id=current_user.stripe_customer_id,
            price_id=price_id,
            user_id=str(current_user.id),
            success_url=f"{origin.replace('8000', '5173')}/dashboard?upgraded=true",
            cancel_url=f"{origin.replace('8000', '5173')}/pricing",
        )
        return {"checkout_url": checkout_url}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Checkout session failed: {str(e)}")


@router.get("/status")
async def get_subscription_status(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get current subscription status."""
    sub = db.query(Subscription).filter(Subscription.user_id == current_user.id).first()
    plan_info = SUBSCRIPTION_PLANS.get(current_user.subscription_tier, SUBSCRIPTION_PLANS["free"])

    return {
        "tier": current_user.subscription_tier,
        "status": sub.status if sub else "active",
        "plan_details": plan_info,
        "subscription_expiry": current_user.subscription_expiry.isoformat() if current_user.subscription_expiry else None,
        "cancel_at_period_end": sub.cancel_at_period_end if sub else False,
        "current_period_end": sub.current_period_end.isoformat() if sub and sub.current_period_end else None,
    }


@router.post("/cancel")
async def cancel_subscription(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Cancel subscription at end of billing period."""
    sub = db.query(Subscription).filter(Subscription.user_id == current_user.id).first()
    if not sub or not sub.stripe_subscription_id:
        raise HTTPException(status_code=400, detail="No active subscription found")

    try:
        await stripe_service.cancel_subscription(sub.stripe_subscription_id)
        sub.cancel_at_period_end = True
        db.commit()
        return {"message": "Subscription will be cancelled at the end of the billing period."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Cancellation failed: {str(e)}")


@router.post("/webhook")
async def stripe_webhook(request: Request, db: Session = Depends(get_db)):
    """Handle Stripe webhook events."""
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature")

    try:
        event = await stripe_service.construct_webhook_event(payload, sig_header)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Webhook error: {str(e)}")

    if event["type"] == "checkout.session.completed":
        session = event["data"]["object"]
        user_id = session.get("metadata", {}).get("user_id")
        subscription_id = session.get("subscription")

        if user_id:
            user = db.query(User).filter(User.id == user_id).first()
            sub = db.query(Subscription).filter(Subscription.user_id == user_id).first()

            if user and sub:
                stripe_sub = await stripe_service.get_subscription(subscription_id)
                plan = "pro" if "pro" in str(stripe_sub.get("items", {}).get("data", [{}])[0].get("price", {}).get("id", "")) else "premium"
                user.subscription_tier = plan
                sub.stripe_subscription_id = subscription_id
                sub.plan = plan
                sub.status = "active"
                db.commit()

                try:
                    await email_service.send_subscription_confirmation(user.email, user.first_name, plan)
                except Exception:
                    pass

    elif event["type"] == "customer.subscription.deleted":
        subscription_id = event["data"]["object"]["id"]
        sub = db.query(Subscription).filter(Subscription.stripe_subscription_id == subscription_id).first()
        if sub:
            user = db.query(User).filter(User.id == sub.user_id).first()
            if user:
                user.subscription_tier = "free"
            sub.plan = "free"
            sub.status = "cancelled"
            db.commit()

    return {"status": "ok"}
