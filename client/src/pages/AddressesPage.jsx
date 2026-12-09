import { useEffect, useState } from 'react';
import { MapPin, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Breadcrumb from '../components/Breadcrumb';
import AddressCard from '../components/AddressCard';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton from '../components/LoadingSkeleton';

const INITIAL_FORM = {
  fullName: '',
  mobile: '',
  pinCode: '',
  addressLine: '',
  landmark: '',
  city: '',
  state: '',
  addressType: 'Home',
  isDefault: false,
};

export default function AddressesPage() {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);

  const loadAddresses = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/addresses');
      setAddresses(data.addresses || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const openNew = () => {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setModalOpen(true);
  };

  const openEdit = (addr) => {
    setEditingId(addr._id);
    setForm({
      fullName: addr.fullName,
      mobile: addr.mobile,
      pinCode: addr.pinCode,
      addressLine: addr.addressLine,
      landmark: addr.landmark || '',
      city: addr.city,
      state: addr.state,
      addressType: addr.addressType || 'Home',
      isDefault: addr.isDefault,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/addresses/${editingId}`, form);
        toast.success('Address updated');
      } else {
        await api.post('/addresses', form);
        toast.success('Address added');
      }
      setModalOpen(false);
      loadAddresses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save address');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/addresses/${id}`);
      toast.success('Address removed');
      loadAddresses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  const handleSetDefault = async (id) => {
    await api.patch(`/addresses/${id}/default`);
    toast.success('Default address updated');
    loadAddresses();
  };

  return (
    <div className="shoplyn-container py-4 sm:py-6">
      <Breadcrumb items={[{ label: 'Profile', to: '/profile' }, { label: 'Saved Addresses' }]} />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-[#171717]">Address Management</h1>
          <p className="mt-1 text-sm text-[#777777]">
            Manage your Home and Office delivery addresses for seamless checkout.
          </p>
        </div>
        <button type="button" onClick={openNew} className="btn-primary">
          <Plus size={16} /> Add New Address
        </button>
      </div>

      {loading ? (
        <LoadingSkeleton count={4} />
      ) : addresses.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="No Saved Addresses"
          description="Save an address now for one-click checkout."
          actionLabel="Add Address"
          onAction={openNew}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {addresses.map((addr) => (
            <AddressCard
              key={addr._id}
              address={addr}
              onEdit={openEdit}
              onDelete={handleDelete}
              onSetDefault={handleSetDefault}
            />
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Address' : 'Add New Address'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#303030]">Full Name</label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#303030]">Mobile</label>
              <input
                type="text"
                required
                maxLength={10}
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#303030]">Address Line</label>
            <input
              type="text"
              required
              value={form.addressLine}
              onChange={(e) => setForm({ ...form, addressLine: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#303030]">Landmark</label>
              <input
                type="text"
                value={form.landmark}
                onChange={(e) => setForm({ ...form, landmark: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#303030]">PIN Code</label>
              <input
                type="text"
                required
                maxLength={6}
                value={form.pinCode}
                onChange={(e) => setForm({ ...form, pinCode: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#303030]">City</label>
              <input
                type="text"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#303030]">State</label>
              <input
                type="text"
                required
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div className="flex gap-2">
              {['Home', 'Office', 'Other'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setForm({ ...form, addressType: t })}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                    form.addressType === t
                      ? 'bg-[#F45B18] text-white'
                      : 'border border-[#E8E5E2] text-[#303030]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={form.isDefault}
                onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
                className="accent-[#F45B18]"
              />
              Default
            </label>
          </div>

          <button type="submit" className="btn-primary w-full">
            Save Address
          </button>
        </form>
      </Modal>
    </div>
  );
}
