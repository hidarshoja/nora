import { useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  HiHome,
  HiChevronLeft,
  HiOutlineShoppingBag,
  HiTrash,
  HiMinus,
  HiPlus,
} from "react-icons/hi2";
import useCart from "../hooks/useCart";
import useGet from "../hooks/useGet";
import { handleToast } from "../utils/message";

const API_BASE = import.meta.env.VITE_API_BASE_URL;

function formatPrice(value) {
  return `${new Intl.NumberFormat("fa-IR").format(value ?? 0)} تومان`;
}

function getItemUnitPrice(item) {
  return item.price_with_off ?? item.price;
}

function getItemLineTotal(item) {
  return getItemUnitPrice(item) * item.amount;
}

function PageSkeleton() {
  return (
    <section className="my-8 px-4">
      <div className="container mx-auto max-w-screen-xl animate-pulse space-y-6">
        <div className="h-16 rounded-2xl bg-slate-200" />
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="h-36 rounded-2xl bg-slate-200" />
            ))}
          </div>
          <div className="h-64 rounded-2xl bg-slate-200 lg:col-span-4" />
        </div>
      </div>
    </section>
  );
}

function CartItem({ product, onRemove, onChangeQuantity }) {
  const unitPrice = getItemUnitPrice(product);
  const hasDiscount = Boolean(product.price_with_off);

  return (
    <article className="relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
      <button
        type="button"
        onClick={() => onRemove(product.product_id)}
        className="absolute left-3 top-3 flex size-8 items-center justify-center rounded-full text-red-500 transition hover:bg-red-50 lg:hidden"
        aria-label="حذف محصول"
      >
        <HiTrash className="size-4" />
      </button>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-4">
          <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-50 sm:size-28">
            {product.image ? (
              <img
                src={`${API_BASE}${product.image}`}
                alt={product.name}
                className="max-h-full max-w-full object-contain p-2"
              />
            ) : (
              <HiOutlineShoppingBag className="size-8 text-slate-300" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="font-YekanBakh-ExtraBold line-clamp-2 text-base text-slate-800">
              {product.name}
            </h2>
            {product.category && (
              <p className="mt-1 text-xs text-slate-500">{product.category}</p>
            )}

            <div className="mt-2 sm:hidden">
              {hasDiscount ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-yellow-600">
                    {formatPrice(product.price_with_off)}
                  </span>
                  <span className="text-xs text-slate-400 line-through">
                    {formatPrice(product.price)}
                  </span>
                </div>
              ) : (
                <span className="text-sm font-bold text-slate-700">
                  {formatPrice(product.price)}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 sm:flex-nowrap sm:justify-end sm:border-0 sm:pt-0 lg:gap-8">
          <div className="hidden sm:block">
            {hasDiscount ? (
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-bold text-yellow-600">
                  {formatPrice(product.price_with_off)}
                </span>
                <span className="text-xs text-slate-400 line-through">
                  {formatPrice(product.price)}
                </span>
              </div>
            ) : (
              <span className="text-sm font-bold text-slate-700">
                {formatPrice(product.price)}
              </span>
            )}
            <p className="mt-1 text-[11px] text-slate-400">قیمت واحد</p>
          </div>

          <div className="text-left sm:text-center">
            <p className="mb-1 text-[11px] text-slate-400 sm:hidden">جمع</p>
            <span className="font-YekanBakh-ExtraBold text-sm text-[#3E4095]">
              {formatPrice(getItemLineTotal(product))}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500">تعداد</span>
            <div className="flex items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              <button
                type="button"
                onClick={() => onChangeQuantity(product.product_id, -1)}
                disabled={product.amount === 1}
                className="flex size-9 items-center justify-center text-slate-600 transition hover:bg-white disabled:opacity-40"
                aria-label="کاهش تعداد"
              >
                <HiMinus className="size-4" />
              </button>
              <span className="flex w-10 items-center justify-center text-sm font-bold text-slate-800">
                {product.amount}
              </span>
              <button
                type="button"
                onClick={() => onChangeQuantity(product.product_id, 1)}
                className="flex size-9 items-center justify-center text-slate-600 transition hover:bg-white"
                aria-label="افزایش تعداد"
              >
                <HiPlus className="size-4" />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onRemove(product.product_id)}
            className="hidden items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-red-500 transition hover:bg-red-50 lg:flex"
          >
            <HiTrash className="size-4" />
            حذف
          </button>
        </div>
      </div>
    </article>
  );
}

function OrderSummary({ cart, totalPrice, shippingCost }) {
  const totalItems = cart.reduce((sum, item) => sum + item.amount, 0);
  const finalTotal = totalPrice + shippingCost;

  return (
    <div className="sticky top-24 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="border-b border-slate-100 bg-gradient-to-l from-[#3E4095]/5 to-transparent px-5 py-4">
        <h2 className="font-YekanBakh-ExtraBold text-base text-slate-800">
          خلاصه سفارش
        </h2>
      </div>

      <div className="space-y-3 p-5">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-500">تعداد کالا</span>
          <span className="font-YekanBakh-ExtraBold text-slate-800">
            {new Intl.NumberFormat("fa-IR").format(totalItems)} عدد
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-500">مبلغ کالاها</span>
          <span className="font-medium text-slate-800">
            {formatPrice(totalPrice)}
          </span>
        </div>
        <div className="flex items-center justify-between rounded-xl bg-yellow-400/15 px-3 py-2.5 text-sm">
          <span className="text-slate-600">هزینه ارسال</span>
          <span className="font-YekanBakh-ExtraBold text-slate-800">
            {formatPrice(shippingCost)}
          </span>
        </div>

        <div className="border-t border-slate-100 pt-4">
          <div className="flex items-center justify-between">
            <span className="font-YekanBakh-ExtraBold text-slate-800">
              مبلغ قابل پرداخت
            </span>
            <span className="font-YekanBakh-ExtraBlack text-lg text-[#3E4095]">
              {formatPrice(finalTotal)}
            </span>
          </div>
        </div>

        <Link
          to="/check-out"
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#3E4095] py-3.5 text-sm font-bold text-white transition hover:bg-[#2d2f6e] active:scale-[0.98]"
        >
          ادامه و پرداخت
        </Link>

        <Link
          to="/shop"
          className="block text-center text-xs font-medium text-[#3E4095] transition hover:text-[#2d2f6e]"
        >
          ادامه خرید
        </Link>
      </div>
    </div>
  );
}

export default function Cart() {
  const { cart, setCart, removeFromCart, changeQuantity, totalPrice } = useCart();
  const { data, refetch } = useGet(["product"], "/product?all=true");
  const { data: option, isLoading } = useGet(
    ["options"],
    "/setting/about-us/key/post_cost"
  );

  const navigate = useNavigate();
  const [search] = useSearchParams();
  const status = search.get("Status");
  const authority = search.get("Authority");

  const shippingCost = Number(option?.data?.value) || 0;

  useEffect(() => {
    if (status === "OK") {
      navigate("/success", { state: { authority, status } });
    } else if (status === "NOK") {
      handleToast("error", "پرداخت موفق آمیز نبود");
      setTimeout(() => navigate("/cart"), 2000);
    }
  }, [status, authority, navigate]);

  useEffect(() => {
    if (data?.data?.products) {
      const dbProducts = data.data.products;
      let isUpdated = false;

      const updatedCart = cart.reduce((acc, product) => {
        const dbProduct = dbProducts.find((p) => p.id == product.product_id);
        if (
          dbProduct &&
          (dbProduct.price !== product.price ||
            dbProduct.price_with_off != product.price_with_off)
        ) {
          isUpdated = true;
          acc.push({
            ...product,
            price: dbProduct.price,
            price_with_off: dbProduct.price_with_off,
          });
        } else {
          acc.push(product);
        }
        return acc;
      }, []);

      if (isUpdated) setCart(updatedCart);
    }
  }, [data]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      if (cart.length > 0) refetch();
    }, 30000);
    return () => clearInterval(intervalId);
  }, [refetch, cart.length]);

  if (isLoading) return <PageSkeleton />;

  return (
    <section className="my-8 px-4 pb-8">
      <div className="container mx-auto max-w-screen-xl">
        <nav
          className="mb-6 overflow-hidden rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
          aria-label="Breadcrumb"
        >
          <ol className="inline-flex flex-wrap items-center gap-1 text-sm">
            <li>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-slate-500 transition hover:text-[#3E4095]"
              >
                <HiHome className="size-4" />
                خانه
              </Link>
            </li>
            <li className="flex items-center gap-1 text-slate-400">
              <HiChevronLeft className="size-3.5" />
              <span className="font-YekanBakh-ExtraBold text-[#3E4095]">
                سبد خرید
              </span>
            </li>
          </ol>
        </nav>

        <div className="mb-6">
          <h1 className="font-YekanBakh-ExtraBlack text-2xl text-slate-800 sm:text-3xl">
            سبد خرید
          </h1>
          {cart.length > 0 && (
            <p className="mt-1 text-sm text-slate-500">
              {new Intl.NumberFormat("fa-IR").format(cart.length)} محصول در
              سبد شما
            </p>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-20 text-center">
            <div className="mx-auto mb-4 flex size-20 items-center justify-center rounded-full bg-[#3E4095]/10">
              <HiOutlineShoppingBag className="size-10 text-[#3E4095]" />
            </div>
            <p className="font-YekanBakh-ExtraBold text-lg text-slate-600">
              سبد خرید شما خالی است
            </p>
            <p className="mt-2 text-sm text-slate-500">
              هنوز محصولی اضافه نکرده‌اید
            </p>
            <Link
              to="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#3E4095] px-8 py-3 text-sm font-bold text-white transition hover:bg-[#2d2f6e]"
            >
              <HiOutlineShoppingBag className="size-5" />
              رفتن به فروشگاه
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              {cart.map((product) => (
                <CartItem
                  key={product.product_id}
                  product={product}
                  onRemove={removeFromCart}
                  onChangeQuantity={changeQuantity}
                />
              ))}
            </div>

            <div className="lg:col-span-4">
              <OrderSummary
                cart={cart}
                totalPrice={totalPrice}
                shippingCost={shippingCost}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
