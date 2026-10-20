import { useRef } from "react";
import { Navigation, A11y } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { Link } from "react-router-dom";
import {
  HiChevronLeft,
  HiChevronRight,
  HiStar,
  HiOutlineShoppingBag,
} from "react-icons/hi2";
import useGet from "../hooks/useGet";
import useCart from "../hooks/useCart";

import "swiper/css";
import "swiper/css/navigation";

const API_BASE = import.meta.env.VITE_API_BASE_URL;

function formatPrice(value) {
  return `${new Intl.NumberFormat("fa-IR").format(value)} تومان`;
}

function SectionHeader() {
  return (
    <div className="mb-10 text-center">
      <span className="mb-3 inline-block rounded-full bg-[#3E4095]/10 px-4 py-1.5 text-sm font-medium text-[#3E4095]">
        پیشنهاد ویژه
      </span>
      <h2 className="font-YekanBakh-ExtraBlack text-2xl text-slate-800 sm:text-3xl">
        پیشنهادهای نوراپارت
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
        قطعاتی که تیم نوراپارت برای خودروی شما پیشنهاد می‌دهد
      </p>
      <div className="mx-auto mt-4 h-1 w-14 rounded-full bg-yellow-400" />
    </div>
  );
}

function ProductSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <div className="mb-4 h-44 rounded-xl bg-slate-200" />
      <div className="mx-auto mb-2 h-4 w-3/4 rounded-full bg-slate-200" />
      <div className="mx-auto h-4 w-1/2 rounded-full bg-slate-200" />
    </div>
  );
}

function ProductCard({ product, addToCart }) {
  const imageSrc = product.images?.[0]
    ? `${API_BASE}${product.images[0].image_url}`
    : null;
  const inStock = product.amount > 0;
  const callForPrice = product.call_for_price === "active";
  const hasDiscount = !callForPrice && Boolean(product.price_with_off);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#3E4095]/20 hover:shadow-xl hover:shadow-[#3E4095]/10">
      <Link
        to={`/shop/${product.slug}`}
        className="relative flex flex-1 flex-col p-5 outline-none"
      >
        <span className="absolute right-4 top-4 z-10 flex items-center gap-1 rounded-full bg-yellow-400 px-2.5 py-1 text-xs font-bold text-[#3E4095] shadow-sm">
          <HiStar className="size-3.5" />
          پیشنهاد
        </span>

        <div className="mb-4 flex h-44 items-center justify-center overflow-hidden rounded-xl bg-slate-50 p-3">
          {imageSrc ? (
            <img
              src={imageSrc}
              alt={product.name}
              className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="flex size-20 items-center justify-center rounded-full bg-gradient-to-br from-[#3E4095] to-[#2d2f6e] text-xl font-bold text-white">
              {product.name?.charAt(0) ?? "?"}
            </div>
          )}
        </div>

        <h3 className="font-YekanBakh-ExtraBold line-clamp-2 min-h-[3rem] text-base text-slate-800 transition-colors group-hover:text-[#3E4095]">
          {product.name}
        </h3>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
            {product.product_type === "group" ? "گروهی" : "تکی"}
          </span>
          {callForPrice ? (
            <span className="text-sm font-bold text-[#3E4095]">
              تماس برای قیمت
            </span>
          ) : hasDiscount ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-yellow-600">
                {formatPrice(product.price_with_off)}
              </span>
              <span className="text-xs text-slate-400 line-through">
                {formatPrice(product.price)}
              </span>
            </div>
          ) : (
            <span className="text-sm font-bold text-slate-700">
              {formatPrice(product.price)}
            </span>
          )}
        </div>
      </Link>

      <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-5 py-3">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
            inStock
              ? "bg-emerald-50 text-emerald-600"
              : "bg-red-50 text-red-500"
          }`}
        >
          <span
            className={`size-1.5 rounded-full ${inStock ? "bg-emerald-500" : "bg-red-500"}`}
          />
          {inStock ? "موجود" : "ناموجود"}
        </span>

        {callForPrice ? (
          <Link
            to="/contact"
            className="rounded-full bg-[#3E4095] px-3 py-1.5 text-xs font-bold text-white"
          >
            استعلام قیمت
          </Link>
        ) : inStock ? (
          <button
            type="button"
            onClick={() => addToCart(product)}
            aria-label={`افزودن ${product.name} به سبد خرید`}
            className="flex size-9 items-center justify-center rounded-full bg-yellow-400 text-[#3E4095] shadow-sm transition hover:bg-yellow-300 active:scale-95"
          >
            <HiOutlineShoppingBag className="size-4" />
          </button>
        ) : (
          <span className="text-xs font-medium text-slate-400">—</span>
        )}
      </div>
    </article>
  );
}

export default function ProductCarousel() {
  const { addToCart } = useCart();
  const { data, isLoading } = useGet(
    ["product-suggestion"],
    "/product?mode=suggestion"
  );
  const prevRef = useRef(null);
  const nextRef = useRef(null);

  const productList = data?.data ?? [];

  return (
    <section className="my-14 px-4">
      <div className="container mx-auto max-w-screen-xl">
        <SectionHeader />

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <ProductSkeleton key={i} />
            ))}
          </div>
        ) : productList.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-16 text-center">
            <p className="font-YekanBakh-ExtraBold text-lg text-slate-600">
              پیشنهادی برای نمایش وجود ندارد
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
              aria-label="محصول قبلی"
              className="absolute -right-3 top-1/2 z-10 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-[#3E4095] shadow-md transition hover:border-[#3E4095]/30 hover:bg-[#3E4095] hover:text-white lg:flex"
            >
              <HiChevronRight className="size-5" />
            </button>
            <button
              ref={nextRef}
              type="button"
              aria-label="محصول بعدی"
              className="absolute -left-3 top-1/2 z-10 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-[#3E4095] shadow-md transition hover:border-[#3E4095]/30 hover:bg-[#3E4095] hover:text-white lg:flex"
            >
              <HiChevronLeft className="size-5" />
            </button>

            <Swiper
              modules={[Navigation, A11y]}
              spaceBetween={16}
              slidesPerView={1}
              grabCursor
              breakpoints={{
                480: { slidesPerView: 1, spaceBetween: 16 },
                640: { slidesPerView: 2, spaceBetween: 20 },
                1024: { slidesPerView: 3, spaceBetween: 24 },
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
              {productList.map((product) => (
                <SwiperSlide key={product.id ?? product.slug} className="h-auto py-1">
                  <ProductCard product={product} addToCart={addToCart} />
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        )}
      </div>
    </section>
  );
}
