import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Breadcrumb from '../components/Breadcrumb';
import CategoryCard from '../components/CategoryCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ErrorState from '../components/ErrorState';
import { useStoreSync } from '../hooks/useStoreSync';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCategories = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const { data } = await api.get('/categories');
      setCategories(data.categories || []);
    } catch (err) {
      if (!silent) setError(err.response?.data?.message || 'Failed to load categories');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  useStoreSync(() => {
    loadCategories(true);
  });

  if (loading) return <LoadingSkeleton type="page" />;
  if (error) return <div className="shoplyn-container py-6"><ErrorState message={error} /></div>;

  const popular = categories.filter((c) => c.isPopular);

  return (
    <div className="shoplyn-container py-4 sm:py-6">
      <Breadcrumb items={[{ label: 'All Categories' }]} />

      <div className="rounded-2xl border border-[#E8E5E2] bg-[#FCE8DC] p-5 sm:rounded-3xl sm:p-7">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F45B18]">
          Shoplyn Directory
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-[#171717] sm:text-4xl">
          Explore Every Department
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#303030]">
          Browse thoughtfully organized collections spanning apparel, acoustics, modern living,
          skincare, athletics, and travel carry.
        </p>
      </div>

      {popular.length > 0 && (
        <div className="mt-6">
          <h2 className="mb-3 text-lg font-bold text-[#171717]">Popular Departments</h2>
          <div className="flex flex-wrap gap-2">
            {popular.map((cat) => (
              <Link
                key={cat._id}
                to={`/category/${cat.slug}`}
                className="rounded-full border border-[#E8E5E2] bg-[#FFF8F3] px-5 py-2 text-sm font-semibold text-[#171717] transition hover:border-[#F45B18] hover:bg-[#F45B18] hover:text-white"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {categories.map((cat) => (
          <CategoryCard key={cat._id} category={cat} />
        ))}
      </div>
    </div>
  );
}
