import { useEffect, useMemo, useState } from "react";
import ReactPaginate from "react-paginate";
import {
  HiMagnifyingGlass,
  HiPencilSquare,
  HiTrash,
  HiChevronLeft,
  HiChevronRight,
} from "react-icons/hi2";
import EditCategoryModal from "./EditCategoryModal";
import useGet from "../../hooks/useGet";
import useDelete from "../../hooks/useDelete";
import { handleToast } from "../../utils/message";

const PAGE_SIZE = 10;

const searchInputClass =
  "w-full rounded-xl border border-slate-200 py-2.5 pl-4 pr-10 text-sm outline-none transition focus:border-[#3E4095] focus:ring-2 focus:ring-[#3E4095]/20";

function TableSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-100 bg-white p-6">
      <div className="mb-4 h-10 rounded-xl bg-slate-200" />
      <div className="h-64 rounded-xl bg-slate-200" />
    </div>
  );
}

function getImageUrl(category) {
  if (!category?.image_url) return "/assets/images/new-img/logo.png";
  return `${import.meta.env.VITE_API_BASE_URL}${category.image_url}`;
}

export default function CategoryTable() {
  const [selectedCategory, setSelectedCategory] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(0);

  const { data: category, isLoading, refetch } = useGet(["category"], "/category");
  const { mutateAsync } = useDelete("/category", ["category"]);

  const filteredCategories = useMemo(() => {
    if (!category?.data) return [];
    return category.data.filter((cat) =>
      cat.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [category, searchTerm]);

  useEffect(() => {
    setCurrentPage(0);
  }, [searchTerm]);

  const { paginatedCategories, pageCount, rangeFrom, rangeTo } = useMemo(() => {
    const total = filteredCategories.length;
    const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const safePage = Math.min(currentPage, pages - 1);
    const start = safePage * PAGE_SIZE;
    const end = Math.min(start + PAGE_SIZE, total);

    return {
      paginatedCategories: filteredCategories.slice(start, start + PAGE_SIZE),
      pageCount: pages,
      rangeFrom: total === 0 ? 0 : start + 1,
      rangeTo: end,
    };
  }, [filteredCategories, currentPage]);

  const handleDelete = async (id) => {
    if (!window.confirm("آیا از حذف این دسته‌بندی مطمئن هستید؟")) return;
    try {
      await mutateAsync(id);
      handleToast("success", "دسته‌بندی با موفقیت حذف شد");
    } catch {
      handleToast("error", "حذف دسته‌بندی با خطا مواجه شد");
    }
  };

  if (isLoading) return <TableSkeleton />;

  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-4 py-4 sm:px-6">
          <div className="relative max-w-md">
            <HiMagnifyingGlass className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="جستجو بر اساس نام دسته‌بندی..."
              className={searchInputClass}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="mt-3 text-sm font-medium text-[#3E4095] transition hover:text-[#2d2f6e]"
            >
              پاک کردن جستجو
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50">
              <tr>
                {["ردیف", "تصویر", "نام دسته‌بندی", "عملیات"].map((header) => (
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
              {filteredCategories.length > 0 ? (
                paginatedCategories.map((cat, index) => (
                  <tr key={cat.id} className="transition hover:bg-slate-50/80">
                    <td className="whitespace-nowrap px-4 py-4 text-center text-sm text-slate-500">
                      {(currentPage * PAGE_SIZE) + index + 1}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex justify-center">
                        <img
                          src={getImageUrl(cat)}
                          alt={cat.name}
                          className="size-12 rounded-xl border border-slate-100 object-cover"
                        />
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center text-sm font-medium text-slate-800">
                      {cat.name}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCategory(cat.id);
                            setIsModalOpen(true);
                          }}
                          className="flex size-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-[#3E4095]/30 hover:text-[#3E4095]"
                          aria-label="ویرایش"
                        >
                          <HiPencilSquare className="size-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(cat.id)}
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
                  <td colSpan={4} className="px-4 py-16 text-center">
                    <p className="font-YekanBakh-ExtraBold text-slate-600">
                      {searchTerm
                        ? "دسته‌بندی‌ای یافت نشد"
                        : "دسته‌بندی‌ای ثبت نشده است"}
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {pageCount > 1 && (
          <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-100 px-4 py-4 sm:flex-row sm:px-6">
            <p className="text-sm text-slate-500">
              نمایش{" "}
              <span className="font-medium text-slate-700">
                {new Intl.NumberFormat("fa-IR").format(rangeFrom)}–
                {new Intl.NumberFormat("fa-IR").format(rangeTo)}
              </span>{" "}
              از{" "}
              <span className="font-medium text-slate-700">
                {new Intl.NumberFormat("fa-IR").format(filteredCategories.length)}
              </span>
            </p>
            <ReactPaginate
              forcePage={Math.min(currentPage, pageCount - 1)}
              pageCount={pageCount}
              onPageChange={({ selected }) => setCurrentPage(selected)}
              previousLabel={<HiChevronRight className="size-4" />}
              nextLabel={<HiChevronLeft className="size-4" />}
              breakLabel="…"
              marginPagesDisplayed={1}
              pageRangeDisplayed={3}
              containerClassName="flex items-center gap-1"
              pageLinkClassName="flex size-9 items-center justify-center rounded-xl border border-slate-200 text-sm text-slate-600 transition hover:border-[#3E4095]/30 hover:text-[#3E4095]"
              activeLinkClassName="!border-[#3E4095] !bg-[#3E4095] !text-white hover:!text-white"
              previousLinkClassName="flex size-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-[#3E4095]/30 hover:text-[#3E4095]"
              nextLinkClassName="flex size-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-[#3E4095]/30 hover:text-[#3E4095]"
              disabledClassName="opacity-40 pointer-events-none"
              breakClassName="px-1 text-slate-400"
            />
          </div>
        )}
      </div>

      {isModalOpen && (
        <EditCategoryModal
          category={selectedCategory}
          onClose={() => setIsModalOpen(false)}
          refetch={refetch}
        />
      )}
    </>
  );
}
