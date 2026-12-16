import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import Button from '../components/Button.jsx';
import Input from '../components/Input.jsx';
import Modal from '../components/Modal.jsx';
import { categoryService } from '../services/api.js';

const EMPTY_FORM = { name: '', slug: '', description: '', image: '', status: 'active' };
const CATEGORY_LIMIT = 10;

function makeSlug(value) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value));
}

function categoryId(category) {
  return category._id || category.id;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: CATEGORY_LIMIT, total: 0, pages: 1 });
  const [page, setPage] = useState(1);
  const [searchText, setSearchText] = useState('');
  const [search, setSearch] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [notice, setNotice] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [slugEdited, setSlugEdited] = useState(false);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingCategory, setDeletingCategory] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchText.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchText]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');
    categoryService.list({ page, limit: CATEGORY_LIMIT, search })
      .then((result) => {
        if (!active) return;
        setCategories(result.categories);
        setPagination(result.pagination);
      })
      .catch((error) => {
        if (active) setLoadError(error.message || 'Unable to load categories.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [page, search, refreshKey]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(null), 4500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const showing = useMemo(() => ({
    first: pagination.total === 0 ? 0 : (page - 1) * pagination.limit + 1,
    last: Math.min(page * pagination.limit, pagination.total),
  }), [page, pagination]);

  const openCreateForm = () => {
    setEditingCategory(null);
    setForm(EMPTY_FORM);
    setSlugEdited(false);
    setFormError('');
    setFormOpen(true);
  };

  const openEditForm = (category) => {
    setEditingCategory(category);
    setForm({
      name: category.name || '',
      slug: category.slug || '',
      description: category.description || '',
      image: category.image || '',
      status: category.status || 'active',
    });
    setSlugEdited(true);
    setFormError('');
    setFormOpen(true);
  };

  const updateForm = (event) => {
    const { name, value } = event.target;
    setForm((current) => {
      const next = { ...current, [name]: value };
      if (name === 'name' && !slugEdited) next.slug = makeSlug(value);
      return next;
    });
    if (name === 'slug') setSlugEdited(true);
  };

  const saveCategory = async (event) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setFormError('');
    const payload = { ...form, name: form.name.trim(), slug: form.slug.trim() };
    try {
      if (editingCategory) await categoryService.update(categoryId(editingCategory), payload);
      else await categoryService.create(payload);
      setFormOpen(false);
      setNotice({
        type: 'success',
        message: editingCategory ? 'Category updated successfully.' : 'Category created successfully.',
      });
      setRefreshKey((current) => current + 1);
    } catch (error) {
      setFormError(error.message || 'Unable to save this category.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deletingCategory || deleting) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await categoryService.remove(categoryId(deletingCategory));
      setNotice({ type: 'success', message: `${deletingCategory.name} was deleted.` });
      setDeletingCategory(null);
      if (categories.length === 1 && page > 1) setPage((current) => current - 1);
      else setRefreshKey((current) => current + 1);
    } catch (error) {
      setDeleteError(error.message || 'Unable to delete this category.');
    } finally {
      setDeleting(false);
    }
  };

  const closeForm = () => {
    if (saving) return;
    setFormOpen(false);
  };

  const closeDelete = () => {
    if (deleting) return;
    setDeletingCategory(null);
    setDeleteError('');
  };

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.16em] text-cocoa">Store catalog</p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl">Categories</h2>
          <p className="mt-2 text-sm text-ink/55">Create and organize the collections your customers browse.</p>
        </div>
        <Button onClick={openCreateForm}><Plus size={17} className="mr-2" /> Add category</Button>
      </div>

      {notice && (
        <div role={notice.type === 'error' ? 'alert' : 'status'} className={`mt-5 flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${notice.type === 'success' ? 'border-sage/20 bg-sage/10 text-ink' : 'border-red-200 bg-red-50 text-red-800'}`}>
          {notice.type === 'success' ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-sage" /> : <AlertCircle size={18} className="mt-0.5 shrink-0" />}
          <span className="flex-1">{notice.message}</span>
          <button type="button" aria-label="Dismiss notification" onClick={() => setNotice(null)} className="rounded p-0.5 opacity-60 hover:opacity-100"><X size={16} /></button>
        </div>
      )}

      <section className="mt-7 overflow-hidden rounded-2xl border border-ink/5 bg-white shadow-[0_6px_25px_rgba(67,45,32,.025)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/5 p-4 sm:px-5">
          <div>
            <h3 className="text-sm font-semibold">All categories</h3>
            <p className="mt-1 text-xs text-ink/45">{pagination.total} {pagination.total === 1 ? 'category' : 'categories'}</p>
          </div>
          <label className="relative block w-full sm:w-72">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
            <input
              type="search"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder="Search categories..."
              maxLength={100}
              aria-label="Search categories"
              className="h-10 w-full rounded-xl border border-ink/10 bg-[#fdfcfb] pl-9 pr-3 text-sm outline-none transition focus:border-cocoa focus:ring-2 focus:ring-cocoa/10"
            />
          </label>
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
            <span className="inline-flex items-center gap-2"><LoaderCircle size={18} className="animate-spin" /> Loading categories...</span>
          </div>
        ) : categories.length === 0 ? (
          <div className="grid min-h-56 place-items-center px-5 py-10 text-center">
            <div>
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#f7f1ec] text-cocoa"><ImageIcon size={21} /></span>
              <p className="mt-3 text-sm font-semibold">{search ? 'No matching categories' : 'No categories yet'}</p>
              <p className="mt-1 text-xs text-ink/45">{search ? 'Try another search term.' : 'Add your first category to organize the store.'}</p>
              {!search && <Button className="mt-4" onClick={openCreateForm}><Plus size={16} className="mr-2" /> Add category</Button>}
            </div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead className="bg-[#fdfcfb] text-[10px] font-bold uppercase tracking-[.13em] text-ink/45">
                  <tr>
                    <th scope="col" className="px-5 py-3">Category</th>
                    <th scope="col" className="px-4 py-3">Slug</th>
                    <th scope="col" className="px-4 py-3">Description</th>
                    <th scope="col" className="px-4 py-3">Status</th>
                    <th scope="col" className="px-4 py-3">Created</th>
                    <th scope="col" className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/5">
                  {categories.map((category) => (
                    <tr key={categoryId(category)} className="transition hover:bg-[#fdfcfb]">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#f7f1ec] text-cocoa">
                            {category.image
                              ? <img src={category.image} alt="" width="40" height="40" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                              : <ImageIcon size={17} />}
                          </span>
                          <span className="max-w-40 truncate text-sm font-semibold">{category.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink/55">{category.slug}</td>
                      <td className="max-w-56 px-4 py-3.5 text-xs text-ink/55"><span className="line-clamp-2">{category.description || '—'}</span></td>
                      <td className="px-4 py-3.5">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ${category.status === 'active' ? 'bg-sage/10 text-sage' : 'bg-ink/5 text-ink/55'}`}>
                          {category.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-ink/50">{formatDate(category.createdAt)}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex justify-end gap-1">
                          <button type="button" aria-label={`Edit ${category.name}`} onClick={() => openEditForm(category)} className="rounded-lg p-2 text-ink/50 transition hover:bg-[#f5ede7] hover:text-cocoa"><Pencil size={16} /></button>
                          <button type="button" aria-label={`Delete ${category.name}`} onClick={() => { setDeletingCategory(category); setDeleteError(''); }} className="rounded-lg p-2 text-ink/50 transition hover:bg-red-50 hover:text-red-700"><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/5 px-4 py-3 sm:px-5">
              <p className="text-xs text-ink/50">Showing {showing.first}–{showing.last} of {pagination.total}</p>
              <div className="flex items-center gap-2">
                <span className="mr-1 text-xs text-ink/50">Page {page} of {pagination.pages}</span>
                <button type="button" aria-label="Previous page" disabled={page <= 1 || loading} onClick={() => setPage((current) => current - 1)} className="rounded-lg border border-ink/10 p-2 text-ink/65 hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"><ChevronLeft size={16} /></button>
                <button type="button" aria-label="Next page" disabled={page >= pagination.pages || loading} onClick={() => setPage((current) => current + 1)} className="rounded-lg border border-ink/10 p-2 text-ink/65 hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"><ChevronRight size={16} /></button>
              </div>
            </footer>
          </>
        )}
      </section>

      <Modal open={formOpen} onClose={closeForm} title={editingCategory ? 'Edit category' : 'Add category'}>
        <form onSubmit={saveCategory} className="space-y-4">
          {formError && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{formError}</p>}
          <Input label="Category name" name="name" required maxLength={100} value={form.name} onChange={updateForm} placeholder="e.g. Celebration cakes" />
          <Input label="Slug" name="slug" required maxLength={120} value={form.slug} onChange={updateForm} placeholder="celebration-cakes" />
          <div className="space-y-2">
            <label htmlFor="category-description" className="block text-sm font-semibold text-ink">Description</label>
            <textarea id="category-description" name="description" rows={3} maxLength={1000} value={form.description} onChange={updateForm} placeholder="A short introduction to this collection" className="w-full resize-y rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-cocoa focus:ring-2 focus:ring-cocoa/10" />
          </div>
          <Input label="Image URL (optional)" name="image" type="url" maxLength={2048} value={form.image} onChange={updateForm} placeholder="https://example.com/category.jpg" />
          <div className="space-y-2">
            <label htmlFor="category-status" className="block text-sm font-semibold text-ink">Status</label>
            <select id="category-status" name="status" value={form.status} onChange={updateForm} className="w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-cocoa focus:ring-2 focus:ring-cocoa/10">
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={closeForm} disabled={saving}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving && <LoaderCircle size={16} className="mr-2 animate-spin" />}{saving ? 'Saving...' : editingCategory ? 'Save changes' : 'Create category'}</Button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(deletingCategory)} onClose={closeDelete} title="Delete category?">
        <div className="space-y-4">
          <p className="text-sm leading-6 text-ink/60">This will permanently delete <span className="font-semibold text-ink">{deletingCategory?.name}</span>. This action cannot be undone.</p>
          {deleteError && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{deleteError}</p>}
          <div className="flex justify-end gap-3 pt-1">
            <Button variant="secondary" onClick={closeDelete} disabled={deleting}>Cancel</Button>
            <Button onClick={confirmDelete} disabled={deleting} className="bg-red-700 hover:bg-red-800">
              {deleting && <LoaderCircle size={16} className="mr-2 animate-spin" />}
              {deleting ? 'Deleting...' : 'Delete category'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
