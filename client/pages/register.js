import Link from 'next/link';
import RegisterForm from '../components/auth/RegisterForm';

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-ink p-6">
      <div className="w-full max-w-md">
        <RegisterForm />
        <p className="mt-4 text-center text-sm text-slate-400">
          Already have an account? <Link href="/login" className="text-accent">Sign in</Link>
        </p>
      </div>
    </main>
  );
}
