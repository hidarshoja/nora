import { useMemo, useState } from "react";
import ReactPaginate from "react-paginate";
import {
  HiUsers,
  HiNoSymbol,
  HiCheckCircle,
  HiShieldCheck,
  HiUserMinus,
  HiChevronLeft,
  HiChevronRight,
  HiMagnifyingGlass,
} from "react-icons/hi2";
import useGet from "../../hooks/useGet";
import useUpdate from "../../hooks/useUpdate";
import { handleToast } from "../../utils/message";

const searchInputClass =
  "w-full rounded-xl border border-slate-200 py-2.5 pl-4 pr-10 text-sm outline-none transition focus:border-[#3E4095] focus:ring-2 focus:ring-[#3E4095]/20";

function PageSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-16 rounded-2xl bg-slate-200" />
      <div className="h-96 rounded-2xl bg-slate-200" />
    </div>
  );
}

function RoleBadge({ role }) {
  const isAdmin = role === "admin";
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
        isAdmin
          ? "bg-[#3E4095]/10 text-[#3E4095] ring-1 ring-[#3E4095]/20"
          : "bg-slate-100 text-slate-600 ring-1 ring-slate-200"
      }`}
    >
      {isAdmin ? "مدیر" : "کاربر"}
    </span>
  );
}

function StatusBadge({ status }) {
  const isActive = status === "active";
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
        isActive
          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
          : "bg-red-50 text-red-600 ring-1 ring-red-500/20"
      }`}
    >
      {isActive ? "فعال" : "غیرفعال"}
    </span>
  );
}

function IconButton({ label, onClick, children, variant = "default" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`flex size-9 items-center justify-center rounded-xl border transition ${
        variant === "danger"
          ? "border-red-200 text-red-500 hover:bg-red-50"
          : variant === "success"
            ? "border-emerald-200 text-emerald-600 hover:bg-emerald-50"
            : variant === "primary"
              ? "border-[#3E4095]/20 bg-[#3E4095]/10 text-[#3E4095] hover:bg-[#3E4095] hover:text-white"
              : "border-slate-200 text-slate-600 hover:border-[#3E4095]/30 hover:text-[#3E4095]"
      }`}
    >
      {children}
    </button>
  );
}

function UsersPagination({ pageCount, currentPage, onPageChange }) {
  if (!pageCount || pageCount <= 1) return null;

  return (
    <div className="flex justify-center border-t border-slate-100 px-4 py-4">
      <ReactPaginate
        forcePage={currentPage}
        pageCount={pageCount}
        onPageChange={({ selected }) => onPageChange(selected)}
        previousLabel={<HiChevronRight className="size-4" />}
        nextLabel={<HiChevronLeft className="size-4" />}
        breakLabel="…"
        marginPagesDisplayed={1}
        pageRangeDisplayed={3}
        containerClassName="flex items-center gap-1"
        pageLinkClassName="flex size-9 items-center justify-center rounded-xl border border-slate-200 text-sm text-slate-600 transition hover:border-[#3E4095]/30 hover:text-[#3E4095]"
        activeLinkClassName="!border-[#3E4095] !bg-[#3E4095] !text-white hover:!text-white"
        previousLinkClassName="flex size-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-[#3E4095]/30 hover:text-[#3E4095]"
        nextLinkClassName="flex size-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-[#3E4095]/30 hover:text-[#3E4095]"
        disabledClassName="opacity-40 pointer-events-none"
        breakClassName="px-1 text-slate-400"
      />
    </div>
  );
}

export default function Users() {
  const [currentPage, setCurrentPage] = useState(0);
  const [search, setSearch] = useState("");

  const { data: users, isLoading } = useGet(
    ["user", currentPage],
    "/user",
    { page: currentPage + 1 }
  );
  const { mutateAsync: mutateStatus } = useUpdate("/user", ["user"]);

  const userList = users?.data?.data ?? [];

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return userList;
    return userList.filter((user) => {
      const fullName = `${user.first_name} ${user.last_name}`.toLowerCase();
      return (
        fullName.includes(q) ||
        user.phone?.includes(q) ||
        user.email?.toLowerCase().includes(q) ||
        String(user.id).includes(q)
      );
    });
  }, [userList, search]);

  const handleStatus = async (userId) => {
    try {
      await mutateStatus({ slug: `${userId}/change-status`, body: {} });
      handleToast("success", "وضعیت کاربر با موفقیت تغییر کرد");
    } catch {
      handleToast("error", "تغییر وضعیت با خطا مواجه شد");
    }
  };

  const handleRole = async (userId) => {
    try {
      await mutateStatus({ slug: `${userId}/change-role`, body: {} });
      handleToast("success", "نقش کاربر با موفقیت تغییر کرد");
    } catch {
      handleToast("error", "تغییر نقش با خطا مواجه شد");
    }
  };

  if (isLoading) return <PageSkeleton />;

  const totalPages = users?.data?.pagination?.totalPages ?? 1;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-100 bg-white px-5 py-6 shadow-sm sm:px-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3E4095]/10 px-3 py-1 text-xs font-medium text-[#3E4095]">
          <HiUsers className="size-3.5" />
          مدیریت کاربران
        </span>
        <h1 className="mt-2 font-YekanBakh-ExtraBlack text-xl text-slate-800 sm:text-2xl">
          کاربران
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          مدیریت حساب‌ها، نقش‌ها و وضعیت کاربران
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-4 py-4 sm:px-6">
          <div className="relative max-w-md">
            <HiMagnifyingGlass className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="جستجو بر اساس نام، ایمیل یا شماره..."
              className={searchInputClass}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50">
              <tr>
                {["آیدی", "نام کاربر", "شماره تماس", "ایمیل", "نقش", "وضعیت", "عملیات"].map(
                  (header) => (
                    <th
                      key={header}
                      className="whitespace-nowrap px-4 py-3.5 text-center text-xs font-semibold text-slate-600"
                    >
                      {header}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="transition hover:bg-slate-50/80">
                    <td className="whitespace-nowrap px-4 py-4 text-center text-sm text-slate-500">
                      #{user.id}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center text-sm font-medium text-slate-800">
                      {user.first_name} {user.last_name}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center text-sm text-slate-600">
                      {user.phone}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center text-sm text-slate-600">
                      {user.email || "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center">
                      <RoleBadge role={user.role} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center">
                      <StatusBadge status={user.statuse} />
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <IconButton
                          label={
                            user.statuse === "active"
                              ? "غیرفعال کردن"
                              : "فعال کردن"
                          }
                          variant={
                            user.statuse === "active" ? "danger" : "success"
                          }
                          onClick={() => handleStatus(user.id)}
                        >
                          {user.statuse === "active" ? (
                            <HiNoSymbol className="size-4" />
                          ) : (
                            <HiCheckCircle className="size-4" />
                          )}
                        </IconButton>
                        <IconButton
                          label={
                            user.role === "user"
                              ? "ارتقا به مدیر"
                              : "تبدیل به کاربر"
                          }
                          variant="primary"
                          onClick={() => handleRole(user.id)}
                        >
                          {user.role === "user" ? (
                            <HiShieldCheck className="size-4" />
                          ) : (
                            <HiUserMinus className="size-4" />
                          )}
                        </IconButton>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-4 py-16 text-center">
                    <p className="font-YekanBakh-ExtraBold text-slate-600">
                      {search ? "کاربری یافت نشد" : "کاربری ثبت نشده است"}
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {!search && (
          <UsersPagination
            pageCount={totalPages}
            currentPage={currentPage}
            onPageChange={setCurrentPage}
          />
        )}
      </div>
    </div>
  );
}
