import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Modal from '../../components/Modal';
import LoadingSkeleton from '../../components/LoadingSkeleton';

export default function AdminBrandsPage() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', tagline: '', description: '', isFeatured: true });

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/brands?includeInactive=true');
      setBrands(data.brands || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/brands/${editingId}`, form);
        toast.success('Brand updated');
      } else {
        await api.post('/brands', form);
        toast.success('Brand created');
      }
      setOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to save brand');
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/brands/${id}`);
    toast.success('Brand deleted');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#171717]">Partner Brands</h1>
          <p className="text-sm text-[#777777]">Manage featured studios and brand labels.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setForm({ name: '', tagline: '', description: '', isFeatured: true });
            setOpen(true);
          }}
          className="btn-primary"
        >
          <Plus size={16} /> Add Brand
        </button>
      </div>

      {loading ? (
        <LoadingSkeleton count={4} />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {brands.map((b) => (
            <div
              key={b._id}
              className="flex items-center justify-between rounded-2xl border border-[#E8E5E2] bg-white p-5"
            >
              <div>
                <h3 className="font-bold text-[#171717]">{b.name}</h3>
                <p className="text-xs font-semibold text-[#F45B18]">{b.tagline}</p>
                <p className="mt-1 text-xs text-[#777777]">{b.description}</p>
              </div>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(b._id);
                    setForm({
                      name: b.name,
                      tagline: b.tagline || '',
                      description: b.description || '',
                      isFeatured: b.isFeatured,
                    });
                    setOpen(true);
                  }}
                  className="rounded-lg p-2 text-[#303030] hover:bg-[#FFF8F3] hover:text-[#F45B18]"
                >
                  <Pencil size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(b._id)}
                  className="rounded-lg p-2 text-[#777777] hover:bg-[#FFF8F3] hover:text-[#F45B18]"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={open} onClose={() => setOpen(false)} title={editingId ? 'Edit Brand' : 'New Brand'}>
        <form onSubmit={handleSave} className="space-y-4">
          <input
            type="text"
            required
            placeholder="Brand Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Tagline"
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className="input-field"
          />
          <textarea
            rows={2}
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="input-field"
          />
          <button type="submit" className="btn-primary w-full">
            Save Brand
          </button>
        </form>
      </Modal>
    </div>
  );
}
