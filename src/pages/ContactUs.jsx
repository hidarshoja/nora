import { useState } from "react";
import { Link } from "react-router-dom";
import {
  HiHome,
  HiChevronLeft,
  HiEnvelope,
  HiMapPin,
  HiClock,
  HiPhone,
} from "react-icons/hi2";
import usePost from "../hooks/usePost";
import useGet from "../hooks/useGet";
import { getFormData } from "../utils/form-data";
import { handleToast } from "../utils/message";
import { transformedErrors } from "../utils";

const CONTACT_ICONS = [HiEnvelope, HiMapPin, HiClock, HiPhone];
const CONTACT_LABELS = ["ایمیل", "آدرس", "ساعت کاری", "تماس"];

function PageSkeleton() {
  return (
    <section className="my-8 px-4">
      <div className="container mx-auto max-w-screen-xl animate-pulse space-y-6">
        <div className="h-14 rounded-2xl bg-slate-200" />
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-96 rounded-2xl bg-slate-200" />
          <div className="h-96 rounded-2xl bg-slate-200" />
        </div>
      </div>
    </section>
  );
}

function ContactInfoCard({ icon: Icon, label, value }) {
  return (
    <div className="flex gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition hover:border-[#3E4095]/20 hover:shadow-md">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#3E4095] text-yellow-400">
        <Icon className="size-5" />
      </span>
      <div className="min-w-0">
        <h3 className="font-YekanBakh-ExtraBold text-sm text-slate-800">
          {label}
        </h3>
        <p className="mt-1 text-sm leading-6 text-slate-600 break-words">
          {value || "—"}
        </p>
      </div>
    </div>
  );
}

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

const inputClass =
  "w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#3E4095] focus:ring-2 focus:ring-[#3E4095]/20";

export default function ContactUs() {
  const { data, isLoading } = useGet(["setting"], "/setting/about-us");
  const { mutateAsync, isPending } = usePost("/contact", ["contact"]);
  const [error, setError] = useState({});

  const settings = data?.data ?? [];

  const contactItems = [
    { value: settings[0]?.value },
    { value: settings[1]?.value },
    { value: settings[2]?.value },
    {
      value: [settings[3]?.value, settings[4]?.value]
        .filter(Boolean)
        .join(" — "),
    },
  ].map((item, i) => ({
    ...item,
    icon: CONTACT_ICONS[i],
    label: CONTACT_LABELS[i],
  }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError({});

    try {
      await mutateAsync(getFormData(e.target));
      handleToast("success", "پیام شما با موفقیت ارسال شد");
      e.target.reset();
    } catch (err) {
      setError(transformedErrors(err?.response?.data?.errors));
    }
  };

  if (isLoading) return <PageSkeleton />;

  return (
    <section className="my-8 px-4 pb-12">
      <div className="container mx-auto max-w-screen-xl">
        <nav
          className="mb-6 overflow-hidden rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
          aria-label="Breadcrumb"
        >
          <ol className="inline-flex flex-wrap items-center gap-1 text-sm">
            <li>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-slate-500 transition hover:text-[#3E4095]"
              >
                <HiHome className="size-4" />
                خانه
              </Link>
            </li>
            <li className="flex items-center gap-1 text-slate-400">
              <HiChevronLeft className="size-3.5" />
              <span className="font-YekanBakh-ExtraBold text-[#3E4095]">
                تماس با ما
              </span>
            </li>
          </ol>
        </nav>

        <div className="mb-10 text-center">
          <span className="mb-3 inline-block rounded-full bg-[#3E4095]/10 px-4 py-1.5 text-sm font-medium text-[#3E4095]">
            ارتباط با ما
          </span>
          <h1 className="font-YekanBakh-ExtraBlack text-2xl text-slate-800 sm:text-3xl">
            تماس با ما
          </h1>
          <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500">
            سوال، پیشنهاد یا درخواست خود را با ما در میان بگذارید
          </p>
          <div className="mx-auto mt-4 h-1 w-14 rounded-full bg-yellow-400" />
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Contact info */}
          <div>
            <h2 className="font-YekanBakh-ExtraBold mb-5 text-lg text-slate-800">
              راه‌های ارتباطی
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              {contactItems.map(({ icon, label, value }) => (
                <ContactInfoCard
                  key={label}
                  icon={icon}
                  label={label}
                  value={value}
                />
              ))}
            </div>
          </div>

          {/* Contact form */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="font-YekanBakh-ExtraBold mb-5 text-lg text-slate-800">
              ارسال پیام
            </h2>

            <form onSubmit={handleSubmit}>
              <FormField label="موضوع پیام" error={error?.name?.[0]}>
                <input type="text" name="name" className={inputClass} />
              </FormField>

              <FormField label="پست الکترونیکی" error={error?.email?.[0]}>
                <input type="email" name="email" className={inputClass} />
              </FormField>

              <FormField label="متن پیام" error={error?.body?.[0]}>
                <textarea
                  name="body"
                  rows={5}
                  className={`${inputClass} resize-none`}
                  placeholder="پیام خود را بنویسید..."
                />
              </FormField>

              <button
                type="submit"
                disabled={isPending}
                className="w-full rounded-xl bg-[#3E4095] py-3.5 text-sm font-bold text-white transition hover:bg-[#2d2f6e] disabled:opacity-60"
              >
                {isPending ? "در حال ارسال..." : "ارسال پیام"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
