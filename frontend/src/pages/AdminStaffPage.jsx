import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, LoaderCircle, Plus, ShieldCheck, UserRound, Users } from 'lucide-react';
import Button from '../components/Button.jsx';
import Input from '../components/Input.jsx';
import Modal from '../components/Modal.jsx';
import { staffService } from '../services/api.js';

const EMPTY_FORM = { name: '', email: '', password: '', role: 'staff' };

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value));
}

export default function AdminStaffPage() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState('');
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');
    staffService.list()
      .then(({ staff: members }) => { if (active) setStaff(members); })
      .catch((error) => { if (active) setLoadError(error.message || 'Unable to load staff accounts.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [refreshKey]);

  const openForm = () => {
    setForm(EMPTY_FORM);
    setFormError('');
    setFormOpen(true);
  };

  const createAccount = async (event) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setFormError('');
    try {
      await staffService.create({ ...form, name: form.name.trim(), email: form.email.trim() });
      setFormOpen(false);
      setNotice('Staff account created. Share the temporary password with them securely.');
      setRefreshKey((current) => current + 1);
    } catch (error) {
      setFormError(error.message || 'Unable to create the staff account.');
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (member) => {
    setUpdatingId(member.id);
    setActionError('');
    setNotice('');
    try {
      await staffService.updateStatus(member.id, !member.isActive);
      setNotice(`${member.name} is now ${member.isActive ? 'inactive' : 'active'}.`);
      setRefreshKey((current) => current + 1);
    } catch (error) {
      setActionError(error.message || 'Unable to update this staff account.');
    } finally {
      setUpdatingId('');
    }
  };

  const closeForm = () => {
    if (!saving) setFormOpen(false);
  };

  const managers = staff.filter(({ role }) => role === 'manager').length;
  const activeStaff = staff.filter(({ isActive }) => isActive).length;

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.16em] text-cocoa">Team access</p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl">Staff Management</h2>
          <p className="mt-2 text-sm text-ink/55">Create team accounts and control who can access bakery operations.</p>
        </div>
        <Button onClick={openForm}><Plus size={17} className="mr-2" /> Add staff member</Button>
      </div>

      {(notice || actionError) && (
        <div role={actionError ? 'alert' : 'status'} className={`mt-5 flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${actionError ? 'border-red-200 bg-red-50 text-red-800' : 'border-sage/20 bg-sage/10 text-ink'}`}>
          {actionError ? <AlertCircle size={18} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-sage" />}
          <span>{actionError || notice}</span>
        </div>
      )}

      <div className="mt-7 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-ink/5 bg-white p-5 shadow-[0_6px_25px_rgba(67,45,32,.025)]">
          <p className="text-xs font-semibold text-ink/50">Team accounts</p>
          <p className="mt-2 font-display text-3xl">{loading ? '—' : staff.length}</p>
        </div>
        <div className="rounded-2xl border border-ink/5 bg-white p-5 shadow-[0_6px_25px_rgba(67,45,32,.025)]">
          <p className="text-xs font-semibold text-ink/50">Active accounts</p>
          <p className="mt-2 font-display text-3xl">{loading ? '—' : activeStaff}</p>
        </div>
        <div className="rounded-2xl border border-ink/5 bg-white p-5 shadow-[0_6px_25px_rgba(67,45,32,.025)]">
          <p className="text-xs font-semibold text-ink/50">Managers</p>
          <p className="mt-2 font-display text-3xl">{loading ? '—' : managers}</p>
        </div>
      </div>

      <section className="mt-7 overflow-hidden rounded-2xl border border-ink/5 bg-white shadow-[0_6px_25px_rgba(67,45,32,.025)]">
        <div className="flex items-center justify-between border-b border-ink/5 p-4 sm:px-5">
          <div>
            <h3 className="text-sm font-semibold">Team members</h3>
            <p className="mt-1 text-xs text-ink/45">Passwords and session tokens are never shown here.</p>
          </div>
          <Users size={19} className="text-cocoa/65" />
        </div>
        {loadError ? (
          <div className="grid min-h-56 place-items-center px-5 py-10 text-center">
            <div>
              <AlertCircle size={24} className="mx-auto text-red-600" />
              <p role="alert" className="mt-3 text-sm font-semibold">{loadError}</p>
              <Button variant="secondary" className="mt-4" onClick={() => setRefreshKey((current) => current + 1)}>Try again</Button>
            </div>
          </div>
        ) : loading ? (
          <div className="grid min-h-56 place-items-center text-sm text-ink/50" role="status">
            <span className="inline-flex items-center gap-2"><LoaderCircle size={18} className="animate-spin" /> Loading staff...</span>
          </div>
        ) : staff.length === 0 ? (
          <div className="grid min-h-56 place-items-center px-5 py-10 text-center">
            <div>
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#f7f1ec] text-cocoa"><UserRound size={21} /></span>
              <p className="mt-3 text-sm font-semibold">No staff accounts yet</p>
              <p className="mt-1 text-xs text-ink/45">Add a manager or staff account to get started.</p>
              <Button className="mt-4" onClick={openForm}><Plus size={16} className="mr-2" /> Add staff member</Button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left">
              <thead className="bg-[#fdfcfb] text-[10px] font-bold uppercase tracking-[.13em] text-ink/45">
                <tr>
                  <th scope="col" className="px-5 py-3">Team member</th>
                  <th scope="col" className="px-4 py-3">Role</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-4 py-3">Added</th>
                  <th scope="col" className="px-5 py-3 text-right">Access</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/5">
                {staff.map((member) => (
                  <tr key={member.id} className="hover:bg-[#fdfcfb]">
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold">{member.name}</p>
                      <p className="mt-1 text-xs text-ink/50">{member.email}</p>
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex items-center gap-1.5 text-xs capitalize text-ink/65">
                        {member.role === 'admin' && <ShieldCheck size={14} className="text-cocoa" />}
                        {member.role}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${member.isActive ? 'bg-sage/10 text-sage' : 'bg-ink/5 text-ink/55'}`}>
                        {member.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-xs text-ink/50">{formatDate(member.createdAt)}</td>
                    <td className="px-5 py-4 text-right">
                      {member.role === 'admin' ? (
                        <span className="text-xs text-ink/40">Protected</span>
                      ) : (
                        <Button variant="secondary" className="min-h-9 px-3 text-xs" disabled={updatingId === member.id} onClick={() => toggleStatus(member)}>
                          {updatingId === member.id && <LoaderCircle size={14} className="mr-1.5 animate-spin" />}
                          {member.isActive ? 'Deactivate' : 'Activate'}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Modal open={formOpen} onClose={closeForm} title="Add staff member">
        <form onSubmit={createAccount} className="space-y-4">
          <p className="text-sm leading-6 text-ink/55">Set a temporary password of at least 12 characters and share it with the team member securely.</p>
          {formError && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{formError}</p>}
          <Input label="Full name" name="name" autoComplete="name" maxLength={100} required value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
          <Input label="Work email" name="email" type="email" autoComplete="email" maxLength={254} required value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} />
          <Input label="Temporary password (12+ characters)" name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={form.password} onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))} />
          <div className="space-y-2">
            <label htmlFor="staff-role" className="block text-sm font-semibold text-ink">Access role</label>
            <select id="staff-role" name="role" value={form.role} onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))} className="w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-cocoa focus:ring-2 focus:ring-cocoa/10">
              <option value="staff">Staff — dashboard only</option>
              <option value="manager">Manager — products and categories</option>
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={closeForm} disabled={saving}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving && <LoaderCircle size={16} className="mr-2 animate-spin" />}{saving ? 'Creating...' : 'Create account'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
