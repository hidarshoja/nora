import {
  HiCheckCircle,
  HiNoSymbol,
  HiStar,
} from "react-icons/hi2";
import useGet from "../../hooks/useGet";
import useUpdate from "../../hooks/useUpdate";
import { handleToast } from "../../utils/message";

function TableSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-100 bg-white p-6">
      <div className="h-64 rounded-xl bg-slate-200" />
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
      {published ? "فعال" : "در انتظار"}
    </span>
  );
}

export default function CommentProduct() {
  const { data, isLoading } = useGet(["product-comment"], "/product-comment");
  const { mutateAsync: mutateAsyncStatus } = useUpdate("/product-comment", [
    "product-comment",
    "product",
  ]);

  const handleStatus = async (id) => {
    try {
      await mutateAsyncStatus({ slug: id, body: {} });
      handleToast("success", "وضعیت کامنت با موفقیت تغییر کرد");
    } catch {
      handleToast("error", "تغییر وضعیت با خطا مواجه شد");
    }
  };

  if (isLoading) return <TableSkeleton />;

  const comments = data?.data?.comments ?? [];

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-100">
          <thead className="bg-slate-50">
            <tr>
              {[
                "ردیف",
                "تاریخ",
                "کاربر",
                "محصول",
                "متن",
                "امتیاز",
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
          <tbody className="divide-y divide-slate-100">
            {comments.length > 0 ? (
              comments.map((comment) => (
                <tr key={comment.id} className="hover:bg-slate-50/80">
                  <td className="whitespace-nowrap px-4 py-4 text-center text-sm text-slate-500">
                    #{comment.id}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-center text-sm text-slate-600">
                    {new Intl.DateTimeFormat("fa-IR").format(
                      new Date(comment.createdAt)
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-center text-sm text-slate-800">
                    {comment.user.first_name} {comment.user.last_name}
                  </td>
                  <td className="max-w-[140px] px-4 py-4 text-center text-sm text-slate-600">
                    {comment.product.name}
                  </td>
                  <td className="max-w-[200px] px-4 py-4 text-center text-sm text-slate-500">
                    {comment.body}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-center">
                    <span className="inline-flex items-center gap-1 text-sm font-medium text-yellow-600">
                      <HiStar className="size-4" />
                      {comment.rate}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-center">
                    <StatusBadge status={comment.status} />
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex justify-center">
                      <button
                        type="button"
                        onClick={() => handleStatus(comment.id)}
                        className={`flex size-9 items-center justify-center rounded-xl border transition ${
                          comment.status === "published"
                            ? "border-red-200 text-red-500 hover:bg-red-50"
                            : "border-emerald-200 text-emerald-600 hover:bg-emerald-50"
                        }`}
                        aria-label="تغییر وضعیت"
                      >
                        {comment.status === "published" ? (
                          <HiNoSymbol className="size-4" />
                        ) : (
                          <HiCheckCircle className="size-4" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="px-4 py-16 text-center text-slate-500">
                  کامنتی یافت نشد
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
