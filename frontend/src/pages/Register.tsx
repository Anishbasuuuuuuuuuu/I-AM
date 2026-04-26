import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Check } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

interface RegisterForm {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  confirm_password: string;
}

const PASSWORD_REQUIREMENTS = [
  { label: '8+ characters', test: (p: string) => p.length >= 8 },
  { label: 'Uppercase letter', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'Number', test: (p: string) => /[0-9]/.test(p) },
];

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const { register: registerUser, isLoading } = useAuthStore();
  const navigate = useNavigate();
  const { register, handleSubmit, watch, formState: { errors } } = useForm<RegisterForm>();
  const password = watch('password', '');

  const onSubmit = async (data: RegisterForm) => {
    if (data.password !== data.confirm_password) {
      toast.error('Passwords do not match');
      return;
    }
    try {
      await registerUser({
        email: data.email,
        password: data.password,
        first_name: data.first_name,
        last_name: data.last_name,
      });
      toast.success('Account created! Let\'s set up your coach.');
      navigate('/onboarding');
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Registration failed. Please try again.');
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg-primary)', position: 'relative', overflow: 'hidden', padding: '24px'
    }}>
      <div className="hero-bg">
        <div className="hero-orb hero-orb-1" style={{ opacity: 0.08 }} />
        <div className="hero-orb hero-orb-2" style={{ opacity: 0.06 }} />
      </div>

      <div style={{ width: '100%', maxWidth: '480px', position: 'relative', zIndex: 1 }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '52px', height: '52px', borderRadius: '16px',
              background: 'var(--gradient-hero)', display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontSize: '1.5rem', boxShadow: 'var(--shadow-glow)',
            }}>🎙️</div>
          </Link>
          <h1 className="heading-lg" style={{ marginTop: '20px', marginBottom: '8px' }}>Start your journey</h1>
          <p className="body-md">Create your account — it's free, forever.</p>
        </div>

        <div className="card card-p-lg animate-fadeInUp" style={{ background: 'rgba(13, 13, 31, 0.8)', backdropFilter: 'blur(30px)' }}>
          <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="reg-firstname">First Name</label>
                <input
                  id="reg-firstname"
                  type="text"
                  className="form-input"
                  placeholder="Alex"
                  {...register('first_name', { required: 'Required' })}
                />
                {errors.first_name && <span className="form-error">{errors.first_name.message}</span>}
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="reg-lastname">Last Name</label>
                <input
                  id="reg-lastname"
                  type="text"
                  className="form-input"
                  placeholder="Johnson"
                  {...register('last_name', { required: 'Required' })}
                />
                {errors.last_name && <span className="form-error">{errors.last_name.message}</span>}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">Email</label>
              <input
                id="reg-email"
                type="email"
                className="form-input"
                placeholder="you@example.com"
                {...register('email', { required: 'Email required', pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email' } })}
              />
              {errors.email && <span className="form-error">{errors.email.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-password">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  placeholder="Create a strong password"
                  style={{ paddingRight: '48px', width: '100%' }}
                  {...register('password', { required: 'Password required', minLength: { value: 8, message: 'Min 8 characters' } })}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{
                  position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex',
                }}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {/* Password strength */}
              {password && (
                <div style={{ display: 'flex', gap: '12px', marginTop: '8px', flexWrap: 'wrap' }}>
                  {PASSWORD_REQUIREMENTS.map((req) => (
                    <div key={req.label} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem' }}>
                      <div style={{
                        width: '14px', height: '14px', borderRadius: '50%',
                        background: req.test(password) ? 'var(--accent-emerald)' : 'var(--bg-card)',
                        border: req.test(password) ? 'none' : '1px solid var(--border-card)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        {req.test(password) && <Check size={8} color="white" />}
                      </div>
                      <span style={{ color: req.test(password) ? 'var(--accent-emerald)' : 'var(--text-muted)' }}>{req.label}</span>
                    </div>
                  ))}
                </div>
              )}
              {errors.password && <span className="form-error">{errors.password.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-confirm">Confirm Password</label>
              <input
                id="reg-confirm"
                type="password"
                className="form-input"
                placeholder="Repeat your password"
                {...register('confirm_password', { required: 'Please confirm password' })}
              />
              {errors.confirm_password && <span className="form-error">{errors.confirm_password.message}</span>}
            </div>

            <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
              By signing up, you agree to our{' '}
              <a href="#" style={{ color: 'var(--accent-violet-light)' }}>Terms of Service</a> and{' '}
              <a href="#" style={{ color: 'var(--accent-violet-light)' }}>Privacy Policy</a>.
            </p>

            <button
              type="submit"
              id="register-submit"
              className="btn btn-primary w-full"
              style={{ padding: '14px', fontSize: '1rem' }}
              disabled={isLoading}
            >
              {isLoading ? (
                <><div className="loading-spinner" /><span>Creating account...</span></>
              ) : 'Create Free Account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '24px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--accent-violet-light)', fontWeight: 600 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
