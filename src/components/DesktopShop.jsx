import { Link } from "react-router-dom";
import {
  HiOutlineShoppingBag,
  HiAdjustmentsHorizontal,
  HiChevronDown,
} from "react-icons/hi2";
import { carManufacturers } from "../constant/cars-data";

const API_BASE = import.meta.env.VITE_API_BASE_URL;

const SORT_OPTIONS = [
  { value: "cheap", label: "ارزان‌ترین" },
  { value: "expensive", label: "گران‌ترین" },
  { value: "popular", label: "پرفروش‌ترین" },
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
        <HiChevronDown className="size-4 text-slate-400 transition-transform duration-200 group-open:rotate-180" />
      </summary>
      <div className="pb-4">{children}</div>
    </details>
  );
}

function ShopSidebar({ categories, filters, setFilters }) {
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
                  active={filters.price === value}
                  onClick={() =>
                    setFilters((prev) => ({
                      ...prev,
                      price: prev.price === value ? "" : value,
                    }))
                  }
                >
                  {label}
                </FilterChip>
              ))}
            </div>
          </FilterSection>

          <FilterSection title="دسته‌بندی">
            <div className="flex flex-wrap gap-2">
              <FilterChip
                active={filters.category === 0}
                onClick={() => setFilters((prev) => ({ ...prev, category: 0 }))}
              >
                همه
              </FilterChip>
              {categories?.data?.map((category) => (
                <FilterChip
                  key={category.id}
                  active={filters.category === category.id}
                  onClick={() =>
                    setFilters((prev) => ({
                      ...prev,
                      category: prev.category === category.id ? 0 : category.id,
                    }))
                  }
                >
                  {category.name}
                </FilterChip>
              ))}
            </div>
          </FilterSection>

          <FilterSection title="برند خودرو">
            <div className="flex flex-wrap gap-2">
              <FilterChip
                active={filters.brand === ""}
                onClick={() => setFilters((prev) => ({ ...prev, brand: "" }))}
              >
                همه برندها
              </FilterChip>
              {carManufacturers.map((brand) => (
                <FilterChip
                  key={brand}
                  active={filters.brand === brand}
                  onClick={() =>
                    setFilters((prev) => ({
                      ...prev,
                      brand: prev.brand === brand ? "" : brand,
                    }))
                  }
                >
                  {brand}
                </FilterChip>
              ))}
            </div>
          </FilterSection>
        </div>
      </div>
    </aside>
  );
}

function ProductCard({ product, addToCart }) {
  const imageSrc = product.images?.[0]?.image_url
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
        <div className="absolute right-4 top-4 z-10 flex flex-wrap gap-1">
          {product.categories?.name && (
            <span className="rounded-full bg-[#3E4095]/10 px-2.5 py-1 text-[11px] font-medium text-[#3E4095]">
              {product.categories.name}
            </span>
          )}
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
            {product.product_type === "group" ? "گروهی" : "تکی"}
          </span>
        </div>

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

        {product.brand && (
          <p className="mt-1 text-xs text-slate-400">{product.brand}</p>
        )}

        <div className="mt-3">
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
            inStock ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-500"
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
            className="rounded-full bg-[#3E4095] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#2d2f6e]"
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

export default function DesktopShop({
  data = [],
  categories,
  filters,
  setFilters,
  addToCart,
  totalCount,
  visibleCount,
  hasMore,
  onLoadMore,
}) {
  return (
    <div className="grid grid-cols-12 gap-6">
      <ShopSidebar
        categories={categories}
        filters={filters}
        setFilters={setFilters}
      />

      {/* Product grid */}
      <div className="col-span-12 lg:col-span-9">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm text-slate-500">
            {totalCount > 0 ? (
              <>
                نمایش{" "}
                <span className="font-YekanBakh-ExtraBold text-slate-800">
                  {new Intl.NumberFormat("fa-IR").format(visibleCount)}
                </span>{" "}
                از{" "}
                <span className="font-YekanBakh-ExtraBold text-slate-800">
                  {new Intl.NumberFormat("fa-IR").format(totalCount)}
                </span>{" "}
                محصول
              </>
            ) : (
              <>
                <span className="font-YekanBakh-ExtraBold text-slate-800">۰</span> محصول
              </>
            )}
          </p>
        </div>

        {data.length > 0 ? (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {data.map((product) => (
                <ProductCard
                  key={product.id ?? product.slug}
                  product={product}
                  addToCart={addToCart}
                />
              ))}
            </div>

            {hasMore && (
              <div className="mt-8 flex flex-col items-center gap-2">
                <p className="text-xs text-slate-500">
                  {new Intl.NumberFormat("fa-IR").format(totalCount - visibleCount)} محصول دیگر
                </p>
                <button
                  type="button"
                  onClick={onLoadMore}
                  className="rounded-full border-2 border-[#3E4095]/20 bg-white px-10 py-3 text-sm font-bold text-[#3E4095] transition hover:border-[#3E4095] hover:bg-[#3E4095] hover:text-white active:scale-95"
                >
                  بارگذاری بیشتر
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-20 text-center">
            <p className="font-YekanBakh-ExtraBold text-lg text-slate-600">
              محصولی با این فیلترها یافت نشد
            </p>
            <p className="mt-2 text-sm text-slate-500">
              فیلترها را تغییر دهید یا دسته دیگری انتخاب کنید
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
