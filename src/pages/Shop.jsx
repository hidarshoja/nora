import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { HiHome, HiChevronLeft, HiAdjustmentsHorizontal, HiXMark } from "react-icons/hi2";
import MobileShop from "../components/MobileShop";
import DesktopShop from "../components/DesktopShop";
import useGet from "../hooks/useGet";
import useCart from "../hooks/useCart";

const DEFAULT_FILTERS = { price: "", category: 0, brand: "" };
const PAGE_SIZE = 9;

function ProductGridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
        >
          <div className="mb-4 h-44 rounded-xl bg-slate-200" />
          <div className="mx-auto mb-2 h-4 w-3/4 rounded-full bg-slate-200" />
          <div className="mx-auto h-4 w-1/2 rounded-full bg-slate-200" />
        </div>
      ))}
    </div>
  );
}

export default function Shop() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const categoryParam = Number(searchParams.get("category")) || 0;

  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [filters, setFilters] = useState({
    ...DEFAULT_FILTERS,
    category: categoryParam,
  });

  const { addToCart } = useCart();

  const { data: products, isLoading } = useGet(["product"], "/product", { all: true });
  const { data: categories } = useGet(["categories"], "/category");

  useEffect(() => {
    if (categoryParam) {
      setFilters((prev) => ({ ...prev, category: categoryParam }));
    }
  }, [categoryParam]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [filters, categoryParam]);

  const filteredProducts = useMemo(() => {
    let list = products?.data?.products ?? [];
    const activeCategory = filters.category || categoryParam;

    if (activeCategory) {
      list = list.filter((product) => product.categories?.id === activeCategory);
    }

    if (filters.brand) {
      list = list.filter((product) => product.brand === filters.brand);
    }

    const sorted = [...list];
    sorted.sort((a, b) => {
      const aOut = a.amount > 0 ? 0 : 1;
      const bOut = b.amount > 0 ? 0 : 1;
      if (aOut !== bOut) return aOut - bOut;

      if (filters.price === "cheap") return a.price - b.price;
      if (filters.price === "expensive") return b.price - a.price;
      if (filters.price === "popular") return (b.buy_count ?? 0) - (a.buy_count ?? 0);
      return 0;
    });

    return sorted;
  }, [products, filters, categoryParam]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;

  const activeCategoryName = categories?.data?.find(
    (c) => c.id === (filters.category || categoryParam)
  )?.name;

  const hasActiveFilters =
    filters.brand !== "" ||
    filters.category > 0 ||
    filters.price !== "" ||
    categoryParam > 0;

  const clearFilters = () => {
    setFilters({ ...DEFAULT_FILTERS });
    if (categoryParam) navigate("/shop");
  };

  const sortLabels = {
    cheap: "ارزان‌ترین",
    expensive: "گران‌ترین",
    popular: "پرفروش‌ترین",
  };

  return (
    <section className="my-8 px-4 pb-24 lg:pb-8">
      <div className="container mx-auto max-w-screen-xl">
        {/* Page header */}
        <div className="mb-6 overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
          <nav className="flex flex-wrap items-center justify-between gap-4" aria-label="Breadcrumb">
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
                <span className="font-YekanBakh-ExtraBold text-[#3E4095]">فروشگاه</span>
              </li>
            </ol>

            {!isLoading && (
              <span className="rounded-full bg-[#3E4095]/10 px-3 py-1 text-xs font-medium text-[#3E4095]">
                {new Intl.NumberFormat("fa-IR").format(filteredProducts.length)} محصول
              </span>
            )}
          </nav>

          <div className="mt-4">
            <h1 className="font-YekanBakh-ExtraBlack text-2xl text-slate-800 sm:text-3xl">
              {activeCategoryName ? `فروشگاه — ${activeCategoryName}` : "فروشگاه قطعات خودرو"}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              جستجو، فیلتر و خرید آنلاین قطعات یدکی با بهترین قیمت
            </p>
          </div>

          {/* Active filter chips */}
          {hasActiveFilters && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {activeCategoryName && (
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                  دسته: {activeCategoryName}
                </span>
              )}
              {filters.brand && (
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                  برند: {filters.brand}
                </span>
              )}
              {filters.price && (
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                  مرتب‌سازی: {sortLabels[filters.price]}
                </span>
              )}
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-600 transition hover:bg-red-100"
              >
                <HiXMark className="size-3.5" />
                پاک کردن فیلترها
              </button>
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-12 hidden lg:col-span-3 lg:block">
              <div className="animate-pulse space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-40 rounded-2xl bg-slate-200" />
                ))}
              </div>
            </div>
            <div className="col-span-12 lg:col-span-9">
              <ProductGridSkeleton />
            </div>
          </div>
        ) : (
          <>
            <DesktopShop
              data={visibleProducts}
              categories={categories}
              filters={filters}
              setFilters={setFilters}
              addToCart={addToCart}
              totalCount={filteredProducts.length}
              visibleCount={visibleProducts.length}
              hasMore={hasMore}
              onLoadMore={() => setVisibleCount((c) => c + PAGE_SIZE)}
            />

            {isFiltersOpen && (
              <MobileShop
                categories={categories}
                filters={filters}
                setFilters={setFilters}
                setIsFiltersOpen={setIsFiltersOpen}
                onClear={clearFilters}
              />
            )}
          </>
        )}

        {/* Mobile filter FAB */}
        <button
          type="button"
          className="fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#3E4095] px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-[#3E4095]/30 transition hover:bg-[#2d2f6e] active:scale-95 lg:hidden"
          onClick={() => setIsFiltersOpen(true)}
        >
          <HiAdjustmentsHorizontal className="size-5" />
          فیلتر و مرتب‌سازی
          {hasActiveFilters && (
            <span className="flex size-5 items-center justify-center rounded-full bg-yellow-400 text-[10px] font-bold text-[#3E4095]">
              !
            </span>
          )}
        </button>
      </div>
    </section>
  );
}
