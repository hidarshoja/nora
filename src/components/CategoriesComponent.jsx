import { useRef } from "react";
import { Navigation, A11y } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { Link } from "react-router-dom";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi2";
import useGet from "../hooks/useGet";

import "swiper/css";
import "swiper/css/navigation";

const API_BASE = import.meta.env.VITE_API_BASE_URL;

function SectionHeader() {
  return (
    <div className="mb-10 text-center">
      <span className="mb-3 inline-block rounded-full bg-[#3E4095]/10 px-4 py-1.5 text-sm font-medium text-[#3E4095]">
        دسته‌بندی
      </span>
      <h2 className="font-YekanBakh-ExtraBlack text-2xl text-slate-800 sm:text-3xl">
        دسته بندی محصولات
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
        قطعات خودرو را بر اساس دسته‌بندی مورد نظر پیدا کنید
      </p>
      <div className="mx-auto mt-4 h-1 w-14 rounded-full bg-yellow-400" />
    </div>
  );
}

function CategorySkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
      <div className="mx-auto mb-4 size-28 rounded-full bg-slate-200" />
      <div className="mx-auto h-4 w-24 rounded-full bg-slate-200" />
    </div>
  );
}

function CategoryCard({ category }) {
  const imageSrc = category.image_url ? `${API_BASE}${category.image_url}` : null;

  return (
    <Link
      to={`/shop?category=${category.id}`}
      className="group block h-full outline-none"
    >
      <article className="flex h-full flex-col items-center rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#3E4095]/20 hover:shadow-xl hover:shadow-[#3E4095]/10 sm:p-6">
        <div className="relative mb-4">
          <div className="absolute inset-0 rounded-full bg-[#3E4095]/0 transition-all duration-300 group-hover:scale-125 group-hover:bg-[#3E4095]/5" />
          {imageSrc ? (
            <img
              src={imageSrc}
              alt={category.name}
              className="relative size-24 rounded-full object-cover ring-4 ring-slate-50 transition-all duration-300 group-hover:ring-[#3E4095]/20 group-hover:scale-105 sm:size-28"
              loading="lazy"
            />
          ) : (
            <div className="relative flex size-24 items-center justify-center rounded-full bg-gradient-to-br from-[#3E4095] to-[#2d2f6e] text-2xl font-bold text-white ring-4 ring-slate-50 transition-all duration-300 group-hover:scale-105 sm:size-28">
              {category.name?.charAt(0) ?? "?"}
            </div>
          )}
        </div>

        <h3 className="font-YekanBakh-ExtraBold text-center text-base text-slate-800 transition-colors group-hover:text-[#3E4095] sm:text-lg">
          {category.name}
        </h3>

        <span className="mt-2 flex items-center gap-1 text-xs font-medium text-[#3E4095] opacity-0 transition-all duration-300 group-hover:opacity-100">
          مشاهده محصولات
          <HiChevronLeft className="size-3.5" />
        </span>
      </article>
    </Link>
  );
}

export default function CategoriesComponent() {
  const { data: categories, isLoading } = useGet(["category"], "/category");
  const prevRef = useRef(null);
  const nextRef = useRef(null);

  const categoryList = categories?.data ?? [];

  return (
    <section className="my-14 px-4">
      <div className="container mx-auto max-w-screen-xl">
        <SectionHeader />

        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <CategorySkeleton key={i} />
            ))}
          </div>
        ) : categoryList.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-16 text-center">
            <p className="font-YekanBakh-ExtraBold text-lg text-slate-600">
              دسته‌بندی‌ای برای نمایش وجود ندارد
            </p>
            <Link
              to="/shop"
              className="mt-4 inline-block rounded-full bg-[#3E4095] px-6 py-2.5 text-sm font-medium text-white transition hover:bg-[#2d2f6e]"
            >
              مشاهده فروشگاه
            </Link>
          </div>
        ) : (
          <div className="relative">
            <button
              ref={prevRef}
              type="button"
              aria-label="دسته قبلی"
              className="absolute -right-3 top-1/2 z-10 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-[#3E4095] shadow-md transition hover:border-[#3E4095]/30 hover:bg-[#3E4095] hover:text-white lg:flex"
            >
              <HiChevronRight className="size-5" />
            </button>
            <button
              ref={nextRef}
              type="button"
              aria-label="دسته بعدی"
              className="absolute -left-3 top-1/2 z-10 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-[#3E4095] shadow-md transition hover:border-[#3E4095]/30 hover:bg-[#3E4095] hover:text-white lg:flex"
            >
              <HiChevronLeft className="size-5" />
            </button>

            <Swiper
              modules={[Navigation, A11y]}
              spaceBetween={16}
              slidesPerView={2}
              grabCursor
              breakpoints={{
                480: { slidesPerView: 2, spaceBetween: 16 },
                640: { slidesPerView: 3, spaceBetween: 20 },
                1024: { slidesPerView: 4, spaceBetween: 20 },
                1280: { slidesPerView: 5, spaceBetween: 24 },
              }}
              navigation={{
                prevEl: prevRef.current,
                nextEl: nextRef.current,
              }}
              onBeforeInit={(swiper) => {
                swiper.params.navigation.prevEl = prevRef.current;
                swiper.params.navigation.nextEl = nextRef.current;
              }}
              onInit={(swiper) => {
                swiper.params.navigation.prevEl = prevRef.current;
                swiper.params.navigation.nextEl = nextRef.current;
                swiper.navigation.init();
                swiper.navigation.update();
              }}
            >
              {categoryList.map((category) => (
                <SwiperSlide key={category.id} className="h-auto py-1">
                  <CategoryCard category={category} />
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        )}
      </div>
    </section>
  );
}
