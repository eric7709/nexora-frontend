'use client';
import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import Button from '@/shared/ui/Button';
import Input from '@/shared/ui/Input';
import { homeFor } from '@/features/auth/access';
import { useLogin } from '@/features/auth/hooks/useLogin';
import { getApiErrorMessage } from '@/shared/utils/apiError';

export default function LoginForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const login = useLogin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    login.mutate(
      { email: email.trim(), password },
      {
        onSuccess: ({ role }) => {
          queryClient.clear(); // drop anything cached for a previous account
          localStorage.setItem('role', role);
          router.replace(homeFor(role));
        },
      },
    );
  };

  return (
    <form onSubmit={submit} className="w-full max-w-sm space-y-5">
      <div className="pb-2">
        <p className="mb-8 text-xl font-semibold text-[#2F5BEA] lg:hidden">Nexora</p>
        <h1 className="text-3xl font-semibold tracking-tight text-[#14213D]">Log in</h1>
        <p className="mt-2 text-sm text-[#5B6475]">Use your staff email and password.</p>
      </div>

      {login.isError && (
        <p role="alert" className="rounded-xl bg-[#FEF3F2] px-4 py-3 text-sm text-[#B42318]">
          {getApiErrorMessage(login.error)}
        </p>
      )}

      <Input label="Email" type="email" required autoComplete="email" placeholder="you@company.com"
        leftIcon={<Mail size={18} />} value={email} onChange={(e) => setEmail(e.target.value)} />

      <Input label="Password" type={visible ? 'text' : 'password'} required autoComplete="current-password"
        placeholder="Enter your password" leftIcon={<Lock size={18} />}
        value={password} onChange={(e) => setPassword(e.target.value)}
        rightIcon={
          <button type="button" onClick={() => setVisible(!visible)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            className="rounded-lg p-2.5 hover:bg-[#F4F5F7]">
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        } />

      <Button type="submit" size="lg" fullWidth isLoading={login.isPending} loadingText="Logging in">
        Log in
      </Button>
      <p className="text-center text-sm text-[#5B6475]">Need an account? Ask your managing director.</p>
    </form>
  );
}
