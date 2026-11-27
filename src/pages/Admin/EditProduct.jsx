import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import {
  HiPhoto,
  HiXMark,
  HiPencilSquare,
  HiArrowRight,
  HiExclamationTriangle,
} from "react-icons/hi2";
import useGet from "../../hooks/useGet";
import { carManufacturers, iranianCars } from "../../constant/cars-data";
import { handleToast } from "../../utils/message";
import useDelete from "../../hooks/useDelete";
import { getFormData } from "../../utils/form-data";
import useUpdate from "../../hooks/useUpdate";
import { transformedErrors } from "../../utils";
import { handleImageChange } from "../../utils/image-lib";
import PriceInput from "../../components/Admin/PriceInput";
import RichTextEditor from "../../components/Admin/RichTextEditor";
import ProductSeoFields from "../../components/Admin/ProductSeoFields";
import { productSeoPayload } from "../../utils/product-seo-form";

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

function PageSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-16 rounded-2xl bg-slate-200" />
      <div className="h-[600px] rounded-2xl bg-slate-200" />
    </div>
  );
}

export default function EditProduct() {
  const [images, setImages] = useState([]);
  const [suggestion, setSuggestion] = useState("inactive");
  const [selectedProduct, setSelectedProduct] = useState({
    category_id: "",
    machine: "",
    brand: "",
  });
  const [errors, setErrors] = useState(null);
  const [imageId, setImageId] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [callForPrice, setCallForPrice] = useState(false);
  const [productType, setProductType] = useState("single");
  const [price, setPrice] = useState("");
  const [priceWithOff, setPriceWithOff] = useState("");
  const [cooperationPrice, setCooperationPrice] = useState("");
  const [description, setDescription] = useState("");

  const { slug } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: categories } = useGet(["category"], "/category");
  const { data, isLoading: loading } = useGet(
    ["product-single", slug],
    `/product/admin/show/${slug}`
  );
  const product = data?.data?.product;
  const { mutateAsync, isPending: deletingImage } = useDelete(
    "/product/image/delete",
    ["product-single"]
  );
  const { mutateAsync: mutate, isPending: saving } = useUpdate("/product", [
    "product-single",
    "product",
  ]);

  useEffect(() => {
    const p = data?.data?.product;
    if (!p) return;
    setSelectedProduct({
      category_id: p.categories?.id ?? "",
      machine: p.machine ?? "",
      brand: p.brand ?? "",
    });
    setSuggestion(p.suggestion ?? "inactive");
    setCallForPrice(p.call_for_price === "active");
    setProductType(p.product_type === "group" ? "group" : "single");
    setPrice(p.price != null && p.price !== "0" ? String(p.price) : "");
    setPriceWithOff(p.price_with_off != null ? String(p.price_with_off) : "");
    setCooperationPrice(
      p.cooperation_price != null ? String(p.cooperation_price) : ""
    );
    setDescription(p.description ?? "");
  }, [data]);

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

  const handleRemoveNewImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleRemoveExistingImage = async () => {
    try {
      await mutateAsync(imageId);
      handleToast("success", "عکس با موفقیت حذف شد");
      setIsOpen(false);
      setImageId(0);
    } catch {
      handleToast("error", "حذف تصویر با خطا مواجه شد");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const existingCount = data?.data?.product?.images?.length ?? 0;
    if (existingCount === 0 && images.length === 0) {
      handleToast("error", "حداقل یک عکس وارد کنید");
      return;
    }

    setErrors(null);
    const hashedImaged =
      images.length > 0 ? await handleImageChange(images) : [];
    const formData = getFormData(e.target);

    if (!callForPrice && (!price || Number(price) <= 0)) {
      handleToast("error", "برای غیرفعال بودن تماس برای قیمت، قیمت اصلی الزامی است");
      return;
    }

    if (
      !callForPrice &&
      priceWithOff &&
      Number(price) < Number(priceWithOff)
    ) {
      handleToast("error", "قیمت تخفیف‌دار نباید بیشتر از قیمت اصلی باشد");
      return;
    }

    const plainDescription = description
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/g, " ")
      .trim();

    if (!plainDescription) {
      handleToast("error", "توضیحات محصول را وارد کنید");
      return;
    }

    const body = {
      ...formData,
      ...productSeoPayload(formData),
      description,
      images: hashedImaged,
      ...selectedProduct,
      suggestion,
      call_for_price: callForPrice ? "active" : "inactive",
      product_type: productType,
      price: callForPrice ? "0" : price,
      price_with_off: callForPrice
        ? null
        : priceWithOff !== ""
          ? priceWithOff
          : null,
      cooperation_price: cooperationPrice !== "" ? cooperationPrice : null,
    };

    try {
      const response = await mutate({ slug, body });
      await queryClient.invalidateQueries({ predicate: query => ['product', 'product-single', 'admin-products'].includes(query.queryKey[0]) });
      if (response.data?.slug && response.data.slug !== slug) {
        const segments = window.location.pathname.split('/');
        const index = segments.findIndex(segment => decodeURIComponent(segment) === slug);
        if (index !== -1) { segments[index] = encodeURIComponent(response.data.slug); navigate(segments.join('/'), { replace: true }); }
      }
      handleToast("success", "محصول با موفقیت ویرایش شد");
      setErrors(null);
      setImages([]);
    } catch (error) {
      if (error.response?.data?.errors) {
        setErrors(transformedErrors(error.response.data.errors));
      } else {
        handleToast("error", error.response?.data?.message || "ویرایش محصول انجام نشد");
      }
    }
  };

  if (loading) return <PageSkeleton />;

  const existingImages = product?.images ?? [];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-100 bg-white px-5 py-6 shadow-sm sm:px-6">
        <Link
          to="/admin/dashboard/products"
          className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-[#3E4095] transition hover:text-[#2d2f6e]"
        >
          <HiArrowRight className="size-4" />
          بازگشت به محصولات
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3E4095]/10 px-3 py-1 text-xs font-medium text-[#3E4095]">
          <HiPencilSquare className="size-3.5" />
          ویرایش محصول
        </span>
        <h1 className="mt-2 font-YekanBakh-ExtraBlack text-xl text-slate-800 sm:text-2xl">
          {product?.name || "ویرایش محصول"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          اطلاعات و تصاویر محصول را به‌روزرسانی کنید
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6"
      >
        {existingImages.length > 0 && (
          <div className="mb-6">
            <p className="mb-3 text-sm font-medium text-slate-700">
              تصاویر فعلی
            </p>
            <div className="flex flex-wrap gap-3">
              {existingImages.map((image) => (
                <div key={image.id} className="relative">
                  <img
                    src={
                      image?.image_url
                        ? `${import.meta.env.VITE_API_BASE_URL}${image.image_url}`
                        : ""
                    }
                    alt=""
                    className="size-20 rounded-xl border border-slate-200 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setImageId(image.id);
                      setIsOpen(true);
                    }}
                    className="absolute -left-2 -top-2 flex size-6 items-center justify-center rounded-full bg-red-500 text-white shadow-sm"
                  >
                    <HiXMark className="size-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <FormField label="افزودن تصویر جدید (حداکثر ۵)">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 transition hover:border-[#3E4095]/30 hover:bg-[#3E4095]/5">
            <HiPhoto className="size-7 text-slate-400" />
            <span className="mt-2 text-sm text-slate-500">انتخاب تصویر جدید</span>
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
                  alt={`new-${index + 1}`}
                  className="size-20 rounded-xl border border-slate-200 object-cover"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveNewImage(index)}
                  className="absolute -left-2 -top-2 flex size-6 items-center justify-center rounded-full bg-red-500 text-white shadow-sm"
                >
                  <HiXMark className="size-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="grid gap-x-4 sm:grid-cols-2">
          <FormField label="نام محصول" error={errors?.name?.[0]}>
            <input
              type="text"
              name="name"
              defaultValue={product?.name}
              className={inputClass}
            />
          </FormField>
          <FormField label="تعداد موجود" error={errors?.amount?.[0]}>
            <input
              type="number"
              name="amount"
              defaultValue={product?.amount}
              className={inputClass}
            />
          </FormField>
          <FormField label="نحوه فروش" error={errors?.product_type?.[0]}>
            <select
              className={selectClass}
              value={productType}
              onChange={(e) => setProductType(e.target.value)}
            >
              <option value="single">تکی</option>
              <option value="group">گروهی</option>
            </select>
          </FormField>
          <FormField label="دسته‌بندی" error={errors?.category_id?.[0]}>
            <select
              className={selectClass}
              value={selectedProduct.category_id}
              onChange={(e) =>
                setSelectedProduct((prev) => ({
                  ...prev,
                  category_id: e.target.value,
                }))
              }
            >
              <option value="">انتخاب دسته‌بندی</option>
              {categories?.data?.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </FormField>

          {!callForPrice && (
            <>
              <FormField label="قیمت اصلی (تومان)" error={errors?.price?.[0]}>
                <PriceInput
                  name="price"
                  value={price}
                  onChange={setPrice}
                  className={inputClass}
                />
              </FormField>
              <FormField
                label="قیمت تخفیف‌دار (تومان)"
                error={errors?.price_with_off?.[0]}
              >
                <PriceInput
                  name="price_with_off"
                  value={priceWithOff}
                  onChange={setPriceWithOff}
                  className={inputClass}
                />
              </FormField>
            </>
          )}
          <FormField
            label="قیمت همکاری (تومان)"
            error={errors?.cooperation_price?.[0]}
          >
            <PriceInput
              name="cooperation_price"
              value={cooperationPrice}
              onChange={setCooperationPrice}
              className={inputClass}
            />
          </FormField>

          <FormField label="نوع خودرو" error={errors?.machine?.[0]}>
            <select
              name="machine"
              className={selectClass}
              value={selectedProduct.machine}
              onChange={(e) =>
                setSelectedProduct((prev) => ({
                  ...prev,
                  machine: e.target.value,
                }))
              }
            >
              <option value="">انتخاب نوع خودرو</option>
              {iranianCars.map((car) => (
                <option key={car} value={car}>
                  {car}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="گروه خودرویی" error={errors?.brand?.[0]}>
            <select
              name="brand"
              className={selectClass}
              value={selectedProduct.brand}
              onChange={(e) =>
                setSelectedProduct((prev) => ({
                  ...prev,
                  brand: e.target.value,
                }))
              }
            >
              <option value="">انتخاب گروه خودرویی</option>
              {carManufacturers.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="برند محصول" error={errors?.material?.[0]}>
            <input
              type="text"
              name="material"
              defaultValue={product?.material}
              className={inputClass}
            />
          </FormField>
        </div>

        <FormField label="توضیحات" error={errors?.description?.[0]}>
          <RichTextEditor
            value={description}
            onChange={setDescription}
            placeholder="توضیحات محصول را با امکان فرمت‌بندی بنویسید..."
          />
        </FormField>

        <ProductSeoFields key={product?.id} product={product} errors={errors} newImages={images} />

        <div className="mb-6 space-y-3">
        <label className="flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={callForPrice}
            onChange={() => setCallForPrice((prev) => !prev)}
            className="size-4 rounded border-slate-300 text-[#3E4095] focus:ring-[#3E4095]/20"
          />
          <span className="text-sm text-slate-700">
            تماس برای قیمت (به‌جای نمایش قیمت)
          </span>
        </label>
        <label className="flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={suggestion === "active"}
            onChange={() =>
              setSuggestion(suggestion === "inactive" ? "active" : "inactive")
            }
            className="size-4 rounded border-slate-300 text-[#3E4095] focus:ring-[#3E4095]/20"
          />
          <span className="text-sm text-slate-700">
            این محصول را پیشنهاد می‌کنید؟
          </span>
        </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#3E4095] px-8 py-3 text-sm font-bold text-white transition hover:bg-[#2d2f6e] disabled:opacity-70"
        >
          {saving && (
            <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          )}
          {saving ? "در حال ذخیره..." : "ذخیره تغییرات"}
        </button>
      </form>

      <Dialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        className="relative z-50"
      >
        <div className="fixed inset-0 bg-slate-900/50" aria-hidden="true" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <DialogPanel className="w-full max-w-sm rounded-2xl border border-slate-100 bg-white p-6 shadow-xl">
            <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-red-50">
              <HiExclamationTriangle className="size-7 text-red-500" />
            </div>
            <DialogTitle className="text-center font-YekanBakh-ExtraBold text-lg text-slate-800">
              حذف تصویر
            </DialogTitle>
            <p className="mt-2 text-center text-sm text-slate-500">
              آیا از حذف این تصویر مطمئن هستید؟
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={handleRemoveExistingImage}
                disabled={deletingImage}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-500 py-2.5 text-sm font-bold text-white transition hover:bg-red-600 disabled:opacity-70"
              >
                {deletingImage && (
                  <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                )}
                {deletingImage ? "در حال حذف..." : "حذف"}
              </button>
            </div>
          </DialogPanel>
        </div>
      </Dialog>
    </div>
  );
}
