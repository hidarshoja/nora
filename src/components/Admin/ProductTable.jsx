import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import ReactPaginate from "react-paginate";
import {
  HiMagnifyingGlass,
  HiPencilSquare,
  HiTrash,
  HiChevronLeft,
  HiChevronRight,
} from "react-icons/hi2";
import useGet from "../../hooks/useGet";
import useDelete from "../../hooks/useDelete";
import { handleToast } from "../../utils/message";

const PAGE_SIZE = 10;

const searchInputClass =
  "w-full rounded-xl border border-slate-200 py-2.5 pl-4 pr-10 text-sm outline-none transition focus:border-[#3E4095] focus:ring-2 focus:ring-[#3E4095]/20";

function formatPrice(value) {
  return `${new Intl.NumberFormat("fa-IR").format(Number(value) || 0)} تومان`;
}

function getImageUrl(product) {
  const path = product?.images?.[0]?.image_url;
  if (!path) return "/assets/images/new-img/logo.png";
  return `${import.meta.env.VITE_API_BASE_URL}${path}`;
}

function StockBadge({ amount }) {
  const inStock = Number(amount) > 0;
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
        inStock
          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
          : "bg-red-50 text-red-600 ring-1 ring-red-500/20"
      }`}
    >
      {inStock ? `${amount} عدد` : "ناموجود"}
    </span>
  );
}

function TableSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-100 bg-white p-6">
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-10 rounded-xl bg-slate-200" />
        ))}
      </div>
      <div className="h-80 rounded-xl bg-slate-200" />
    </div>
  );
}

function ProductsPagination({ pageCount, currentPage, onPageChange, from, to, total }) {
  if (pageCount <= 1) return null;

  return (
    <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-100 px-4 py-4 sm:flex-row sm:px-6">
      <p className="text-sm text-slate-500">
        نمایش{" "}
        <span className="font-medium text-slate-700">
          {new Intl.NumberFormat("fa-IR").format(from)}–
          {new Intl.NumberFormat("fa-IR").format(to)}
        </span>{" "}
        از{" "}
        <span className="font-medium text-slate-700">
          {new Intl.NumberFormat("fa-IR").format(total)}
        </span>{" "}
        محصول
      </p>
      <ReactPaginate
        forcePage={currentPage}
        pageCount={pageCount}
        onPageChange={({ selected }) => onPageChange(selected)}
        previousLabel={<HiChevronRight className="size-4" />}
        nextLabel={<HiChevronLeft className="size-4" />}
        breakLabel="…"
        marginPagesDisplayed={1}
        pageRangeDisplayed={3}
        containerClassName="flex items-center gap-1"
        pageClassName="block"
        pageLinkClassName="flex size-9 items-center justify-center rounded-xl border border-slate-200 text-sm text-slate-600 transition hover:border-[#3E4095]/30 hover:text-[#3E4095]"
        activeLinkClassName="!border-[#3E4095] !bg-[#3E4095] !text-white hover:!text-white"
        previousLinkClassName="flex size-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-[#3E4095]/30 hover:text-[#3E4095]"
        nextLinkClassName="flex size-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-[#3E4095]/30 hover:text-[#3E4095]"
        disabledClassName="opacity-40 pointer-events-none"
        breakClassName="px-1 text-slate-400"
      />
    </div>
  );
}

export default function ProductTable() {
  const [currentPage, setCurrentPage] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const { data: products, isLoading } = useGet(["product"], "/product", {
    all: true,
  });
  const { mutateAsync } = useDelete("/product", ["product"]);

  const filteredProducts = useMemo(() => {
    if (!products?.data?.products) return [];

    return products.data.products.filter((product) => {
      const nameMatch = product.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      const price = Number(product.price) || 0;
      const min = minPrice ? Number(minPrice) : 0;
      const max = maxPrice ? Number(maxPrice) : Infinity;
      const priceMatch = price >= min && price <= max;
      return nameMatch && priceMatch;
    });
  }, [products, searchTerm, minPrice, maxPrice]);

  useEffect(() => {
    setCurrentPage(0);
  }, [searchTerm, minPrice, maxPrice]);

  const { paginatedProducts, pageCount, rangeFrom, rangeTo } = useMemo(() => {
    const total = filteredProducts.length;
    const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const safePage = Math.min(currentPage, pages - 1);
    const start = safePage * PAGE_SIZE;
    const end = Math.min(start + PAGE_SIZE, total);

    return {
      paginatedProducts: filteredProducts.slice(start, start + PAGE_SIZE),
      pageCount: pages,
      rangeFrom: total === 0 ? 0 : start + 1,
      rangeTo: end,
    };
  }, [filteredProducts, currentPage]);

  const hasFilters = searchTerm || minPrice || maxPrice;

  const handleDelete = async (slug) => {
    if (!window.confirm("آیا از حذف این محصول مطمئن هستید؟")) return;
    try {
      await mutateAsync(slug);
      handleToast("success", "محصول با موفقیت حذف شد");
    } catch {
      handleToast("error", "حذف محصول با خطا مواجه شد");
    }
  };

  if (isLoading) return <TableSkeleton />;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-4 py-4 sm:px-6">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="relative">
            <HiMagnifyingGlass className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="جستجو بر اساس نام..."
              className={searchInputClass}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <input
            type="number"
            placeholder="حداقل قیمت (تومان)"
            className={searchInputClass.replace("pr-10", "px-4")}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
          />
          <input
            type="number"
            placeholder="حداکثر قیمت (تومان)"
            className={searchInputClass.replace("pr-10", "px-4")}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />
        </div>
        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setSearchTerm("");
              setMinPrice("");
              setMaxPrice("");
            }}
            className="mt-3 text-sm font-medium text-[#3E4095] transition hover:text-[#2d2f6e]"
          >
            پاک کردن فیلترها
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-100">
          <thead className="bg-slate-50">
            <tr>
              {[
                "ردیف",
                "تصویر",
                "نام محصول",
                "قیمت اصلی",
                "قیمت تخفیف‌دار",
                "برند",
                "دسته‌بندی",
                "موجودی",
                "عملیات",
              ].map((header) => (
                <th
                  key={header}
                  className="whitespace-nowrap px-4 py-3.5 text-center text-xs font-semibold text-slate-600"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {filteredProducts.length > 0 ? (
              paginatedProducts.map((product, index) => (
                <tr
                  key={product.id}
                  className="transition hover:bg-slate-50/80"
                >
                  <td className="whitespace-nowrap px-4 py-4 text-center text-sm text-slate-500">
                    {(currentPage * PAGE_SIZE) + index + 1}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex justify-center">
                      <img
                        src={getImageUrl(product)}
                        alt={product.name}
                        className="size-12 rounded-xl border border-slate-100 object-cover"
                      />
                    </div>
                  </td>
                  <td className="max-w-[200px] px-4 py-4 text-center text-sm font-medium text-slate-800">
                    {product.name}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-center text-sm text-slate-600">
                    {formatPrice(product.price)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-center text-sm font-medium text-[#3E4095]">
                    {product.price_with_off
                      ? formatPrice(product.price_with_off)
                      : "—"}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-center text-sm text-slate-600">
                    {product.brand || "—"}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-center text-sm text-slate-600">
                    {product.categories?.name || "—"}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-center">
                    <StockBadge amount={product.amount} />
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <Link
                        to={`/admin/dashboard/edit-product/${product.slug}`}
                        className="flex size-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-[#3E4095]/30 hover:text-[#3E4095]"
                        aria-label="ویرایش"
                      >
                        <HiPencilSquare className="size-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(product.slug)}
                        className="flex size-9 items-center justify-center rounded-xl border border-red-200 text-red-500 transition hover:bg-red-50"
                        aria-label="حذف"
                      >
                        <HiTrash className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={9} className="px-4 py-16 text-center">
                  <p className="font-YekanBakh-ExtraBold text-slate-600">
                    {hasFilters
                      ? "محصولی با این مشخصات یافت نشد"
                      : "محصولی ثبت نشده است"}
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    {hasFilters
                      ? "فیلترها را تغییر دهید"
                      : "از تب «افزودن محصول» اولین محصول را اضافه کنید"}
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ProductsPagination
        pageCount={pageCount}
        currentPage={Math.min(currentPage, pageCount - 1)}
        onPageChange={setCurrentPage}
        from={rangeFrom}
        to={rangeTo}
        total={filteredProducts.length}
      />
    </div>
  );
}
