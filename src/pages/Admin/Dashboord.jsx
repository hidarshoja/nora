import { useMemo } from "react";
import {
  HiUsers,
  HiSun,
  HiCalendarDays,
  HiBanknotes,
  HiChartBar,
} from "react-icons/hi2";
import ChartLineComponent from "../../components/Admin/ChartLineComponent";
import useGet from "../../hooks/useGet";

const STAT_CONFIG = [
  {
    id: 1,
    name: "تعداد کاربران",
    key: "users",
    unit: "نفر",
    unitLabel: "تعداد کاربر",
    icon: HiUsers,
    accent: "bg-[#3E4095]/10 text-[#3E4095]",
  },
  {
    id: 2,
    name: "درآمد روزانه",
    key: "totalPriceToday",
    unit: "تومان",
    unitLabel: "مبلغ",
    icon: HiSun,
    accent: "bg-yellow-400/20 text-yellow-600",
  },
  {
    id: 3,
    name: "درآمد ماهانه",
    key: "totalPriceMonth",
    unit: "تومان",
    unitLabel: "مبلغ",
    icon: HiCalendarDays,
    accent: "bg-[#3E4095]/10 text-[#3E4095]",
  },
  {
    id: 4,
    name: "درآمد کل",
    key: "totalPriceAll",
    unit: "تومان",
    unitLabel: "مبلغ",
    icon: HiBanknotes,
    accent: "bg-yellow-400/20 text-yellow-600",
  },
];

function formatValue(value) {
  return new Intl.NumberFormat("fa-IR").format(Number(value) || 0);
}

function DashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-16 rounded-2xl bg-slate-200" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-36 rounded-2xl bg-slate-200" />
        ))}
      </div>
      <div className="h-96 rounded-2xl bg-slate-200" />
    </div>
  );
}

function StatCard({ name, amount, unit, unitLabel, icon: Icon, accent }) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:border-[#3E4095]/20 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className={`flex size-11 items-center justify-center rounded-xl ${accent}`}>
          <Icon className="size-5" />
        </div>
      </div>
      <p className="mt-4 text-sm text-slate-500">{name}</p>
      <p className="mt-1 font-YekanBakh-ExtraBold text-2xl text-slate-800">
        {formatValue(amount)}
        <span className="mr-1 text-sm font-normal text-slate-400">{unit}</span>
      </p>
      <p className="mt-2 text-xs text-slate-400">{unitLabel}</p>
    </div>
  );
}

export default function Dashboord() {
  const { data: statistic, isLoading } = useGet(
    ["views"],
    "/setting/views/statistic"
  );
  const { data: income, isLoading: loadingIncome } = useGet(
    ["incomes"],
    "/setting/income/statistic"
  );

  const stats = useMemo(
    () =>
      STAT_CONFIG.map((item) => ({
        ...item,
        amount: income?.data?.[item.key],
      })),
    [income]
  );

  if (isLoading || loadingIncome) return <DashboardSkeleton />;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-100 bg-white px-5 py-6 shadow-sm sm:px-6">
        <span className="inline-flex items-center rounded-full bg-[#3E4095]/10 px-3 py-1 text-xs font-medium text-[#3E4095]">
          داشبورد
        </span>
        <h1 className="mt-2 font-YekanBakh-ExtraBlack text-xl text-slate-800 sm:text-2xl">
          میزان درآمد و تعداد کاربران
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          خلاصه عملکرد فروشگاه نوراپارت
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <StatCard key={item.id} {...item} />
        ))}
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-[#3E4095]/10 text-[#3E4095]">
            <HiChartBar className="size-5" />
          </span>
          <div>
            <h2 className="font-YekanBakh-ExtraBold text-base text-slate-800">
              نمودار بازدید
            </h2>
            <p className="text-sm text-slate-500">
              بازدید روزانه سایت در ۳۰ روز گذشته
            </p>
          </div>
        </div>
        <ChartLineComponent statistic={statistic?.data?.data ?? []} />
      </div>
    </div>
  );
}
