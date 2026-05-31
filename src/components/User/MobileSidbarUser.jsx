import { Fragment } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { NavLink } from "react-router-dom";
import { HiXMark } from "react-icons/hi2";
import { navigation } from "../../constant/MenuUser";

function classNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

export default function MobileSidbarUser({ sidebarOpen, setSidebarOpen }) {
  return (
    <Transition.Root show={sidebarOpen} as={Fragment}>
      <Dialog
        as="div"
        className="relative z-50 lg:hidden"
        onClose={setSidebarOpen}
      >
        <Transition.Child
          as={Fragment}
          enter="transition-opacity ease-linear duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="transition-opacity ease-linear duration-300"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-slate-900/60" />
        </Transition.Child>

        <div className="fixed inset-0 flex justify-end">
          <Transition.Child
            as={Fragment}
            enter="transition ease-in-out duration-300 transform"
            enterFrom="translate-x-full"
            enterTo="translate-x-0"
            leave="transition ease-in-out duration-300 transform"
            leaveFrom="translate-x-0"
            leaveTo="translate-x-full"
          >
            <Dialog.Panel className="relative flex w-full max-w-xs flex-col bg-gradient-to-b from-[#3E4095] to-[#2a2c6e] shadow-2xl">
              <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
                <div className="flex items-center gap-3">
                  <img
                    src="/assets/images/new-img/logo.png"
                    alt="نوراپارت"
                    className="size-10 rounded-full object-cover ring-2 ring-white/20"
                  />
                  <p className="font-YekanBakh-ExtraBold text-sm text-white">
                    پنل کاربری
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="flex size-8 items-center justify-center rounded-lg text-white/60 transition hover:bg-white/10 hover:text-white"
                  aria-label="بستن منو"
                >
                  <HiXMark className="size-5" />
                </button>
              </div>

              <nav className="admin-sidebar-scroll flex-1 overflow-y-auto px-3 py-4">
                <ul className="space-y-1">
                  {navigation.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li key={item.name}>
                        <NavLink
                          to={item.href}
                          onClick={() => setSidebarOpen(false)}
                          className={({ isActive }) =>
                            classNames(
                              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                              isActive
                                ? "bg-white/15 text-yellow-400"
                                : "text-white/75 hover:bg-white/10 hover:text-white"
                            )
                          }
                        >
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
                            <Icon className="size-4" />
                          </span>
                          {item.name}
                        </NavLink>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <div className="border-t border-white/10 p-4">
                <NavLink
                  to="/"
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center justify-center rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-white/80"
                >
                  مشاهده فروشگاه
                </NavLink>
              </div>
            </Dialog.Panel>
          </Transition.Child>
        </div>
      </Dialog>
    </Transition.Root>
  );
}
