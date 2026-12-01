import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert, Info } from 'lucide-react';
import { FormInput, FormSelect } from '@/components/forms/FormFields';
import { Button } from '@/components/common/Button';
import { useAuth } from '@/context/AuthContext';
import { useUI } from '@/context/UIContext';
import { roleHome } from '@/routes/navConfig';
import type { UserRole } from '@/types';

const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain an uppercase letter')
      .regex(/[0-9]/, 'Password must contain a number'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    role: z.enum(['citizen', 'responder', 'admin'] as const, {
      message: 'Select a role',
    }),
    phone: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterForm = z.infer<typeof registerSchema>;

const roleOptions: { value: UserRole; label: string }[] = [
  { value: 'citizen', label: 'Citizen' },
  { value: 'responder', label: 'Responder (needs approval)' },
  { value: 'admin', label: 'Admin (demo only)' },
];

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const { toast } = useUI();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({ resolver: zodResolver(registerSchema) });

  const selectedRole = watch('role');

  const onSubmit = async (data: RegisterForm) => {
    try {
      const user = await registerUser({
        name: data.name,
        email: data.email,
        password: data.password,
        role: data.role,
        phone: data.phone,
      });
      if (user.role === 'responder' && !user.approved) {
        toast({
          title: 'Registration successful',
          message: 'Your responder account is pending approval.',
          type: 'warning',
        });
        navigate('/login', { replace: true });
        return;
      }
      toast({ title: 'Account created', type: 'success' });
      navigate(roleHome[user.role], { replace: true });
    } catch (err) {
      toast({
        title: 'Registration failed',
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
          <p className="mt-2 text-sm text-slate-400">Create your account</p>
        </div>

        <div className="rounded-xl border border-slate-700/60 bg-slate-850/80 p-6 shadow-md sm:p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <FormInput
              label="Full name"
              autoComplete="name"
              placeholder="Aarav Sharma"
              error={errors.name?.message}
              {...register('name')}
            />
            <FormInput
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@example.in"
              error={errors.email?.message}
              {...register('email')}
            />
            <FormInput
              label="Phone (optional)"
              type="tel"
              autoComplete="tel"
              placeholder="+91 98765 43210"
              error={errors.phone?.message}
              {...register('phone')}
            />
            <FormSelect
              label="I am registering as"
              options={roleOptions}
              placeholder="Select a role"
              error={errors.role?.message}
              {...register('role')}
            />
            {selectedRole === 'responder' && (
              <div className="flex items-start gap-2 rounded-lg border border-info/30 bg-info/10 p-3">
                <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-info" />
                <p className="text-xs text-slate-300">
                  Responder accounts require admin approval in a real system. For this demo you
                  will see a "pending approval" notice until signed in as Admin.
                </p>
              </div>
            )}
            {selectedRole === 'admin' && (
              <div className="flex items-start gap-2 rounded-lg border border-warning/30 bg-warning/10 p-3">
                <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-warning" />
                <p className="text-xs text-slate-300">
                  In production, Admin accounts are provisioned by system administrators — not
                  via public registration. Role selection here is for demo purposes only.
                </p>
              </div>
            )}
            <FormInput
              label="Password"
              type="password"
              autoComplete="new-password"
              placeholder="Min 8 chars, 1 uppercase, 1 number"
              error={errors.password?.message}
              {...register('password')}
            />
            <FormInput
              label="Confirm password"
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter your password"
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />
            <Button type="submit" fullWidth size="lg" loading={isSubmitting}>
              Create account
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-accent-400 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
