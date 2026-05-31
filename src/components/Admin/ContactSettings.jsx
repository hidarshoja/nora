import { useEffect, useState } from "react";
import {
  HiEnvelope,
  HiMapPin,
  HiClock,
  HiPhone,
} from "react-icons/hi2";
import useGet from "../../hooks/useGet";
import useUpdate from "../../hooks/useUpdate";
import { handleToast } from "../../utils/message";

const inputClass =
  "w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#3E4095] focus:ring-2 focus:ring-[#3E4095]/20";

const CONTACT_FIELDS = [
  { key: "email", label: "ایمیل", type: "email", icon: HiEnvelope, dir: "ltr" },
  { key: "phone1", label: "شماره تماس اول", type: "tel", icon: HiPhone, dir: "ltr" },
  { key: "phone2", label: "شماره تماس دوم", type: "tel", icon: HiPhone, dir: "ltr" },
  { key: "work", label: "ساعت کاری", type: "text", icon: HiClock },
  { key: "address", label: "آدرس", type: "textarea", icon: HiMapPin },
];

function FormSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-100 bg-white p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-12 rounded-xl bg-slate-200" />
        ))}
      </div>
      <div className="mt-4 h-24 rounded-xl bg-slate-200" />
    </div>
  );
}

export default function ContactSettings() {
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
        اطلاعات تماس
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        این اطلاعات در صفحه تماس با ما نمایش داده می‌شوند
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {CONTACT_FIELDS.filter((f) => f.type !== "textarea").map(
          ({ key, label, type, icon: Icon, dir }) => (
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
                dir={dir}
                className={inputClass}
              />
            </div>
          )
        )}
      </div>

      <div className="mt-4">
        <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-slate-700">
          <HiMapPin className="size-4 text-[#3E4095]" />
          آدرس
        </label>
        <textarea
          name="address"
          value={getValue("address")}
          onChange={handleChange}
          rows={3}
          className={`${inputClass} resize-none`}
        />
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
