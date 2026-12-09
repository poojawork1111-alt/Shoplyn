import { useEffect, useMemo, useState } from 'react';
import { ZoomIn } from 'lucide-react';
import { handleImageError } from '../utils/format';

const STUDIO_VIEWS = [
  { label: 'Full View', transform: 'none', origin: '50% 50%' },
  { label: 'Side Detail', transform: 'scale(1.45)', origin: '25% 58%' },
  { label: 'Close-Up', transform: 'scale(1.6)', origin: '72% 45%' },
];

export default function ProductGallery({
  images = [],
  name = '',
  selectedColor = null,
}) {
  const safeImages = useMemo(() => {
    let base = [];
    if (selectedColor?.images?.length > 1) {
      return selectedColor.images.map((url, idx) => ({
        url,
        alt: `${name} — ${selectedColor.name} view ${idx + 1}`,
        transform: 'none',
        origin: '50% 50%',
      }));
    }

    const singleUrl =
      selectedColor?.images?.[0] ||
      selectedColor?.image ||
      images?.[0]?.url ||
      '';

    if (images.length > 1 && !selectedColor?.image && !selectedColor?.images?.length) {
      base = images.map((img) => ({
        ...img,
        transform: 'none',
        origin: '50% 50%',
      }));
      return base;
    }

    // Create 3 consistent studio views (Full, Detail, Close-Up) of the EXACT same product & color
    return STUDIO_VIEWS.map((view, idx) => ({
      url: singleUrl,
      alt: `${name}${selectedColor?.name ? ` — ${selectedColor.name}` : ''} (${view.label})`,
      transform: view.transform,
      origin: view.origin,
      key: `${singleUrl}-${idx}`,
    }));
  }, [images, name, selectedColor]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });

  useEffect(() => {
    setActiveIdx(0);
  }, [selectedColor?.name, name]);

  const handleMouseMove = (e) => {
    if (!zoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setOrigin({ x, y });
  };

  const activeSlide = safeImages[activeIdx] || safeImages[0];

  return (
    <div className="flex flex-col-reverse gap-4 lg:flex-row">
      {/* Thumbnails (same exact product/color, 3 consistent studio angles) */}
      <div className="flex gap-2.5 overflow-x-auto pb-1 lg:w-20 lg:flex-col lg:gap-3 lg:pb-0">
        {safeImages.map((img, idx) => (
          <button
            key={img.key || `${img.url}-${idx}`}
            type="button"
            onClick={() => setActiveIdx(idx)}
            className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 bg-[#FFF8F3] transition lg:h-20 lg:w-20 ${
              activeIdx === idx
                ? 'border-[#F45B18]'
                : 'border-[#E8E5E2] hover:border-[#171717]'
            }`}
          >
            <img
              src={img.url}
              alt={img.alt || `${name} ${idx + 1}`}
              onError={handleImageError}
              style={{
                transform: img.transform,
                transformOrigin: img.origin,
              }}
              className="h-full w-full object-cover"
            />
          </button>
        ))}
      </div>

      {/* Main Image with Zoom */}
      <div
        onMouseEnter={() => setZoomed(true)}
        onMouseLeave={() => setZoomed(false)}
        onMouseMove={handleMouseMove}
        className="relative aspect-[4/4.2] flex-1 overflow-hidden rounded-2xl border border-[#E8E5E2] bg-[#FFF8F3] cursor-zoom-in lg:aspect-[4/4.3]"
      >
        <img
          src={activeSlide?.url}
          alt={activeSlide?.alt || name}
          onError={handleImageError}
          style={
            zoomed
              ? {
                  transformOrigin: `${origin.x}% ${origin.y}%`,
                  transform: 'scale(1.65)',
                }
              : {
                  transformOrigin: activeSlide?.origin || '50% 50%',
                  transform: activeSlide?.transform || 'none',
                }
          }
          className="h-full w-full object-cover transition-transform duration-200"
        />

        {selectedColor?.name && (
          <span className="pointer-events-none absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full border border-[#E8E5E2] bg-white/95 px-3 py-1.5 text-xs font-bold text-[#171717] shadow-sm">
            <span
              className="h-3.5 w-3.5 rounded-full border border-[#E8E5E2]"
              style={{ backgroundColor: selectedColor.hex }}
            />
            {selectedColor.name}
          </span>
        )}

        <span className="pointer-events-none absolute bottom-4 right-4 hidden items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-[#171717] shadow-sm lg:inline-flex">
          <ZoomIn size={14} className="text-[#F45B18]" />
          Hover to Zoom
        </span>
      </div>
    </div>
  );
}
