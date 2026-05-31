import { useState } from "react";
import { HiPhoto, HiXMark } from "react-icons/hi2";
import { handleToast } from "../../utils/message";
import { getFormData } from "../../utils/form-data";
import { transformedErrors } from "../../utils";
import useGet from "../../hooks/useGet";
import usePost from "../../hooks/usePost";
import { handleImageChange } from "../../utils/image-lib";
import { carManufacturers, iranianCars } from "../../constant/cars-data";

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

function FormSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-100 bg-white p-6">
      <div className="h-96 rounded-xl bg-slate-200" />
    </div>
  );
}

export default function AddProduct() {
  const [images, setImages] = useState([]);
  const [errors, setErrors] = useState(null);
  const [suggestion, setSuggestion] = useState("inactive");

  const { data: categories, isLoading } = useGet(["category"], "/category");
  const { mutateAsync, isPending } = usePost("/product", ["product"]);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (images.length >= 5) {
      handleToast("error", "حداکثر می‌توانید ۵ عکس اضافه کنید.");
      return;
    }

    setImages((prev) => [...prev, file]);
    e.target.value = "";
  };

  const handleRemoveImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const hashedImaged = await handleImageChange(images);

    if (hashedImaged.length === 0) {
      handleToast("error", "حداقل یک تصویر انتخاب کنید");
      return;
    }

    try {
      const body = {
        ...getFormData(e.target),
        images: hashedImaged,
        suggestion,
      };

      if (Number(body?.price) < Number(body?.price_with_off)) {
        handleToast("error", "قیمت تخفیف‌دار نباید بیشتر از قیمت اصلی باشد");
        return;
      }

      await mutateAsync(body);
      handleToast("success", "محصول با موفقیت اضافه شد");
      e.target.reset();
      setImages([]);
      setErrors(null);
    } catch (error) {
      if (error.response?.data?.errors) {
        setErrors(transformedErrors(error.response.data.errors));
      }
    }
  };

  if (isLoading) return <FormSkeleton />;

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6"
    >
      <h2 className="font-YekanBakh-ExtraBold text-lg text-slate-800">
        افزودن محصول جدید
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        اطلاعات محصول را تکمیل و تصاویر را آپلود کنید
      </p>

      <div className="mt-6">
        <FormField label="تصاویر محصول (حداکثر ۵)" error={errors?.images?.[0]}>
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 transition hover:border-[#3E4095]/30 hover:bg-[#3E4095]/5">
            <HiPhoto className="size-8 text-slate-400" />
            <span className="mt-2 text-sm text-slate-500">
              کلیک کنید یا تصویر را بکشید
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </label>
        </FormField>

        {images.length > 0 && (
          <div className="mb-6 flex flex-wrap gap-3">
            {images.map((image, index) => (
              <div key={index} className="relative">
                <img
                  src={URL.createObjectURL(image)}
                  alt={`preview-${index + 1}`}
                  className="size-20 rounded-xl border border-slate-200 object-cover"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveImage(index)}
                  className="absolute -left-2 -top-2 flex size-6 items-center justify-center rounded-full bg-red-500 text-white shadow-sm"
                >
                  <HiXMark className="size-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-x-4 sm:grid-cols-2">
        <FormField label="نام محصول" error={errors?.name?.[0]}>
          <input type="text" name="name" className={inputClass} />
        </FormField>
        <FormField label="تعداد موجود" error={errors?.amount?.[0]}>
          <input type="number" name="amount" className={inputClass} />
        </FormField>
        <FormField label="قیمت اصلی (تومان)" error={errors?.price?.[0]}>
          <input type="number" name="price" className={inputClass} />
        </FormField>
        <FormField
          label="قیمت تخفیف‌دار (تومان)"
          error={errors?.price_with_off?.[0]}
        >
          <input type="number" name="price_with_off" className={inputClass} />
        </FormField>
        <FormField label="دسته‌بندی" error={errors?.category_id?.[0]}>
          <select name="category_id" className={selectClass} defaultValue="">
            <option value="">انتخاب دسته‌بندی</option>
            {categories?.data?.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="نوع خودرو" error={errors?.machine?.[0]}>
          <select name="machine" className={selectClass} defaultValue="">
            <option value="">انتخاب نوع خودرو</option>
            {iranianCars.map((car) => (
              <option key={car} value={car}>
                {car}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="نوع محصول" error={errors?.brand?.[0]}>
          <select name="brand" className={selectClass} defaultValue="">
            <option value="">انتخاب نوع محصول</option>
            {carManufacturers.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="برند محصول" error={errors?.material?.[0]}>
          <input type="text" name="material" className={inputClass} />
        </FormField>
      </div>

      <FormField label="توضیحات" error={errors?.description?.[0]}>
        <textarea
          name="description"
          rows={4}
          className={`${inputClass} resize-none`}
          placeholder="توضیحات محصول..."
        />
      </FormField>

      <label className="mb-6 flex cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          checked={suggestion === "active"}
          onChange={() =>
            setSuggestion(suggestion === "inactive" ? "active" : "inactive")
          }
          className="size-4 rounded border-slate-300 text-[#3E4095] focus:ring-[#3E4095]/20"
        />
        <span className="text-sm text-slate-700">این محصول را پیشنهاد می‌کنید؟</span>
      </label>

      <button
        type="submit"
        disabled={isPending}
        className="flex items-center justify-center gap-2 rounded-xl bg-[#3E4095] px-8 py-3 text-sm font-bold text-white transition hover:bg-[#2d2f6e] disabled:opacity-70"
      >
        {isPending && (
          <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
        )}
        {isPending ? "در حال افزودن..." : "افزودن محصول"}
      </button>
    </form>
  );
}
