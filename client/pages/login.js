import Link from 'next/link';
import LoginForm from '../components/auth/LoginForm';

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-ink p-6">
      <div className="w-full max-w-md">
        <LoginForm />
        <p className="mt-4 text-center text-sm text-slate-400">
          New here? <Link href="/register" className="text-accent">Create an account</Link>
        </p>
      </div>
    </main>
  );
}
