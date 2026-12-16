import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Button from '../components/Button.jsx';
import Input from '../components/Input.jsx';
import useAuth from '../hooks/useAuth.js';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    try { await login(form); navigate(location.state?.from?.pathname || '/', { replace: true }); }
    catch (issue) { setError(issue.message || 'We could not sign you in. Please try again.'); }
    finally { setBusy(false); }
  };
  return <div className="page-shell grid min-h-[68vh] place-items-center py-16"><form onSubmit={submit} className="w-full max-w-md rounded-3xl bg-white p-8 shadow-soft sm:p-10"><p className="text-xs font-bold uppercase tracking-[.18em] text-cocoa">Welcome back</p><h1 className="mt-3 font-display text-4xl">Come on in.</h1><p className="mt-3 text-sm leading-6 text-ink/60">Sign in to your bakery account.</p>{error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}<div className="mt-7 space-y-5"><Input label="Email address" name="email" type="email" autoComplete="email" required value={form.email} onChange={update} /><Input label="Password" name="password" type="password" autoComplete="current-password" required value={form.password} onChange={update} /></div><Button type="submit" disabled={busy} className="mt-7 w-full">{busy ? 'Signing in…' : 'Sign in'}</Button><p className="mt-5 text-center text-sm text-ink/60">New here? <Link to="/register" className="font-semibold text-cocoa">Create an account</Link></p><p className="mt-5 text-center text-xs text-ink/55">Need the admin area? <Link to="/admin/login" className="font-semibold text-cocoa">Admin sign in</Link></p></form></div>;
}
