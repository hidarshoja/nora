import { useState } from "react";
import { useAtomValue } from "jotai";
import { HiUser, HiKey, HiUserCircle } from "react-icons/hi2";
import { userProfile } from "../../stores/store";
import useGet from "../../hooks/useGet";
import useUpdate from "../../hooks/useUpdate";
import { getFormData } from "../../utils/form-data";
import { handleToast } from "../../utils/message";
import { transformedErrors } from "../../utils";

const inputClass =
  "w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#3E4095] focus:ring-2 focus:ring-[#3E4095]/20";

const TABS = [
  { id: "personalInfo", label: "مشخصات حقیقی", icon: HiUser },
  { id: "changePassword", label: "تغییر رمز عبور", icon: HiKey },
];

function PageSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-24 rounded-2xl bg-slate-200" />
      <div className="h-64 rounded-2xl bg-slate-200" />
    </div>
  );
}

function FormField({ label, name, type = "text", defaultValue, dir = "rtl" }) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        dir={dir}
        className={inputClass}
      />
    </div>
  );
}

function SubmitButton({ isPending, text }) {
  return (
    <button
      type="submit"
      disabled={isPending}
      className="flex items-center gap-2 rounded-xl bg-[#3E4095] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#2d2f6e] disabled:opacity-70"
    >
      {isPending && (
        <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
      )}
      {isPending ? "در حال ذخیره..." : text}
    </button>
  );
}

export default function ProfileUser() {
  const user = useAtomValue(userProfile);
  const [activeTab, setActiveTab] = useState("personalInfo");

  const { data, isLoading } = useGet(
    [`user-profile-${user?.id}`],
    `/user/${user?.id}`
  );
  const { mutateAsync, isPending } = useUpdate("/user", [
    `user-profile-${user?.id}`,
  ]);
  const { mutateAsync: mutateAsyncPassword, isPending: isPendingPassword } =
    useUpdate("/user", [`user-profile-${user?.id}`]);

  const handleError = (error) => {
    const errors = transformedErrors(error?.response?.data?.errors);
    if (errors) {
      Object.entries(errors).forEach(([, value]) => {
        handleToast("error", value[0]);
      });
    }
    if (error?.response?.data?.message) {
      handleToast("error", error.response.data.message);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      const formData = getFormData(e.target);
      await mutateAsync({
        slug: `${user?.id}/change-profile`,
        body: formData,
      });
      handleToast("success", "پروفایل شما با موفقیت ویرایش شد");
    } catch (error) {
      handleError(error);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    const { oldPassword, password, confirmPassword } = getFormData(e.target);

    if (password !== confirmPassword) {
      handleToast("error", "رمز عبور جدید و تکرار آن مطابقت ندارند");
      return;
    }

    try {
      await mutateAsyncPassword({
        slug: `${user?.id}/change-password`,
        body: { oldPassword, password },
      });
      handleToast("success", "رمز عبور شما با موفقیت تغییر یافت");
      e.target.reset();
    } catch (error) {
      handleError(error);
    }
  };

  if (isLoading) return <PageSkeleton />;

  const profile = data?.data;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-100 bg-white px-5 py-6 shadow-sm sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="flex size-16 items-center justify-center rounded-2xl bg-[#3E4095] text-2xl font-bold text-white">
              {profile?.first_name?.[0] ?? "U"}
            </span>
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3E4095]/10 px-3 py-1 text-xs font-medium text-[#3E4095]">
                <HiUserCircle className="size-3.5" />
                پروفایل کاربری
              </span>
              <h1 className="mt-1 font-YekanBakh-ExtraBlack text-xl text-slate-800">
                {profile?.first_name} {profile?.last_name}
              </h1>
              <p className="text-sm text-slate-500">{profile?.email}</p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                activeTab === id
                  ? "bg-[#3E4095] text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-[#3E4095]/30 hover:text-[#3E4095]"
              }`}
            >
              <Icon className="size-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
        {activeTab === "personalInfo" ? (
          <form onSubmit={handleProfileUpdate}>
            <h2 className="font-YekanBakh-ExtraBold text-base text-slate-800">
              اطلاعات شخصی
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              نام، ایمیل و شماره تماس خود را ویرایش کنید
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <FormField
                label="نام"
                name="first_name"
                defaultValue={profile?.first_name}
              />
              <FormField
                label="نام خانوادگی"
                name="last_name"
                defaultValue={profile?.last_name}
              />
              <FormField
                label="شماره موبایل"
                name="phone"
                defaultValue={profile?.phone}
                dir="ltr"
              />
              <FormField
                label="ایمیل"
                name="email"
                defaultValue={profile?.email}
                dir="ltr"
              />
            </div>
            <div className="mt-6 flex justify-end">
              <SubmitButton isPending={isPending} text="ذخیره تغییرات" />
            </div>
          </form>
        ) : (
          <form onSubmit={handlePasswordChange}>
            <h2 className="font-YekanBakh-ExtraBold text-base text-slate-800">
              تغییر رمز عبور
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              برای امنیت بیشتر، رمز عبور قوی انتخاب کنید
            </p>
            <div className="mt-5 grid max-w-lg gap-4">
              <FormField label="رمز عبور فعلی" name="oldPassword" type="password" />
              <FormField label="رمز عبور جدید" name="password" type="password" />
              <FormField
                label="تکرار رمز عبور جدید"
                name="confirmPassword"
                type="password"
              />
            </div>
            <div className="mt-6 flex justify-end">
              <SubmitButton isPending={isPendingPassword} text="تغییر رمز عبور" />
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
