import { useEffect, useState } from "react";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { HiXMark, HiPhoto } from "react-icons/hi2";
import useUpdate from "../../hooks/useUpdate";
import { handleToast } from "../../utils/message";
import useGet from "../../hooks/useGet";
import { getFormData } from "../../utils/form-data";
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

function hasRichText(html) {
  if (!html) return false;
  return String(html)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .trim().length > 0;
}

export default function BlogEdit({ blog, onClose, refetch }) {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [category, setCategory] = useState("");
  const [body, setBody] = useState("");

  const { data, isLoading } = useGet(["show-blog", blog], `/blog/show/${blog}`);
  const { mutateAsync, isPending } = useUpdate("/blog", ["blog"]);

  useEffect(() => {
    if (data?.data?.category) setCategory(data.data.category);
    if (data?.data?.body != null) setBody(data.data.body);
  }, [data]);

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
    if (!hasRichText(body)) {
      handleToast("error", "لطفاً متن بلاگ را وارد کنید.");
      return;
    }

    const payload = {
      ...getFormData(e.target),
      body,
      image_url: image,
      category,
    };

    try {
      await mutateAsync({ slug: blog, body: payload });
      handleToast("success", "بلاگ با موفقیت ویرایش شد");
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
        <DialogPanel className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-100 bg-white p-6 shadow-xl">
          <div className="mb-5 flex items-center justify-between">
            <DialogTitle className="font-YekanBakh-ExtraBold text-lg text-slate-800">
              ویرایش بلاگ
            </DialogTitle>
            <button
              type="button"
              onClick={onClose}
              className="flex size-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100"
            >
              <HiXMark className="size-5" />
            </button>
          </div>

          {isLoading ? (
            <div className="animate-pulse space-y-4">
              <div className="mx-auto size-32 rounded-xl bg-slate-200" />
              <div className="h-10 rounded-xl bg-slate-200" />
              <div className="h-40 rounded-xl bg-slate-200" />
            </div>
          ) : (
            <form onSubmit={handleEdit} className="space-y-4">
              <div className="flex justify-center">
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

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  عنوان
                </label>
                <input
                  type="text"
                  name="name"
                  defaultValue={data?.data?.name}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  تصویر جدید (اختیاری)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="block w-full text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-[#3E4095]/10 file:px-4 file:py-2 file:text-sm file:font-medium file:text-[#3E4095]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  دسته‌بندی
                </label>
                <select
                  name="category"
                  className={selectClass}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="" disabled>
                    انتخاب دسته‌بندی
                  </option>
                  {BLOG_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  متن بلاگ
                </label>
                <RichTextEditor
                  value={body}
                  onChange={setBody}
                  placeholder="محتوای مطلب را با امکان فرمت‌بندی بنویسید..."
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#3E4095] py-2.5 text-sm font-bold text-white hover:bg-[#2d2f6e] disabled:opacity-70"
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
