import { useState } from "react";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { HiPencilSquare, HiTrash, HiXMark, HiPlus } from "react-icons/hi2";
import useGet from "../../hooks/useGet";
import useDelete from "../../hooks/useDelete";
import { handleToast } from "../../utils/message";
import usePost from "../../hooks/usePost";
import useUpdate from "../../hooks/useUpdate";
import { getFormData } from "../../utils/form-data";

const inputClass =
  "w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#3E4095] focus:ring-2 focus:ring-[#3E4095]/20";

function truncateText(text, maxLength = 60) {
  if (!text) return "—";
  return text.length > maxLength ? `${text.slice(0, maxLength)}…` : text;
}

function TableSkeleton() {
  return (
    <div className="animate-pulse space-y-4 rounded-2xl border border-slate-100 bg-white p-6">
      <div className="h-32 rounded-xl bg-slate-200" />
      <div className="h-64 rounded-xl bg-slate-200" />
    </div>
  );
}

function StatusBadge({ status }) {
  const active = status === "active";
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
        active
          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
          : "bg-red-50 text-red-600 ring-1 ring-red-500/20"
      }`}
    >
      {active ? "فعال" : "غیرفعال"}
    </span>
  );
}

export default function QuestionsTab() {
  const [form, setForm] = useState({ name: "", description: "" });
  const [isOpen, setIsOpen] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState(null);

  const { data: question, isLoading } = useGet(["question"], "/question");
  const { mutateAsync: mutateAsyncAdd, isPending: adding } = usePost(
    "/question",
    ["question"]
  );
  const { mutateAsync: mutateAsyncDelete } = useDelete("/question", [
    "question",
  ]);
  const { mutateAsync: mutateAsyncUpdate, isPending: updating } = useUpdate(
    "/question",
    ["question"]
  );

  const questions = question?.data ?? [];

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    if (!form.name?.trim() || !form.description?.trim()) {
      handleToast("error", "موضوع و پاسخ را وارد کنید");
      return;
    }
    try {
      await mutateAsyncAdd(form);
      handleToast("success", "سوال با موفقیت اضافه شد");
      setForm({ name: "", description: "" });
    } catch {
      handleToast("error", "ثبت سوال با خطا مواجه شد");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("آیا از حذف این سوال مطمئن هستید؟")) return;
    try {
      await mutateAsyncDelete(id);
      handleToast("success", "سوال با موفقیت حذف شد");
    } catch {
      handleToast("error", "حذف با خطا مواجه شد");
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    const body = getFormData(e.target);
    try {
      await mutateAsyncUpdate({ slug: selectedQuestion.id, body });
      handleToast("success", "سوال با موفقیت ویرایش شد");
      setIsOpen(false);
    } catch {
      handleToast("error", "ویرایش با خطا مواجه شد");
    }
  };

  if (isLoading) return <TableSkeleton />;

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAddQuestion}
        className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6"
      >
        <h2 className="font-YekanBakh-ExtraBold text-base text-slate-800">
          افزودن سوال جدید
        </h2>
        <div className="mt-4 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              موضوع سوال
            </label>
            <input
              name="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="مثلاً: نحوه ارسال سفارش"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              پاسخ
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              rows={3}
              placeholder="پاسخ سوال..."
              className={`${inputClass} resize-none`}
            />
          </div>
          <button
            type="submit"
            disabled={adding}
            className="inline-flex items-center gap-2 rounded-xl bg-[#3E4095] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#2d2f6e] disabled:opacity-70"
          >
            <HiPlus className="size-4" />
            {adding ? "در حال ثبت..." : "ثبت سوال"}
          </button>
        </div>
      </form>

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50">
              <tr>
                {["ردیف", "موضوع", "پاسخ", "وضعیت", "عملیات"].map((header) => (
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
              {questions.length > 0 ? (
                questions.map((q) => (
                  <tr key={q.id} className="hover:bg-slate-50/80">
                    <td className="whitespace-nowrap px-4 py-4 text-center text-sm text-slate-500">
                      #{q.id}
                    </td>
                    <td className="max-w-[160px] px-4 py-4 text-center text-sm font-medium text-slate-800">
                      {q.name}
                    </td>
                    <td className="max-w-[240px] px-4 py-4 text-center text-sm text-slate-600">
                      <span className="block truncate" title={q.description}>
                        {truncateText(q.description)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center">
                      <StatusBadge status={q.status} />
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setIsOpen(true);
                            setSelectedQuestion(q);
                          }}
                          className="flex size-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-[#3E4095]/30 hover:text-[#3E4095]"
                          aria-label="ویرایش"
                        >
                          <HiPencilSquare className="size-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(q.id)}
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
                  <td colSpan={5} className="px-4 py-16 text-center text-slate-500">
                    سوالی ثبت نشده است
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={isOpen} onClose={() => setIsOpen(false)} className="relative z-50">
        <div className="fixed inset-0 bg-slate-900/50" aria-hidden="true" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <DialogPanel className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <DialogTitle className="font-YekanBakh-ExtraBold text-lg text-slate-800">
                ویرایش سوال
              </DialogTitle>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="flex size-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <HiXMark className="size-5" />
              </button>
            </div>
            <form onSubmit={handleEdit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  موضوع
                </label>
                <input
                  name="name"
                  defaultValue={selectedQuestion?.name}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  پاسخ
                </label>
                <textarea
                  name="description"
                  rows={4}
                  defaultValue={selectedQuestion?.description}
                  className={`${inputClass} resize-none`}
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="flex flex-1 rounded-xl bg-[#3E4095] py-2.5 text-sm font-bold text-white hover:bg-[#2d2f6e] disabled:opacity-70"
                >
                  {updating ? "در حال ذخیره..." : "ذخیره"}
                </button>
              </div>
            </form>
          </DialogPanel>
        </div>
      </Dialog>
    </div>
  );
}
