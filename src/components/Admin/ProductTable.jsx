import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import ReactPaginate from "react-paginate";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  HiMagnifyingGlass,
  HiPencilSquare,
  HiTrash,
  HiChevronLeft,
  HiChevronRight,
  HiCurrencyDollar,
  HiArrowDownTray,
} from "react-icons/hi2";
import * as XLSX from "xlsx";
import useGet from "../../hooks/useGet";
import useDelete from "../../hooks/useDelete";
import axiosClient from "../../axios-client";
import { handleToast } from "../../utils/message";
import { formatGroupedAmount } from "./PriceInput";

const PAGE_SIZE = 10;

const searchInputClass =
  "w-full rounded-xl border border-slate-200 py-2.5 pl-4 pr-10 text-sm outline-none transition focus:border-[#3E4095] focus:ring-2 focus:ring-[#3E4095]/20";

const PRICE_MODES = [
  { id: "percent", label: "درصدی (+/-)" },
  { id: "amount", label: "مبلغ ثابت (+/-)" },
  { id: "set", label: "قیمت ثابت" },
];

function formatPrice(value) {
  return `${new Intl.NumberFormat("fa-IR").format(Number(value) || 0)} تومان`;
}

function InlineNumberInput({
  value,
  onSave,
  disabled,
  placeholder = "—",
  accent = false,
  widthClass = "w-28",
  ariaLabel = "ویرایش مقدار",
  allowEmpty = true,
  showFormatted = false,
}) {
  const [draft, setDraft] = useState(value ?? "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(value ?? "");
  }, [value]);

  const commit = async () => {
    const next = draft === "" ? "" : String(draft).trim();
    const prev = value == null || value === "" ? "" : String(value);
    if (next === prev) return;

    setSaving(true);
    try {
      if (next === "" && !allowEmpty) {
        setDraft(value ?? "");
        return;
      }
      await onSave(next === "" ? null : Number(next));
    } catch {
      setDraft(value ?? "");
    } finally {
      setSaving(false);
    }
  };

  const formatted = showFormatted ? formatGroupedAmount(draft) : "";

  return (
    <div className="flex flex-col items-center gap-1">
      <input
        type="number"
        min="0"
        value={draft}
        disabled={disabled || saving}
        placeholder={placeholder}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.currentTarget.blur();
          }
          if (e.key === "Escape") {
            setDraft(value ?? "");
            e.currentTarget.blur();
          }
        }}
        className={`${widthClass} rounded-lg border border-slate-200 px-2 py-1.5 text-center text-sm outline-none transition focus:border-[#3E4095] focus:ring-2 focus:ring-[#3E4095]/20 disabled:opacity-60 ${
          accent ? "font-medium text-[#3E4095]" : "text-slate-700"
        }`}
        aria-label={ariaLabel}
      />
      {formatted && (
        <span className="text-[11px] text-slate-400">{formatted}</span>
      )}
    </div>
  );
}

function getImageUrl(product) {
  const path = product?.images?.[0]?.image_url;
  if (!path) return "/assets/images/new-img/logo.png";
  return `${import.meta.env.VITE_API_BASE_URL}${path}`;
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

function BulkPricePanel({
  selectedCount,
  priceMode,
  setPriceMode,
  priceValue,
  setPriceValue,
  updateDiscount,
  setUpdateDiscount,
  onApply,
  onClear,
  isPending,
}) {
  if (selectedCount === 0) return null;

  const hint =
    priceMode === "percent"
      ? "مثال: ۱۰ برای افزایش ۱۰٪ یا ۱۰- برای کاهش ۱۰٪"
      : priceMode === "amount"
        ? "مثال: ۵۰۰۰۰ برای افزایش یا ۵۰۰۰۰- برای کاهش"
        : "قیمت جدید برای همه محصولات انتخاب‌شده";

  return (
    <div className="border-b border-slate-100 bg-[#3E4095]/5 px-4 py-4 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-medium text-[#3E4095]">
          <HiCurrencyDollar className="size-5" />
          <span>
            تغییر قیمت برای{" "}
            {new Intl.NumberFormat("fa-IR").format(selectedCount)} محصول
            انتخاب‌شده
          </span>
        </div>
        <button
          type="button"
          onClick={onClear}
          className="text-sm text-slate-500 transition hover:text-slate-700"
        >
          لغو انتخاب
        </button>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <select
          className={searchInputClass.replace("pr-10", "px-4")}
          value={priceMode}
          onChange={(e) => setPriceMode(e.target.value)}
        >
          {PRICE_MODES.map((mode) => (
            <option key={mode.id} value={mode.id}>
              {mode.label}
            </option>
          ))}
        </select>

        <input
          type="number"
          placeholder={
            priceMode === "percent"
              ? "درصد (مثلاً 10 یا -10)"
              : priceMode === "amount"
                ? "مبلغ (تومان)"
                : "قیمت جدید (تومان)"
          }
          className={searchInputClass.replace("pr-10", "px-4")}
          value={priceValue}
          onChange={(e) => setPriceValue(e.target.value)}
        />

        <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={updateDiscount}
            onChange={(e) => setUpdateDiscount(e.target.checked)}
            className="size-4 rounded border-slate-300 text-[#3E4095] focus:ring-[#3E4095]"
          />
          اعمال روی قیمت تخفیف‌دار
        </label>

        <button
          type="button"
          disabled={isPending || priceValue === ""}
          onClick={onApply}
          className="rounded-xl bg-[#3E4095] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#2d2f6e] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? "در حال اعمال..." : "اعمال تغییر قیمت"}
        </button>
      </div>
      <p className="mt-2 text-xs text-slate-500">{hint}</p>
    </div>
  );
}

export default function ProductTable() {
  const [currentPage, setCurrentPage] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [priceMode, setPriceMode] = useState("percent");
  const [priceValue, setPriceValue] = useState("");
  const [updateDiscount, setUpdateDiscount] = useState(true);

  const queryClient = useQueryClient();
  const { data: products, isLoading } = useGet(["product"], "/product", {
    all: true,
  });
  const { data: categories } = useGet(["category"], "/category");
  const { mutateAsync } = useDelete("/product", ["product"]);

  const { mutateAsync: bulkUpdatePrice, isPending: isBulkPending } = useMutation({
    mutationFn: (body) => axiosClient.patch("/product/bulk-price", body),
    onSuccess: () => {
      queryClient.invalidateQueries(["product"]);
    },
  });

  const { mutateAsync: updateRowField, isPending: isRowPending } = useMutation({
    mutationFn: ({ id, body }) => axiosClient.patch(`/product/price/${id}`, body),
    onSuccess: () => {
      queryClient.invalidateQueries(["product"]);
    },
  });

  const filteredProducts = useMemo(() => {
    if (!products?.data?.products) return [];

    return products.data.products.filter((product) => {
      const categoryId = product.category_id ?? product.categories?.id;
      const categoryMatch =
        selectedCategory === "all" ||
        String(categoryId) === String(selectedCategory);

      const nameMatch = product.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      const price = Number(product.price) || 0;
      const min = minPrice ? Number(minPrice) : 0;
      const max = maxPrice ? Number(maxPrice) : Infinity;
      const priceMatch = price >= min && price <= max;
      return categoryMatch && nameMatch && priceMatch;
    });
  }, [products, searchTerm, selectedCategory, minPrice, maxPrice]);

  useEffect(() => {
    setCurrentPage(0);
  }, [searchTerm, selectedCategory, minPrice, maxPrice]);

  useEffect(() => {
    setSelectedIds((prev) =>
      prev.filter((id) => filteredProducts.some((p) => p.id === id))
    );
  }, [filteredProducts]);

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

  const pageIds = paginatedProducts.map((p) => p.id);
  const allPageSelected =
    pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
  const allFilteredSelected =
    filteredProducts.length > 0 &&
    filteredProducts.every((p) => selectedIds.includes(p.id));

  const hasFilters =
    searchTerm || selectedCategory !== "all" || minPrice || maxPrice;

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectPage = () => {
    if (allPageSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => [...new Set([...prev, ...pageIds])]);
    }
  };

  const selectAllFiltered = () => {
    setSelectedIds(filteredProducts.map((p) => p.id));
  };

  const handleBulkPrice = async () => {
    if (!selectedIds.length || priceValue === "") return;

    const modeLabel =
      priceMode === "percent"
        ? `${priceValue}٪`
        : priceMode === "amount"
          ? formatPrice(priceValue)
          : formatPrice(priceValue);

    const confirmed = window.confirm(
      `قیمت ${new Intl.NumberFormat("fa-IR").format(selectedIds.length)} محصول با حالت «${
        PRICE_MODES.find((m) => m.id === priceMode)?.label
      }» و مقدار ${modeLabel} تغییر کند؟`
    );
    if (!confirmed) return;

    try {
      const { data } = await bulkUpdatePrice({
        ids: selectedIds,
        mode: priceMode,
        value: Number(priceValue),
        updateDiscount,
      });
      handleToast("success", data?.message || "قیمت‌ها با موفقیت به‌روزرسانی شد");
      setSelectedIds([]);
      setPriceValue("");
    } catch {
      handleToast("error", "به‌روزرسانی دسته‌ای قیمت با خطا مواجه شد");
    }
  };

  const handleDelete = async (slug) => {
    if (!window.confirm("آیا از حذف این محصول مطمئن هستید؟")) return;
    try {
      await mutateAsync(slug);
      handleToast("success", "محصول با موفقیت حذف شد");
    } catch {
      handleToast("error", "حذف محصول با خطا مواجه شد");
    }
  };

  const handleInlinePriceSave = async (product, field, nextValue) => {
    if (field === "price" && (nextValue === null || Number.isNaN(nextValue) || nextValue <= 0)) {
      handleToast("error", "قیمت اصلی نمی‌تواند خالی باشد");
      throw new Error("invalid price");
    }

    try {
      let body;
      if (field === "price") {
        body = {
          price: nextValue,
          price_with_off:
            product.price_with_off === null || product.price_with_off === ""
              ? null
              : Number(product.price_with_off),
        };
      } else if (field === "price_with_off") {
        body = {
          price: Number(product.price) || 0,
          price_with_off: nextValue,
        };
      } else if (field === "cooperation_price") {
        body = { cooperation_price: nextValue };
      } else {
        throw new Error("invalid field");
      }

      await updateRowField({ id: product.id, body });
      handleToast("success", "قیمت ذخیره شد");
    } catch (error) {
      if (error?.message !== "invalid price") {
        handleToast("error", "ذخیره قیمت با خطا مواجه شد");
      }
      throw error;
    }
  };

  const handleInlineAmountSave = async (product, nextValue) => {
    if (nextValue === null || Number.isNaN(nextValue)) {
      handleToast("error", "موجودی نامعتبر است");
      throw new Error("invalid amount");
    }

    try {
      await updateRowField({
        id: product.id,
        body: { amount: nextValue },
      });
      handleToast("success", "موجودی ذخیره شد");
    } catch (error) {
      if (error?.message !== "invalid amount") {
        handleToast("error", "ذخیره موجودی با خطا مواجه شد");
      }
      throw error;
    }
  };

  const handleCallForPriceToggle = async (product) => {
    const next =
      product.call_for_price === "active" ? "inactive" : "active";

    try {
      const body = { call_for_price: next };

      if (next === "inactive") {
        const current = Number(product.price) || 0;
        const entered = window.prompt(
          "برای غیرفعال کردن تماس برای قیمت، قیمت اصلی را وارد کنید:",
          current > 0 ? String(current) : ""
        );
        if (entered === null) return;
        const price = Number(String(entered).replace(/[^\d]/g, ""));
        if (!price || price <= 0) {
          handleToast("error", "قیمت اصلی معتبر الزامی است");
          return;
        }
        body.price = price;
      }

      await updateRowField({
        id: product.id,
        body,
      });
      handleToast(
        "success",
        next === "active"
          ? "حالت تماس برای قیمت فعال شد"
          : "حالت تماس برای قیمت غیرفعال شد"
      );
    } catch {
      handleToast("error", "تغییر حالت تماس برای قیمت با خطا مواجه شد");
    }
  };

  const exportProducts = useMemo(() => {
    if (!products?.data?.products) return [];
    return products.data.products.filter((product) => {
      const categoryId = product.category_id ?? product.categories?.id;
      return (
        selectedCategory === "all" ||
        String(categoryId) === String(selectedCategory)
      );
    });
  }, [products, selectedCategory]);

  const handleExportExcel = () => {
    if (!exportProducts.length) {
      handleToast("error", "محصولی برای خروجی وجود ندارد");
      return;
    }

    const categoryLabel =
      selectedCategory === "all"
        ? "همه-دسته‌بندی‌ها"
        : categories?.data?.find(
            (c) => String(c.id) === String(selectedCategory)
          )?.name || "دسته";

    const rows = exportProducts.map((product, index) => ({
      ردیف: index + 1,
      "نام محصول": product.name ?? "",
      "قیمت اصلی":
        product.call_for_price === "active" ? "تماس برای قیمت" : product.price ?? "",
      "قیمت تخفیف‌دار":
        product.call_for_price === "active"
          ? ""
          : product.price_with_off ?? "",
      "قیمت همکاری": product.cooperation_price ?? "",
      "تماس برای قیمت":
        product.call_for_price === "active" ? "فعال" : "غیرفعال",
      "نحوه فروش": product.product_type === "group" ? "گروهی" : "تکی",
      برند: product.brand ?? "",
      "برند محصول": product.material ?? "",
      "نوع خودرو": product.machine ?? "",
      دسته‌بندی: product.categories?.name ?? "",
      موجودی: product.amount ?? 0,
      اسلاگ: product.slug ?? "",
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    worksheet["!cols"] = [
      { wch: 6 },
      { wch: 30 },
      { wch: 16 },
      { wch: 16 },
      { wch: 14 },
      { wch: 10 },
      { wch: 14 },
      { wch: 14 },
      { wch: 14 },
      { wch: 16 },
      { wch: 8 },
      { wch: 24 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "محصولات");

    const safeName = String(categoryLabel).replace(/[\\/:*?"<>|]/g, "-");
    XLSX.writeFile(workbook, `products-${safeName}.xlsx`);
    handleToast(
      "success",
      `${new Intl.NumberFormat("fa-IR").format(exportProducts.length)} محصول خروجی گرفته شد`
    );
  };

  if (isLoading) return <TableSkeleton />;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-4 py-4 sm:px-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
          <select
            className={searchInputClass.replace("pr-10", "px-4")}
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="فیلتر دسته‌بندی"
          >
            <option value="all">همه دسته‌بندی‌ها</option>
            {categories?.data?.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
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
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportExcel}
            disabled={!exportProducts.length}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <HiArrowDownTray className="size-4" />
            خروجی اکسل
            {selectedCategory === "all"
              ? " (همه)"
              : ` (${
                  categories?.data?.find(
                    (c) => String(c.id) === String(selectedCategory)
                  )?.name || "دسته"
                })`}
          </button>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory("all");
                setMinPrice("");
                setMaxPrice("");
              }}
              className="text-sm font-medium text-[#3E4095] transition hover:text-[#2d2f6e]"
            >
              پاک کردن فیلترها
            </button>
          )}
          {filteredProducts.length > 0 && (
            <button
              type="button"
              onClick={allFilteredSelected ? () => setSelectedIds([]) : selectAllFiltered}
              className="text-sm font-medium text-slate-600 transition hover:text-[#3E4095]"
            >
              {allFilteredSelected
                ? "لغو انتخاب همه نتایج"
                : `انتخاب همه نتایج فیلتر (${new Intl.NumberFormat("fa-IR").format(filteredProducts.length)})`}
            </button>
          )}
        </div>
      </div>

      <BulkPricePanel
        selectedCount={selectedIds.length}
        priceMode={priceMode}
        setPriceMode={setPriceMode}
        priceValue={priceValue}
        setPriceValue={setPriceValue}
        updateDiscount={updateDiscount}
        setUpdateDiscount={setUpdateDiscount}
        onApply={handleBulkPrice}
        onClear={() => setSelectedIds([])}
        isPending={isBulkPending}
      />

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-100">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3.5 text-center">
                <input
                  type="checkbox"
                  checked={allPageSelected}
                  onChange={toggleSelectPage}
                  className="size-4 rounded border-slate-300 text-[#3E4095] focus:ring-[#3E4095]"
                  aria-label="انتخاب همه در صفحه"
                />
              </th>
              {[
                "تصویر",
                "نام محصول",
                "قیمت اصلی",
                "قیمت تخفیف‌دار",
                "قیمت همکاری",
                "تماس برای قیمت",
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
              paginatedProducts.map((product) => {
                const isSelected = selectedIds.includes(product.id);
                return (
                  <tr
                    key={product.id}
                    className={`transition hover:bg-slate-50/80 ${
                      isSelected ? "bg-[#3E4095]/5" : ""
                    }`}
                  >
                    <td className="px-4 py-4 text-center">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelect(product.id)}
                        className="size-4 rounded border-slate-300 text-[#3E4095] focus:ring-[#3E4095]"
                        aria-label={`انتخاب ${product.name}`}
                      />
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
                    <td className="max-w-[160px] px-4 py-4 text-center text-sm font-medium text-slate-800">
                      <p className="truncate" title={product.name}>
                        {product.name}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center">
                      {product.call_for_price === "active" ? (
                        <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 ring-1 ring-amber-600/20">
                          تماس برای قیمت
                        </span>
                      ) : (
                        <InlineNumberInput
                          value={product.price ?? ""}
                          disabled={isRowPending}
                          allowEmpty={false}
                          showFormatted
                          ariaLabel="ویرایش قیمت اصلی"
                          onSave={(next) =>
                            handleInlinePriceSave(product, "price", next)
                          }
                        />
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center">
                      {product.call_for_price === "active" ? (
                        <span className="text-sm text-slate-400">—</span>
                      ) : (
                        <InlineNumberInput
                          value={product.price_with_off ?? ""}
                          disabled={isRowPending}
                          placeholder="بدون تخفیف"
                          accent
                          showFormatted
                          ariaLabel="ویرایش قیمت تخفیف‌دار"
                          onSave={(next) =>
                            handleInlinePriceSave(
                              product,
                              "price_with_off",
                              next
                            )
                          }
                        />
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center">
                      <InlineNumberInput
                        value={product.cooperation_price ?? ""}
                        disabled={isRowPending}
                        placeholder="—"
                        showFormatted
                        ariaLabel="ویرایش قیمت همکاری"
                        onSave={(next) =>
                          handleInlinePriceSave(
                            product,
                            "cooperation_price",
                            next
                          )
                        }
                      />
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center">
                      <label className="inline-flex cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={product.call_for_price === "active"}
                          disabled={isRowPending}
                          onChange={() => handleCallForPriceToggle(product)}
                          className="size-4 rounded border-slate-300 text-[#3E4095] focus:ring-[#3E4095]"
                          aria-label="تماس برای قیمت"
                        />
                        <span
                          className={`text-xs font-medium ${
                            product.call_for_price === "active"
                              ? "text-amber-700"
                              : "text-slate-500"
                          }`}
                        >
                          {product.call_for_price === "active" ? "فعال" : "غیرفعال"}
                        </span>
                      </label>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center text-sm text-slate-600">
                      {product.categories?.name || "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center">
                      <div className="flex flex-col items-center gap-1">
                        <InlineNumberInput
                          value={product.amount ?? "0"}
                          disabled={isRowPending}
                          widthClass="w-20"
                          allowEmpty={false}
                          ariaLabel="ویرایش موجودی"
                          onSave={(next) =>
                            handleInlineAmountSave(product, next)
                          }
                        />
                        <span
                          className={`text-[11px] ${
                            Number(product.amount) > 0
                              ? "text-emerald-600"
                              : "text-red-500"
                          }`}
                        >
                          {Number(product.amount) > 0 ? "موجود" : "ناموجود"}
                        </span>
                      </div>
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
                );
              })
            ) : (
              <tr>
                <td colSpan={10} className="px-4 py-16 text-center">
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
