import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { HiBars3, HiGlobeAlt, HiArrowRightOnRectangle } from "react-icons/hi2";
import { useAtomValue } from "jotai";
import { userProfile } from "../../stores/store";
import { logout } from "../../utils/logout";
import { Link } from "react-router-dom";

export default function HeaderAdmin({
  setSidebarOpen,
  desktopSidebarOpen,
  setDesktopSidebarOpen,
}) {
  const user = useAtomValue(userProfile);

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-4 border-b border-slate-200 bg-white px-4 shadow-sm sm:px-6 lg:px-8">
      <button
        type="button"
        className="flex size-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-[#3E4095]/30 hover:text-[#3E4095] lg:hidden"
        onClick={() => setSidebarOpen(true)}
        aria-label="باز کردن منو"
      >
        <HiBars3 className="size-5" />
      </button>

      {!desktopSidebarOpen && (
        <button
          type="button"
          className="hidden size-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-[#3E4095]/30 hover:text-[#3E4095] lg:flex"
          onClick={() => setDesktopSidebarOpen(true)}
          aria-label="باز کردن منو"
        >
          <HiBars3 className="size-5" />
        </button>
      )}

      <div className="hidden sm:block">
        <p className="text-xs text-slate-400">پنل مدیریت</p>
        <h1 className="font-YekanBakh-ExtraBold text-sm text-slate-800">
          داشبورد نوراپارت
        </h1>
      </div>

      <div className="mr-auto flex items-center gap-2 sm:gap-3">
        <Link
          to="/"
          className="hidden items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-[#3E4095]/30 hover:text-[#3E4095] sm:inline-flex sm:text-sm"
        >
          <HiGlobeAlt className="size-4" />
          مشاهده سایت
        </Link>

        <Menu as="div" className="relative">
          <MenuButton className="flex items-center gap-2 rounded-xl border border-slate-200 py-1.5 pl-2 pr-3 transition hover:border-[#3E4095]/30">
            <span className="flex size-8 items-center justify-center rounded-lg bg-[#3E4095] text-xs font-bold text-white">
              {user?.first_name?.[0] ?? "A"}
            </span>
            <span className="hidden text-sm font-medium text-slate-700 md:block">
              {user?.first_name} {user?.last_name}
            </span>
          </MenuButton>

          <MenuItems className="absolute left-0 mt-2 w-48 origin-top-left rounded-xl border border-slate-100 bg-white py-1 shadow-lg focus:outline-none">
            <MenuItem>
              <Link
                to="/admin/dashboard/profile"
                className="block px-4 py-2 text-sm text-slate-700 data-[focus]:bg-slate-50"
              >
                پروفایل
              </Link>
            </MenuItem>
            <MenuItem>
              <Link
                to="/"
                className="block px-4 py-2 text-sm text-slate-700 data-[focus]:bg-slate-50"
              >
                مشاهده سایت
              </Link>
            </MenuItem>
            <MenuItem>
              <button
                type="button"
                onClick={logout}
                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 data-[focus]:bg-red-50"
              >
                <HiArrowRightOnRectangle className="size-4" />
                خروج
              </button>
            </MenuItem>
          </MenuItems>
        </Menu>
      </div>
    </header>
  );
}
