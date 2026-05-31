import { Link } from "react-router-dom";
import { HiChevronLeft, HiKey } from "react-icons/hi2";

const inputClass =
  "w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#3E4095] focus:ring-2 focus:ring-[#3E4095]/20";

export default function PasswordRecovery() {
  const handleSubmit = (e) => {
    e.preventDefault();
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

              <span className="mb-2 inline-flex w-fit items-center gap-1.5 rounded-full bg-[#3E4095]/10 px-3 py-1 text-xs font-medium text-[#3E4095]">
                <HiKey className="size-3.5" />
                بازیابی رمز عبور
              </span>
              <h1 className="font-YekanBakh-ExtraBlack text-2xl text-slate-800 sm:text-3xl">
                فراموشی رمز عبور
              </h1>
              <p className="mt-2 text-sm leading-7 text-slate-500">
                گذرواژه خود را فراموش کرده‌اید؟ ایمیل خود را وارد کنید. لینک
                ساخت گذرواژه جدید برای شما ارسال می‌شود.
              </p>

              <form onSubmit={handleSubmit} className="mt-8">
                <div className="mb-4">
                  <label
                    htmlFor="email"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    ایمیل
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    className={inputClass}
                    placeholder="example@email.com"
                  />
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center rounded-xl bg-[#3E4095] py-3.5 text-sm font-bold text-white transition hover:bg-[#2d2f6e]"
                >
                  بازگردانی گذرواژه
                </button>
              </form>

              <div className="my-6 flex items-center gap-3">
                <span className="h-px flex-1 bg-slate-200" />
                <span className="text-xs text-slate-400">یا</span>
                <span className="h-px flex-1 bg-slate-200" />
              </div>

              <p className="text-center text-sm text-slate-600">
                رمز عبور را به خاطر آوردید؟{" "}
                <Link
                  to="/auth/login"
                  className="inline-flex items-center gap-1 font-bold text-[#3E4095] transition hover:text-[#2d2f6e]"
                >
                  بازگشت به ورود
                  <HiChevronLeft className="size-4" />
                </Link>
              </p>
            </div>

            <div className="relative hidden min-h-[28rem] md:block md:w-2/5">
              <img
                className="absolute inset-0 size-full object-cover"
                src="/assets/images/login/sign-up.jpg"
                alt=""
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#3E4095]/80 via-[#3E4095]/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-8 text-white">
                <p className="font-YekanBakh-ExtraBold text-lg">
                  امنیت حساب شما برای ما مهم است
                </p>
                <p className="mt-2 text-sm text-white/80">
                  در صورت نیاز با پشتیبانی تماس بگیرید
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
