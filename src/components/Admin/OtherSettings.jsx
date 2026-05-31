import { useEffect, useState } from "react";
import { HiCreditCard, HiLink, HiTruck } from "react-icons/hi2";
import useGet from "../../hooks/useGet";
import useUpdate from "../../hooks/useUpdate";
import { handleToast } from "../../utils/message";

const inputClass =
  "w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#3E4095] focus:ring-2 focus:ring-[#3E4095]/20";

const OTHER_FIELDS = [
  {
    key: "merchand_id",
    label: "مرچنت آیدی (زرین‌پال)",
    type: "text",
    icon: HiCreditCard,
    placeholder: "توکن زرین‌پال",
    dir: "ltr",
  },
  {
    key: "callback_url",
    label: "لینک بازگشت پرداخت",
    type: "text",
    icon: HiLink,
    placeholder: "https://...",
    dir: "ltr",
  },
  {
    key: "post_cost",
    label: "هزینه پست (تومان)",
    type: "number",
    icon: HiTruck,
    placeholder: "0",
  },
];

function FormSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-100 bg-white p-6">
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-12 rounded-xl bg-slate-200" />
        ))}
      </div>
    </div>
  );
}

export default function OtherSettings() {
  const { data, isLoading } = useGet(["setting"], "/setting/about-us");
  const { mutateAsync, isPending } = useUpdate("/setting/about-us", ["setting"]);
  const [contactDetails, setContactDetails] = useState([]);

  useEffect(() => {
    if (data?.data) {
      setContactDetails(
        data.data.map((item) => ({ key: item.key, value: item.value ?? "" }))
      );
    }
  }, [data]);

  const getValue = (key) =>
    contactDetails.find((item) => item.key === key)?.value ?? "";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setContactDetails((prev) =>
      prev.map((item) => (item.key === name ? { ...item, value } : item))
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await mutateAsync({ slug: "update", body: contactDetails });
      handleToast("success", "تغییرات با موفقیت ذخیره شد");
    } catch {
      handleToast("error", "ذخیره تنظیمات با خطا مواجه شد");
    }
  };

  if (isLoading) return <FormSkeleton />;

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6"
    >
      <h2 className="font-YekanBakh-ExtraBold text-base text-slate-800">
        پرداخت و ارسال
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        تنظیمات درگاه پرداخت و هزینه ارسال سفارشات
      </p>

      <div className="mt-6 space-y-4">
        {OTHER_FIELDS.map(({ key, label, type, icon: Icon, placeholder, dir }) => (
          <div key={key}>
            <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-slate-700">
              <Icon className="size-4 text-[#3E4095]" />
              {label}
            </label>
            <input
              type={type}
              name={key}
              value={getValue(key)}
              onChange={handleChange}
              placeholder={placeholder}
              dir={dir}
              className={inputClass}
            />
          </div>
        ))}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="mt-6 flex items-center gap-2 rounded-xl bg-[#3E4095] px-8 py-3 text-sm font-bold text-white transition hover:bg-[#2d2f6e] disabled:opacity-70"
      >
        {isPending && (
          <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
        )}
        {isPending ? "در حال ذخیره..." : "ذخیره تغییرات"}
      </button>
    </form>
  );
}
