import { useState } from "react";
import { HiPencilSquare, HiTrash } from "react-icons/hi2";
import useGet from "../../hooks/useGet";
import useDelete from "../../hooks/useDelete";
import { handleToast } from "../../utils/message";
import BlogEdit from "./BlogEdit";

function TableSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-100 bg-white p-6">
      <div className="h-80 rounded-xl bg-slate-200" />
    </div>
  );
}

function StatusBadge({ status }) {
  const published = status === "published";
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
        published
          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
          : "bg-yellow-400/15 text-yellow-700 ring-1 ring-yellow-500/30"
      }`}
    >
      {published ? "منتشر شده" : "پیش‌نویس"}
    </span>
  );
}

export default function BlogTable() {
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { data: blogs, isLoading, refetch } = useGet(["blog"], "/blog");
  const { mutateAsync } = useDelete("/blog", ["blog"]);

  const handleDelete = async (id) => {
    if (!window.confirm("آیا از حذف این مطلب مطمئن هستید؟")) return;
    try {
      await mutateAsync(id);
      handleToast("success", "بلاگ با موفقیت حذف شد");
    } catch {
      handleToast("error", "حذف بلاگ با خطا مواجه شد");
    }
  };

  if (isLoading) return <TableSkeleton />;

  const blogList = blogs?.data ?? [];

  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50">
              <tr>
                {[
                  "ردیف",
                  "تصویر",
                  "تاریخ",
                  "عنوان",
                  "خلاصه",
                  "دسته",
                  "وضعیت",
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
              {blogList.length > 0 ? (
                blogList.map((blog, index) => (
                  <tr key={blog.id} className="transition hover:bg-slate-50/80">
                    <td className="whitespace-nowrap px-4 py-4 text-center text-sm text-slate-500">
                      {index + 1}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex justify-center">
                        <img
                          src={
                            blog?.image_url
                              ? `${import.meta.env.VITE_API_BASE_URL}${blog.image_url}`
                              : "/assets/images/new-img/logo.png"
                          }
                          alt={blog.name}
                          className="size-12 rounded-xl border border-slate-100 object-cover"
                        />
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center text-sm text-slate-600">
                      {new Intl.DateTimeFormat("fa-IR").format(
                        new Date(blog.createdAt)
                      )}
                    </td>
                    <td className="max-w-[160px] px-4 py-4 text-center text-sm font-medium text-slate-800">
                      {blog.name}
                    </td>
                    <td className="max-w-[200px] px-4 py-4 text-center text-sm text-slate-500">
                      {(blog.body || "").slice(0, 40)}
                      {(blog.body || "").length > 40 ? "…" : ""}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center text-sm text-slate-600">
                      {blog.category}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center">
                      <StatusBadge status={blog.status} />
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedBlog(blog.id);
                            setIsModalOpen(true);
                          }}
                          className="flex size-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-[#3E4095]/30 hover:text-[#3E4095]"
                          aria-label="ویرایش"
                        >
                          <HiPencilSquare className="size-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(blog.id)}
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
                  <td colSpan={8} className="px-4 py-16 text-center">
                    <p className="font-YekanBakh-ExtraBold text-slate-600">
                      مطلبی ثبت نشده است
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <BlogEdit
          blog={selectedBlog}
          onClose={() => setIsModalOpen(false)}
          refetch={refetch}
        />
      )}
    </>
  );
}
