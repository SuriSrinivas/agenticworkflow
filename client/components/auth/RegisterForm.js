import { useState } from 'react';
import { useRouter } from 'next/router';
import Button from '../common/Button';
import Input from '../common/Input';
import useAuthStore from '../../store/authStore';

export default function RegisterForm() {
  const router = useRouter();
  const { register, loading, error } = useAuthStore();
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    try {
      await register(form);
      router.push('/dashboard');
    } catch (_error) {
      // The store already exposes a user-facing error message.
    }
  };

  return (
    <form onSubmit={submit} className="w-full max-w-md space-y-5 rounded-md border border-line bg-panel p-6">
      <div>
        <h1 className="text-2xl font-bold">Create account</h1>
        <p className="mt-1 text-sm text-slate-400">Start building AI-operated workflows.</p>
      </div>
      <Input label="Name" name="name" value={form.name} onChange={update} required />
      <Input label="Email" name="email" type="email" value={form.email} onChange={update} required />
      <Input label="Password" name="password" type="password" minLength={8} value={form.password} onChange={update} required />
      {error ? <p className="rounded-md border border-red-800 bg-red-950/60 px-3 py-2 text-sm text-red-200">{error}</p> : null}
      <Button type="submit" disabled={loading} className="w-full">
        {loading ? 'Creating account...' : 'Create account'}
      </Button>
    </form>
  );
}
