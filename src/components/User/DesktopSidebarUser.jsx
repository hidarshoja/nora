import { Fragment } from "react";
import { Transition } from "@headlessui/react";
import { NavLink } from "react-router-dom";
import { HiXMark, HiChevronLeft } from "react-icons/hi2";
import { navigation } from "../../constant/MenuUser";

function classNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

export default function DesktopSidebarUser({
  desktopSidebarOpen,
  setDesktopSidebarOpen,
}) {
  return (
    <Transition.Root show={desktopSidebarOpen} as={Fragment}>
      <Transition.Child
        as={Fragment}
        enter="transition ease-in-out duration-300 transform"
        enterFrom="translate-x-full opacity-0"
        enterTo="translate-x-0 opacity-100"
        leave="transition ease-in-out duration-300 transform"
        leaveFrom="translate-x-0 opacity-100"
        leaveTo="translate-x-full opacity-0"
      >
        <aside className="hidden lg:fixed lg:inset-y-0 lg:right-0 lg:z-30 lg:flex lg:w-64 lg:flex-col border-l border-white/10 bg-gradient-to-b from-[#3E4095] to-[#2a2c6e] shadow-xl">
          <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
            <NavLink to="/user/home/main" className="flex items-center gap-3">
              <img
                src="/assets/images/new-img/logo.png"
                alt="نوراپارت"
                className="size-10 rounded-full object-cover ring-2 ring-white/20"
              />
              <div>
                <p className="font-YekanBakh-ExtraBold text-sm text-white">
                  نوراپارت
                </p>
                <p className="text-[10px] text-white/50">پنل کاربری</p>
              </div>
            </NavLink>
            <button
              type="button"
              onClick={() => setDesktopSidebarOpen(false)}
              className="flex size-8 items-center justify-center rounded-lg text-white/60 transition hover:bg-white/10 hover:text-white"
              aria-label="بستن منو"
            >
              <HiXMark className="size-5" />
            </button>
          </div>

          <nav className="admin-sidebar-scroll flex-1 overflow-y-auto px-3 py-4">
            <p className="mb-2 px-3 text-[10px] font-medium uppercase tracking-wider text-white/40">
              منوی اصلی
            </p>
            <ul className="space-y-1">
              {navigation.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.name}>
                    <NavLink
                      to={item.href}
                      className={({ isActive }) =>
                        classNames(
                          "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                          isActive
                            ? "bg-white/15 text-yellow-400 shadow-sm"
                            : "text-white/75 hover:bg-white/10 hover:text-white"
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span
                            className={classNames(
                              "flex size-8 shrink-0 items-center justify-center rounded-lg transition",
                              isActive
                                ? "bg-yellow-400/20 text-yellow-400"
                                : "bg-white/10 text-white/70 group-hover:text-white"
                            )}
                          >
                            <Icon className="size-4" />
                          </span>
                          <span className="flex-1">{item.name}</span>
                          {isActive && (
                            <HiChevronLeft className="size-3.5 text-yellow-400/70" />
                          )}
                        </>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="border-t border-white/10 p-4">
            <NavLink
              to="/"
              className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white"
            >
              مشاهده فروشگاه
            </NavLink>
          </div>
        </aside>
      </Transition.Child>
    </Transition.Root>
  );
}
