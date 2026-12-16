import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Button from '../components/Button.jsx';
import Input from '../components/Input.jsx';
import useAuth from '../hooks/useAuth.js';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      await register({ name: form.name, email: form.email, password: form.password });
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (issue) {
      setError(issue.message || 'We could not create your account. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page-shell grid min-h-[68vh] place-items-center py-16">
      <form onSubmit={submit} className="w-full max-w-md rounded-3xl bg-white p-8 shadow-soft sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[.18em] text-cocoa">Join our bakery</p>
        <h1 className="mt-3 font-display text-4xl">Create your account.</h1>
        <p className="mt-3 text-sm leading-6 text-ink/60">Choose your email and password to get started.</p>
        {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <div className="mt-7 space-y-5">
          <Input label="Your name" name="name" type="text" autoComplete="name" maxLength={100} required value={form.name} onChange={update} />
          <Input label="Email address" name="email" type="email" autoComplete="email" maxLength={254} required value={form.email} onChange={update} />
          <Input label="Password (at least 8 characters)" name="password" type="password" autoComplete="new-password" minLength={8} maxLength={128} required value={form.password} onChange={update} />
          <Input label="Confirm password" name="confirmPassword" type="password" autoComplete="new-password" minLength={8} maxLength={128} required value={form.confirmPassword} onChange={update} />
        </div>
        <Button type="submit" disabled={busy} className="mt-7 w-full">{busy ? 'Creating account…' : 'Create account'}</Button>
        <p className="mt-6 text-center text-sm text-ink/60">Already have an account? <Link to="/login" className="font-semibold text-cocoa">Sign in</Link></p>
      </form>
    </div>
  );
}
