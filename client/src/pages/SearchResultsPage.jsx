import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  Clock,
  SlidersHorizontal,
  LayoutGrid,
  List,
  ArrowUpRight,
  X,
} from 'lucide-react';
import { useSelector } from 'react-redux';
import api from '../services/api';
import Breadcrumb from '../components/Breadcrumb';
import ProductGrid from '../components/ProductGrid';
import FilterSidebar from '../components/FilterSidebar';
import LoadingSkeleton from '../components/LoadingSkeleton';
import Drawer from '../components/Drawer';
import { addRecentSearch, getRecentSearches } from '../utils/format';
import { useStoreSync } from '../hooks/useStoreSync';

const QUICK_KEYWORDS = ['Headphones', 'Watch', 'Trench', 'Lamp', 'Serum', 'Sneakers'];

export default function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const { categories, brands } = useSelector((s) => s.catalog);

  const [products, setProducts] = useState([]);
  const [suggestedProducts, setSuggestedProducts] = useState([]);
  const [matchingCategories, setMatchingCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('grid');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState(getRecentSearches());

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
    sort: searchParams.get('sort') || 'popularity',
  };

  const loadSearch = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const cleanParams = Object.fromEntries(
        Object.entries({ q, ...filters, limit: 24 }).filter(([, v]) => v !== '')
      );
      const [prodRes, sugRes] = await Promise.all([
        api.get('/products', { params: cleanParams }),
        api.get('/products/search/suggestions', { params: { q } }),
      ]);

      const list = prodRes.data.products || [];
      setProducts(list);
      setMatchingCategories(sugRes.data.categories || []);

      if (list.length === 0) {
        const fallback = await api.get('/products', {
          params: { trending: 'true', limit: 4 },
        });
        setSuggestedProducts(fallback.data.products || []);
      }
    } catch {
      if (!silent) setProducts([]);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    setRecentSearches(getRecentSearches());
    loadSearch();
  }, [searchParams]);

  useStoreSync(() => {
    loadSearch(true);
  });

  const updateFilters = (patch) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([k, v]) => {
      if (!v) next.delete(k);
      else next.set(k, v);
    });
    setSearchParams(next);
  };

  const applySearchTerm = (term) => {
    addRecentSearch(term);
    setRecentSearches(getRecentSearches());
    setSearchParams({ q: term });
  };

  const clearRecent = () => {
    localStorage.removeItem('shoplyn_recent_searches');
    setRecentSearches([]);
  };

  return (
    <div className="shoplyn-container py-4 sm:py-6">
      <Breadcrumb items={[{ label: q ? `Search: "${q}"` : 'Search' }]} />

      {/* Crisp Editorial Search Header */}
      <div className="mb-4 border-b border-[#E8E5E2] pb-4 sm:mb-5 sm:pb-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#F45B18]">
              Search Catalog
            </p>
            <div className="mt-1 flex flex-wrap items-baseline gap-3">
              <h1 className="text-2xl font-extrabold tracking-tight text-[#171717] sm:text-3xl">
                {q ? `Results for “${q}”` : 'Discover Shoplyn'}
              </h1>
              <span className="rounded-full bg-[#FFF8F3] border border-[#E8E5E2] px-3 py-0.5 text-xs font-semibold text-[#777777]">
                {products.length} {products.length === 1 ? 'item' : 'items'}
              </span>
            </div>
          </div>

          {/* Sort & View Controls */}
          <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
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
              aria-label="Sort search results"
              className="h-10 flex-1 rounded-xl border border-[#E8E5E2] bg-white px-3.5 text-xs font-semibold text-[#171717] transition hover:border-[#F45B18] focus:border-[#F45B18] focus:outline-none sm:flex-none"
            >
              <option value="popularity">Sort: Relevance</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="newest">Newest First</option>
              <option value="rating">Highest Rated</option>
            </select>

            <div className="flex h-10 overflow-hidden rounded-xl border border-[#E8E5E2] bg-white">
              <button
                type="button"
                onClick={() => setView('grid')}
                aria-label="Grid view"
                className={`px-3 transition ${
                  view === 'grid'
                    ? 'bg-[#F45B18] text-white'
                    : 'text-[#303030] hover:bg-[#FFF8F3]'
                }`}
              >
                <LayoutGrid size={15} />
              </button>
              <button
                type="button"
                onClick={() => setView('list')}
                aria-label="List view"
                className={`px-3 transition ${
                  view === 'list'
                    ? 'bg-[#F45B18] text-white'
                    : 'text-[#303030] hover:bg-[#FFF8F3]'
                }`}
              >
                <List size={15} />
              </button>
            </div>
          </div>
        </div>

        {/* Compact Chips Row */}
        {(matchingCategories.length > 0 || recentSearches.length > 0) && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {matchingCategories.map((cat) => (
              <Link
                key={cat._id}
                to={`/category/${cat.slug}`}
                className="inline-flex items-center gap-1 rounded-full bg-[#FCE8DC] px-3 py-1 text-xs font-bold text-[#F45B18] transition hover:bg-[#F45B18] hover:text-white"
              >
                <span>{cat.name}</span>
                <ArrowUpRight size={12} />
              </Link>
            ))}

            {recentSearches.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
                  Recent:
                </span>
                {recentSearches.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => applySearchTerm(term)}
                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition ${
                      term.toLowerCase() === q.toLowerCase()
                        ? 'border-[#F45B18] bg-[#FFF8F3] text-[#F45B18]'
                        : 'border-[#E8E5E2] bg-white text-[#303030] hover:border-[#F45B18] hover:text-[#F45B18]'
                    }`}
                  >
                    <Clock size={11} />
                    {term}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={clearRecent}
                  title="Clear recent searches"
                  className="inline-flex items-center gap-0.5 rounded-full px-2 py-1 text-[11px] font-medium text-[#777777] hover:text-[#F45B18]"
                >
                  <X size={11} /> Clear
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="hidden lg:col-span-3 lg:block">
          <FilterSidebar
            filters={filters}
            categories={categories}
            brands={brands}
            onFilterChange={updateFilters}
            onClearAll={() => setSearchParams(q ? { q } : {})}
          />
        </div>

        <div className="lg:col-span-9">
          {loading ? (
            <LoadingSkeleton count={8} />
          ) : products.length === 0 ? (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[#E8E5E2] bg-[#FFF8F3] px-4 py-8 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FCE8DC] text-[#F45B18]">
                  <Search size={24} />
                </div>
                <h2 className="text-xl font-extrabold text-[#171717]">
                  No matches found for &ldquo;{q}&rdquo;
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#777777]">
                  Try another keyword or jump straight into our most searched collections below.
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                  {QUICK_KEYWORDS.map((kw) => (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => applySearchTerm(kw)}
                      className="rounded-full border border-[#E8E5E2] bg-white px-4 py-1.5 text-xs font-semibold text-[#171717] transition hover:border-[#F45B18] hover:bg-[#FCE8DC] hover:text-[#F45B18]"
                    >
                      {kw}
                    </button>
                  ))}
                </div>

                <div className="mt-6">
                  <Link to="/products" className="btn-primary px-6 py-2.5 text-xs">
                    Browse Full Catalog
                  </Link>
                </div>
              </div>

              {suggestedProducts.length > 0 && (
                <div>
                  <h3 className="mb-5 text-lg font-extrabold text-[#171717]">
                    Trending Picks You May Like
                  </h3>
                  <ProductGrid products={suggestedProducts} columns={4} />
                </div>
              )}
            </div>
          ) : (
            <ProductGrid products={products} view={view} columns={4} />
          )}
        </div>
      </div>

      <Drawer
        isOpen={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        title="Filter Search Results"
        side="left"
      >
        <FilterSidebar
          filters={filters}
          categories={categories}
          brands={brands}
          onFilterChange={updateFilters}
          onClearAll={() => {
            setSearchParams(q ? { q } : {});
            setMobileFilterOpen(false);
          }}
        />
      </Drawer>
    </div>
  );
}
