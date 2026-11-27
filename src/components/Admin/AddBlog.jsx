import { useState } from "react";
import { HiPhoto } from "react-icons/hi2";
import usePost from "../../hooks/usePost";
import { handleToast } from "../../utils/message";
import { getFormData } from "../../utils/form-data";
import { transformedErrors } from "../../utils";
import RichTextEditor from "./RichTextEditor";

const BLOG_CATEGORIES = [
  "فرمان",
  "جلوبندی",
  "موتور",
  "برقی",
  "مکانیزم و استاندارد",
  "تزئینی",
  "گیریبکس",
];

const inputClass =
  "w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#3E4095] focus:ring-2 focus:ring-[#3E4095]/20";

const selectClass =
  "w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#3E4095] focus:ring-2 focus:ring-[#3E4095]/20";

function FormField({ label, error, children }) {
  return (
    <div className="mb-4">
      <label className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}

function hasRichText(html) {
  if (!html) return false;
  return String(html)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .trim().length > 0;
}

export default function AddBlog() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [body, setBody] = useState("");
  const [error, setError] = useState(null);
  const { mutateAsync, isPending } = usePost("/blog", ["blog"]);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!image) {
      handleToast("error", "لطفاً یک تصویر انتخاب کنید.");
      return;
    }
    if (!hasRichText(body)) {
      handleToast("error", "لطفاً متن بلاگ را وارد کنید.");
      return;
    }

    const payload = {
      ...getFormData(e.target),
      body,
      image_url: image,
    };

    try {
      await mutateAsync(payload);
      handleToast("success", "بلاگ با موفقیت اضافه شد");
      e.target.reset();
      setImage(null);
      setPreview(null);
      setBody("");
      setError(null);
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
        افزودن مطلب جدید
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        عنوان، دسته و محتوای وبلاگ را وارد کنید
      </p>

      <div className="mt-6">
        <FormField label="تصویر شاخص" error={error?.image_url?.[0]}>
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 transition hover:border-[#3E4095]/30 hover:bg-[#3E4095]/5">
            {preview ? (
              <img
                src={preview}
                alt="preview"
                className="size-32 rounded-xl border border-slate-200 object-cover"
              />
            ) : (
              <>
                <HiPhoto className="size-8 text-slate-400" />
                <span className="mt-2 text-sm text-slate-500">انتخاب تصویر</span>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
          </label>
        </FormField>

        <FormField label="عنوان بلاگ" error={error?.name?.[0]}>
          <input type="text" name="name" className={inputClass} />
        </FormField>

        <FormField label="دسته‌بندی" error={error?.category?.[0]}>
          <select name="category" className={selectClass} defaultValue="">
            <option value="" disabled>
              انتخاب دسته‌بندی
            </option>
            {BLOG_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="متن بلاگ" error={error?.body?.[0]}>
          <RichTextEditor
            value={body}
            onChange={setBody}
            placeholder="محتوای مطلب را با امکان فرمت‌بندی بنویسید..."
          />
        </FormField>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="flex items-center gap-2 rounded-xl bg-[#3E4095] px-8 py-3 text-sm font-bold text-white transition hover:bg-[#2d2f6e] disabled:opacity-70"
      >
        {isPending && (
          <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
        )}
        {isPending ? "در حال افزودن..." : "افزودن بلاگ"}
      </button>
    </form>
  );
}
