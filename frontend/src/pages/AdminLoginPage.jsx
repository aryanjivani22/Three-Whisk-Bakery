import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Button from '../components/Button.jsx';
import Input from '../components/Input.jsx';
import useAuth from '../hooks/useAuth.js';

export default function AdminLoginPage() {
  const { login } = useAuth(); const navigate = useNavigate(); const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' }); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    try { const user = await login(form); if (user.role !== 'admin') { setError('This account does not have administrator access.'); return; } navigate(location.state?.from?.pathname || '/admin', { replace: true }); }
    catch (issue) { setError(issue.message || 'Unable to sign in.'); }
    finally { setBusy(false); }
  };
  return <main className="admin-grid grid min-h-screen place-items-center p-5"><form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-white bg-cream p-8 shadow-soft"><Link to="/" className="font-display text-xl">three whisk</Link><p className="mt-8 text-xs font-bold uppercase tracking-[.2em] text-cocoa">Admin studio</p><h1 className="mt-3 font-display text-4xl">Good to see you.</h1><p className="mt-3 text-sm leading-6 text-ink/60">Sign in with an administrator account to manage your store.</p>{error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}<div className="mt-7 space-y-5"><Input label="Work email" name="email" type="email" required value={form.email} onChange={update} /><Input label="Password" name="password" type="password" required value={form.password} onChange={update} /></div><Button type="submit" disabled={busy} className="mt-7 w-full">{busy ? 'Signing in…' : 'Enter admin studio'}</Button></form></main>;
}
