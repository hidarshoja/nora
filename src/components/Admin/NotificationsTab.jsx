import { useState } from "react";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import DatePicker, { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import "react-multi-date-picker/styles/layouts/mobile.css";
import {
  HiPencilSquare,
  HiTrash,
  HiXMark,
  HiPlus,
} from "react-icons/hi2";
import useGet from "../../hooks/useGet";
import useDelete from "../../hooks/useDelete";
import { handleToast } from "../../utils/message";
import { getFormData } from "../../utils/form-data";
import usePost from "../../hooks/usePost";
import { transformedErrors } from "../../utils";
import useUpdate from "../../hooks/useUpdate";

const inputClass =
  "w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#3E4095] focus:ring-2 focus:ring-[#3E4095]/20";

function persianToEnglishDigits(str) {
  return str.replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
}

function truncateText(text, maxLength = 60) {
  if (!text) return "—";
  return text.length > maxLength ? `${text.slice(0, maxLength)}…` : text;
}

function TableSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-100 bg-white p-6">
      <div className="h-64 rounded-xl bg-slate-200" />
    </div>
  );
}

export default function NotificationsTab() {
  const { data: notification, isLoading } = useGet(
    ["notification"],
    "/notification"
  );
  const { mutateAsync: mutateAsyncDelete } = useDelete("/notification", [
    "notification",
  ]);
  const { mutateAsync: mutateAsyncAdd, isPending: adding } = usePost(
    "/notification",
    ["notification"]
  );
  const { mutateAsync: mutateAsyncUpdate, isPending: updating } = useUpdate(
    "/notification",
    ["notification"]
  );

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedNotif, setSelectedNotif] = useState(null);
  const [error, setError] = useState(null);
  const [date, setDate] = useState(new DateObject());

  const openAdd = () => {
    setIsEditMode(false);
    setSelectedNotif(null);
    setError(null);
    setDate(new DateObject());
    setIsModalOpen(true);
  };

  const openEdit = (item) => {
    setIsEditMode(true);
    setSelectedNotif(item);
    setError(null);
    setDate(new DateObject());
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setIsEditMode(false);
    setSelectedNotif(null);
    setError(null);
  };

  const handleAddNotification = async (e) => {
    e.preventDefault();
    const body = {
      ...getFormData(e.target),
      expired_at: persianToEnglishDigits(date.format("YYYY-MM-DD")),
    };

    try {
      await mutateAsyncAdd(body);
      handleToast("success", "اطلاعیه با موفقیت اضافه شد");
      closeModal();
    } catch (err) {
      setError(transformedErrors(err?.response?.data?.errors));
    }
  };

  const handleUpdateNotification = async (e) => {
    e.preventDefault();
    const body = {
      ...getFormData(e.target),
      expired_at: persianToEnglishDigits(date.format("YYYY-MM-DD")),
    };

    try {
      await mutateAsyncUpdate({ slug: selectedNotif.id, body });
      handleToast("success", "اطلاعیه با موفقیت ویرایش شد");
      closeModal();
    } catch (err) {
      setError(transformedErrors(err?.response?.data?.errors));
    }
  };

  const handleDeleteNotification = async (id) => {
    if (!window.confirm("آیا از حذف این اطلاعیه مطمئن هستید؟")) return;
    try {
      await mutateAsyncDelete(id);
      handleToast("success", "اطلاعیه با موفقیت حذف شد");
    } catch {
      handleToast("error", "حذف با خطا مواجه شد");
    }
  };

  if (isLoading) return <TableSkeleton />;

  const notifications = notification?.data ?? [];

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-[#3E4095] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#2d2f6e]"
        >
          <HiPlus className="size-4" />
          اطلاعیه جدید
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50">
              <tr>
                {[
                  "آیدی",
                  "تاریخ",
                  "موضوع",
                  "تاریخ انقضا",
                  "متن",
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
              {notifications.length > 0 ? (
                notifications.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80">
                    <td className="whitespace-nowrap px-4 py-4 text-center text-sm text-slate-500">
                      #{item.id}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center text-sm text-slate-600">
                      {new Intl.DateTimeFormat("fa-IR").format(
                        new Date(item.createdAt)
                      )}
                    </td>
                    <td className="max-w-[140px] px-4 py-4 text-center text-sm font-medium text-slate-800">
                      {item.title}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center text-sm text-[#3E4095]">
                      {item.expired_at}
                    </td>
                    <td className="max-w-[240px] px-4 py-4 text-center text-sm text-slate-600">
                      <span className="block truncate" title={item.description}>
                        {truncateText(item.description)}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="flex size-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-[#3E4095]/30 hover:text-[#3E4095]"
                          aria-label="ویرایش"
                        >
                          <HiPencilSquare className="size-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteNotification(item.id)}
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
                  <td colSpan={6} className="px-4 py-16 text-center text-slate-500">
                    اطلاعیه‌ای ثبت نشده است
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={isModalOpen} onClose={closeModal} className="relative z-50">
        <div className="fixed inset-0 bg-slate-900/50" aria-hidden="true" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <DialogPanel className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <DialogTitle className="font-YekanBakh-ExtraBold text-lg text-slate-800">
                {isEditMode ? "ویرایش اطلاعیه" : "اطلاعیه جدید"}
              </DialogTitle>
              <button
                type="button"
                onClick={closeModal}
                className="flex size-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <HiXMark className="size-5" />
              </button>
            </div>

            <form
              onSubmit={
                isEditMode ? handleUpdateNotification : handleAddNotification
              }
              className="space-y-4"
            >
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  موضوع
                </label>
                <input
                  type="text"
                  name="title"
                  defaultValue={isEditMode ? selectedNotif?.title : ""}
                  className={inputClass}
                />
                {error?.title && (
                  <p className="mt-1 text-xs text-red-500">{error.title[0]}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  تاریخ انقضا
                </label>
                <DatePicker
                  name="expired_at"
                  format="YYYY-MM-DD"
                  inputMode="none"
                  className="rmdp-mobile w-full"
                  inputClass={inputClass}
                  calendar={persian}
                  locale={persian_fa}
                  onChange={setDate}
                  value={date}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  متن اطلاعیه
                </label>
                <textarea
                  rows={4}
                  name="description"
                  defaultValue={isEditMode ? selectedNotif?.description : ""}
                  className={`${inputClass} resize-none`}
                />
                {error?.description && (
                  <p className="mt-1 text-xs text-red-500">
                    {error.description[0]}
                  </p>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={adding || updating}
                  className="flex flex-1 rounded-xl bg-[#3E4095] py-2.5 text-sm font-bold text-white hover:bg-[#2d2f6e] disabled:opacity-70"
                >
                  {adding || updating
                    ? "در حال ذخیره..."
                    : isEditMode
                      ? "ذخیره"
                      : "ثبت"}
                </button>
              </div>
            </form>
          </DialogPanel>
        </div>
      </Dialog>
    </div>
  );
}
