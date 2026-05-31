import { useState } from "react";
import { Link } from "react-router-dom";
import {
  HiHome,
  HiChevronLeft,
  HiChevronDown,
  HiQuestionMarkCircle,
} from "react-icons/hi2";
import useGet from "../hooks/useGet";

function PageSkeleton() {
  return (
    <section className="my-8 px-4">
      <div className="container mx-auto max-w-screen-xl animate-pulse space-y-4">
        <div className="h-48 rounded-2xl bg-slate-200" />
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-16 rounded-2xl bg-slate-200" />
        ))}
      </div>
    </section>
  );
}

function FaqItem({ item, isOpen, onToggle }) {
  return (
    <div
      className={`overflow-hidden rounded-2xl border transition-all duration-200 ${
        isOpen
          ? "border-[#3E4095]/30 bg-white shadow-md shadow-[#3E4095]/10"
          : "border-slate-100 bg-white shadow-sm hover:border-[#3E4095]/20"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-right"
        aria-expanded={isOpen}
      >
        <span className="font-YekanBakh-ExtraBold text-sm text-slate-800 sm:text-base">
          {item.name}
        </span>
        <span
          className={`flex size-8 shrink-0 items-center justify-center rounded-full transition ${
            isOpen ? "bg-[#3E4095] text-white" : "bg-slate-100 text-slate-500"
          }`}
        >
          <HiChevronDown
            className={`size-4 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
          />
        </span>
      </button>

      <div
        className={`grid transition-all duration-200 ${
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <p className="border-t border-slate-100 px-5 py-4 text-sm leading-7 text-slate-600">
            {item.description}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Question() {
  const { data, isLoading } = useGet(["question"], "/question");
  const [openIndex, setOpenIndex] = useState(0);

  const questions = data?.data ?? [];

  if (isLoading) return <PageSkeleton />;

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <img
          className="h-52 w-full object-cover sm:h-64 lg:h-72"
          src="/assets/images/bg-faq.jpg"
          alt=""
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#3E4095]/90 via-[#3E4095]/60 to-[#3E4095]/30" />
        <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center text-white">
          <HiQuestionMarkCircle className="mb-3 size-12 text-yellow-400" />
          <h1 className="font-YekanBakh-ExtraBlack text-2xl sm:text-3xl">
            سوالات متداول
          </h1>
          <p className="mt-2 max-w-md text-sm text-white/80">
            پاسخ پرسش‌های رایج درباره خرید، ارسال و قطعات خودرو
          </p>
        </div>
      </section>

      <section className="my-8 px-4 pb-12">
        <div className="container mx-auto max-w-screen-xl">
          <nav
            className="mb-8 overflow-hidden rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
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
                  سوالات متداول
                </span>
              </li>
            </ol>
          </nav>

          {questions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-20 text-center">
              <p className="font-YekanBakh-ExtraBold text-lg text-slate-600">
                سوالی برای نمایش وجود ندارد
              </p>
              <Link
                to="/contact"
                className="mt-4 inline-block rounded-full bg-[#3E4095] px-6 py-2.5 text-sm font-medium text-white transition hover:bg-[#2d2f6e]"
              >
                تماس با ما
              </Link>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {questions.map((item, index) => (
                  <FaqItem
                    key={item.id ?? index}
                    item={item}
                    isOpen={openIndex === index}
                    onToggle={() =>
                      setOpenIndex(openIndex === index ? null : index)
                    }
                  />
                ))}
              </div>

              <div className="mt-10 overflow-hidden rounded-2xl border border-[#3E4095]/20 bg-gradient-to-l from-[#3E4095]/5 to-transparent p-6 text-center sm:p-8">
                <h2 className="font-YekanBakh-ExtraBold text-lg text-slate-800">
                  پاسخ سوال خود را پیدا نکردید؟
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  تیم پشتیبانی نوراپارت آماده پاسخگویی به شماست
                </p>
                <Link
                  to="/contact"
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#3E4095] px-8 py-3 text-sm font-bold text-white transition hover:bg-[#2d2f6e]"
                >
                  تماس با ما
                  <HiChevronLeft className="size-4" />
                </Link>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
