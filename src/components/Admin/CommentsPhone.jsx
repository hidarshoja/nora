import { useState } from "react";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import {
  HiChatBubbleLeftEllipsis,
  HiEnvelope,
  HiXMark,
} from "react-icons/hi2";
import useGet from "../../hooks/useGet";

function TableSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-100 bg-white p-6">
      <div className="h-64 rounded-xl bg-slate-200" />
    </div>
  );
}

function StatusBadge({ status }) {
  const answered = status === "awnsered";
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
        answered
          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
          : "bg-yellow-400/15 text-yellow-700 ring-1 ring-yellow-500/30"
      }`}
    >
      {answered ? "پاسخ داده شده" : "در انتظار پاسخ"}
    </span>
  );
}

export default function CommentsPhone() {
  const { data: contact, isLoading } = useGet(["contact"], "/contact");
  const [selectedComment, setSelectedComment] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (isLoading) return <TableSkeleton />;

  const messages = contact?.data?.contact ?? [];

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
                  "نام",
                  "پیام",
                  "ایمیل / تماس",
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
              {messages.length > 0 ? (
                messages.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80">
                    <td className="whitespace-nowrap px-4 py-4 text-center text-sm text-slate-500">
                      #{item.id}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center text-sm text-slate-600">
                      {new Intl.DateTimeFormat("fa-IR").format(
                        new Date(item.createdAt)
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center text-sm font-medium text-slate-800">
                      {item.name}
                    </td>
                    <td className="max-w-[220px] px-4 py-4 text-center text-sm text-slate-500">
                      {item.body}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center text-sm text-slate-600" dir="ltr">
                      {item.email}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex justify-center">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedComment(item);
                            setIsModalOpen(true);
                          }}
                          className="flex size-9 items-center justify-center rounded-xl border border-[#3E4095]/20 bg-[#3E4095]/10 text-[#3E4095] transition hover:bg-[#3E4095] hover:text-white"
                          aria-label="مشاهده پیام"
                        >
                          <HiChatBubbleLeftEllipsis className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-4 py-16 text-center text-slate-500">
                    پیامی یافت نشد
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        className="relative z-50"
      >
        <div className="fixed inset-0 bg-slate-900/50" aria-hidden="true" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <DialogPanel className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <DialogTitle className="font-YekanBakh-ExtraBold text-lg text-slate-800">
                {selectedComment?.name}
              </DialogTitle>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="flex size-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <HiXMark className="size-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <HiEnvelope className="size-4" />
                <span dir="ltr">{selectedComment?.email}</span>
              </div>
              <div className="rounded-xl bg-slate-50 p-4 text-sm leading-7 text-slate-700">
                {selectedComment?.body}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="mt-6 w-full rounded-xl bg-[#3E4095] py-2.5 text-sm font-bold text-white hover:bg-[#2d2f6e]"
            >
              بستن
            </button>
          </DialogPanel>
        </div>
      </Dialog>
    </>
  );
}
