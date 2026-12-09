import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ProductCard from './ProductCard';

export default function ProductCarousel({ products = [], idPrefix = 'carousel' }) {
  if (!products.length) return null;

  return (
    <div className="relative w-full max-w-full">
      <Swiper
        modules={[Navigation]}
        navigation={{
          prevEl: `.${idPrefix}-prev`,
          nextEl: `.${idPrefix}-next`,
        }}
        spaceBetween={10}
        slidesPerView={2}
        className="w-full overflow-hidden"
        breakpoints={{
          640: { slidesPerView: 2, spaceBetween: 20 },
          1024: { slidesPerView: 3, spaceBetween: 24 },
          1280: { slidesPerView: 4, spaceBetween: 24 },
        }}
      >
        {products.map((product) => (
          <SwiperSlide key={product._id} className="h-auto">
            <ProductCard product={product} />
          </SwiperSlide>
        ))}
      </Swiper>

      <button
        type="button"
        className={`${idPrefix}-prev absolute left-1 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-[#E8E5E2] bg-white/95 text-[#171717] shadow-md transition hover:border-[#F45B18] hover:bg-[#F45B18] hover:text-white disabled:pointer-events-none disabled:opacity-30 sm:-left-2 sm:h-10 sm:w-10 lg:-left-5`}
        aria-label="Previous products"
      >
        <ChevronLeft size={16} className="sm:h-[18px] sm:w-[18px]" />
      </button>

      <button
        type="button"
        className={`${idPrefix}-next absolute right-1 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-[#E8E5E2] bg-white/95 text-[#171717] shadow-md transition hover:border-[#F45B18] hover:bg-[#F45B18] hover:text-white disabled:pointer-events-none disabled:opacity-30 sm:-right-2 sm:h-10 sm:w-10 lg:-right-5`}
        aria-label="Next products"
      >
        <ChevronRight size={16} className="sm:h-[18px] sm:w-[18px]" />
      </button>
    </div>
  );
}
