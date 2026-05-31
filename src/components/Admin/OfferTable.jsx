import { useEffect, useState } from "react";
import Select from "react-select";
import DatePicker, { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import "react-multi-date-picker/styles/layouts/mobile.css";
import TimePicker from "react-multi-date-picker/plugins/time_picker";
import { HiSparkles, HiTrash } from "react-icons/hi2";
import useGet from "../../hooks/useGet";
import usePost from "../../hooks/usePost";
import { handleToast } from "../../utils/message";
import { transformedErrors } from "../../utils";
import useDelete from "../../hooks/useDelete";

const selectStyles = {
  control: (base, state) => ({
    ...base,
    borderRadius: "0.75rem",
    borderColor: state.isFocused ? "#3E4095" : "#e2e8f0",
    boxShadow: state.isFocused ? "0 0 0 2px rgba(62, 64, 149, 0.2)" : "none",
    padding: "2px 4px",
    minHeight: "42px",
  }),
  menu: (base) => ({
    ...base,
    borderRadius: "0.75rem",
    overflow: "hidden",
  }),
};

function OfferSkeleton() {
  return (
    <div className="animate-pulse space-y-4 rounded-2xl border border-slate-100 bg-white p-6">
      <div className="h-10 rounded-xl bg-slate-200" />
      <div className="h-10 rounded-xl bg-slate-200" />
      <div className="h-10 w-24 rounded-xl bg-slate-200" />
    </div>
  );
}

export default function OfferTable() {
  const { data, isLoading } = useGet(
    ["product-offers-list"],
    "/product?mode=offer"
  );
  const { data: offers } = useGet(
    ["product-offers-list-all"],
    "/product/offers"
  );
  const { mutateAsync, isPending } = usePost("/product/offers", [
    "product-offers-list-all",
  ]);
  const { mutateAsync: mutateAsyncDelete } = useDelete("/product/offers/delete", [
    "product-offers-list-all",
  ]);

  const [options, setOptions] = useState([]);
  const [products, setProducts] = useState([]);
  const [error, setError] = useState(null);
  const [date, setDate] = useState(new DateObject());

  useEffect(() => {
    if (data?.data) {
      setOptions(
        data.data.map((item) => ({ value: item.id, label: item.name }))
      );
    }
  }, [data]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (products.length === 0) {
      setError({ products: ["لطفاً حداقل یک محصول انتخاب کنید"] });
      return;
    }

    const filter = products.map((item) => item.value);
    const persianToEnglishDigits = (str) =>
      str.replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
    const expired_at = persianToEnglishDigits(
      date.format("YYYY-MM-DD HH:mm:ss")
    );
    const body = { products: filter, expired_at };

    try {
      await mutateAsync(body);
      handleToast("success", "پیشنهاد با موفقیت ثبت شد");
      setProducts([]);
      setError(null);
    } catch (err) {
      handleToast("error", err?.response?.data?.msg || "خطا در ثبت پیشنهاد");
      setError(transformedErrors(err?.response?.data?.errors));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("آیا از حذف این پیشنهاد مطمئن هستید؟")) return;
    try {
      await mutateAsyncDelete(id);
      handleToast("success", "پیشنهاد حذف شد");
    } catch {
      handleToast("error", "حذف با خطا مواجه شد");
    }
  };

  if (isLoading) return <OfferSkeleton />;

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="mb-5 flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-yellow-400/20 text-yellow-600">
            <HiSparkles className="size-5" />
          </span>
          <div>
            <h2 className="font-YekanBakh-ExtraBold text-lg text-slate-800">
              پیشنهاد شگفت‌انگیز
            </h2>
            <p className="text-sm text-slate-500">
              محصولات و زمان انقضای پیشنهاد را تنظیم کنید
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              انتخاب محصولات
            </label>
            <Select
              options={options}
              isMulti
              name="products"
              placeholder="محصولات را جستجو و انتخاب کنید..."
              value={products}
              onChange={(selected) => setProducts(selected || [])}
              styles={selectStyles}
              noOptionsMessage={() => "محصولی یافت نشد"}
            />
            {error?.products && (
              <p className="mt-1 text-xs text-red-500">{error.products[0]}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              تاریخ و ساعت انقضا
            </label>
            <DatePicker
              name="date"
              format="YYYY-MM-DD HH:mm:ss"
              plugins={[<TimePicker key="time" />]}
              inputMode="none"
              className="rmdp-mobile w-full"
              inputClass="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#3E4095] focus:ring-2 focus:ring-[#3E4095]/20"
              calendar={persian}
              locale={persian_fa}
              onChange={setDate}
              value={date}
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="flex items-center gap-2 rounded-xl bg-[#3E4095] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#2d2f6e] disabled:opacity-70"
          >
            {isPending && (
              <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            )}
            {isPending ? "در حال ثبت..." : "ثبت پیشنهاد"}
          </button>
        </div>
      </form>

      {offers?.data != null && (
        <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="font-YekanBakh-ExtraBold text-base text-slate-800">
              پیشنهاد فعال
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50">
                <tr>
                  {["ردیف", "تاریخ انقضا", "عملیات"].map((header) => (
                    <th
                      key={header}
                      className="px-4 py-3.5 text-center text-xs font-semibold text-slate-600"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr className="hover:bg-slate-50/80">
                  <td className="px-4 py-4 text-center text-sm text-slate-800">
                    {offers.data.id}
                  </td>
                  <td className="px-4 py-4 text-center text-sm text-slate-600">
                    {offers.data.expired_at}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex justify-center">
                      <button
                        type="button"
                        onClick={() => handleDelete(offers.data.id)}
                        className="flex size-9 items-center justify-center rounded-xl border border-red-200 text-red-500 transition hover:bg-red-50"
                        aria-label="حذف"
                      >
                        <HiTrash className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
