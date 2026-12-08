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
import { useLoginMutation } from '@/services/api/auth-api';
import { setCredentials } from '@/store/slices/auth-slice';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isAuthenticated, hydrated } = useAppSelector((s) => s.auth);
  const [login, { isLoading, error }] = useLoginMutation();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    if (hydrated && isAuthenticated) {
      router.replace('/channels/me');
    }
  }, [hydrated, isAuthenticated, router]);

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const res = await login(values).unwrap();
      dispatch(
        setCredentials({
          user: res.user,
          accessToken: res.tokens.accessToken,
          refreshToken: res.tokens.refreshToken,
        }),
      );
      router.push('/channels/me');
    } catch {
      // handled via RTK Query error state
    }
  };

  const apiErrorMessage =
    error && 'data' in error
      ? ((error.data as { message?: string | string[] })?.message ?? 'Invalid credentials')
      : null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#1e1f22] via-[#2b2d31] to-[#1e1f22] p-4">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md rounded-xl bg-[#313338] p-8 shadow-2xl border border-[#3f4147]"
      >
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 h-12 w-12 rounded-2xl bg-[#5865f2] flex items-center justify-center font-bold text-white text-lg">
            DX
          </div>
          <h1 className="text-2xl font-bold text-white">Welcome back!</h1>
          <p className="text-sm text-[#949ba4] mt-1">Sign in to your DiscordX workspace</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#b5bac1] mb-1.5">
              Email
            </label>
            <Input type="email" placeholder="you@discordx.dev" {...register('email')} />
            {errors.email && <p className="text-xs text-[#f23f43] mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#b5bac1] mb-1.5">
              Password
            </label>
            <Input type="password" placeholder="••••••••" {...register('password')} />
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
            {isLoading ? 'Signing in...' : 'Log In'}
          </Button>
        </form>

        <div className="mt-4 pt-4 border-t border-[#3f4147] flex items-center justify-between text-xs text-[#949ba4]">
          <span>
            Need an account?{' '}
            <Link href="/register" className="text-[#00a8fc] hover:underline font-medium">
              Register
            </Link>
          </span>
          <button
            type="button"
            className="text-[#b5bac1] hover:text-white underline cursor-pointer"
            onClick={() => {
              setValue('email', 'demo@discordx.dev');
              setValue('password', 'DemoPass123!');
            }}
          >
            Fill Demo User
          </button>
        </div>
      </motion.div>
    </div>
  );
}
