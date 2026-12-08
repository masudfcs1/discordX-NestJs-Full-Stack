'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppDispatch, useAppSelector } from '@/hooks/use-app-store';
import { useRegisterMutation } from '@/services/api/auth-api';
import { setCredentials } from '@/store/slices/auth-slice';

const registerSchema = z.object({
  name: z.string().min(2, 'Display name must be at least 2 characters'),
  email: z.string().email('Enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Include at least one uppercase letter')
    .regex(/[0-9]/, 'Include at least one number'),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isAuthenticated, hydrated } = useAppSelector((s) => s.auth);
  const [registerAccount, { isLoading, error }] = useRegisterMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  useEffect(() => {
    if (hydrated && isAuthenticated) {
      router.replace('/channels/me');
    }
  }, [hydrated, isAuthenticated, router]);

  const onSubmit = async (values: RegisterFormValues) => {
    try {
      const res = await registerAccount(values).unwrap();
      dispatch(
        setCredentials({
          user: res.user,
          accessToken: res.tokens.accessToken,
          refreshToken: res.tokens.refreshToken,
        }),
      );
      router.push('/channels/me');
    } catch {
      // handled via error state
    }
  };

  const apiErrorMessage =
    error && 'data' in error
      ? ((error.data as { message?: string | string[] })?.message ?? 'Registration failed')
      : null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#1e1f22] via-[#2b2d31] to-[#1e1f22] p-4">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md rounded-xl bg-[#313338] p-8 shadow-2xl border border-[#3f4147]"
      >
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-white">Create an account</h1>
          <p className="text-sm text-[#949ba4] mt-1">Join DiscordX in seconds</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#b5bac1] mb-1.5">
              Display Name
            </label>
            <Input placeholder="Alex Mercer" {...register('name')} />
            {errors.name && <p className="text-xs text-[#f23f43] mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#b5bac1] mb-1.5">
              Email
            </label>
            <Input type="email" placeholder="alex@discordx.dev" {...register('email')} />
            {errors.email && <p className="text-xs text-[#f23f43] mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#b5bac1] mb-1.5">
              Password
            </label>
            <Input type="password" placeholder="At least 8 chars, 1 uppercase, 1 number" {...register('password')} />
            {errors.password && (
              <p className="text-xs text-[#f23f43] mt-1">{errors.password.message}</p>
            )}
          </div>

          {apiErrorMessage && (
            <div className="rounded-md bg-[#f23f43]/15 border border-[#f23f43]/40 px-3 py-2 text-xs text-[#f23f43]">
              {Array.isArray(apiErrorMessage) ? apiErrorMessage.join(', ') : apiErrorMessage}
            </div>
          )}

          <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
            {isLoading ? 'Creating account...' : 'Continue'}
          </Button>
        </form>

        <p className="mt-4 text-xs text-[#949ba4]">
          Already have an account?{' '}
          <Link href="/login" className="text-[#00a8fc] hover:underline font-medium">
            Log In
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
