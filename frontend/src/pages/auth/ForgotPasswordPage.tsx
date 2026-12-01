import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, MailCheck } from 'lucide-react';
import { FormInput } from '@/components/forms/FormFields';
import { Button } from '@/components/common/Button';
import { useAuth } from '@/context/AuthContext';
import { useUI } from '@/context/UIContext';

const schema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
});

type Form = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const { forgotPassword } = useAuth();
  const { toast } = useUI();
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Form>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: Form) => {
    try {
      const message = await forgotPassword(data.email);
      setSent(true);
      toast({ title: 'Reset link sent', message, type: 'success' });
    } catch (err) {
      toast({
        title: 'Request failed',
        message: err instanceof Error ? err.message : 'Unknown error',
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
          <p className="mt-2 text-sm text-slate-400">Reset your password</p>
        </div>

        <div className="rounded-xl border border-slate-700/60 bg-slate-850/80 p-6 shadow-md sm:p-8">
          {sent ? (
            <div className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-safe/15 text-safe">
                <MailCheck className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-slate-100">Check your inbox</h2>
              <p className="mt-2 text-sm text-slate-400">
                If an account exists for that email, a password reset link has been sent (demo
                only — no real email is sent).
              </p>
              <Link
                to="/login"
                className="mt-6 inline-block text-sm font-medium text-accent-400 hover:underline"
              >
                Back to sign in
              </Link>
            </div>
          ) : (
            <>
              <p className="mb-6 text-sm text-slate-400">
                Enter your email and we'll send you a reset link.
              </p>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <FormInput
                  label="Email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.in"
                  error={errors.email?.message}
                  {...register('email')}
                />
                <Button type="submit" fullWidth size="lg" loading={isSubmitting}>
                  Send reset link
                </Button>
              </form>
              <p className="mt-6 text-center text-sm text-slate-400">
                <Link to="/login" className="font-medium text-accent-400 hover:underline">
                  Back to sign in
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
