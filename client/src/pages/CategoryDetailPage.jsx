import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api';
import Breadcrumb from '../components/Breadcrumb';
import ProductGrid from '../components/ProductGrid';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import { handleImageError } from '../utils/format';
import { useStoreSync } from '../hooks/useStoreSync';

export default function CategoryDetailPage() {
  const { slug, subCategory } = useParams();
  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCategory = async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const endpoint = subCategory
        ? `/categories/${slug}/${subCategory}`
        : `/categories/${slug}`;
      const { data } = await api.get(endpoint);
      setCategory(data.category);
      setProducts(data.products || []);
    } catch (err) {
      if (!silent) setError(err.response?.data?.message || 'Category not found');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadCategory();
  }, [slug, subCategory]);

  useStoreSync(() => {
    loadCategory(true);
  });

  if (loading) return <LoadingSkeleton type="page" />;
  if (error || !category) {
    return (
      <div className="shoplyn-container py-6">
        <ErrorState title="Category unavailable" message={error} />
      </div>
    );
  }

  const activeSubObj = category.subcategories?.find((s) => s.slug === subCategory);

  const breadcrumbItems = [
    { label: 'Categories', to: '/categories' },
    { label: category.name, to: `/category/${category.slug}` },
    ...(activeSubObj ? [{ label: activeSubObj.name }] : []),
  ];

  return (
    <div className="shoplyn-container py-4 sm:py-6">
      <Breadcrumb items={breadcrumbItems} />

      {/* Category Banner */}
      <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-[#E8E5E2] bg-[#FFF8F3] sm:rounded-3xl lg:grid-cols-12">
        <div className="flex flex-col justify-center p-5 sm:p-7 lg:col-span-7">
          <span className="inline-flex w-fit rounded-full bg-[#FCE8DC] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#F45B18]">
            {category.name}
          </span>
          <h1 className="mt-3 text-3xl font-extrabold text-[#171717] sm:text-4xl">
            {activeSubObj ? activeSubObj.name : category.name}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#303030]">
            {activeSubObj?.description || category.description}
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              to={`/category/${category.slug}`}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                !subCategory
                  ? 'bg-[#F45B18] text-white'
                  : 'border border-[#E8E5E2] bg-white text-[#171717] hover:border-[#F45B18]'
              }`}
            >
              All {category.name}
            </Link>
            {category.subcategories?.map((sub) => (
              <Link
                key={sub.slug}
                to={`/category/${category.slug}/${sub.slug}`}
                className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                  subCategory === sub.slug
                    ? 'bg-[#F45B18] text-white'
                    : 'border border-[#E8E5E2] bg-white text-[#171717] hover:border-[#F45B18]'
                }`}
              >
                {sub.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="h-64 lg:col-span-5 lg:h-80">
          <img
            src={activeSubObj?.image || category.bannerImage || category.image}
            alt={category.name}
            onError={handleImageError}
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      {/* Subcategory Cards */}
      {!subCategory && category.subcategories?.length > 0 && (
        <div className="mt-6">
          <h2 className="mb-3.5 text-xl font-bold text-[#171717]">
            Explore {category.name} Subcategories
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {category.subcategories.map((sub) => (
              <Link
                key={sub.slug}
                to={`/category/${category.slug}/${sub.slug}`}
                className="group flex items-center gap-4 rounded-2xl border border-[#E8E5E2] bg-white p-4 transition hover:border-[#F45B18] hover:bg-[#FFF8F3]"
              >
                <img
                  src={sub.image || category.image}
                  alt={sub.name}
                  onError={handleImageError}
                  className="h-16 w-16 rounded-xl object-cover bg-[#FCE8DC]"
                />
                <div>
                  <h3 className="font-bold text-[#171717] group-hover:text-[#F45B18]">
                    {sub.name}
                  </h3>
                  <p className="text-xs text-[#777777]">{sub.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Featured Category Products */}
      <div className="mt-7">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#171717]">
            Featured Products ({products.length})
          </h2>
          <Link
            to={`/products?category=${category.slug}`}
            className="text-sm font-bold text-[#F45B18] hover:underline"
          >
            Filter in Catalog →
          </Link>
        </div>

        {products.length > 0 ? (
          <ProductGrid products={products} />
        ) : (
          <EmptyState
            title="No products in this subcategory yet"
            description="Browse all products in this category or explore our full catalog."
            actionLabel={`All ${category.name}`}
            actionTo={`/category/${category.slug}`}
          />
        )}
      </div>
    </div>
  );
}
