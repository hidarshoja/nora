import { useEffect, useState } from "react";
import MobileSidebar from "../components/MobileSidbar";
import DesktopSidebar from "../components/DesktopSidebar";
import Header from "../components/Admin/HeaderAdmin";
import { Navigate, Outlet } from "react-router-dom";
import { userProfile } from "../stores/store";
import { useAtomValue, useSetAtom } from "jotai";
import { checkAuth } from "../utils/auth";
import { Toaster } from "react-hot-toast";

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const profile = useAtomValue(userProfile);
  const setUser = useSetAtom(userProfile);

  useEffect(() => {
    const fetchAuth = async () => {
      if (!profile) await checkAuth(setUser);
    };
    fetchAuth();
  }, [profile, setUser]);

  const token = localStorage.getItem("ACCESS_TOKEN");

  if (!profile || profile?.role !== "admin" || !token) {
    return <Navigate to="/auth/login" replace />;
  }

  return (
    <div className="flex min-h-screen bg-slate-100">
      <MobileSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      <DesktopSidebar
        desktopSidebarOpen={desktopSidebarOpen}
        setDesktopSidebarOpen={setDesktopSidebarOpen}
      />

      <div
        className={`flex min-w-0 flex-1 flex-col transition-[margin] duration-300 ${
          desktopSidebarOpen ? "lg:mr-64" : ""
        }`}
      >
        <Header
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          desktopSidebarOpen={desktopSidebarOpen}
          setDesktopSidebarOpen={setDesktopSidebarOpen}
        />

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div className="mx-auto max-w-screen-2xl">
            <Outlet />
          </div>
        </main>
      </div>

      <Toaster position="top-left" reverseOrder={false} />
    </div>
  );
}
