import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  LoaderCircle,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../components/Button.jsx';
import Input from '../components/Input.jsx';
import Modal from '../components/Modal.jsx';
import { categoryService, productService } from '../services/api.js';

const EMPTY_FORM = {
  name: '',
  slug: '',
  description: '',
  price: '',
  discountPrice: '',
  category: '',
  stock: '0',
  sku: '',
  brand: '',
  status: 'active',
  isFeatured: false,
  images: [],
};
const PRODUCT_LIMIT = 10;
const MAX_IMAGES = 5;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

function makeSlug(value) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function getId(product) {
  return product._id || product.id;
}

function getProductImages(product) {
  if (product.images?.length) return product.images;
  return product.image?.url && product.image?.publicId ? [product.image] : [];
}

function formatPrice(value) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(Number(value || 0));
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryError, setCategoryError] = useState('');
  const [pagination, setPagination] = useState({ page: 1, limit: PRODUCT_LIMIT, total: 0, pages: 1 });
  const [page, setPage] = useState(1);
  const [searchText, setSearchText] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [notice, setNotice] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [slugEdited, setSlugEdited] = useState(false);
  const [newImages, setNewImages] = useState([]);
  const previewUrls = useRef(new Set());
  const [imageError, setImageError] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const activeCategories = useMemo(() => categories.filter((category) => category.status === 'active'), [categories]);
  const selectedProductImages = form.images || [];
  const totalImages = selectedProductImages.length + newImages.length;
  const showing = useMemo(() => ({
    first: pagination.total === 0 ? 0 : (page - 1) * pagination.limit + 1,
    last: Math.min(page * pagination.limit, pagination.total),
  }), [page, pagination]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchText.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchText]);

  useEffect(() => {
    let active = true;
    categoryService.list({ page: 1, limit: 100 })
      .then(({ categories: loadedCategories }) => {
        if (active) setCategories(loadedCategories);
      })
      .catch((error) => {
        if (active) setCategoryError(error.message || 'Unable to load categories.');
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');
    productService.listAdmin({
      page,
      limit: PRODUCT_LIMIT,
      search,
      status: statusFilter,
      category: categoryFilter,
    })
      .then((result) => {
        if (!active) return;
        setProducts(result.products);
        setPagination(result.pagination);
      })
      .catch((error) => {
        if (active) setLoadError(error.message || 'Unable to load products.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [page, search, statusFilter, categoryFilter, refreshKey]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(null), 4500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => () => {
    previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const clearNewImages = () => {
    newImages.forEach(({ previewUrl }) => {
      URL.revokeObjectURL(previewUrl);
      previewUrls.current.delete(previewUrl);
    });
    setNewImages([]);
  };

  const openCreateForm = () => {
    clearNewImages();
    setEditingProduct(null);
    setForm({ ...EMPTY_FORM });
    setSlugEdited(false);
    setImageError('');
    setFormError('');
    setFormOpen(true);
  };

  const openEditForm = (product) => {
    clearNewImages();
    setEditingProduct(product);
    setForm({
      name: product.name || '',
      slug: product.slug || '',
      description: product.description || '',
      price: String(product.price ?? ''),
      discountPrice: product.discountPrice == null ? '' : String(product.discountPrice),
      category: product.category || '',
      stock: String(product.stock ?? 0),
      sku: product.sku || '',
      brand: product.brand || '',
      status: product.status || (product.isActive === false ? 'inactive' : 'active'),
      isFeatured: Boolean(product.isFeatured),
      images: getProductImages(product),
    });
    setSlugEdited(true);
    setImageError('');
    setFormError('');
    setFormOpen(true);
  };

  const updateForm = (event) => {
    const { name, value, checked, type } = event.target;
    setForm((current) => {
      const next = { ...current, [name]: type === 'checkbox' ? checked : value };
      if (name === 'name' && !slugEdited) next.slug = makeSlug(value);
      return next;
    });
    if (name === 'slug') setSlugEdited(true);
  };

  const addImageFiles = (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;
    const validFiles = files.filter((file) => ALLOWED_IMAGE_TYPES.has(file.type) && file.size <= MAX_IMAGE_SIZE);
    const hasInvalid = validFiles.length !== files.length;
    const availableSlots = Math.max(0, MAX_IMAGES - totalImages);
    const acceptedFiles = validFiles.slice(0, availableSlots);
    const exceedsLimit = acceptedFiles.length < validFiles.length;

    if (hasInvalid || exceedsLimit) {
      setImageError(hasInvalid
        ? 'Use JPG, PNG, or WebP images no larger than 5 MB each.'
        : `A product can have up to ${MAX_IMAGES} images.`);
    } else {
      setImageError('');
    }

    const previewItems = acceptedFiles.map((file, index) => {
      const previewUrl = URL.createObjectURL(file);
      previewUrls.current.add(previewUrl);
      return { file, previewUrl, id: `${file.name}-${file.lastModified}-${Date.now()}-${index}` };
    });
    setNewImages((current) => [...current, ...previewItems]);
  };

  const removeNewImage = (id) => {
    const removed = newImages.find((image) => image.id === id);
    if (removed) {
      URL.revokeObjectURL(removed.previewUrl);
      previewUrls.current.delete(removed.previewUrl);
    }
    setNewImages((current) => current.filter((image) => image.id !== id));
  };

  const removeExistingImage = (publicId) => {
    setForm((current) => ({ ...current, images: current.images.filter((image) => image.publicId !== publicId) }));
  };

  const makeProductFormData = () => {
    const data = new FormData();
    const fields = ['name', 'slug', 'description', 'price', 'discountPrice', 'category', 'stock', 'sku', 'brand', 'status'];
    fields.forEach((field) => data.append(field, String(form[field] ?? '').trim()));
    data.append('isFeatured', String(form.isFeatured));
    if (editingProduct) {
      data.append('images', JSON.stringify(form.images));
      newImages.forEach(({ file }) => data.append('newImages', file));
    } else {
      newImages.forEach(({ file }) => data.append('images', file));
    }
    return data;
  };

  const saveProduct = async (event) => {
    event.preventDefault();
    if (saving) return;
    if (form.discountPrice && Number(form.discountPrice) >= Number(form.price)) {
      setFormError('Discount price must be less than the regular price.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      const data = makeProductFormData();
      if (editingProduct) await productService.update(getId(editingProduct), data);
      else await productService.create(data);
      setFormOpen(false);
      clearNewImages();
      setNotice({ type: 'success', message: editingProduct ? 'Product updated successfully.' : 'Product created successfully.' });
      setRefreshKey((current) => current + 1);
    } catch (error) {
      setFormError(error.message || 'Unable to save this product.');
    } finally {
      setSaving(false);
    }
  };

  const closeForm = () => {
    if (saving) return;
    setFormOpen(false);
    clearNewImages();
  };

  const confirmDelete = async () => {
    if (!deletingProduct || deleting) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await productService.remove(getId(deletingProduct));
      setNotice({ type: 'success', message: `${deletingProduct.name} was deleted.` });
      setDeletingProduct(null);
      if (products.length === 1 && page > 1) setPage((current) => current - 1);
      else setRefreshKey((current) => current + 1);
    } catch (error) {
      setDeleteError(error.message || 'Unable to delete this product.');
    } finally {
      setDeleting(false);
    }
  };

  const closeDelete = () => {
    if (deleting) return;
    setDeletingProduct(null);
    setDeleteError('');
  };

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.16em] text-cocoa">Store catalog</p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl">Products</h2>
          <p className="mt-2 text-sm text-ink/55">Manage the bakes, pricing, and stock in your store.</p>
        </div>
        <Button onClick={openCreateForm}><Plus size={17} className="mr-2" /> Add product</Button>
      </div>

      {notice && (
        <div role={notice.type === 'error' ? 'alert' : 'status'} className={`mt-5 flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${notice.type === 'success' ? 'border-sage/20 bg-sage/10 text-ink' : 'border-red-200 bg-red-50 text-red-800'}`}>
          {notice.type === 'success' ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-sage" /> : <AlertCircle size={18} className="mt-0.5 shrink-0" />}
          <span className="flex-1">{notice.message}</span>
          <button type="button" aria-label="Dismiss notification" onClick={() => setNotice(null)} className="rounded p-0.5 opacity-60 hover:opacity-100"><X size={16} /></button>
        </div>
      )}

      <section className="mt-7 overflow-hidden rounded-2xl border border-ink/5 bg-white shadow-[0_6px_25px_rgba(67,45,32,.025)]">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-ink/5 p-4 sm:px-5">
          <div>
            <h3 className="text-sm font-semibold">All products</h3>
            <p className="mt-1 text-xs text-ink/45">{pagination.total} {pagination.total === 1 ? 'product' : 'products'}</p>
          </div>
          <div className="grid w-full gap-2 sm:w-auto sm:grid-cols-3">
            <label className="relative block sm:w-56">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
              <input type="search" value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Search products..." maxLength={100} aria-label="Search products" className="h-10 w-full rounded-xl border border-ink/10 bg-[#fdfcfb] pl-9 pr-3 text-sm outline-none transition focus:border-cocoa focus:ring-2 focus:ring-cocoa/10" />
            </label>
            <select aria-label="Filter by category" value={categoryFilter} onChange={(event) => { setCategoryFilter(event.target.value); setPage(1); }} className="h-10 rounded-xl border border-ink/10 bg-[#fdfcfb] px-3 text-xs outline-none focus:border-cocoa">
              <option value="">All categories</option>
              {categories.map((category) => <option key={category._id} value={category.name}>{category.name}</option>)}
            </select>
            <select aria-label="Filter by status" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }} className="h-10 rounded-xl border border-ink/10 bg-[#fdfcfb] px-3 text-xs outline-none focus:border-cocoa">
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        {categoryError && <p role="alert" className="border-b border-amber-100 bg-amber-50 px-5 py-3 text-xs text-amber-800">{categoryError}</p>}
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
            <span className="inline-flex items-center gap-2"><LoaderCircle size={18} className="animate-spin" /> Loading products...</span>
          </div>
        ) : products.length === 0 ? (
          <div className="grid min-h-56 place-items-center px-5 py-10 text-center">
            <div>
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#f7f1ec] text-cocoa"><Package size={21} /></span>
              <p className="mt-3 text-sm font-semibold">{search || categoryFilter || statusFilter ? 'No matching products' : 'No products yet'}</p>
              <p className="mt-1 text-xs text-ink/45">{search || categoryFilter || statusFilter ? 'Adjust your search or filters.' : 'Add your first product to the store.'}</p>
              {!search && !categoryFilter && !statusFilter && <Button className="mt-4" onClick={openCreateForm}><Plus size={16} className="mr-2" /> Add product</Button>}
            </div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-[#fdfcfb] text-[10px] font-bold uppercase tracking-[.13em] text-ink/45">
                  <tr>
                    <th scope="col" className="px-5 py-3">Product</th>
                    <th scope="col" className="px-4 py-3">Category</th>
                    <th scope="col" className="px-4 py-3">Price</th>
                    <th scope="col" className="px-4 py-3">Stock</th>
                    <th scope="col" className="px-4 py-3">Status</th>
                    <th scope="col" className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/5">
                  {products.map((product) => {
                    const images = getProductImages(product);
                    return (
                      <tr key={getId(product)} className="transition hover:bg-[#fdfcfb]">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#f7f1ec] text-cocoa">
                              {images[0]?.url ? <img src={images[0].url} alt="" width="44" height="44" loading="lazy" decoding="async" className="h-full w-full object-cover" /> : <ImageIcon size={17} />}
                            </span>
                            <span className="min-w-0">
                              <span className="block max-w-48 truncate text-sm font-semibold">{product.name}</span>
                              <span className="mt-0.5 block text-[10px] text-ink/45">{product.sku || 'No SKU'}{product.brand ? ` · ${product.brand}` : ''}</span>
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-ink/55">{product.category}</td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs">
                          {product.discountPrice != null && <span className="mr-1.5 text-ink/40 line-through">{formatPrice(product.price)}</span>}
                          <span className="font-semibold">{formatPrice(product.discountPrice ?? product.price)}</span>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-ink/60">{product.stock}</td>
                        <td className="px-4 py-3.5">
                          <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ${product.status === 'inactive' || product.isActive === false ? 'bg-ink/5 text-ink/55' : 'bg-sage/10 text-sage'}`}>
                            {product.status || (product.isActive === false ? 'inactive' : 'active')}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex justify-end gap-1">
                            <button type="button" aria-label={`Edit ${product.name}`} onClick={() => openEditForm(product)} className="rounded-lg p-2 text-ink/50 transition hover:bg-[#f5ede7] hover:text-cocoa"><Pencil size={16} /></button>
                            <button type="button" aria-label={`Delete ${product.name}`} onClick={() => { setDeletingProduct(product); setDeleteError(''); }} className="rounded-lg p-2 text-ink/50 transition hover:bg-red-50 hover:text-red-700"><Trash2 size={16} /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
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

      <Modal open={formOpen} onClose={closeForm} title={editingProduct ? 'Edit product' : 'Add product'}>
        <form onSubmit={saveProduct} className="space-y-4">
          {formError && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{formError}</p>}
          {categoryError && <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{categoryError}</p>}
          {!categoryError && activeCategories.length === 0 && (
            <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
              Create an active category before adding products. <Link to="/admin/categories" onClick={closeForm} className="font-semibold underline">Manage categories</Link>
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Product name" name="name" required maxLength={120} value={form.name} onChange={updateForm} placeholder="e.g. Strawberry shortcake" />
            <Input label="Slug" name="slug" required maxLength={120} value={form.slug} onChange={updateForm} placeholder="strawberry-shortcake" />
          </div>
          <div className="space-y-2">
            <label htmlFor="product-description" className="block text-sm font-semibold text-ink">Description</label>
            <textarea id="product-description" name="description" rows={3} required maxLength={2000} value={form.description} onChange={updateForm} placeholder="Describe this fresh bake" className="w-full resize-y rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-cocoa focus:ring-2 focus:ring-cocoa/10" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Price" name="price" type="number" min="0" step="0.01" required value={form.price} onChange={updateForm} placeholder="0.00" />
            <Input label="Discount price (optional)" name="discountPrice" type="number" min="0" step="0.01" value={form.discountPrice} onChange={updateForm} placeholder="0.00" />
            <div className="space-y-2">
              <label htmlFor="product-category" className="block text-sm font-semibold text-ink">Category</label>
              <select id="product-category" name="category" required value={form.category} onChange={updateForm} className="w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-cocoa focus:ring-2 focus:ring-cocoa/10">
                <option value="">Select a category</option>
                {activeCategories.map((category) => <option key={category._id} value={category.name}>{category.name}</option>)}
                {form.category && !activeCategories.some((category) => category.name === form.category) && <option value={form.category}>{form.category} (current)</option>}
              </select>
            </div>
            <Input label="Stock" name="stock" type="number" min="0" step="1" required value={form.stock} onChange={updateForm} placeholder="0" />
            <Input label="SKU (optional)" name="sku" maxLength={40} value={form.sku} onChange={updateForm} placeholder="TW-CAKE-001" />
            <Input label="Brand (optional)" name="brand" maxLength={100} value={form.brand} onChange={updateForm} placeholder="Three Whisk Bakery" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="product-status" className="block text-sm font-semibold text-ink">Status</label>
              <select id="product-status" name="status" value={form.status} onChange={updateForm} className="w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-cocoa focus:ring-2 focus:ring-cocoa/10">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <label className="flex min-h-12 items-center gap-2 self-end rounded-xl border border-ink/10 bg-white px-4 text-sm font-medium">
              <input type="checkbox" name="isFeatured" checked={form.isFeatured} onChange={updateForm} className="accent-[#76513e]" />
              Feature this product
            </label>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="product-images" className="block text-sm font-semibold text-ink">Product images</label>
              <span className="text-[10px] text-ink/45">{totalImages}/{MAX_IMAGES} · JPG, PNG, WebP · 5 MB max each</span>
            </div>
            <input id="product-images" type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={totalImages >= MAX_IMAGES} onChange={addImageFiles} className="block w-full cursor-pointer rounded-xl border border-dashed border-ink/20 bg-white px-3 py-3 text-xs text-ink/60 file:mr-3 file:rounded-full file:border-0 file:bg-[#f5ede7] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-cocoa disabled:cursor-not-allowed disabled:opacity-50" />
            {imageError && <p role="alert" className="text-xs text-red-700">{imageError}</p>}
            {(selectedProductImages.length > 0 || newImages.length > 0) && (
              <div className="flex flex-wrap gap-2 pt-1">
                {selectedProductImages.map((image) => (
                  <div key={image.publicId} className="relative h-16 w-16 overflow-hidden rounded-xl bg-white">
                    <img src={image.url} alt="" width="64" height="64" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                    <button type="button" aria-label="Remove current image" onClick={() => removeExistingImage(image.publicId)} className="absolute right-1 top-1 rounded-full bg-ink/75 p-1 text-white"><X size={12} /></button>
                  </div>
                ))}
                {newImages.map((image) => (
                  <div key={image.id} className="relative h-16 w-16 overflow-hidden rounded-xl bg-white">
                    <img src={image.previewUrl} alt="" width="64" height="64" decoding="async" className="h-full w-full object-cover" />
                    <button type="button" aria-label={`Remove ${image.file.name}`} onClick={() => removeNewImage(image.id)} className="absolute right-1 top-1 rounded-full bg-ink/75 p-1 text-white"><X size={12} /></button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={closeForm} disabled={saving}>Cancel</Button>
            <Button type="submit" disabled={saving || (!editingProduct && activeCategories.length === 0)}>
              {saving && <LoaderCircle size={16} className="mr-2 animate-spin" />}
              {saving ? 'Saving...' : editingProduct ? 'Save changes' : 'Create product'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(deletingProduct)} onClose={closeDelete} title="Delete product?">
        <div className="space-y-4">
          <p className="text-sm leading-6 text-ink/60">This will permanently delete <span className="font-semibold text-ink">{deletingProduct?.name}</span> and its Cloudinary images.</p>
          {deleteError && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{deleteError}</p>}
          <div className="flex justify-end gap-3 pt-1">
            <Button variant="secondary" onClick={closeDelete} disabled={deleting}>Cancel</Button>
            <Button onClick={confirmDelete} disabled={deleting} className="bg-red-700 hover:bg-red-800">
              {deleting && <LoaderCircle size={16} className="mr-2 animate-spin" />}
              {deleting ? 'Deleting...' : 'Delete product'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
