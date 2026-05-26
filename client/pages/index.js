import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Button from '../components/common/Button';
import useAuthStore from '../store/authStore';

export default function Home() {
  const router = useRouter();
  const { token } = useAuthStore();

  useEffect(() => {
    if (token) {
      router.replace('/dashboard');
    }
  }, [router, token]);

  return (
    <main className="min-h-screen bg-ink px-6 py-8 text-slate-100">
      <section className="mx-auto flex min-h-[80vh] max-w-6xl flex-col justify-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-accent">Agentic operations automation</p>
        <h1 className="mt-4 max-w-4xl text-5xl font-bold leading-tight md:text-7xl">Agentflow_AI</h1>
        <p className="mt-6 max-w-2xl text-lg text-slate-300">
          Describe an operation in plain English, generate an executable graph, and run it through planner,
          execution, validation, recovery, and monitoring agents.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/register">
            <Button>Start building</Button>
          </Link>
          <Link href="/login" className="inline-flex h-10 items-center rounded-md border border-line px-4 text-sm font-semibold text-slate-200 hover:bg-panel">
            Sign in
          </Link>
        </div>
      </section>
    </main>
  );
}
