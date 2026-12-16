import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Button from '../components/Button.jsx';
import Input from '../components/Input.jsx';
import useStaffAuth from '../hooks/useStaffAuth.js';

export default function AdminLoginPage() {
  const { login, user, isLoading } = useStaffAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isLoading && user) navigate('/admin', { replace: true });
  }, [isLoading, user, navigate]);

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    try {
      await login(form);
      navigate(location.state?.from?.pathname || '/admin', { replace: true });
    } catch (issue) {
      setError(issue.message || 'Unable to sign in.');
    }
    finally { setBusy(false); }
  };
  return (
    <main className="admin-grid grid min-h-screen place-items-center p-5">
      <form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-white bg-cream p-8 shadow-soft sm:p-10">
        <Link to="/" className="font-display text-xl">three whisk</Link>
        <p className="mt-8 text-xs font-bold uppercase tracking-[.2em] text-cocoa">Staff portal</p>
        <h1 className="mt-3 font-display text-4xl">Welcome back.</h1>
        <p className="mt-3 text-sm leading-6 text-ink/60">Sign in with your staff account to manage the bakery.</p>
        {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <div className="mt-7 space-y-5">
          <Input label="Work email" name="email" type="email" autoComplete="username" maxLength={254} required value={form.email} onChange={update} />
          <Input label="Password" name="password" type="password" autoComplete="current-password" minLength={12} maxLength={128} required value={form.password} onChange={update} />
        </div>
        <Button type="submit" disabled={busy || isLoading} className="mt-7 w-full">{busy ? 'Signing in…' : 'Enter admin studio'}</Button>
      </form>
    </main>
  );
}
