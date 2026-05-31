import { useState } from "react";
import { HiSquares2X2, HiPlus } from "react-icons/hi2";
import CategoryTable from "../../components/Admin/CategoryTable";
import AddCategory from "../../components/Admin/AddCategory";

const TABS = [
  { id: "list", label: "لیست دسته‌بندی‌ها", icon: HiSquares2X2 },
  { id: "add", label: "افزودن دسته‌بندی", icon: HiPlus },
];

export default function Category() {
  const [activeTab, setActiveTab] = useState("list");

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-100 bg-white px-5 py-6 shadow-sm sm:px-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3E4095]/10 px-3 py-1 text-xs font-medium text-[#3E4095]">
          <HiSquares2X2 className="size-3.5" />
          مدیریت دسته‌بندی
        </span>
        <h1 className="mt-2 font-YekanBakh-ExtraBlack text-xl text-slate-800 sm:text-2xl">
          دسته‌بندی‌ها
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          مدیریت و افزودن دسته‌بندی محصولات
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                activeTab === id
                  ? "bg-[#3E4095] text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-[#3E4095]/30 hover:text-[#3E4095]"
              }`}
            >
              <Icon className="size-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "list" && <CategoryTable />}
      {activeTab === "add" && <AddCategory />}
    </div>
  );
}
