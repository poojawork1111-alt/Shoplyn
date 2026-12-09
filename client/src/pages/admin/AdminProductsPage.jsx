import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { uploadImageToServer } from '../../services/api';
import Modal from '../../components/Modal';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import { formatCurrency, handleImageError } from '../../utils/format';

const BLANK_PRODUCT = {
  name: '',
  sku: '',
  brand: '',
  category: '',
  subCategory: '',
  shortDescription: '',
  description: '',
  price: '',
  originalPrice: '',
  stock: 20,
  imageUrl: '',
  extraImages: [],
  colors: [{ name: 'Obsidian Black', hex: '#171717', image: '', imagesText: '' }],
  sizesText: 'One Size',
  isTrending: false,
  isNewArrival: true,
  isBestSeller: false,
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(BLANK_PRODUCT);
  const [uploadingField, setUploadingField] = useState('');

  const handleImageUpload = async (file, onUploaded, fieldKey) => {
    if (!file) return;
    setUploadingField(fieldKey);
    try {
      const url = await uploadImageToServer(file);
      onUploaded(url);
      toast.success('Image uploaded to Cloudinary');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Image upload failed');
    } finally {
      setUploadingField('');
    }
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [pRes, cRes, bRes] = await Promise.all([
        api.get('/products', { params: { limit: 50, includeInactive: 'true' } }),
        api.get('/categories'),
        api.get('/brands'),
      ]);
      setProducts(pRes.data.products || []);
      setCategories(cRes.data.categories || []);
      setBrands(bRes.data.brands || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...BLANK_PRODUCT,
      category: categories[0]?._id || '',
      brand: brands[0]?._id || '',
    });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      sku: p.sku,
      brand: p.brand?._id || p.brand,
      category: p.category?._id || p.category,
      subCategory: p.subCategory || '',
      shortDescription: p.shortDescription,
      description: p.description,
      price: p.price,
      originalPrice: p.originalPrice,
      stock: p.stock,
      imageUrl: p.images?.[0]?.url || '',
      extraImages: p.images?.slice(1) || [],
      colors:
        p.colors?.length > 0
          ? p.colors.map((c) => ({
              name: c.name,
              hex: c.hex,
              image: c.image || '',
              imagesText: (c.images?.length ? c.images : c.image ? [c.image] : []).join(', '),
            }))
          : [{ name: 'Obsidian Black', hex: '#171717', image: '', imagesText: '' }],
      sizesText: (p.sizes || []).join(', '),
      isTrending: p.isTrending,
      isNewArrival: p.isNewArrival,
      isBestSeller: p.isBestSeller,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name,
      sku: form.sku,
      brand: form.brand,
      category: form.category,
      subCategory: form.subCategory,
      shortDescription: form.shortDescription,
      description: form.description,
      price: Number(form.price),
      originalPrice: Number(form.originalPrice || form.price),
      stock: Number(form.stock),
      images: form.imageUrl
        ? [{ url: form.imageUrl, alt: form.name }, ...(form.extraImages || [])]
        : form.extraImages || [],
      colors: (form.colors || [])
        .filter((c) => c.name.trim())
        .map((c) => {
          const imgs = (c.imagesText || c.image || '')
            .split(',')
            .map((u) => u.trim())
            .filter(Boolean);
          return {
            name: c.name.trim(),
            hex: c.hex || '#171717',
            image: imgs[0] || '',
            images: imgs,
          };
        }),
      sizes: form.sizesText
        ? form.sizesText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
      isTrending: form.isTrending,
      isNewArrival: form.isNewArrival,
      isBestSeller: form.isBestSeller,
    };

    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        toast.success('Product updated');
      } else {
        await api.post('/products', payload);
        toast.success('Product created');
      }
      setModalOpen(false);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product deleted');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  const handleQuickStock = async (product, delta) => {
    const nextStock = Math.max(0, product.stock + delta);
    await api.put(`/products/${product._id}`, { stock: nextStock });
    setProducts((prev) =>
      prev.map((p) => (p._id === product._id ? { ...p, stock: nextStock } : p))
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#171717]">
            Products &amp; Inventory ({products.length})
          </h1>
          <p className="text-sm text-[#777777]">Add, edit, or adjust live stock levels.</p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus size={16} /> Add Product
        </button>
      </div>

      {loading ? (
        <LoadingSkeleton count={4} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E8E5E2] bg-white">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E8E5E2] bg-[#FFF8F3] text-xs uppercase text-[#777777]">
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E5E2]">
              {products.map((p) => (
                <tr key={p._id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.images?.[0]?.url}
                        alt={p.name}
                        onError={handleImageError}
                        className="h-11 w-11 rounded-lg bg-[#FFF8F3] object-cover"
                      />
                      <div>
                        <p className="font-bold text-[#171717]">{p.name}</p>
                        <p className="text-xs text-[#777777]">{p.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#303030]">{p.category?.name}</td>
                  <td className="px-4 py-3 font-bold text-[#171717]">
                    {formatCurrency(p.price)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleQuickStock(p, -1)}
                        className="h-6 w-6 rounded border border-[#E8E5E2] text-xs font-bold hover:border-[#F45B18]"
                      >
                        -
                      </button>
                      <span className="min-w-[2rem] text-center font-bold">{p.stock}</span>
                      <button
                        type="button"
                        onClick={() => handleQuickStock(p, 1)}
                        className="h-6 w-6 rounded border border-[#E8E5E2] text-xs font-bold hover:border-[#F45B18]"
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="rounded-lg p-2 text-[#303030] hover:bg-[#FFF8F3] hover:text-[#F45B18]"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p._id)}
                        className="rounded-lg p-2 text-[#777777] hover:bg-[#FFF8F3] hover:text-[#F45B18]"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Product' : 'Create Product'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold">Product Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">SKU</label>
              <input
                type="text"
                required
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input-field"
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Brand</label>
              <select
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                className="input-field"
              >
                {brands.map((b) => (
                  <option key={b._id} value={b._id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold">Selling Price (₹)</label>
              <input
                type="number"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Original Price (₹)</label>
              <input
                type="number"
                required
                value={form.originalPrice}
                onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Stock</label>
              <input
                type="number"
                required
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold">Product Main Image</label>
            <div className="flex items-center gap-3 rounded-xl border border-[#E8E5E2] bg-[#FFF8F3] p-3">
              {form.imageUrl ? (
                <img
                  src={form.imageUrl}
                  alt={form.name || 'Product preview'}
                  onError={handleImageError}
                  className="h-14 w-14 shrink-0 rounded-lg border border-[#E8E5E2] bg-white object-cover"
                />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-dashed border-[#E8E5E2] bg-white text-[10px] font-semibold text-[#777777]">
                  No Image
                </div>
              )}
              <div className="min-w-0 flex-1 space-y-1.5">
                <label className="btn-secondary inline-flex cursor-pointer px-3 py-1.5 text-xs">
                  <Upload size={14} />
                  <span>{uploadingField === 'main' ? 'Uploading to Cloudinary...' : 'Upload Image'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={Boolean(uploadingField)}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      handleImageUpload(
                        file,
                        (url) => setForm((prev) => ({ ...prev, imageUrl: url })),
                        'main'
                      );
                    }}
                  />
                </label>
                {form.imageUrl?.includes('res.cloudinary.com') && (
                  <p className="text-[11px] font-semibold text-[#F45B18]">
                    Uploaded to Cloudinary ✓ (auto-saves to MongoDB)
                  </p>
                )}
              </div>
            </div>
            <input
              type="text"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              placeholder="Or paste external image URL (optional)"
              className="input-field mt-2 text-xs"
            />
          </div>

          {/* Color Variants */}
          <div className="rounded-xl border border-[#E8E5E2] bg-[#FFF8F3] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[#171717]">Color Variants</label>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    colors: [
                      ...(form.colors || []),
                      { name: '', hex: '#F45B18', image: '', imagesText: '' },
                    ],
                  })
                }
                className="text-xs font-bold text-[#F45B18] hover:underline"
              >
                + Add Color
              </button>
            </div>
            {(form.colors || []).map((c, idx) => (
              <div key={idx} className="grid grid-cols-12 items-center gap-2">
                <input
                  type="text"
                  placeholder="Color Name (e.g. Espresso)"
                  value={c.name}
                  onChange={(e) => {
                    const next = [...form.colors];
                    next[idx] = { ...next[idx], name: e.target.value };
                    setForm({ ...form, colors: next });
                  }}
                  className="input-field col-span-5 py-1.5 text-xs"
                />
                <input
                  type="color"
                  value={c.hex}
                  onChange={(e) => {
                    const next = [...form.colors];
                    next[idx] = { ...next[idx], hex: e.target.value };
                    setForm({ ...form, colors: next });
                  }}
                  className="col-span-2 h-8 w-full cursor-pointer rounded border border-[#E8E5E2] bg-white p-0.5"
                />
                <div className="col-span-4 flex items-center gap-1">
                  <input
                    type="text"
                    placeholder="Angle URLs (comma separated)"
                    value={c.imagesText || ''}
                    onChange={(e) => {
                      const next = [...form.colors];
                      next[idx] = { ...next[idx], imagesText: e.target.value };
                      setForm({ ...form, colors: next });
                    }}
                    className="input-field min-w-0 flex-1 py-1.5 text-xs"
                  />
                  <label
                    title="Upload angle image to Cloudinary"
                    className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E8E5E2] bg-white text-[#303030] hover:border-[#F45B18] hover:text-[#F45B18]"
                  >
                    <Upload size={13} />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={Boolean(uploadingField)}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        handleImageUpload(
                          file,
                          (url) =>
                            setForm((prev) => {
                              const next = [...prev.colors];
                              const existing = (next[idx]?.imagesText || '').trim();
                              next[idx] = {
                                ...next[idx],
                                imagesText: existing ? `${existing}, ${url}` : url,
                              };
                              return { ...prev, colors: next };
                            }),
                          `color-${idx}`
                        );
                      }}
                    />
                  </label>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      colors: form.colors.filter((_, i) => i !== idx),
                    })
                  }
                  className="col-span-1 text-center text-xs font-bold text-[#777777] hover:text-[#F45B18]"
                >
                  ×
                </button>
              </div>
            ))}
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold">Sizes / Variants (comma separated)</label>
            <input
              type="text"
              value={form.sizesText}
              onChange={(e) => setForm({ ...form, sizesText: e.target.value })}
              placeholder="S, M, L, XL or UK 7, UK 8, UK 9"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold">Short Description</label>
            <input
              type="text"
              required
              value={form.shortDescription}
              onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold">Full Description</label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="flex flex-wrap gap-5 text-xs font-semibold">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isTrending}
                onChange={(e) => setForm({ ...form, isTrending: e.target.checked })}
                className="accent-[#F45B18]"
              />
              Trending
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isNewArrival}
                onChange={(e) => setForm({ ...form, isNewArrival: e.target.checked })}
                className="accent-[#F45B18]"
              />
              New Arrival
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isBestSeller}
                onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })}
                className="accent-[#F45B18]"
              />
              Best Seller
            </label>
          </div>

          <button type="submit" className="btn-primary w-full">
            {editingId ? 'Save Product Changes' : 'Create Product'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
