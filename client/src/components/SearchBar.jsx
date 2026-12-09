import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import api from '../services/api';
import { addRecentSearch, getRecentSearches } from '../utils/format';
import SearchSuggestions from './SearchSuggestions';

export default function SearchBar({ className = '' }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [suggestions, setSuggestions] = useState({ products: [], categories: [] });
  const [recentSearches, setRecentSearches] = useState(getRecentSearches());
  const wrapperRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get('/products/search/suggestions', {
          params: { q: query },
        });
        setSuggestions(data);
      } catch {
        // ignore suggestion fetch errors
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [query, open]);

  const submitSearch = (searchTerm) => {
    const clean = String(searchTerm ?? query).trim();
    if (!clean) return;
    addRecentSearch(clean);
    setRecentSearches(getRecentSearches());
    setOpen(false);
    navigate(`/search?q=${encodeURIComponent(clean)}`);
  };

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitSearch();
        }}
        className="flex h-10 items-center overflow-hidden rounded-full border border-[#E8E5E2] bg-[#FFF8F3]/70 pl-3 pr-1 transition-all focus-within:border-[#F45B18] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#F45B18]/10 sm:h-11 sm:pl-4 sm:pr-1.5"
      >
        <Search size={16} className="shrink-0 text-[#777777]" />
        <input
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder="Search products, brands & more..."
          className="w-full min-w-0 bg-transparent px-2.5 text-[13px] text-[#171717] placeholder-[#777777] focus:outline-none sm:px-3 sm:text-sm"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="mr-1 rounded-full p-1 text-[#777777] hover:bg-[#FCE8DC] hover:text-[#171717]"
          >
            <X size={14} />
          </button>
        )}
        <button
          type="submit"
          className="h-8 shrink-0 rounded-full bg-[#F45B18] px-3.5 text-xs font-bold text-white transition hover:bg-[#D9480F] sm:px-5"
        >
          Search
        </button>
      </form>

      {open && (
        <SearchSuggestions
          query={query}
          suggestions={suggestions}
          recentSearches={recentSearches}
          onSelectQuery={(term) => {
            setQuery(term);
            submitSearch(term);
          }}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}
