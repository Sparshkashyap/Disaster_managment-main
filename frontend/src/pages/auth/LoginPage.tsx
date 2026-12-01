import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShieldAlert, ChevronDown } from 'lucide-react';
import { FormInput } from '@/components/forms/FormFields';
import { Button } from '@/components/common/Button';
import { useAuth } from '@/context/AuthContext';
import { useUI } from '@/context/UIContext';
import { roleHome } from '@/routes/navConfig';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginForm = z.infer<typeof loginSchema>;

const demoAccounts = [
  { role: 'Citizen', email: 'citizen@demo.in', password: 'Citizen@Demo2026' },
  { role: 'Responder', email: 'responder@demo.in', password: 'Responder@Demo2026' },
  { role: 'Admin', email: 'admin@demo.in', password: 'Admin@Demo2026' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const { toast } = useUI();
  const navigate = useNavigate();
  const location = useLocation();
  const [showDemo, setShowDemo] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginForm) => {
    setFormError(null);
    try {
      const user = await login(data.email, data.password);
      toast({ title: `Welcome back, ${user.name.split(' ')[0]}`, type: 'success' });
      const from = (location.state as { from?: string })?.from;
      navigate(from || roleHome[user.role], { replace: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setFormError(message);
      toast({
        title: 'Sign in failed',
        message,
        type: 'error',
      });
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-600 text-white">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold text-slate-100">DisasterCloud</span>
          </Link>
          <p className="mt-2 text-sm text-slate-400">Sign in to your account</p>
        </div>

        <div className="rounded-xl border border-slate-700/60 bg-slate-850/80 p-6 shadow-md sm:p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <FormInput
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@example.in"
              error={errors.email?.message}
              {...register('email')}
            />
            <FormInput
              label="Password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              error={errors.password?.message}
              {...register('password')}
            />
            <div className="flex items-center justify-between">
              <Link
                to="/forgot-password"
                className="text-sm text-accent-400 hover:text-accent-300 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <Button type="submit" fullWidth size="lg" loading={isSubmitting}>
              Sign in
            </Button>
            {formError && (
              <p className="rounded-lg border border-critical/30 bg-critical/10 px-3 py-2 text-sm text-critical" role="alert">
                {formError}
              </p>
            )}
          </form>

          <p className="mt-6 text-center text-sm text-slate-400">
            Don't have an account?{' '}
            <Link to="/register" className="font-medium text-accent-400 hover:underline">
              Register
            </Link>
          </p>
        </div>

        {/* Demo credentials */}
        <div className="mt-4 rounded-xl border border-slate-700/60 bg-slate-850/50">
          <button
            onClick={() => setShowDemo((s) => !s)}
            className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium text-slate-300"
            aria-expanded={showDemo}
          >
            Demo credentials
            <ChevronDown className={`h-4 w-4 transition-transform ${showDemo ? 'rotate-180' : ''}`} />
          </button>
          {showDemo && (
            <div className="space-y-2 border-t border-slate-700 px-4 py-3">
              <p className="text-xs text-slate-500">
                Click a demo account to fill its real-mode credentials.
              </p>
              {demoAccounts.map((acc) => (
                <div key={acc.email} className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">{acc.role}</span>
                  <button
                    onClick={() => {
                      setValue('email', acc.email);
                      setValue('password', acc.password);
                    }}
                    className="font-mono text-xs text-accent-400 hover:underline"
                  >
                    {acc.email}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
