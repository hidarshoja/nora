import { useState } from "react";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { HiXMark, HiPhoto } from "react-icons/hi2";
import useUpdate from "../../hooks/useUpdate";
import { handleToast } from "../../utils/message";
import useGet from "../../hooks/useGet";
import { getFormData } from "../../utils/form-data";

const inputClass =
  "w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#3E4095] focus:ring-2 focus:ring-[#3E4095]/20";

export default function EditCategoryModal({ category, onClose, refetch }) {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);

  const { data, isLoading } = useGet(
    ["categories", category],
    `/category/show/${category}`
  );
  const { mutateAsync, isPending } = useUpdate("/category", [
    "categories",
    "category",
  ]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      handleToast("error", "لطفاً یک تصویر انتخاب کنید.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setImage(reader.result);
      setPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    const body = {
      name: getFormData(e.target).name,
      image_url: image,
    };

    try {
      await mutateAsync({ slug: category, body });
      handleToast("success", "دسته‌بندی با موفقیت ویرایش شد");
      refetch();
      onClose();
    } catch {
      handleToast("error", "ویرایش با خطا مواجه شد");
    }
  };

  const currentImage = preview
    ? preview
    : data?.data?.image_url
      ? `${import.meta.env.VITE_API_BASE_URL}${data.data.image_url}`
      : null;

  return (
    <Dialog open onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-slate-900/50" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <DialogPanel className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-xl">
          <div className="mb-5 flex items-center justify-between">
            <DialogTitle className="font-YekanBakh-ExtraBold text-lg text-slate-800">
              ویرایش دسته‌بندی
            </DialogTitle>
            <button
              type="button"
              onClick={onClose}
              className="flex size-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            >
              <HiXMark className="size-5" />
            </button>
          </div>

          {isLoading ? (
            <div className="animate-pulse space-y-4">
              <div className="mx-auto size-32 rounded-xl bg-slate-200" />
              <div className="h-10 rounded-xl bg-slate-200" />
            </div>
          ) : (
            <form onSubmit={handleEdit}>
              <div className="mb-4 flex justify-center">
                {currentImage ? (
                  <img
                    src={currentImage}
                    alt=""
                    className="size-32 rounded-xl border border-slate-200 object-cover"
                  />
                ) : (
                  <div className="flex size-32 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50">
                    <HiPhoto className="size-8 text-slate-400" />
                  </div>
                )}
              </div>

              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                نام دسته‌بندی
              </label>
              <input
                type="text"
                name="name"
                defaultValue={data?.data?.name}
                className={`${inputClass} mb-4`}
              />

              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                تصویر جدید (اختیاری)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="mb-6 block w-full text-sm text-slate-500 file:mr-4 file:rounded-lg file:border-0 file:bg-[#3E4095]/10 file:px-4 file:py-2 file:text-sm file:font-medium file:text-[#3E4095]"
              />

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#3E4095] py-2.5 text-sm font-bold text-white transition hover:bg-[#2d2f6e] disabled:opacity-70"
                >
                  {isPending && (
                    <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  )}
                  {isPending ? "در حال ذخیره..." : "ذخیره"}
                </button>
              </div>
            </form>
          )}
        </DialogPanel>
      </div>
    </Dialog>
  );
}
