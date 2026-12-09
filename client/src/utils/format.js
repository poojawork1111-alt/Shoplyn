export function formatCurrency(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function getDiscountPercentage(product) {
  if (!product) return 0;
  const price = Number(product.price || 0);
  const original = Number(product.originalPrice || 0);
  if (original > price && original > 0) {
    return Math.round(((original - price) / original) * 100);
  }
  return Number(product.discountPercentage || 0);
}

export function formatDate(dateVal) {
  if (!dateVal) return '—';
  return new Date(dateVal).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export const FALLBACK_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
      <rect width="800" height="800" fill="#FFF8F3"/>
      <rect x="60" y="60" width="680" height="680" rx="32" fill="#FCE8DC"/>
      <text x="400" y="390" font-family="sans-serif" font-size="42" font-weight="700" fill="#171717" text-anchor="middle">SHOPLYN</text>
      <text x="400" y="435" font-family="sans-serif" font-size="20" fill="#777777" text-anchor="middle">Curated Modern Commerce</text>
    </svg>`
  );

export function handleImageError(e) {
  if (e.currentTarget.src !== FALLBACK_IMAGE) {
    e.currentTarget.src = FALLBACK_IMAGE;
  }
}

export function getRecentlyViewed() {
  try {
    return JSON.parse(localStorage.getItem('shoplyn_recently_viewed') || '[]');
  } catch {
    return [];
  }
}

export function addRecentlyViewed(product) {
  if (!product?._id) return;
  try {
    const existing = getRecentlyViewed().filter((p) => p._id !== product._id);
    const entry = {
      _id: product._id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      originalPrice: product.originalPrice,
      discountPercentage: product.discountPercentage,
      images: product.images,
      rating: product.rating,
      numReviews: product.numReviews,
      brand: product.brand,
      stock: product.stock,
      colors: product.colors,
      sizes: product.sizes,
    };
    const next = [entry, ...existing].slice(0, 8);
    localStorage.setItem('shoplyn_recently_viewed', JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

export function getRecentSearches() {
  try {
    return JSON.parse(localStorage.getItem('shoplyn_recent_searches') || '[]');
  } catch {
    return [];
  }
}

export function addRecentSearch(term) {
  const clean = String(term || '').trim();
  if (!clean) return;
  try {
    const existing = getRecentSearches().filter(
      (s) => s.toLowerCase() !== clean.toLowerCase()
    );
    localStorage.setItem('shoplyn_recent_searches', JSON.stringify([clean, ...existing].slice(0, 6)));
  } catch {
    // ignore
  }
}
