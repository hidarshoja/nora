import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  HiHome,
  HiChevronLeft,
  HiAdjustmentsHorizontal,
  HiOutlineShoppingBag,
} from "react-icons/hi2";

const PRODUCTS = [
  {
    id: 1,
    title: "سیبک فرمان پراید",
    originalPrice: 500000,
    discountedPrice: 450000,
    image: "/assets/images/new-img/sipak12.jpg",
    sales: 30,
    popularity: 4.8,
    brand: "saipa",
  },
  {
    id: 2,
    title: "طبق بوش لاستیکی و فلزی پراید",
    originalPrice: 1080000,
    discountedPrice: 900000,
    image: "/assets/images/new-img/sipak13.jpg",
    sales: 30,
    popularity: 4.8,
    brand: "saipa",
  },
  {
    id: 3,
    title: "لاستیک تعادل پراید",
    originalPrice: 630000,
    discountedPrice: 430000,
    image: "/assets/images/new-img/lastik2.jpg",
    sales: 30,
    popularity: 4.8,
    brand: "saipa",
  },
  {
    id: 4,
    title: "لاستیک چاکدار پراید",
    originalPrice: 600000,
    discountedPrice: 420000,
    image: "/assets/images/new-img/lastic.jpg",
    sales: 20,
    popularity: 2.8,
    brand: "saipa",
  },
  {
    id: 5,
    title: "طبق چپ و راست تیبا",
    originalPrice: 360000,
    discountedPrice: 280000,
    image: "/assets/images/new-img/sipak10.jpg",
    sales: 80,
    popularity: 4.6,
    brand: "saipa",
  },
  {
    id: 6,
    title: "سیبک تیبا",
    originalPrice: 140000,
    discountedPrice: 90000,
    image: "/assets/images/new-img/sipak9.jpg",
    sales: 70,
    popularity: 4.9,
    brand: "saipa",
  },
  {
    id: 7,
    title: "میل موج گیر تیبا",
    originalPrice: 960000,
    discountedPrice: 425000,
    image: "/assets/images/new-img/sipak7.jpg",
    sales: 35,
    popularity: 4.7,
    brand: "saipa",
  },
  {
    id: 8,
    title: "لاستیک چاکدار تیبا",
    originalPrice: 50000,
    discountedPrice: 45000,
    image: "/assets/images/new-img/lastic3.jpg",
    sales: 40,
    popularity: 4.8,
    brand: "saipa",
  },
  {
    id: 9,
    title: "بوش تعادل تیبا",
    originalPrice: 960000,
    discountedPrice: 425000,
    image: "/assets/images/new-img/lastic4.jpg",
    sales: 30,
    popularity: 4,
    brand: "saipa",
  },
];

const SORT_OPTIONS = [
  { value: "cheapest", label: "ارزان‌ترین" },
  { value: "expensive", label: "گران‌ترین" },
  { value: "bestselling", label: "پرفروش‌ترین" },
  { value: "popular", label: "محبوب‌ترین" },
];

const BRAND_OPTIONS = [
  { value: "all", label: "همه برندها" },
  { value: "saipa", label: "سایپا" },
  { value: "iranKhodo", label: "ایران خودرو" },
  { value: "chinese", label: "چینی" },
  { value: "other", label: "سایر" },
];

const CATEGORIES = [
  { to: "/blocking", label: "قطعات جلوبندی", active: true },
  { to: "/shop", label: "قطعات موتوری" },
  { to: "/shop", label: "قطعات فرمان" },
  { to: "/shop", label: "تزیینات" },
];

function formatPrice(value) {
  return `${new Intl.NumberFormat("fa-IR").format(value)} تومان`;
}

function FilterChip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-3.5 py-2 text-xs font-medium transition active:scale-95 ${
        active
          ? "bg-[#3E4095] text-white shadow-md shadow-[#3E4095]/25"
          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
      }`}
    >
      {children}
    </button>
  );
}

function FilterSection({ title, defaultOpen = false, children }) {
  return (
    <details defaultOpen={defaultOpen} className="group border-b border-slate-100 last:border-0">
      <summary className="flex cursor-pointer list-none items-center justify-between py-4 [&::-webkit-details-marker]:hidden">
        <span className="font-YekanBakh-ExtraBold text-sm text-slate-800">{title}</span>
        <HiChevronLeft className="size-4 rotate-90 text-slate-400 transition-transform duration-200 group-open:-rotate-90" />
      </summary>
      <div className="pb-4">{children}</div>
    </details>
  );
}

function FilterSidebar({ sort, brand, onSortChange, onBrandChange }) {
  return (
    <aside className="col-span-12 hidden lg:col-span-3 lg:block">
      <div className="sticky top-24 self-start overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="flex items-center gap-2.5 bg-gradient-to-l from-[#3E4095] to-[#2d2f6e] px-5 py-4">
          <HiAdjustmentsHorizontal className="size-5 text-yellow-400" />
          <h2 className="font-YekanBakh-ExtraBold text-base text-white">فیلتر محصولات</h2>
        </div>

        <div className="max-h-[calc(100vh-10rem)] overflow-y-auto overscroll-contain px-5">
          <FilterSection title="مرتب‌سازی" defaultOpen>
            <div className="flex flex-wrap gap-2">
              {SORT_OPTIONS.map(({ value, label }) => (
                <FilterChip
                  key={value}
                  active={sort === value}
                  onClick={() => onSortChange(sort === value ? "all" : value)}
                >
                  {label}
                </FilterChip>
              ))}
            </div>
          </FilterSection>

          <FilterSection title="دسته‌بندی">
            <div className="flex flex-col gap-1">
              {CATEGORIES.map(({ to, label, active }) => (
                <Link
                  key={label}
                  to={to}
                  className={`rounded-xl px-3 py-2.5 text-sm transition ${
                    active
                      ? "bg-[#3E4095] font-medium text-white"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {label}
                </Link>
              ))}
            </div>
          </FilterSection>

          <FilterSection title="برند خودرو">
            <div className="flex flex-wrap gap-2">
              {BRAND_OPTIONS.map(({ value, label }) => (
                <FilterChip
                  key={value}
                  active={brand === value}
                  onClick={() => onBrandChange(value)}
                >
                  {label}
                </FilterChip>
              ))}
            </div>
          </FilterSection>
        </div>
      </div>
    </aside>
  );
}

function MobileFilters({ sort, brand, onSortChange, onBrandChange, onClose }) {
  const [tab, setTab] = useState("sort");

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <button
        type="button"
        aria-label="بستن فیلترها"
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="absolute inset-x-0 bottom-0 flex max-h-[85vh] flex-col rounded-t-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h3 className="font-YekanBakh-ExtraBold text-base">فیلتر و مرتب‌سازی</h3>
          <button type="button" onClick={onClose} className="text-sm font-medium text-red-500">
            بستن
          </button>
        </div>

        <div className="flex gap-2 border-b border-slate-100 px-5 py-3">
          {[
            { id: "sort", label: "مرتب‌سازی" },
            { id: "category", label: "دسته‌بندی" },
            { id: "brand", label: "برند" },
          ].map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex-1 rounded-xl py-2.5 text-center text-sm font-medium transition ${
                tab === id ? "bg-[#3E4095] text-white" : "bg-slate-100 text-slate-600"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {tab === "sort" && (
            <div className="flex flex-wrap gap-2">
              {SORT_OPTIONS.map(({ value, label }) => (
                <FilterChip
                  key={value}
                  active={sort === value}
                  onClick={() => onSortChange(sort === value ? "all" : value)}
                >
                  {label}
                </FilterChip>
              ))}
            </div>
          )}
          {tab === "category" && (
            <div className="space-y-2">
              {CATEGORIES.map(({ to, label, active }) => (
                <Link
                  key={label}
                  to={to}
                  onClick={onClose}
                  className={`block rounded-xl px-4 py-3 text-sm transition ${
                    active ? "bg-[#3E4095] text-white" : "bg-slate-50 text-slate-700"
                  }`}
                >
                  {label}
                </Link>
              ))}
            </div>
          )}
          {tab === "brand" && (
            <div className="flex flex-wrap gap-2">
              {BRAND_OPTIONS.map(({ value, label }) => (
                <FilterChip
                  key={value}
                  active={brand === value}
                  onClick={() => onBrandChange(value)}
                >
                  {label}
                </FilterChip>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-slate-100 p-5">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl bg-[#3E4095] py-3 text-sm font-bold text-white"
          >
            مشاهده محصولات
          </button>
        </div>
      </div>
    </div>
  );
}

function ProductCard({ product }) {
  const discount = Math.round(
    ((product.originalPrice - product.discountedPrice) / product.originalPrice) * 100
  );

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#3E4095]/20 hover:shadow-xl hover:shadow-[#3E4095]/10">
      <div className="relative flex flex-1 flex-col p-5">
        <span className="absolute right-4 top-4 z-10 rounded-full bg-yellow-400 px-2.5 py-1 text-xs font-bold text-[#3E4095]">
          {discount}% تخفیف
        </span>

        <div className="mb-4 flex h-44 items-center justify-center overflow-hidden rounded-xl bg-slate-50 p-3">
          <img
            src={product.image}
            alt={product.title}
            className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        </div>

        <h3 className="font-YekanBakh-ExtraBold line-clamp-2 min-h-[3rem] text-base text-slate-800 transition-colors group-hover:text-[#3E4095]">
          {product.title}
        </h3>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold text-yellow-600">
            {formatPrice(product.discountedPrice)}
          </span>
          <span className="text-xs text-slate-400 line-through">
            {formatPrice(product.originalPrice)}
          </span>
        </div>
      </div>

      <div className="border-t border-slate-100 px-5 py-3">
        <Link
          to="/shop"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#3E4095] py-2.5 text-sm font-bold text-white transition hover:bg-[#2d2f6e]"
        >
          <HiOutlineShoppingBag className="size-4" />
          مشاهده در فروشگاه
        </Link>
      </div>
    </article>
  );
}

export default function Blocking() {
  const [sort, setSort] = useState("all");
  const [brand, setBrand] = useState("all");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    let list = [...PRODUCTS];

    if (brand !== "all") {
      list = list.filter((p) => p.brand === brand);
    }

    if (sort === "cheapest") {
      list.sort((a, b) => a.discountedPrice - b.discountedPrice);
    } else if (sort === "expensive") {
      list.sort((a, b) => b.discountedPrice - a.discountedPrice);
    } else if (sort === "bestselling") {
      list.sort((a, b) => b.sales - a.sales);
    } else if (sort === "popular") {
      list.sort((a, b) => b.popularity - a.popularity);
    }

    return list;
  }, [sort, brand]);

  const hasActiveFilters = sort !== "all" || brand !== "all";

  const clearFilters = () => {
    setSort("all");
    setBrand("all");
  };

  return (
    <section className="my-8 px-4 pb-24 lg:pb-8">
      <div className="container mx-auto max-w-screen-xl">
        <nav
          className="mb-6 overflow-hidden rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
          aria-label="Breadcrumb"
        >
          <ol className="inline-flex flex-wrap items-center gap-1 text-sm">
            <li>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-slate-500 transition hover:text-[#3E4095]"
              >
                <HiHome className="size-4" />
                خانه
              </Link>
            </li>
            <li className="flex items-center gap-1 text-slate-400">
              <HiChevronLeft className="size-3.5" />
              <span className="font-YekanBakh-ExtraBold text-[#3E4095]">
                قطعات جلوبندی
              </span>
            </li>
          </ol>
        </nav>

        <div className="mb-6">
          <h1 className="font-YekanBakh-ExtraBlack text-2xl text-slate-800 sm:text-3xl">
            قطعات جلوبندی
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {new Intl.NumberFormat("fa-IR").format(filteredProducts.length)} محصول
          </p>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-3 text-xs font-medium text-red-500 transition hover:text-red-600"
            >
              پاک کردن فیلترها
            </button>
          )}
        </div>

        <div className="grid grid-cols-12 gap-6">
          <FilterSidebar
            sort={sort}
            brand={brand}
            onSortChange={setSort}
            onBrandChange={setBrand}
          />

          <div className="col-span-12 lg:col-span-9">
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-20 text-center">
                <p className="font-YekanBakh-ExtraBold text-lg text-slate-600">
                  محصولی با این فیلترها یافت نشد
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-4 text-sm font-medium text-[#3E4095]"
                >
                  پاک کردن فیلترها
                </button>
              </div>
            )}
          </div>
        </div>

        {filtersOpen && (
          <MobileFilters
            sort={sort}
            brand={brand}
            onSortChange={setSort}
            onBrandChange={setBrand}
            onClose={() => setFiltersOpen(false)}
          />
        )}

        <button
          type="button"
          className="fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#3E4095] px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-[#3E4095]/30 transition hover:bg-[#2d2f6e] lg:hidden"
          onClick={() => setFiltersOpen(true)}
        >
          <HiAdjustmentsHorizontal className="size-5" />
          فیلتر و مرتب‌سازی
        </button>
      </div>
    </section>
  );
}
