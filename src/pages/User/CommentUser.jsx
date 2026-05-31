import { useState } from "react";
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react";
import {
  HiChatBubbleLeftRight,
  HiEye,
  HiStar,
  HiXMark,
} from "react-icons/hi2";
import useGet from "../../hooks/useGet";
import { useAtomValue } from "jotai";
import { userProfile } from "../../stores/store";

const TABLE_HEADERS = [
  "ردیف",
  "تاریخ",
  "محصول",
  "امتیاز",
  "وضعیت",
  "مشاهده",
];

function formatDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("fa-IR", {
    day: "2-digit",
    year: "numeric",
    month: "short",
  }).format(new Date(value));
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
      {published ? "منتشر شده" : "در انتظار"}
    </span>
  );
}

function PageSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-24 rounded-2xl bg-slate-200" />
      <div className="h-64 rounded-2xl bg-slate-200" />
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-12 text-center">
      <HiChatBubbleLeftRight className="size-10 text-slate-300" />
      <p className="mt-3 font-YekanBakh-Bold text-sm text-slate-600">
        هنوز نظری ثبت نکرده‌اید
      </p>
      <p className="mt-1 text-sm text-slate-500">
        پس از خرید محصول می‌توانید نظر خود را ثبت کنید
      </p>
    </div>
  );
}

export default function CommentUser() {
  const user = useAtomValue(userProfile);
  const { data, isLoading } = useGet(
    [`product-comment-${user?.id}`],
    `/product-comment/${user?.id}`
  );

  const [selectedComment, setSelectedComment] = useState(null);

  const comments = data?.data ?? [];

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-100 bg-white px-5 py-6 shadow-sm sm:px-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3E4095]/10 px-3 py-1 text-xs font-medium text-[#3E4095]">
          <HiChatBubbleLeftRight className="size-3.5" />
          نظرات
        </span>
        <h1 className="mt-2 font-YekanBakh-ExtraBlack text-xl text-slate-800 sm:text-2xl">
          نظرات شما
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          لیست نظراتی که برای محصولات ثبت کرده‌اید
        </p>
        <div className="mt-3 h-1 w-12 rounded-full bg-yellow-400" />
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        {comments.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50">
                <tr>
                  {TABLE_HEADERS.map((header) => (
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
                {comments.map((comment) => (
                  <tr key={comment.id} className="hover:bg-slate-50/80">
                    <td className="whitespace-nowrap px-4 py-4 text-center text-sm text-slate-500">
                      #{comment.id}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center text-sm text-slate-600">
                      {formatDate(comment.createdAt)}
                    </td>
                    <td className="max-w-[160px] px-4 py-4 text-center text-sm text-slate-800">
                      {comment.product?.name ?? "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center">
                      <span className="inline-flex items-center gap-1 text-sm font-medium text-yellow-600">
                        <HiStar className="size-4" />
                        {comment.rate ?? "—"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center">
                      <StatusBadge status={comment.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center">
                      <button
                        type="button"
                        onClick={() => setSelectedComment(comment.body)}
                        className="mx-auto flex size-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-[#3E4095]/30 hover:text-[#3E4095]"
                        aria-label="مشاهده نظر"
                      >
                        <HiEye className="size-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6">
            <EmptyState />
          </div>
        )}
      </div>

      <Dialog
        open={!!selectedComment}
        onClose={() => setSelectedComment(null)}
        className="relative z-50"
      >
        <DialogBackdrop className="fixed inset-0 bg-slate-900/50" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <DialogPanel className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <DialogTitle className="font-YekanBakh-ExtraBold text-lg text-slate-800">
                متن نظر
              </DialogTitle>
              <button
                type="button"
                onClick={() => setSelectedComment(null)}
                className="flex size-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                aria-label="بستن"
              >
                <HiXMark className="size-5" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-7 text-slate-600">
              {selectedComment}
            </p>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedComment(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                بستن
              </button>
            </div>
          </DialogPanel>
        </div>
      </Dialog>
    </div>
  );
}
