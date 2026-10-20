import {
  Combobox,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
  Dialog,
  DialogPanel,
  DialogBackdrop,
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from "@headlessui/react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  HiMagnifyingGlass,
  HiXMark,
  HiOutlineSquares2X2,
  HiOutlineCube,
  HiChevronDown,
  HiCheck,
} from "react-icons/hi2";
import useGet from "../hooks/useGet";

const API_BASE = import.meta.env.VITE_API_BASE_URL;

function formatPrice(product) {
  if (product.call_for_price === "active") return "تماس برای قیمت";
  const value = product.price_with_off || product.price;
  if (value == null || value === "") return "—";
  return `${new Intl.NumberFormat("fa-IR").format(Number(value))} تومان`;
}

function getImageUrl(product) {
  const path = product?.images?.[0]?.image_url;
  if (!path) return "/assets/images/new-img/logo.png";
  return `${API_BASE}${path}`;
}

function SearchSkeleton() {
  return (
    <div className="space-y-3 p-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="flex animate-pulse items-center gap-3">
          <div className="size-14 shrink-0 rounded-xl bg-slate-200" />
          <div className="flex-1 space-y-2">
            <div className="h-3.5 w-2/3 rounded-full bg-slate-200" />
            <div className="h-3 w-1/3 rounded-full bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Search({ setOpenSearch, openSearch }) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const navigate = useNavigate();

  const { data, isLoading } = useGet(["product"], "/product?limit=1000");
  const { data: categories } = useGet(["category"], "/category");

  const products = data?.data?.products ?? [];
  const categoryList = categories?.data ?? [];

  const categoryCounts = useMemo(() => {
    const counts = {};
    for (const product of products) {
      const categoryId = String(
        product.category_id ?? product.categories?.id ?? ""
      );
      if (!categoryId) continue;
      counts[categoryId] = (counts[categoryId] || 0) + 1;
    }
    return counts;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return products.filter((product) => {
      const categoryId = product.category_id ?? product.categories?.id;
      const categoryMatch =
        selectedCategory === "all" ||
        String(categoryId) === String(selectedCategory);

      if (!categoryMatch) return false;
      if (normalizedQuery === "") return true;
      return product.name?.toLowerCase().includes(normalizedQuery);
    });
  }, [products, query, selectedCategory]);

  const showResults = query.trim() !== "" || selectedCategory !== "all";
  const selectedCategoryItem =
    selectedCategory === "all"
      ? null
      : categoryList.find((c) => String(c.id) === String(selectedCategory));
  const selectedCategoryName = selectedCategoryItem?.name ?? null;
  const selectedCategoryImage = selectedCategoryItem?.image_url
    ? `${API_BASE}${selectedCategoryItem.image_url}`
    : null;

  const resetAndClose = () => {
    setOpenSearch(false);
    setQuery("");
    setSelectedCategory("all");
  };

  return (
    <Dialog
      className="relative z-[1000]"
      open={openSearch}
      onClose={resetAndClose}
    >
      <DialogBackdrop
        transition
        className="fixed inset-0 bg-[#1a1b3a]/70 backdrop-blur-sm transition-opacity data-[closed]:opacity-0 data-[enter]:duration-300 data-[leave]:duration-200 data-[enter]:ease-out data-[leave]:ease-in"
      />

      <div className="fixed inset-0 z-10 w-screen overflow-y-auto p-4 sm:p-6 md:p-16">
        <DialogPanel
          transition
          className="mx-auto max-w-2xl transform overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-2xl shadow-[#3E4095]/15 transition-all data-[closed]:scale-95 data-[closed]:opacity-0 data-[enter]:duration-300 data-[leave]:duration-200 data-[enter]:ease-out data-[leave]:ease-in"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-l from-[#3E4095]/5 to-white px-5 py-4">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-[#3E4095] text-white">
                <HiMagnifyingGlass className="size-5" />
              </span>
              <div>
                <h2 className="font-YekanBakh-ExtraBold text-base text-slate-800">
                  جستجوی محصولات
                </h2>
                <p className="text-xs text-slate-500">
                  فیلتر دسته‌بندی و جستجو بر اساس نام
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={resetAndClose}
              className="flex size-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:border-[#3E4095]/30 hover:text-[#3E4095]"
              aria-label="بستن"
            >
              <HiXMark className="size-5" />
            </button>
          </div>

          {/* Filters */}
          <div className="space-y-3 border-b border-slate-100 px-5 py-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">
                دسته‌بندی
              </label>
              <Listbox value={selectedCategory} onChange={setSelectedCategory}>
                <div className="relative">
                  <ListboxButton className="group relative flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-right text-sm outline-none transition hover:border-[#3E4095]/30 focus:border-[#3E4095] focus:bg-white focus:ring-2 focus:ring-[#3E4095]/20 data-[open]:border-[#3E4095] data-[open]:bg-white data-[open]:ring-2 data-[open]:ring-[#3E4095]/20">
                    <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white ring-1 ring-slate-100">
                      {selectedCategory === "all" || !selectedCategoryImage ? (
                        <HiOutlineSquares2X2 className="size-4 text-[#3E4095]" />
                      ) : (
                        <img
                          src={selectedCategoryImage}
                          alt=""
                          className="size-full object-cover"
                        />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-slate-800">
                        {selectedCategoryName || "همه دسته‌بندی‌ها"}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-slate-400">
                        {new Intl.NumberFormat("fa-IR").format(
                          selectedCategory === "all"
                            ? products.length
                            : categoryCounts[String(selectedCategory)] || 0
                        )}{" "}
                        محصول
                      </span>
                    </span>
                    <HiChevronDown className="size-4 shrink-0 text-slate-400 transition group-data-[open]:rotate-180" />
                  </ListboxButton>

                  <ListboxOptions
                    transition
                    className="absolute z-20 mt-2 max-h-60 w-full overflow-auto rounded-2xl border border-slate-100 bg-white p-1.5 shadow-xl shadow-slate-200/80 outline-none transition data-[closed]:scale-95 data-[closed]:opacity-0 data-[enter]:duration-150 data-[leave]:duration-100"
                  >
                    <ListboxOption
                      value="all"
                      className="group flex cursor-pointer select-none items-center gap-3 rounded-xl px-2.5 py-2.5 transition data-[focus]:bg-[#3E4095]/5 data-[selected]:bg-[#3E4095]/10"
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[#3E4095] group-data-[selected]:bg-[#3E4095] group-data-[selected]:text-white">
                        <HiOutlineSquares2X2 className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium text-slate-800 group-data-[selected]:text-[#3E4095]">
                          همه دسته‌بندی‌ها
                        </span>
                        <span className="block text-[11px] text-slate-400">
                          {new Intl.NumberFormat("fa-IR").format(products.length)}{" "}
                          محصول
                        </span>
                      </span>
                      <HiCheck className="size-4 shrink-0 text-[#3E4095] opacity-0 group-data-[selected]:opacity-100" />
                    </ListboxOption>

                    {categoryList.map((category) => {
                      const count = categoryCounts[String(category.id)] || 0;
                      const imageSrc = category.image_url
                        ? `${API_BASE}${category.image_url}`
                        : null;

                      return (
                        <ListboxOption
                          key={category.id}
                          value={String(category.id)}
                          className="group flex cursor-pointer select-none items-center gap-3 rounded-xl px-2.5 py-2.5 transition data-[focus]:bg-[#3E4095]/5 data-[selected]:bg-[#3E4095]/10"
                        >
                          <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-100">
                            {imageSrc ? (
                              <img
                                src={imageSrc}
                                alt=""
                                className="size-full object-cover"
                              />
                            ) : (
                              <HiOutlineCube className="size-4 text-[#3E4095]" />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium text-slate-800 group-data-[selected]:text-[#3E4095]">
                              {category.name}
                            </span>
                            <span className="block text-[11px] text-slate-400">
                              {new Intl.NumberFormat("fa-IR").format(count)} محصول
                            </span>
                          </span>
                          <HiCheck className="size-4 shrink-0 text-[#3E4095] opacity-0 group-data-[selected]:opacity-100" />
                        </ListboxOption>
                      );
                    })}
                  </ListboxOptions>
                </div>
              </Listbox>
            </div>

            <Combobox
              onChange={(product) => {
                if (product) {
                  navigate(`/shop/${product.slug}`);
                  resetAndClose();
                }
              }}
            >
              <div className="relative">
                <HiMagnifyingGlass className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <ComboboxInput
                  autoFocus
                  className="w-full rounded-2xl border border-slate-200 bg-white py-3 pr-10 pl-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#3E4095] focus:ring-2 focus:ring-[#3E4095]/20"
                  placeholder="نام محصول را بنویسید..."
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                    aria-label="پاک کردن جستجو"
                  >
                    <HiXMark className="size-4" />
                  </button>
                )}
              </div>

              {/* Results meta */}
              {showResults && !isLoading && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    {new Intl.NumberFormat("fa-IR").format(
                      filteredProducts.length
                    )}{" "}
                    نتیجه
                    {selectedCategoryName
                      ? ` در «${selectedCategoryName}»`
                      : ""}
                  </span>
                  {(query || selectedCategory !== "all") && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        setSelectedCategory("all");
                      }}
                      className="font-medium text-[#3E4095] transition hover:text-[#2d2f6e]"
                    >
                      پاک کردن فیلترها
                    </button>
                  )}
                </div>
              )}

              {/* Results list */}
              <div className="mt-3 max-h-[min(52vh,420px)] overflow-y-auto">
                {isLoading ? (
                  <SearchSkeleton />
                ) : showResults && filteredProducts.length > 0 ? (
                  <ComboboxOptions static className="space-y-1.5 pb-1">
                    {filteredProducts.map((product) => (
                      <ComboboxOption
                        key={product.id}
                        value={product}
                        className="group cursor-pointer select-none rounded-2xl border border-transparent px-3 py-2.5 transition data-[focus]:border-[#3E4095]/20 data-[focus]:bg-[#3E4095]/5"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                            <img
                              src={getImageUrl(product)}
                              alt=""
                              className="size-full object-contain p-1"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-YekanBakh-ExtraBold text-sm text-slate-800 group-data-[focus]:text-[#3E4095]">
                              {product.name}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-2">
                              {product.categories?.name && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
                                  <HiOutlineCube className="size-3" />
                                  {product.categories.name}
                                </span>
                              )}
                              <span
                                className={`text-xs font-medium ${
                                  product.call_for_price === "active"
                                    ? "text-[#3E4095]"
                                    : "text-slate-600"
                                }`}
                              >
                                {formatPrice(product)}
                              </span>
                            </div>
                          </div>
                          <span className="hidden text-xs font-medium text-[#3E4095] opacity-0 transition group-data-[focus]:opacity-100 sm:block">
                            مشاهده
                          </span>
                        </div>
                      </ComboboxOption>
                    ))}
                  </ComboboxOptions>
                ) : showResults ? (
                  <div className="flex flex-col items-center px-4 py-14 text-center">
                    <span className="flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                      <HiMagnifyingGlass className="size-6" />
                    </span>
                    <p className="mt-4 font-YekanBakh-ExtraBold text-slate-700">
                      محصولی یافت نشد
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      نام دیگری امتحان کنید یا دسته‌بندی را تغییر دهید
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center px-4 py-12 text-center">
                    <span className="flex size-14 items-center justify-center rounded-2xl bg-[#3E4095]/10 text-[#3E4095]">
                      <HiOutlineSquares2X2 className="size-6" />
                    </span>
                    <p className="mt-4 font-YekanBakh-ExtraBold text-slate-700">
                      شروع جستجو
                    </p>
                    <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500">
                      یک دسته‌بندی انتخاب کنید یا نام محصول را تایپ کنید تا
                      نتایج نمایش داده شوند
                    </p>
                  </div>
                )}
              </div>
            </Combobox>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  );
}
