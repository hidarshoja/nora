import { useState } from "react";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import {
  HiChatBubbleLeftEllipsis,
  HiCheckCircle,
  HiNoSymbol,
  HiXMark,
} from "react-icons/hi2";
import useGet from "../../hooks/useGet";
import usePost from "../../hooks/usePost";
import { handleToast } from "../../utils/message";
import useUpdate from "../../hooks/useUpdate";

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
      {published ? "منتشر شده" : "در انتظار"}
    </span>
  );
}

export default function BlogComments() {
  const { data: comments, isLoading } = useGet(["comment", "blog"], "/comment");
  const { mutateAsync, isPending } = usePost("/comment/reply", [
    "comment",
    "blog",
  ]);
  const { mutateAsync: mutateAsyncStatus } = useUpdate("/comment", [
    "comment",
    "blog",
  ]);

  const [selectedComment, setSelectedComment] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [reply, setReply] = useState("");

  const handleStatus = async (id, state) => {
    const body = { status: state === "inactive" ? "published" : "inactive" };
    try {
      await mutateAsyncStatus({ slug: id, body });
      handleToast("success", "وضعیت کامنت با موفقیت تغییر کرد");
    } catch {
      handleToast("error", "تغییر وضعیت با خطا مواجه شد");
    }
  };

  const handleSubmitReply = async () => {
    if (!reply.trim()) {
      handleToast("error", "متن پاسخ را وارد کنید");
      return;
    }

    try {
      await mutateAsync({
        comment_id: selectedComment.id,
        body: reply,
      });
      handleToast("success", "پاسخ کامنت ثبت شد");
      setSelectedComment(null);
      setIsModalOpen(false);
      setReply("");
    } catch {
      handleToast("error", "ثبت پاسخ با خطا مواجه شد");
    }
  };

  if (isLoading) return <TableSkeleton />;

  const commentList = comments?.data ?? [];

  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50">
              <tr>
                {[
                  "آیدی",
                  "تاریخ",
                  "کاربر",
                  "بلاگ",
                  "متن",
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
              {commentList.length > 0 ? (
                commentList.map((comment) => (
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
                      {comment.username}
                    </td>
                    <td className="max-w-[140px] px-4 py-4 text-center text-sm text-slate-600">
                      {comment.blogs?.name}
                    </td>
                    <td className="max-w-[180px] px-4 py-4 text-center text-sm text-slate-500">
                      {(comment.body || "").slice(0, 50)}
                      {(comment.body || "").length > 50 ? "…" : ""}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center">
                      <StatusBadge status={comment.status} />
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedComment(comment);
                            setIsModalOpen(true);
                          }}
                          className="flex size-9 items-center justify-center rounded-xl border border-[#3E4095]/20 bg-[#3E4095]/10 text-[#3E4095] transition hover:bg-[#3E4095] hover:text-white"
                          aria-label="پاسخ"
                        >
                          <HiChatBubbleLeftEllipsis className="size-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleStatus(comment.id, comment.status)
                          }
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
                  <td colSpan={7} className="px-4 py-16 text-center text-slate-500">
                    کامنتی یافت نشد
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog
        open={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setReply("");
        }}
        className="relative z-50"
      >
        <div className="fixed inset-0 bg-slate-900/50" aria-hidden="true" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <DialogPanel className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <DialogTitle className="font-YekanBakh-ExtraBold text-lg text-slate-800">
                پاسخ به کامنت
              </DialogTitle>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="flex size-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <HiXMark className="size-5" />
              </button>
            </div>

            <div className="mb-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
              {selectedComment?.body}
            </div>

            <textarea
              rows={4}
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder="متن پاسخ..."
              className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#3E4095] focus:ring-2 focus:ring-[#3E4095]/20"
            />

            <div className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={handleSubmitReply}
                disabled={isPending}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#3E4095] py-2.5 text-sm font-bold text-white hover:bg-[#2d2f6e] disabled:opacity-70"
              >
                {isPending ? "در حال ارسال..." : "ارسال پاسخ"}
              </button>
            </div>
          </DialogPanel>
        </div>
      </Dialog>
    </>
  );
}
