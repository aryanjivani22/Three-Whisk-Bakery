import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, LoaderCircle, Save, Store } from 'lucide-react';
import Button from '../components/Button.jsx';
import Input from '../components/Input.jsx';
import { settingsService } from '../services/api.js';

const EMPTY_SETTINGS = { contactEmail: '', phone: '', address: '' };

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState(EMPTY_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');
    settingsService.get()
      .then(({ settings: currentSettings }) => { if (active) setSettings(currentSettings); })
      .catch((error) => { if (active) setLoadError(error.message || 'Unable to load store settings.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [refreshKey]);

  const update = (event) => setSettings((current) => ({ ...current, [event.target.name]: event.target.value }));

  const save = async (event) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setSaveError('');
    setNotice('');
    try {
      const { settings: updatedSettings } = await settingsService.update({
        contactEmail: settings.contactEmail.trim(),
        phone: settings.phone.trim(),
        address: settings.address.trim(),
      });
      setSettings(updatedSettings);
      setNotice('Store contact settings saved.');
    } catch (error) {
      setSaveError(error.message || 'Unable to save store settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl">
      <div>
        <p className="text-xs font-bold uppercase tracking-[.16em] text-cocoa">Store profile</p>
        <h2 className="mt-2 font-display text-3xl sm:text-4xl">Settings</h2>
        <p className="mt-2 text-sm text-ink/55">Update the contact information displayed to your customers.</p>
      </div>

      {notice && <div role="status" className="mt-5 flex items-center gap-2 rounded-xl border border-sage/20 bg-sage/10 px-4 py-3 text-sm text-ink"><CheckCircle2 size={18} className="shrink-0 text-sage" />{notice}</div>}
      {saveError && <div role="alert" className="mt-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"><AlertCircle size={18} className="shrink-0" />{saveError}</div>}

      <section className="mt-7 overflow-hidden rounded-2xl border border-ink/5 bg-white shadow-[0_6px_25px_rgba(67,45,32,.025)]">
        <div className="flex items-center gap-3 border-b border-ink/5 px-5 py-4">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#f7f1ec] text-cocoa"><Store size={19} /></span>
          <div>
            <h3 className="text-sm font-semibold">Customer contact details</h3>
            <p className="mt-1 text-xs text-ink/45">Changes are saved to the bakery database.</p>
          </div>
        </div>
        {loading ? (
          <div className="grid min-h-56 place-items-center text-sm text-ink/50" role="status">
            <span className="inline-flex items-center gap-2"><LoaderCircle size={18} className="animate-spin" /> Loading settings...</span>
          </div>
        ) : loadError ? (
          <div className="grid min-h-56 place-items-center px-5 py-10 text-center">
            <div>
              <AlertCircle size={24} className="mx-auto text-red-600" />
              <p role="alert" className="mt-3 text-sm font-semibold">{loadError}</p>
              <Button variant="secondary" className="mt-4" onClick={() => setRefreshKey((current) => current + 1)}>Try again</Button>
            </div>
          </div>
        ) : (
          <form onSubmit={save} className="space-y-5 p-5 sm:p-7">
            <Input label="Customer support email" name="contactEmail" type="email" autoComplete="email" maxLength={254} required value={settings.contactEmail} onChange={update} />
            <Input label="Store phone" name="phone" type="tel" autoComplete="tel" maxLength={30} required value={settings.phone} onChange={update} />
            <Input label="Store address" name="address" autoComplete="street-address" maxLength={200} required value={settings.address} onChange={update} />
            <div className="flex justify-end border-t border-ink/5 pt-5">
              <Button type="submit" disabled={saving}><Save size={16} className="mr-2" />{saving ? 'Saving...' : 'Save settings'}</Button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
