# VoiceGuide AI 🎙️

A production-ready, full-stack SaaS platform providing personalized AI life coaching using state-of-the-art voice cloning technology. VoiceGuide creates an AI life coach that sounds exactly like the user, speaking in their tone and style.

## Architecture

* **Frontend**: React 18, Vite, TypeScript, Zustand, TanStack Query, Framer Motion
* **Backend**: FastAPI, Python 3.11, SQLAlchemy, Pydantic, PostgreSQL, Redis
* **AI & Voice**: OpenAI (GPT-4o), ElevenLabs (Voice Cloning & TTS)
* **Storage**: AWS S3
* **Payments**: Stripe Checkout & Webhooks
* **Infrastructure**: Docker, Docker Compose

## Features

* **Detailed User Onboarding**: 25-question profiling matrix.
* **Voice Cloning**: Integrates with ElevenLabs to clone the user's voice from a 90-second recording.
* **Conversational AI**: Uses OpenAI's GPT-4o with highly specific system prompts mapped to the user profile.
* **Real-time Audio Parsing**: Full integration of TTS responses in the session interface.
* **Dashboard & Insights**: AI-generated reports reviewing progress with mood distribution charts.
* **Tiered Subscriptions**: Free, Pro, Premium tiers managed via Stripe.

## Getting Started

1. Copy `.env.example` to `.env` and fill in the required API keys (OpenAI, ElevenLabs, Stripe, AWS).
2. Start the application services using Docker Compose:

```bash
docker-compose up -d
```

3. Access the endpoints:
* **Frontend**: [http://localhost:5173](http://localhost:5173)
* **Backend API Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)

## Project Structure

* `/frontend`: React frontend application
* `/backend`: FastAPI backend application
* `/docker-compose.yml`: Local orchestrator
