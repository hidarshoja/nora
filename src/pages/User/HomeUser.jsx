import { useAtomValue } from "jotai";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react";
import {
  HiCheckCircle,
  HiXCircle,
  HiArrowPath,
  HiBellAlert,
  HiShoppingBag,
  HiDocumentText,
  HiPrinter,
  HiXMark,
  HiArrowLeft,
} from "react-icons/hi2";
import { userProfile } from "../../stores/store";
import useGet from "../../hooks/useGet";
import { userStatistic } from "../../utils";
import { printInvoice } from "../../utils/prints";
import usePost from "../../hooks/usePost";
import { getFormData } from "../../utils/form-data";
import { handleToast } from "../../utils/message";

const inputClass =
  "w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#3E4095] focus:ring-2 focus:ring-[#3E4095]/20";

const STAT_CONFIG = [
  {
    key: "sends",
    name: "خریداری شده",
    unit: "محصول",
    icon: HiCheckCircle,
    accent: "bg-emerald-50 text-emerald-600",
  },
  {
    key: "cancel",
    name: "لغو شده",
    unit: "محصول",
    icon: HiXCircle,
    accent: "bg-red-50 text-red-600",
  },
  {
    key: "returnProduct",
    name: "مرجوع شده",
    unit: "محصول",
    icon: HiArrowPath,
    accent: "bg-yellow-400/20 text-yellow-700",
  },
];

function formatPrice(value) {
  return `${new Intl.NumberFormat("fa-IR").format(Number(value) || 0)} تومان`;
}

function formatDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("fa-IR", {
    day: "2-digit",
    year: "numeric",
    month: "short",
  }).format(new Date(value));
}

function StatusBadge({ status }) {
  const styles = {
    پرداخت: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    "در حال پردازش": "bg-blue-50 text-blue-700 ring-blue-600/20",
    "ارسال شده": "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    "ارسال شد": "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    "مرجوع شده": "bg-yellow-400/15 text-yellow-700 ring-yellow-500/30",
    لغو: "bg-red-50 text-red-700 ring-red-600/20",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${
        styles[status] ?? "bg-slate-100 text-slate-600 ring-slate-200"
      }`}
    >
      {status || "نامشخص"}
    </span>
  );
}

function PageSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-24 rounded-2xl bg-slate-200" />
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-36 rounded-2xl bg-slate-200" />
        ))}
      </div>
      <div className="h-48 rounded-2xl bg-slate-200" />
      <div className="h-64 rounded-2xl bg-slate-200" />
    </div>
  );
}

function StatCard({ name, amount, unit, icon: Icon, accent }) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:border-[#3E4095]/20 hover:shadow-md">
      <div className={`flex size-11 items-center justify-center rounded-xl ${accent}`}>
        <Icon className="size-5" />
      </div>
      <p className="mt-4 text-sm text-slate-500">{name}</p>
      <p className="mt-1 font-YekanBakh-ExtraBold text-2xl text-slate-800">
        {new Intl.NumberFormat("fa-IR").format(amount ?? 0)}
        <span className="mr-1 text-sm font-normal text-slate-400">{unit}</span>
      </p>
    </div>
  );
}

function SectionHeader({ badge, title, subtitle, action }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
      <div>
        <span className="inline-flex items-center rounded-full bg-[#3E4095]/10 px-3 py-1 text-xs font-medium text-[#3E4095]">
          {badge}
        </span>
        <h2 className="mt-2 font-YekanBakh-ExtraBold text-lg text-slate-800">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        )}
        <div className="mt-3 h-1 w-12 rounded-full bg-yellow-400" />
      </div>
      {action}
    </div>
  );
}

export default function HomeUser() {
  const user = useAtomValue(userProfile);
  const { data, isLoading } = useGet(
    ["show-order"],
    `/order/${user?.id}/پرداخت`
  );
  const { data: notification } = useGet(
    ["notification"],
    `/notification?limit=2`
  );
  const { mutateAsync, isPending } = usePost(`/order/cancel`, ["show-order"]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalOpenRequest, setIsModalOpenRequest] = useState(false);
  const [invoiceData, setInvoiceData] = useState(null);

  const statistic = useMemo(() => userStatistic(data?.data ?? []), [data]);
  const recentOrders = useMemo(
    () => (data?.data ?? []).slice(0, 3),
    [data]
  );

  const handleRequest = async (e) => {
    e.preventDefault();

    if (
      getFormData(e.target).reason === "" ||
      getFormData(e.target).cart_number === ""
    ) {
      handleToast("error", "لطفا موارد گفته شده را تکمیل کنید");
      return;
    }

    const body = {
      user_id: user?.id,
      address_id: invoiceData.address_id,
      ...getFormData(e.target),
      status:
        invoiceData?.address.statuse === "ارسال شد"
          ? "مرجوع شده"
          : "لغو",
    };

    try {
      await mutateAsync(body);
      handleToast("success", "درخواست شما با موفقیت ثبت گردید");
      setIsModalOpenRequest(false);
      setInvoiceData(null);
    } catch (error) {
      console.log(error);
    }
  };

  const closeInvoiceModal = () => {
    setIsModalOpen(false);
    setInvoiceData(null);
  };

  const closeRequestModal = () => {
    setIsModalOpenRequest(false);
    setInvoiceData(null);
  };

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-100 bg-white px-5 py-6 shadow-sm sm:px-6">
        <span className="inline-flex items-center rounded-full bg-[#3E4095]/10 px-3 py-1 text-xs font-medium text-[#3E4095]">
          صفحه اصلی
        </span>
        <h1 className="mt-2 font-YekanBakh-ExtraBlack text-xl text-slate-800 sm:text-2xl">
          سلام {user?.first_name}، خوش آمدید
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          خلاصه سفارش‌ها و اطلاعیه‌های حساب کاربری شما
        </p>
        <div className="mt-3 h-1 w-12 rounded-full bg-yellow-400" />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {STAT_CONFIG.map((item) => (
          <StatCard
            key={item.key}
            name={item.name}
            amount={statistic?.[item.key]}
            unit={item.unit}
            icon={item.icon}
            accent={item.accent}
          />
        ))}
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          badge="اطلاعیه"
          title="اطلاعیه‌های مهم"
          subtitle="آخرین پیام‌های سیستم"
        />

        {notification?.data?.length > 0 ? (
          <div className="space-y-3">
            {notification.data.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 rounded-xl border border-slate-100 bg-slate-50/50 p-4 transition hover:border-[#3E4095]/20"
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#3E4095]/10 text-[#3E4095]">
                  <HiBellAlert className="size-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-YekanBakh-Bold text-sm text-slate-800">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    انتشار: {formatDate(item.createdAt)}
                    {item.expired_at && ` · انقضا: ${item.expired_at}`}
                  </p>
                  {item.description && (
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-10 text-center">
            <HiBellAlert className="size-10 text-slate-300" />
            <p className="mt-3 text-sm text-slate-500">
              اطلاعیه‌ای برای نمایش وجود ندارد
            </p>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          badge="سفارشات"
          title="سفارش‌های اخیر"
          subtitle="۳ سفارش آخر شما"
          action={
            <Link
              to="/user/home/orders"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-[#3E4095]/30 hover:text-[#3E4095]"
            >
              مشاهده همه
              <HiArrowLeft className="size-4" />
            </Link>
          }
        />

        {recentOrders.length > 0 ? (
          <div className="space-y-4">
            {recentOrders.map((order, index) => (
              <div
                key={order.address?.id ?? index}
                className="rounded-xl border border-slate-100 p-4 transition hover:border-[#3E4095]/20 hover:shadow-sm sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-[#3E4095]/10 text-[#3E4095]">
                      <HiShoppingBag className="size-5" />
                    </div>
                    <div>
                      <p className="font-YekanBakh-Bold text-sm text-slate-800">
                        سفارش #{order.address?.id}
                      </p>
                      <p className="text-xs text-slate-400">
                        {formatDate(order.address?.createdAt)}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={order.address?.statuse} />
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-lg bg-slate-50 px-3 py-2">
                    <p className="text-xs text-slate-400">جمع سبد خرید</p>
                    <p className="mt-0.5 text-sm font-medium text-slate-700">
                      {formatPrice(order.total_price)}
                    </p>
                  </div>
                  <div className="rounded-lg bg-slate-50 px-3 py-2">
                    <p className="text-xs text-slate-400">کد رهگیری</p>
                    <p className="mt-0.5 text-sm font-medium text-slate-700">
                      {order.address?.ref_code || "در حال آماده‌سازی"}
                    </p>
                  </div>
                  <div className="rounded-lg bg-slate-50 px-3 py-2">
                    <p className="text-xs text-slate-400">تعداد محصول</p>
                    <p className="mt-0.5 text-sm font-medium text-slate-700">
                      {new Intl.NumberFormat("fa-IR").format(
                        order.orders?.length ?? 0
                      )}{" "}
                      عدد
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {/* {order.address?.statuse === "ارسال شد" && (
                    <button
                      type="button"
                      onClick={() => {
                        setInvoiceData(order);
                        setIsModalOpenRequest(true);
                      }}
                      className="rounded-xl bg-yellow-400 px-4 py-2 text-sm font-medium text-slate-800 transition hover:bg-yellow-500"
                    >
                      درخواست مرجوعی
                    </button>
                  )} */}

                  {order.address?.statuse === "پرداخت" && (
                    <button
                      type="button"
                      onClick={() => {
                        setInvoiceData(order);
                        setIsModalOpenRequest(true);
                      }}
                      className="rounded-xl bg-red-50 px-4 py-2 text-sm font-medium text-red-600 ring-1 ring-red-200 transition hover:bg-red-100"
                    >
                      درخواست لغو
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setInvoiceData(order);
                      setIsModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-[#3E4095]/30 hover:text-[#3E4095]"
                  >
                    <HiDocumentText className="size-4" />
                    مشاهده فاکتور
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-12 text-center">
            <HiShoppingBag className="size-10 text-slate-300" />
            <p className="mt-3 text-sm text-slate-500">
              هنوز سفارشی ثبت نکرده‌اید
            </p>
            <Link
              to="/shop"
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#3E4095] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#2a2c6e]"
            >
              رفتن به فروشگاه
            </Link>
          </div>
        )}
      </div>

      <Dialog open={isModalOpen} onClose={closeInvoiceModal} className="relative z-50">
        <DialogBackdrop className="fixed inset-0 bg-slate-900/50" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <DialogPanel className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <DialogTitle className="font-YekanBakh-ExtraBold text-lg text-slate-800">
                فاکتور سفارش
              </DialogTitle>
              <button
                type="button"
                onClick={closeInvoiceModal}
                className="flex size-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                aria-label="بستن"
              >
                <HiXMark className="size-5" />
              </button>
            </div>

            {invoiceData && (
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
                  <span className="text-slate-500">کد سفارش</span>
                  <span className="font-medium text-slate-800">
                    {invoiceData.address_id}
                  </span>
                </div>
                <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
                  <span className="text-slate-500">تاریخ</span>
                  <span className="font-medium text-slate-800">
                    {formatDate(invoiceData.createdAt)}
                  </span>
                </div>
                <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
                  <span className="text-slate-500">جمع سبد</span>
                  <span className="font-medium text-[#3E4095]">
                    {formatPrice(invoiceData.total_price)}
                  </span>
                </div>

                <p className="pt-2 font-YekanBakh-Bold text-slate-700">
                  محصولات
                </p>
                <ul className="divide-y divide-slate-100 rounded-xl border border-slate-100">
                  {invoiceData.orders?.map((product, index) => (
                    <li
                      key={index}
                      className="flex items-center justify-between px-3 py-2.5"
                    >
                      <span className="text-slate-700">
                        {product.product?.name}
                      </span>
                      <span className="text-sm text-slate-500">
                        {formatPrice(
                          product.product?.price_with_off ||
                            product.product?.price
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={closeInvoiceModal}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                بستن
              </button>
              <button
                type="button"
                onClick={() => printInvoice(invoiceData)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#3E4095] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#2a2c6e]"
              >
                <HiPrinter className="size-4" />
                پرینت
              </button>
            </div>
          </DialogPanel>
        </div>
      </Dialog>

      <Dialog
        open={isModalOpenRequest}
        onClose={closeRequestModal}
        className="relative z-50"
      >
        <DialogBackdrop className="fixed inset-0 bg-slate-900/50" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <DialogPanel className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <DialogTitle className="font-YekanBakh-ExtraBold text-lg text-slate-800">
                ثبت درخواست
              </DialogTitle>
              <button
                type="button"
                onClick={closeRequestModal}
                className="flex size-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                aria-label="بستن"
              >
                <HiXMark className="size-5" />
              </button>
            </div>

            <form onSubmit={handleRequest} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="reason"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  دلیل درخواست
                </label>
                <textarea
                  id="reason"
                  name="reason"
                  rows={4}
                  className={inputClass}
                  placeholder="دلیل درخواست خود را بنویسید..."
                />
              </div>

              <div>
                <label
                  htmlFor="cart_number"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  شماره کارت
                </label>
                <input
                  id="cart_number"
                  type="text"
                  name="cart_number"
                  inputMode="numeric"
                  className={inputClass}
                  placeholder="شماره کارت برای بازگشت وجه"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeRequestModal}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="rounded-xl bg-[#3E4095] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#2a2c6e] disabled:opacity-60"
                >
                  {isPending ? "در حال ارسال..." : "ارسال درخواست"}
                </button>
              </div>
            </form>
          </DialogPanel>
        </div>
      </Dialog>
    </div>
  );
}
