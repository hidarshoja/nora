import { useState } from "react";
import { HiPhoto, HiXMark } from "react-icons/hi2";
import { handleToast } from "../../utils/message";
import { transformedErrors } from "../../utils";
import usePost from "../../hooks/usePost";

const inputClass =
  "w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#3E4095] focus:ring-2 focus:ring-[#3E4095]/20";

export default function AddCategory() {
  const [newCategory, setNewCategory] = useState({ name: "", image_url: null });
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState(null);
  const { mutateAsync, isPending } = usePost("/category", ["category"]);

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
      setNewCategory((prev) => ({ ...prev, image_url: reader.result }));
      setPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    try {
      const response = await mutateAsync(newCategory);
      handleToast("success", response.data.message);
      setNewCategory({ name: "", image_url: null });
      setPreview(null);
      e.target.reset();
    } catch (err) {
      setError(transformedErrors(err?.response?.data?.errors));
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6"
    >
      <h2 className="font-YekanBakh-ExtraBold text-lg text-slate-800">
        افزودن دسته‌بندی
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        نام و تصویر دسته‌بندی جدید را وارد کنید
      </p>

      <div className="mt-6 space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            نام دسته‌بندی
          </label>
          <input
            type="text"
            name="name"
            value={newCategory.name}
            onChange={(e) =>
              setNewCategory((prev) => ({ ...prev, name: e.target.value }))
            }
            className={inputClass}
            placeholder="مثلاً: لوازم موتور"
          />
          {error?.name && (
            <p className="mt-1 text-xs text-red-500">{error.name[0]}</p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            تصویر دسته‌بندی
          </label>
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 transition hover:border-[#3E4095]/30 hover:bg-[#3E4095]/5">
            {preview ? (
              <div className="relative">
                <img
                  src={preview}
                  alt="preview"
                  className="size-24 rounded-xl border border-slate-200 object-cover"
                />
                <button
                  type="button"
                  onClick={(ev) => {
                    ev.preventDefault();
                    setPreview(null);
                    setNewCategory((prev) => ({ ...prev, image_url: null }));
                  }}
                  className="absolute -left-2 -top-2 flex size-6 items-center justify-center rounded-full bg-red-500 text-white"
                >
                  <HiXMark className="size-3.5" />
                </button>
              </div>
            ) : (
              <>
                <HiPhoto className="size-8 text-slate-400" />
                <span className="mt-2 text-sm text-slate-500">
                  انتخاب تصویر
                </span>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
          </label>
          {error?.image_url && (
            <p className="mt-1 text-xs text-red-500">{error.image_url[0]}</p>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="mt-6 flex items-center gap-2 rounded-xl bg-[#3E4095] px-8 py-3 text-sm font-bold text-white transition hover:bg-[#2d2f6e] disabled:opacity-70"
      >
        {isPending && (
          <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
        )}
        {isPending ? "در حال افزودن..." : "افزودن دسته‌بندی"}
      </button>
    </form>
  );
}
