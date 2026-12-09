import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { LayoutGrid, List, SlidersHorizontal } from 'lucide-react';
import api from '../services/api';
import Breadcrumb from '../components/Breadcrumb';
import FilterSidebar from '../components/FilterSidebar';
import ProductGrid from '../components/ProductGrid';
import Pagination from '../components/Pagination';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import Drawer from '../components/Drawer';
import { useStoreSync } from '../hooks/useStoreSync';

const SORT_OPTIONS = [
  { value: 'popularity', label: 'Popularity' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest First' },
  { value: 'rating', label: 'Highest Rated' },
];

export default function ProductListingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories, brands } = useSelector((s) => s.catalog);

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('grid');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const filters = {
    category: searchParams.get('category') || '',
    brand: searchParams.get('brand') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    rating: searchParams.get('rating') || '',
    color: searchParams.get('color') || '',
    size: searchParams.get('size') || '',
    discount: searchParams.get('discount') || '',
    inStock: searchParams.get('inStock') || '',
    trending: searchParams.get('trending') || '',
    newArrival: searchParams.get('newArrival') || '',
    bestSeller: searchParams.get('bestSeller') || '',
    deals: searchParams.get('deals') || '',
    sort: searchParams.get('sort') || 'popularity',
    page: searchParams.get('page') || '1',
  };

  const loadProducts = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const cleanParams = Object.fromEntries(
        Object.entries({ ...filters, limit: 12 }).filter(([, v]) => v !== '')
      );
      const { data } = await api.get('/products', { params: cleanParams });
      setProducts(data.products || []);
      setPagination(data.pagination || { total: 0, page: 1, pages: 1 });
    } catch {
      if (!silent) setProducts([]);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [searchParams]);

  useStoreSync(() => {
    loadProducts(true);
  });

  const updateFilters = (patch) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([k, v]) => {
      if (v === '' || v === null || v === undefined) {
        next.delete(k);
      } else {
        next.set(k, v);
      }
    });
    if (!patch.page) next.set('page', '1');
    setSearchParams(next);
  };

  const clearAll = () => {
    setSearchParams({});
  };

  const pageHeading = filters.deals
    ? 'Curated Deals & Offers'
    : filters.newArrival
    ? 'New Arrivals'
    : filters.bestSeller
    ? 'Best Sellers'
    : filters.trending
    ? 'Trending Collection'
    : 'All Products';

  return (
    <div className="shoplyn-container py-4 sm:py-6">
      <Breadcrumb items={[{ label: pageHeading }]} />

      <div className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b border-[#E8E5E2] pb-4 sm:mb-5 sm:pb-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#171717] sm:text-3xl">
            {pageHeading}
          </h1>
          <p className="mt-1 text-xs text-[#777777] sm:text-sm">
            Showing {products.length} of {pagination.total} curated products
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto sm:gap-3">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="btn-secondary py-2 px-3.5 text-xs lg:hidden"
          >
            <SlidersHorizontal size={14} />
            Filters
          </button>

          <select
            value={filters.sort}
            onChange={(e) => updateFilters({ sort: e.target.value })}
            aria-label="Sort products"
            className="input-field flex-1 py-2 text-xs font-semibold sm:w-48 sm:flex-none"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                Sort: {opt.label}
              </option>
            ))}
          </select>

          <div className="flex overflow-hidden rounded-lg border border-[#E8E5E2]">
            <button
              type="button"
              onClick={() => setView('grid')}
              aria-label="Grid view"
              className={`p-2 transition ${
                view === 'grid'
                  ? 'bg-[#F45B18] text-white'
                  : 'bg-white text-[#303030] hover:bg-[#FFF8F3]'
              }`}
            >
              <LayoutGrid size={16} />
            </button>
            <button
              type="button"
              onClick={() => setView('list')}
              aria-label="List view"
              className={`p-2 transition ${
                view === 'list'
                  ? 'bg-[#F45B18] text-white'
                  : 'bg-white text-[#303030] hover:bg-[#FFF8F3]'
              }`}
            >
              <List size={16} />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="hidden lg:col-span-3 lg:block">
          <FilterSidebar
            filters={filters}
            categories={categories}
            brands={brands}
            onFilterChange={updateFilters}
            onClearAll={clearAll}
          />
        </div>

        <div className="lg:col-span-9">
          {loading ? (
            <LoadingSkeleton count={8} />
          ) : products.length === 0 ? (
            <EmptyState
              title="No matching products found"
              description="Try clearing a few filters or broadening your price range."
              actionLabel="Reset All Filters"
              onAction={clearAll}
            />
          ) : (
            <>
              <ProductGrid products={products} view={view} columns={4} />
              <Pagination
                page={pagination.page}
                pages={pagination.pages}
                onPageChange={(nextPage) => updateFilters({ page: String(nextPage) })}
              />
            </>
          )}
        </div>
      </div>

      <Drawer
        isOpen={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        title="Filter Products"
        side="left"
      >
        <FilterSidebar
          filters={filters}
          categories={categories}
          brands={brands}
          onFilterChange={(p) => {
            updateFilters(p);
          }}
          onClearAll={() => {
            clearAll();
            setMobileFilterOpen(false);
          }}
        />
      </Drawer>
    </div>
  );
}
