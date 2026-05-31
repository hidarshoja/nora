import { useState } from "react";
import { IoSearch } from "react-icons/io5";
import { HiOutlineShoppingBag } from "react-icons/hi2";
import { HiMenuAlt3, HiX } from "react-icons/hi";
import { Link, NavLink } from "react-router-dom";
import Search from "./Search";
import { useAtomValue } from "jotai";
import { userProfile } from "../stores/store";
import { LiaSignOutAltSolid } from "react-icons/lia";
import { logout } from "../utils/logout";
import useCart from "../hooks/useCart";

const NAV_LINKS = [
  { to: "/", label: "صفحه اصلی" },
  { to: "/shop", label: "فروشگاه" },
  { to: "/blog", label: "وبلاگ" },
  { to: "/about", label: "درباره ما" },
  { to: "/contact", label: "تماس با ما" },
  { to: "/Question", label: "سوالات متداول" },
];

const desktopNavClass = ({ isActive }) =>
  [
    "relative px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 whitespace-nowrap",
    isActive
      ? "text-yellow-400 bg-white/10 after:absolute after:bottom-0 after:inset-x-3 after:h-0.5 after:rounded-full after:bg-yellow-400"
      : "text-white/80 hover:text-white hover:bg-white/10",
  ].join(" ");

const mobileNavClass = ({ isActive }) =>
  [
    "flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium transition-all duration-200",
    isActive
      ? "text-yellow-400 bg-white/10 border border-white/10"
      : "text-white/90 hover:text-white hover:bg-white/10",
  ].join(" ");

const iconBtnClass =
  "flex items-center justify-center size-10 rounded-full text-white/90 hover:text-white hover:bg-white/10 active:scale-95 transition-all duration-200";

const Header = () => {
  const [openSearch, setOpenSearch] = useState(false);
  const users = useAtomValue(userProfile);
  const { cart } = useCart();

  const cartCount = cart?.length ?? 0;
  const dashboardLink =
    users?.role === "admin"
      ? { to: "/admin/dashboard/home", label: "پنل مدیریت" }
      : { to: "/user/home/main", label: "داشبورد" };

  return (
    <header className="sticky top-0 z-[999] border-b border-white/10 bg-[#3E4095] shadow-lg shadow-[#3E4095]/20 lg:bg-[#3E4095]/95 lg:backdrop-blur-md">
      <div className="container mx-auto max-w-screen-xl px-4">
        <div className="flex h-[72px] items-center justify-between gap-4">
          {/* Mobile menu */}
          <div className="lg:hidden">
            <div className="drawer drawer-end">
              <input id="main-drawer" type="checkbox" className="drawer-toggle" />
              <div className="drawer-content">
                <label
                  htmlFor="main-drawer"
                  className={`${iconBtnClass} cursor-pointer`}
                  aria-label="باز کردن منو"
                >
                  <HiMenuAlt3 className="size-6" />
                </label>
              </div>
              <div className="drawer-side z-[1000]">
                <label
                  htmlFor="main-drawer"
                  aria-label="بستن منو"
                  className="drawer-overlay bg-black/50"
                />
                <nav className="relative z-10 isolate flex min-h-full w-80 flex-col bg-[#3E4095] p-5 text-white shadow-2xl">
                  <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-5">
                    <Link to="/" className="flex items-center gap-3">
                      <img
                        src="/assets/images/new-img/logo.png"
                        className="size-12 rounded-full object-cover ring-2 ring-white/20"
                        alt="نوراپارت"
                      />
                      <span className="text-lg font-bold">نوراپارت</span>
                    </Link>
                    <label
                      htmlFor="main-drawer"
                      className={`${iconBtnClass} cursor-pointer`}
                      aria-label="بستن منو"
                    >
                      <HiX className="size-6" />
                    </label>
                  </div>

                  <ul className="flex flex-col gap-1">
                    {NAV_LINKS.map(({ to, label }) => (
                      <li key={to}>
                        <NavLink to={to} className={mobileNavClass}>
                          {label}
                        </NavLink>
                      </li>
                    ))}
                    {users && (
                      <li>
                        <NavLink to={dashboardLink.to} className={mobileNavClass}>
                          {dashboardLink.label}
                        </NavLink>
                      </li>
                    )}
                  </ul>

                  <div className="mt-auto space-y-3 border-t border-white/10 pt-5">
                    {users?.first_name ? (
                      <div className="flex items-center justify-between rounded-xl bg-white/10 px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex size-9 items-center justify-center rounded-full bg-yellow-400 text-sm font-bold text-[#3E4095]">
                            {users.first_name.charAt(0)}
                          </span>
                          <span className="text-sm font-medium">{users.first_name}</span>
                        </div>
                        <button
                          onClick={logout}
                          className={iconBtnClass}
                          aria-label="خروج"
                        >
                          <LiaSignOutAltSolid className="size-5" />
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        <Link
                          to="/auth/login"
                          className="rounded-xl border border-white/20 px-4 py-2.5 text-center text-sm font-medium transition hover:bg-white/10"
                        >
                          ورود
                        </Link>
                        <Link
                          to="/register"
                          className="rounded-xl bg-yellow-400 px-4 py-2.5 text-center text-sm font-bold text-[#3E4095] transition hover:bg-yellow-300"
                        >
                          ثبت نام
                        </Link>
                      </div>
                    )}
                  </div>
                </nav>
              </div>
            </div>
          </div>

          {/* Logo + desktop nav */}
          <div className="flex min-w-0 flex-1 items-center gap-6 lg:gap-10">
            <Link to="/" className="shrink-0 transition-transform duration-200 hover:scale-105">
              <img
                src="/assets/images/new-img/logo.png"
                className="h-14 w-14 rounded-full object-cover ring-2 ring-white/20 lg:h-16 lg:w-16"
                alt="نوراپارت"
              />
            </Link>

            <nav className="hidden lg:block">
              <ul className="flex flex-wrap items-center gap-0.5">
                {NAV_LINKS.map(({ to, label }) => (
                  <li key={to}>
                    <NavLink to={to} className={desktopNavClass}>
                      {label}
                    </NavLink>
                  </li>
                ))}
                {users && (
                  <li>
                    <NavLink to={dashboardLink.to} className={desktopNavClass}>
                      {dashboardLink.label}
                    </NavLink>
                  </li>
                )}
              </ul>
            </nav>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            {users?.first_name ? (
              <div className="hidden items-center gap-2 rounded-full bg-white/10 py-1 pe-1 ps-3 lg:flex">
                <span className="max-w-[100px] truncate text-sm font-medium text-white/90">
                  {users.first_name}
                </span>
                <button
                  onClick={logout}
                  className={`${iconBtnClass} size-8`}
                  aria-label="خروج"
                  title="خروج"
                >
                  <LiaSignOutAltSolid className="size-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/auth/login"
                className="hidden rounded-full border border-white/25 px-4 py-2 text-sm font-medium text-white transition hover:border-white/50 hover:bg-white/10 lg:block"
              >
                ورود / ثبت نام
              </Link>
            )}

            <button
              onClick={() => setOpenSearch(true)}
              className={iconBtnClass}
              aria-label="جستجو"
            >
              <IoSearch className="size-5" />
            </button>

            <Link to="/cart" className={`${iconBtnClass} relative`} aria-label="سبد خرید">
              <HiOutlineShoppingBag className="size-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -left-0.5 flex size-5 items-center justify-center rounded-full bg-yellow-400 text-[10px] font-bold text-[#3E4095] ring-2 ring-[#3E4095]">
                  {cartCount > 10 ? "+10" : cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {openSearch && (
        <Search setOpenSearch={setOpenSearch} openSearch={openSearch} />
      )}
    </header>
  );
};

export default Header;
