import { Line } from "react-chartjs-2";
import {
  Chart,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Legend,
  Tooltip,
  Filler,
} from "chart.js";

Chart.register(
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Legend,
  Tooltip,
  Filler
);

export default function ChartLineComponent({ statistic = [] }) {
  const data = {
    labels: statistic.map((item) =>
      new Intl.DateTimeFormat("fa-IR", {
        month: "long",
        day: "numeric",
      }).format(new Date(item.date))
    ),
    datasets: [
      {
        label: "بازدید روزانه",
        data: statistic.map((item) => item.count),
        borderColor: "#3E4095",
        borderWidth: 2,
        pointBackgroundColor: "#3E4095",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.4,
        fill: true,
        backgroundColor: (context) => {
          const ctx = context.chart.ctx;
          const gradient = ctx.createLinearGradient(0, 0, 0, 300);
          gradient.addColorStop(0, "rgba(62, 64, 149, 0.25)");
          gradient.addColorStop(1, "rgba(62, 64, 149, 0.02)");
          return gradient;
        },
      },
    ],
  };

  const options = {
    plugins: {
      legend: {
        labels: {
          font: { size: 13, family: "YekanBakh-Regular" },
          color: "#64748b",
          usePointStyle: true,
          pointStyle: "circle",
        },
      },
      tooltip: {
        backgroundColor: "#3E4095",
        titleFont: { family: "YekanBakh-Regular" },
        bodyFont: { family: "YekanBakh-Regular" },
        padding: 12,
        cornerRadius: 8,
      },
    },
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        grid: { color: "rgba(148, 163, 184, 0.2)" },
        ticks: {
          font: { size: 12, family: "YekanBakh-Regular" },
          color: "#94a3b8",
        },
        title: {
          display: true,
          text: "تعداد بازدید",
          color: "#64748b",
          font: { size: 13, family: "YekanBakh-Regular" },
        },
        min: 0,
      },
      x: {
        grid: { display: false },
        ticks: {
          font: { size: 11, family: "YekanBakh-Regular" },
          color: "#94a3b8",
          maxRotation: 45,
          minRotation: 30,
        },
        title: {
          display: true,
          text: "روزهای ماه",
          color: "#64748b",
          font: { size: 13, family: "YekanBakh-Regular" },
        },
      },
    },
  };

  if (!statistic.length) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-500">
        داده‌ای برای نمایش وجود ندارد
      </div>
    );
  }

  return (
    <div className="h-72 w-full sm:h-96">
      <Line data={data} options={options} />
    </div>
  );
}
