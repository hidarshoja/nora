import { useState } from "react";
import { HiXMark, HiAdjustmentsHorizontal } from "react-icons/hi2";
import { carManufacturers } from "../constant/cars-data";

const SORT_OPTIONS = [
  { value: "cheap", label: "ارزان‌ترین" },
  { value: "expensive", label: "گران‌ترین" },
  { value: "popular", label: "پرفروش‌ترین" },
];

const TABS = [
  { id: "sort", label: "مرتب‌سازی" },
  { id: "category", label: "دسته‌بندی" },
  { id: "brand", label: "برند" },
];

function FilterOption({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full rounded-xl px-4 py-3 text-right text-sm transition ${
        active
          ? "bg-[#3E4095] font-medium text-white"
          : "bg-slate-50 text-slate-700 hover:bg-slate-100"
      }`}
    >
      {children}
    </button>
  );
}

export default function MobileShop({
  categories,
  filters,
  setFilters,
  setIsFiltersOpen,
  onClear,
}) {
  const [activeTab, setActiveTab] = useState("sort");

  const activeFilterCount = [
    filters.price,
    filters.category > 0,
    filters.brand,
  ].filter(Boolean).length;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <button
        type="button"
        aria-label="بستن فیلترها"
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => setIsFiltersOpen(false)}
      />

      <div className="absolute inset-x-0 bottom-0 flex max-h-[85vh] flex-col rounded-t-3xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <HiAdjustmentsHorizontal className="size-5 text-[#3E4095]" />
            <h3 className="font-YekanBakh-ExtraBold text-base text-slate-800">
              فیلتر و مرتب‌سازی
            </h3>
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-yellow-400 px-2 py-0.5 text-xs font-bold text-[#3E4095]">
                {activeFilterCount}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setIsFiltersOpen(false)}
            className="flex size-9 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100"
            aria-label="بستن"
          >
            <HiXMark className="size-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-slate-100 px-5 py-3">
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex-1 rounded-xl py-2.5 text-center text-sm font-medium transition ${
                activeTab === id
                  ? "bg-[#3E4095] text-white"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Filter content */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {activeTab === "sort" && (
            <div className="space-y-2">
              {SORT_OPTIONS.map(({ value, label }) => (
                <FilterOption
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
                </FilterOption>
              ))}
            </div>
          )}

          {activeTab === "category" && (
            <div className="space-y-2">
              <FilterOption
                active={filters.category === 0}
                onClick={() => setFilters((prev) => ({ ...prev, category: 0 }))}
              >
                همه دسته‌ها
              </FilterOption>
              {categories?.data?.map((category) => (
                <FilterOption
                  key={category.id}
                  active={filters.category === category.id}
                  onClick={() =>
                    setFilters((prev) => ({ ...prev, category: category.id }))
                  }
                >
                  {category.name}
                </FilterOption>
              ))}
            </div>
          )}

          {activeTab === "brand" && (
            <div className="space-y-2">
              <FilterOption
                active={filters.brand === ""}
                onClick={() => setFilters((prev) => ({ ...prev, brand: "" }))}
              >
                همه برندها
              </FilterOption>
              {carManufacturers.map((brand) => (
                <FilterOption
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
                </FilterOption>
              ))}
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex gap-3 border-t border-slate-100 p-5">
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              پاک کردن
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsFiltersOpen(false)}
            className="flex-[2] rounded-xl bg-[#3E4095] py-3 text-sm font-bold text-white transition hover:bg-[#2d2f6e] active:scale-[0.98]"
          >
            مشاهده محصولات
          </button>
        </div>
      </div>
    </div>
  );
}
