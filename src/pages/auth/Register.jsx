import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HiChevronLeft } from "react-icons/hi2";
import { getFormData } from "../../utils/form-data";
import { handleToast } from "../../utils/message";
import axiosClient from "../../axios-client";
import { useSetAtom } from "jotai";
import { userProfile } from "../../stores/store";
import { transformedErrors } from "../../utils";

const inputClass =
  "w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#3E4095] focus:ring-2 focus:ring-[#3E4095]/20";

function FormField({ label, name, type = "text", error, className = "" }) {
  return (
    <div className={`mb-4 ${className}`}>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        className={inputClass}
        autoComplete={
          type === "password"
            ? "new-password"
            : type === "email"
              ? "email"
              : undefined
        }
      />
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}

export default function Register() {
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const setProfile = useSetAtom(userProfile);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    const body = getFormData(e.target);

    setLoading(true);
    setError(null);

    if (body.password !== body.confirm_password) {
      handleToast("error", "پسورد و تکرار پسورد مطابقت ندارند.");
      setLoading(false);
      return;
    }

    try {
      const response = await axiosClient.post("/auth/signup", body);

      setProfile(response.data.user);
      localStorage.setItem("ACCESS_TOKEN", response.data.token);
      handleToast("success", "ثبت نام با موفقیت انجام شد");

      setTimeout(() => {
        if (response.data.user?.role === "user") {
          navigate("/user/home/main");
        } else if (response.data.user?.role === "admin") {
          navigate("/admin/dashboard/home");
        }
      }, 2500);
    } catch (err) {
      setError(transformedErrors(err?.response?.data?.errors));
      if (err?.response?.data?.message) {
        handleToast("error", err?.response?.data?.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center bg-gradient-to-b from-slate-50 to-white px-4 py-10">
      <div className="container mx-auto w-full max-w-5xl">
        <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-xl shadow-[#3E4095]/10">
          <div className="flex flex-col md:flex-row">
            <div className="flex flex-1 flex-col p-8 sm:p-10 lg:p-12">
              <Link to="/" className="mb-8 inline-block w-fit">
                <img
                  src="/assets/images/new-img/logo.png"
                  alt="نوراپارت"
                  className="h-10 w-auto"
                />
              </Link>

              <span className="mb-2 inline-flex w-fit items-center rounded-full bg-yellow-400/20 px-3 py-1 text-xs font-medium text-[#3E4095]">
                عضویت در نوراپارت
              </span>
              <h1 className="font-YekanBakh-ExtraBlack text-2xl text-slate-800 sm:text-3xl">
                ثبت‌نام
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                حساب کاربری بسازید و از تخفیف‌ها و پیگیری سفارش بهره‌مند شوید
              </p>

              <form onSubmit={handleRegister} className="mt-8">
                <div className="grid gap-x-4 sm:grid-cols-2">
                  <FormField
                    label="نام"
                    name="first_name"
                    error={error?.first_name?.[0]}
                  />
                  <FormField
                    label="نام خانوادگی"
                    name="last_name"
                    error={error?.last_name?.[0]}
                  />
                  <FormField
                    label="شماره تماس"
                    name="phone"
                    type="tel"
                    error={error?.phone?.[0]}
                  />
                  <FormField
                    label="ایمیل"
                    name="email"
                    type="email"
                    error={error?.email?.[0]}
                  />
                  <FormField
                    label="رمز عبور"
                    name="password"
                    type="password"
                    error={error?.password?.[0]}
                  />
                  <FormField
                    label="تکرار رمز عبور"
                    name="confirm_password"
                    type="password"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#3E4095] py-3.5 text-sm font-bold text-white transition hover:bg-[#2d2f6e] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading && (
                    <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  )}
                  {loading ? "لطفاً صبر کنید..." : "ثبت‌نام"}
                </button>
              </form>

              <div className="my-6 flex items-center gap-3">
                <span className="h-px flex-1 bg-slate-200" />
                <span className="text-xs text-slate-400">یا</span>
                <span className="h-px flex-1 bg-slate-200" />
              </div>

              <p className="text-center text-sm text-slate-600">
                قبلاً ثبت‌نام کرده‌اید؟{" "}
                <Link
                  to="/auth/login"
                  className="inline-flex items-center gap-1 font-bold text-[#3E4095] transition hover:text-[#2d2f6e]"
                >
                  وارد شوید
                  <HiChevronLeft className="size-4" />
                </Link>
              </p>
            </div>

            <div className="relative hidden min-h-[32rem] md:block md:w-2/5">
              <img
                className="absolute inset-0 size-full object-cover"
                src="/assets/images/login/auth.png"
                alt=""
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#3E4095]/80 via-[#3E4095]/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-8 text-white">
                <p className="font-YekanBakh-ExtraBold text-lg">
                  به جمع مشتریان نوراپارت بپیوندید
                </p>
                <p className="mt-2 text-sm text-white/80">
                  ثبت سفارش سریع‌تر و پیگیری آسان
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
