import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import ReactPaginate from "react-paginate";
import {
  HiEye,
  HiMapPin,
  HiTruck,
  HiShoppingBag,
  HiXMark,
  HiChevronLeft,
  HiChevronRight,
  HiMagnifyingGlass,
} from "react-icons/hi2";
import useGet from "../../hooks/useGet";import useUpdate from "../../hooks/useUpdate";
import OrdersModal from "../../components/Admin/OrdersModal";
import AddressModal from "../../components/Admin/AddressModel";
import { handleToast } from "../../utils/message";

const TABLE_HEADERS = [
  "شماره سفارش",
  "تاریخ",
  "نام خریدار",
  "قیمت کل",
  "محصولات",
  "آدرس",
  "وضعیت",
  "عملیات",
];

const PAGE_SIZE = 10;
function formatPrice(value) {
  return `${new Intl.NumberFormat("fa-IR").format(Number(value) || 0)} تومان`;
}

function formatDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("fa-IR").format(new Date(value));
}

function StatusBadge({ status }) {
  const isShipped = status === "ارسال شد";
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
        isShipped
          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
          : "bg-yellow-400/15 text-yellow-700 ring-1 ring-yellow-500/30"
      }`}
    >
      {status || "در انتظار"}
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
        variant === "primary"
          ? "border-[#3E4095]/20 bg-[#3E4095]/10 text-[#3E4095] hover:bg-[#3E4095] hover:text-white"
          : "border-slate-200 bg-white text-slate-600 hover:border-[#3E4095]/30 hover:text-[#3E4095]"
      }`}
    >
      {children}
    </button>
  );
}

function PageSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-16 rounded-2xl bg-slate-200" />
      <div className="h-96 rounded-2xl bg-slate-200" />
    </div>
  );
}

function OrdersPagination({ pageCount, currentPage, onPageChange, from, to, total }) {
  if (pageCount <= 1) return null;

  return (
    <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-100 px-4 py-4 sm:flex-row sm:px-6">
      <p className="text-sm text-slate-500">
        نمایش{" "}
        <span className="font-medium text-slate-700">
          {new Intl.NumberFormat("fa-IR").format(from)}–
          {new Intl.NumberFormat("fa-IR").format(to)}
        </span>{" "}
        از{" "}
        <span className="font-medium text-slate-700">
          {new Intl.NumberFormat("fa-IR").format(total)}
        </span>{" "}
        سفارش
      </p>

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
        pageClassName="block"
        pageLinkClassName="flex size-9 items-center justify-center rounded-xl border border-slate-200 text-sm text-slate-600 transition hover:border-[#3E4095]/30 hover:text-[#3E4095]"
        activeClassName="!bg-[#3E4095] !text-white"
        activeLinkClassName="!border-[#3E4095] !bg-[#3E4095] !text-white hover:!text-white"
        previousClassName="block"
        previousLinkClassName="flex size-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-[#3E4095]/30 hover:text-[#3E4095]"
        nextClassName="block"
        nextLinkClassName="flex size-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-[#3E4095]/30 hover:text-[#3E4095]"
        disabledClassName="opacity-40 pointer-events-none"
        breakClassName="px-1 text-slate-400"
      />
    </div>
  );
}
const inputClass =
  "w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#3E4095] focus:ring-2 focus:ring-[#3E4095]/20";

const searchInputClass =
  "w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#3E4095] focus:ring-2 focus:ring-[#3E4095]/20";

function getBuyerName(order) {
  const user = order?.address?.user;
  if (!user) return "";
  return `${user.first_name ?? ""} ${user.last_name ?? ""}`.trim();
}

function OrdersSearchBar({
  orderNumberSearch,
  nameSearch,
  onOrderNumberChange,
  onNameChange,
  onClear,
}) {
  const hasFilters = orderNumberSearch || nameSearch;

  return (
    <div className="border-b border-slate-100 px-4 py-4 sm:px-6">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="relative">
          <HiMagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={orderNumberSearch}
            onChange={(e) => onOrderNumberChange(e.target.value)}
            placeholder="جستجو بر اساس شماره سفارش..."
            className={searchInputClass}
          />
        </div>
        <div className="relative">
          <HiMagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={nameSearch}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="جستجو بر اساس نام خریدار..."
            className={searchInputClass}
          />
        </div>
      </div>
      {hasFilters && (
        <button
          type="button"
          onClick={onClear}
          className="mt-3 text-sm font-medium text-[#3E4095] transition hover:text-[#2d2f6e]"
        >
          پاک کردن فیلترها
        </button>
      )}
    </div>
  );
}

export default function AdminOrders() {
  const { data: orders, isLoading } = useGet(["orders"], "/order");
  const [currentPage, setCurrentPage] = useState(0);
  const [orderNumberSearch, setOrderNumberSearch] = useState("");
  const [nameSearch, setNameSearch] = useState("");  const [info, setInfo] = useState({
    address_id: 0,
    trackingNumber: 0,
    orders: [],
    address: null,
  });

  const { mutateAsync, isPending } = useUpdate("/order", ["orders"]);

  const [openModal, setOpenModal] = useState({
    ref_code: false,
    address: false,
    orders: false,
  });

  const handleTrackingSubmit = async () => {
    try {
      await mutateAsync({
        slug: info.address_id,
        body: { ref_code: info.trackingNumber, status: "ارسال شد" },
      });
      handleToast("success", "کد پیگیری ثبت شد");
      setOpenModal((prev) => ({ ...prev, ref_code: false }));
    } catch {
      handleToast("error", "ثبت کد پیگیری با خطا مواجه شد");
    }
  };

  const orderList = orders?.data ?? [];

  const filteredOrders = useMemo(() => {
    const orderQuery = orderNumberSearch.trim().replace("#", "");
    const nameQuery = nameSearch.trim();

    return orderList.filter((order) => {
      const matchesOrder =
        !orderQuery || String(order.id).includes(orderQuery);
      const matchesName =
        !nameQuery || getBuyerName(order).includes(nameQuery);
      return matchesOrder && matchesName;
    });
  }, [orderList, orderNumberSearch, nameSearch]);

  useEffect(() => {
    setCurrentPage(0);
  }, [orderNumberSearch, nameSearch]);

  const { paginatedOrders, pageCount, rangeFrom, rangeTo } = useMemo(() => {
    const total = filteredOrders.length;
    const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const safePage = Math.min(currentPage, pages - 1);
    const start = safePage * PAGE_SIZE;
    const end = Math.min(start + PAGE_SIZE, total);

    return {
      paginatedOrders: filteredOrders.slice(start, start + PAGE_SIZE),
      pageCount: pages,
      rangeFrom: total === 0 ? 0 : start + 1,
      rangeTo: end,
    };
  }, [filteredOrders, currentPage]);

  const hasActiveFilters = orderNumberSearch || nameSearch;
  const isEmptyFromSearch = hasActiveFilters && filteredOrders.length === 0;  if (isLoading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-100 bg-white px-5 py-6 shadow-sm sm:px-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3E4095]/10 px-3 py-1 text-xs font-medium text-[#3E4095]">
          <HiShoppingBag className="size-3.5" />
          مدیریت سفارشات
        </span>
        <h1 className="mt-2 font-YekanBakh-ExtraBlack text-xl text-slate-800 sm:text-2xl">
          سفارشات
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {orderList.length > 0
            ? hasActiveFilters
              ? `${new Intl.NumberFormat("fa-IR").format(filteredOrders.length)} نتیجه از ${new Intl.NumberFormat("fa-IR").format(orderList.length)} سفارش`
              : `${new Intl.NumberFormat("fa-IR").format(orderList.length)} سفارش ثبت‌شده`
            : "هنوز سفارشی ثبت نشده است"}
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <OrdersSearchBar
          orderNumberSearch={orderNumberSearch}
          nameSearch={nameSearch}
          onOrderNumberChange={setOrderNumberSearch}
          onNameChange={setNameSearch}
          onClear={() => {
            setOrderNumberSearch("");
            setNameSearch("");
          }}
        />
        <div className="overflow-x-auto">          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50">
              <tr>
                {TABLE_HEADERS.map((header) => (
                  <th
                    key={header}
                    className="whitespace-nowrap px-4 py-3.5 text-center text-xs font-semibold text-slate-600"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredOrders.length > 0 ? (
                paginatedOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="transition hover:bg-slate-50/80"
                  >
                    <td className="whitespace-nowrap px-4 py-4 text-center text-sm font-medium text-slate-800">
                      #{order.id}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center text-sm text-slate-600">
                      {formatDate(order?.address?.createdAt)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center text-sm text-slate-600">
                      {getBuyerName(order)}
                    </td>                    <td className="whitespace-nowrap px-4 py-4 text-center text-sm font-medium text-[#3E4095]">
                      {formatPrice(order?.total_price)}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex justify-center">
                        <IconButton
                          label="جزییات محصول"
                          onClick={() => {
                            setOpenModal((prev) => ({ ...prev, orders: true }));
                            setInfo((prev) => ({
                              ...prev,
                              orders: order?.orders,
                            }));
                          }}
                        >
                          <HiEye className="size-4" />
                        </IconButton>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex justify-center">
                        <IconButton
                          label="مشاهده آدرس"
                          onClick={() => {
                            setOpenModal((prev) => ({
                              ...prev,
                              address: true,
                            }));
                            setInfo((prev) => ({
                              ...prev,
                              address: order?.address,
                            }));
                          }}
                        >
                          <HiMapPin className="size-4" />
                        </IconButton>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center">
                      <StatusBadge status={order.address.statuse} />
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex justify-center">
                        <IconButton
                          label="ثبت کد پیگیری"
                          variant="primary"
                          onClick={() => {
                            setOpenModal((prev) => ({
                              ...prev,
                              ref_code: true,
                            }));
                            setInfo((prev) => ({
                              ...prev,
                              address_id: order?.address.id,
                              trackingNumber: order?.address?.ref_code,
                            }));
                          }}
                        >
                          <HiTruck className="size-4" />
                        </IconButton>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={TABLE_HEADERS.length}
                    className="px-4 py-16 text-center"
                  >
                    <p className="font-YekanBakh-ExtraBold text-slate-600">
                      {isEmptyFromSearch
                        ? "سفارشی با این مشخصات یافت نشد"
                        : "سفارشی یافت نشد"}
                    </p>
                    <p className="mt-1 text-sm text-slate-400">
                      {isEmptyFromSearch
                        ? "فیلترها را تغییر دهید یا پاک کنید"
                        : "سفارشات جدید اینجا نمایش داده می‌شوند"}
                    </p>                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <OrdersPagination
          pageCount={pageCount}
          currentPage={Math.min(currentPage, pageCount - 1)}
          onPageChange={setCurrentPage}
          from={rangeFrom}
          to={rangeTo}
          total={filteredOrders.length}        />
      </div>
      <Dialog
        open={openModal.ref_code}
        onClose={() => setOpenModal((prev) => ({ ...prev, ref_code: false }))}
        className="relative z-50"
      >
        <div className="fixed inset-0 bg-slate-900/50" aria-hidden="true" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <DialogPanel className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <DialogTitle className="font-YekanBakh-ExtraBold text-lg text-slate-800">
                ثبت کد پیگیری
              </DialogTitle>
              <button
                type="button"
                onClick={() =>
                  setOpenModal((prev) => ({ ...prev, ref_code: false }))
                }
                className="flex size-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              >
                <HiXMark className="size-5" />
              </button>
            </div>

            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              شماره پیگیری پست
            </label>
            <input
              type="text"
              className={inputClass}
              placeholder="شماره پیگیری را وارد کنید"
              defaultValue={info?.trackingNumber}
              onChange={(e) =>
                setInfo((prev) => ({
                  ...prev,
                  trackingNumber: e.target.value,
                }))
              }
            />

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                onClick={() =>
                  setOpenModal((prev) => ({ ...prev, ref_code: false }))
                }
              >
                انصراف
              </button>
              <button
                type="button"
                disabled={isPending}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#3E4095] py-2.5 text-sm font-bold text-white transition hover:bg-[#2d2f6e] disabled:opacity-70"
                onClick={handleTrackingSubmit}
              >
                {isPending && (
                  <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                )}
                {isPending ? "در حال ثبت..." : "ثبت و ارسال"}
              </button>
            </div>
          </DialogPanel>
        </div>
      </Dialog>

      {openModal.orders && (
        <OrdersModal
          open={openModal.orders}
          setOpen={setOpenModal}
          orders={info?.orders}
        />
      )}

      {openModal.address && (
        <AddressModal
          open={openModal.address}
          setOpen={setOpenModal}
          address={info?.address}
        />
      )}
    </div>
  );
}
