import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { uploadImageToServer } from '../../services/api';
import Modal from '../../components/Modal';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import { handleImageError } from '../../utils/format';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', image: '', isFeatured: true });
  const [uploading, setUploading] = useState(false);

  const handleCategoryUpload = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToServer(file);
      setForm((prev) => ({ ...prev, image: url }));
      toast.success('Image uploaded to Cloudinary');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/categories?includeInactive=true');
      setCategories(data.categories || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    setEditingId(null);
    setForm({ name: '', description: '', image: '', isFeatured: true });
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditingId(c._id);
    setForm({
      name: c.name,
      description: c.description || '',
      image: c.image || '',
      isFeatured: c.isFeatured,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, form);
        toast.success('Category updated');
      } else {
        await api.post('/categories', form);
        toast.success('Category created');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save category');
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/categories/${id}`);
    toast.success('Category deleted');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#171717]">Categories</h1>
          <p className="text-sm text-[#777777]">Organize storefront departments &amp; banners.</p>
        </div>
        <button type="button" onClick={openNew} className="btn-primary">
          <Plus size={16} /> Add Category
        </button>
      </div>

      {loading ? (
        <LoadingSkeleton count={4} />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <div
              key={c._id}
              className="flex items-center justify-between rounded-2xl border border-[#E8E5E2] bg-white p-4"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <img
                  src={c.image}
                  alt={c.name}
                  onError={handleImageError}
                  className="h-14 w-14 rounded-xl bg-[#FFF8F3] object-cover shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="truncate font-bold text-[#171717]">{c.name}</h3>
                  <p className="truncate text-xs text-[#777777]">{c.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(c)}
                  className="rounded-lg p-2 text-[#303030] hover:bg-[#FFF8F3] hover:text-[#F45B18]"
                >
                  <Pencil size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(c._id)}
                  className="rounded-lg p-2 text-[#777777] hover:bg-[#FFF8F3] hover:text-[#F45B18]"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Category' : 'New Category'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold">Category Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold">Category Image</label>
            <div className="flex items-center gap-3 rounded-xl border border-[#E8E5E2] bg-[#FFF8F3] p-3">
              {form.image ? (
                <img
                  src={form.image}
                  alt={form.name || 'Category preview'}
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
                  <span>{uploading ? 'Uploading to Cloudinary...' : 'Upload Image'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploading}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      handleCategoryUpload(file);
                    }}
                  />
                </label>
                {form.image?.includes('res.cloudinary.com') && (
                  <p className="text-[11px] font-semibold text-[#F45B18]">
                    Uploaded to Cloudinary ✓ (auto-saves to MongoDB)
                  </p>
                )}
              </div>
            </div>
            <input
              type="text"
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              placeholder="Or paste external image URL (optional)"
              className="input-field mt-2 text-xs"
            />
          </div>
          <button type="submit" className="btn-primary w-full">
            Save Category
          </button>
        </form>
      </Modal>
    </div>
  );
}
