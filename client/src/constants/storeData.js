export const ANNOUNCEMENTS = [
  'Complimentary Express Delivery on orders above ₹999',
  '14-Day Hassle-Free Returns & Instant Refunds',
  '256-Bit Encrypted Checkout — UPI, Cards & COD Available',
  'Use Code WELCOME15 for 15% Off Your First Order',
];

export const HERO_SLIDES = [
  {
    id: 1,
    eyebrow: 'SEASON EDIT 2026',
    title: 'Curated Design for Elevated Everyday Living.',
    subtitle:
      'Discover precision acoustics, tailored natural-fiber silhouettes, and warm architectural home essentials.',
    badge: 'Up to 35% Off Launch Edit',
    ctaLabel: 'Shop Collection',
    ctaLink: '/products',
    secondaryLabel: 'Explore Categories',
    secondaryLink: '/categories',
    image: '/images/hero-edit.jpg',
  },
  {
    id: 2,
    eyebrow: 'NORDTEK FLAGSHIP AUDIO',
    title: 'Pure Studio Silence. Wireless Freedom.',
    subtitle:
      'Experience 42dB hybrid active noise cancellation and 45-hour battery endurance in brushed aluminum.',
    badge: 'Extra 10% Off — Code TECH10',
    ctaLabel: 'Shop Electronics',
    ctaLink: '/category/electronics',
    secondaryLabel: 'View Best Sellers',
    secondaryLink: '/products?bestSeller=true',
    image:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1400&q=85',
  },
  {
    id: 3,
    eyebrow: 'LUMINA HOME ATELIER',
    title: 'Tactile Lighting & Sculpted Ceramics.',
    subtitle:
      'Warm 2700K diffusers, solid ash seating, and mineral-glazed stoneware designed for serene spaces.',
    badge: 'New Home Arrivals',
    ctaLabel: 'Shop Home & Living',
    ctaLink: '/category/home-living',
    secondaryLabel: 'View Offers',
    secondaryLink: '/offers',
    image:
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1400&q=85',
  },
];

export const DELIVERY_CITIES = [
  { city: 'Pune', pin: '411001' },
  { city: 'Mumbai', pin: '400001' },
  { city: 'New Delhi', pin: '110001' },
  { city: 'Hyderabad', pin: '500081' },
  { city: 'Chennai', pin: '600001' },
];

export const MAIN_NAV_LINKS = [
  { label: 'All Categories', to: '/categories', hasMegaMenu: true },
  { label: 'Deals', to: '/products?deals=true' },
  { label: 'New Arrivals', to: '/products?newArrival=true' },
  { label: 'Best Sellers', to: '/products?bestSeller=true' },
  { label: 'Fashion', to: '/category/fashion' },
  { label: 'Electronics', to: '/category/electronics' },
  { label: 'Home & Living', to: '/category/home-living' },
  { label: 'Beauty', to: '/category/beauty' },
  { label: 'Sports', to: '/category/sports' },
  { label: 'Brands', to: '/products#brands' },
];
