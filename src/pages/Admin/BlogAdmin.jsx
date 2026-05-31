import { useState } from "react";
import { HiNewspaper, HiQueueList, HiPlus } from "react-icons/hi2";
import AddBlog from "../../components/Admin/AddBlog";
import BlogTable from "../../components/Admin/BlogTable";

const TABS = [
  { id: "list", label: "وبلاگ‌ها", icon: HiQueueList },
  { id: "add", label: "وبلاگ جدید", icon: HiPlus },
];

export default function BlogAdmin() {
  const [activeTab, setActiveTab] = useState("list");

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-100 bg-white px-5 py-6 shadow-sm sm:px-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3E4095]/10 px-3 py-1 text-xs font-medium text-[#3E4095]">
          <HiNewspaper className="size-3.5" />
          مدیریت وبلاگ
        </span>
        <h1 className="mt-2 font-YekanBakh-ExtraBlack text-xl text-slate-800 sm:text-2xl">
          وبلاگ
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          مدیریت و انتشار مطالب وبلاگ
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

      {activeTab === "list" && <BlogTable />}
      {activeTab === "add" && <AddBlog />}
    </div>
  );
}
