import { Link } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { HERO_SLIDES } from '../constants/storeData';
import { handleImageError } from '../utils/format';

export default function HeroCarousel() {
  return (
    <section className="relative bg-[#FFF8F3]">
      <div className="shoplyn-container py-2 lg:py-4">
        <div className="relative overflow-hidden rounded-2xl border border-[#E8E5E2] bg-[#FCE8DC] lg:rounded-3xl">
          <Swiper
            modules={[Autoplay, Pagination, Navigation]}
            autoplay={{ delay: 5500, disableOnInteraction: false }}
            pagination={{ clickable: true }}
            navigation={{
              prevEl: '.hero-prev-btn',
              nextEl: '.hero-next-btn',
            }}
            loop
            className="shoplyn-hero-swiper w-full max-w-full overflow-hidden"
          >
            {HERO_SLIDES.map((slide) => (
              <SwiperSlide key={slide.id}>
                <div className="grid grid-cols-1 items-center lg:h-[380px] lg:grid-cols-12">
                  <div className="order-2 z-10 flex flex-col justify-center p-4 pb-9 sm:p-6 sm:pb-9 lg:order-1 lg:col-span-6 lg:px-10 lg:py-8">
                    <span className="inline-flex w-fit items-center rounded-full bg-[#F45B18] px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white sm:px-3.5 sm:text-[11px]">
                      {slide.badge}
                    </span>
                    <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#777777] sm:mt-4 sm:text-xs">
                      {slide.eyebrow}
                    </p>
                    <h1 className="mt-1.5 text-2xl font-extrabold leading-[1.14] tracking-tight text-[#171717] sm:mt-2 sm:text-3xl lg:text-[42px] lg:leading-[1.12]">
                      {slide.title}
                    </h1>
                    <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-[#303030] sm:mt-3 sm:text-[15px]">
                      {slide.subtitle}
                    </p>
                    <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:mt-6 sm:gap-3.5">
                      <Link
                        to={slide.ctaLink}
                        className="btn-primary whitespace-nowrap flex-1 px-4 py-2.5 text-xs sm:flex-none sm:px-6 sm:py-3 sm:text-sm"
                      >
                        <span>{slide.ctaLabel}</span>
                        <ArrowRight size={15} />
                      </Link>
                      <Link
                        to={slide.secondaryLink}
                        className="btn-secondary whitespace-nowrap flex-1 px-4 py-2.5 text-xs sm:flex-none sm:px-5 sm:py-3 sm:text-sm"
                      >
                        {slide.secondaryLabel}
                      </Link>
                    </div>
                  </div>

                  <div className="relative order-1 h-44 w-full overflow-hidden sm:h-56 lg:order-2 lg:col-span-6 lg:h-[380px]">
                    <img
                      src={slide.image}
                      alt={slide.title}
                      onError={handleImageError}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#FCE8DC] via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#FCE8DC] lg:via-transparent lg:to-transparent lg:w-24" />
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>

          <button
            type="button"
            className="hero-prev-btn absolute left-4 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#171717] shadow-md transition hover:bg-[#F45B18] hover:text-white lg:flex"
            aria-label="Previous banner"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            className="hero-next-btn absolute right-4 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#171717] shadow-md transition hover:bg-[#F45B18] hover:text-white lg:flex"
            aria-label="Next banner"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
