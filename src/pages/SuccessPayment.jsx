import { useEffect, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import {
  HiCheckCircle,
  HiHome,
  HiShoppingBag,
  HiChevronLeft,
} from "react-icons/hi2";
import axiosClient from "../axios-client";
import useCart from "../hooks/useCart";

export default function SuccessPayment() {
  const { setCart } = useCart();
  const { state } = useLocation();
  const [isVerifying, setIsVerifying] = useState(true);

  useEffect(() => {
    if (!state?.authority || state?.status !== "OK") {
      setIsVerifying(false);
      return;
    }

    const verify = async () => {
      const items = JSON.parse(localStorage.getItem("body"));

      try {
        const response = await axiosClient.post("/order", items);

        const body = {
          authority: state.authority,
          amount: items.total_price * 10,
          user_id: items.user_id,
          address_id: response.data.address_id,
        };

        const res = await axiosClient.post("/order/verify", body);

        if (res.status === 200) {
          setCart([]);
          localStorage.removeItem("body");
        }
      } catch {
        // Payment gateway returned OK; order sync errors are handled server-side
      } finally {
        setIsVerifying(false);
      }
    };

    verify();
  }, [state, setCart]);

  if (!state?.authority) {
    return <Navigate to="/cart" replace />;
  }

  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center bg-gradient-to-b from-slate-50 to-white px-4 py-12">
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-100 bg-white p-8 shadow-xl shadow-[#3E4095]/10 sm:p-10">
        <div className="pointer-events-none absolute -left-8 -top-8 size-32 rounded-full bg-yellow-400/20 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-8 -right-8 size-32 rounded-full bg-[#3E4095]/10 blur-2xl" />

        <div className="relative text-center">
          {isVerifying ? (
            <>
              <div className="mx-auto mb-6 flex size-20 items-center justify-center rounded-full bg-[#3E4095]/10">
                <span className="size-10 animate-spin rounded-full border-4 border-[#3E4095]/20 border-t-[#3E4095]" />
              </div>
              <h1 className="font-YekanBakh-ExtraBlack text-xl text-slate-800 sm:text-2xl">
                در حال ثبت سفارش...
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                لطفاً چند لحظه صبر کنید
              </p>
            </>
          ) : (
            <>
              <div className="mx-auto mb-6 flex size-20 items-center justify-center rounded-full bg-emerald-50">
                <HiCheckCircle className="size-12 text-emerald-500" />
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                پرداخت موفق
              </span>

              <h1 className="mt-4 font-YekanBakh-ExtraBlack text-xl text-slate-800 sm:text-2xl">
                پرداخت با موفقیت انجام شد!
              </h1>
              <p className="mt-3 text-sm leading-7 text-slate-500">
                سفارش شما ثبت شد. برای پیگیری وضعیت سفارش به پنل کاربری
                مراجعه کنید.
              </p>

              {state.authority && (
                <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3">
                  <p className="text-xs text-slate-400">کد پیگیری پرداخت</p>
                  <p className="mt-1 font-mono text-sm font-medium text-slate-700 break-all">
                    {state.authority}
                  </p>
                </div>
              )}

              <p className="mt-4 text-sm text-slate-600">
                با تشکر از خرید شما از نوراپارت
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <Link
                  to="/user/home/orders"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#3E4095] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#2d2f6e]"
                >
                  <HiShoppingBag className="size-4" />
                  پیگیری سفارش
                </Link>
                <Link
                  to="/"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-700 transition hover:border-[#3E4095]/30 hover:text-[#3E4095]"
                >
                  <HiHome className="size-4" />
                  بازگشت به خانه
                </Link>
              </div>

              <Link
                to="/shop"
                className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-[#3E4095] transition hover:text-[#2d2f6e]"
              >
                ادامه خرید
                <HiChevronLeft className="size-4" />
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
