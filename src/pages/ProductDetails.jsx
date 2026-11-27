import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  HiHome,
  HiChevronLeft,
  HiOutlineShoppingBag,
  HiCreditCard,
  HiShieldCheck,
  HiTruck,
  HiChatBubbleLeftRight,
  HiGift,
  HiFaceSmile,
} from "react-icons/hi2";
import { Helmet } from "react-helmet-async";
import useGet from "../hooks/useGet";
import useCart from "../hooks/useCart";
import ProductInfoTabs from "../components/ProductInfoTabs";
import { buildProductSeo } from "../utils/product-seo";

const API_BASE = import.meta.env.VITE_API_BASE_URL;

const FEATURES = [
  { text: "بهترین قیمت", icon: HiCreditCard },
  { text: "تضمین اصل بودن محصول", icon: HiShieldCheck },
  { text: "ارسال سریع", icon: HiTruck },
  { text: "مشاوره قبل از خرید", icon: HiChatBubbleLeftRight },
  { text: "بسته‌بندی زیبا", icon: HiGift },
  { text: "رضایت کاربران", icon: HiFaceSmile },
];

function formatPrice(value) {
  return `${new Intl.NumberFormat("fa-IR").format(value)} تومان`;
}

function PageSkeleton() {
  return (
    <section className="my-8 px-4">
      <div className="container mx-auto max-w-screen-xl animate-pulse space-y-8">
        <div className="h-16 rounded-2xl bg-slate-200" />
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="h-96 rounded-2xl bg-slate-200" />
          <div className="space-y-4">
            <div className="h-8 w-3/4 rounded-full bg-slate-200" />
            <div className="h-4 w-1/2 rounded-full bg-slate-200" />
            <div className="h-24 rounded-2xl bg-slate-200" />
          </div>
        </div>
      </div>
    </section>
  );
}

export default function ProductDetails() {
  const [selectedImage, setSelectedImage] = useState("");

  const { addToCart } = useCart();
  const { slug } = useParams();
  const navigate = useNavigate();
  const { data: product, isLoading } = useGet(
    ["product", slug],
    `/product/show/${slug}`
  );

  const item = product?.data?.product;
  const images = item?.images ?? [];

  useEffect(() => {
    if (item?.slug && item.slug !== slug) navigate(`/shop/${encodeURIComponent(item.slug)}/`, { replace: true });
  }, [item?.slug, slug, navigate]);

  useEffect(() => {
    if (images.length > 0) {
      setSelectedImage(images[0].image_url);
    }
  }, [item?.id, images.length]);

  if (isLoading) return <PageSkeleton />;

  if (!item) {
    return (
      <section className="my-8 px-4">
        <div className="container mx-auto max-w-screen-xl py-20 text-center">
          <p className="font-YekanBakh-ExtraBold text-lg text-slate-600">
            محصول یافت نشد
          </p>
          <Link
            to="/shop"
            className="mt-4 inline-block rounded-full bg-[#3E4095] px-6 py-2.5 text-sm font-medium text-white"
          >
            بازگشت به فروشگاه
          </Link>
        </div>
      </section>
    );
  }

  const inStock = item.amount > 0;
  const seo = product?.data?.pageSeo || buildProductSeo(item, window.location.origin, API_BASE);
  const imageUrl = (value) => new URL(value, API_BASE || window.location.origin).href;
  const callForPrice = item.call_for_price === "active";
  const hasDiscount = !callForPrice && Boolean(item.price_with_off);
  const discountPercent = hasDiscount
    ? Math.round(((item.price - item.price_with_off) / item.price) * 100)
    : 0;

  return (
    <>
      <Helmet>
        <title>{seo.title}</title>
        <meta name="description" content={seo.description} />
        <meta name="robots" content={seo.robots || "index, follow"} />
        <link rel="canonical" href={seo.canonical || seo.url} />
        <meta property="og:type" content="product" />
        <meta property="og:locale" content="fa_IR" />
        <meta property="og:site_name" content="نوراپارت" />
        <meta property="og:title" content={seo.ogTitle || seo.title} />
        <meta property="og:description" content={seo.ogDescription || seo.description} />
        <meta property="og:url" content={seo.canonical || seo.url} />
        {seo.image && <meta property="og:image" content={seo.image} />}
        {seo.image && <meta property="og:image:alt" content={seo.imageAlt || item.name} />}
        <meta name="twitter:card" content={seo.image ? "summary_large_image" : "summary"} />
        <meta name="twitter:title" content={seo.ogTitle || seo.title} />
        <meta name="twitter:description" content={seo.ogDescription || seo.description} />
        {seo.image && <meta name="twitter:image" content={seo.image} />}
        {seo.image && <meta name="twitter:image:alt" content={seo.imageAlt || item.name} />}
        {seo.structuredData && <script type="application/ld+json">{JSON.stringify(seo.structuredData).replace(/</g, '\\u003c')}</script>}
        <meta name="product_id" content={item.id} />
        <meta name="product_name" content={item.name} />
        <meta
          name="product_price"
          content={item.price_with_off ?? item.price}
        />
        <meta name="product_old_price" content={item.price} />
        <meta
          name="availability"
          content={inStock ? "موجود میباشد" : "موجود نمیباشد"}
        />
      </Helmet>

      <section className="my-8 px-4">
        <div className="container mx-auto max-w-screen-xl">
          {/* Breadcrumb */}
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
                <Link to={item.categories ? `/shop?category=${item.categories.id}` : "/shop"} className="transition hover:text-[#3E4095]">
                  {item.categories?.name || "فروشگاه"}
                </Link>
              </li>
              <li className="flex items-center gap-1 text-slate-400">
                <HiChevronLeft className="size-3.5" />
                <span className="line-clamp-1 font-medium text-[#3E4095]">
                  {item.name}
                </span>
              </li>
            </ol>
          </nav>

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Gallery */}
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
                <div className="mb-4 flex h-72 items-center justify-center overflow-hidden rounded-xl bg-slate-50 sm:h-96">
                  {selectedImage ? (
                    <img
                      src={imageUrl(selectedImage)}
                      alt={images.find(image => image.image_url === selectedImage)?.alt_text || `${item.name} - تصویر ${Math.max(0, images.findIndex(image => image.image_url === selectedImage)) + 1}`}
                      width={600}
                      height={600}
                      fetchPriority="high"
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <span className="text-slate-400">بدون تصویر</span>
                  )}
                </div>

                {images.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {images.map((image, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => setSelectedImage(image.image_url)}
                        className={`shrink-0 overflow-hidden rounded-xl border-2 transition ${
                          selectedImage === image.image_url
                            ? "border-yellow-400 ring-2 ring-yellow-400/30"
                            : "border-slate-200 hover:border-[#3E4095]/30"
                        }`}
                      >
                        <img
                          src={imageUrl(image.image_url)}
                          alt={image.alt_text || `${item.name} - تصویر ${index + 1}`}
                          width={80}
                          height={80}
                          loading="lazy"
                          className="size-16 object-cover sm:size-20"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Product info */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  {item.categories?.name && (
                    <Link
                      to={`/shop?category=${item.categories.id}`}
                      className="rounded-full bg-[#3E4095]/10 px-3 py-1 text-xs font-medium text-[#3E4095] transition hover:bg-[#3E4095]/20"
                    >
                      {item.categories.name}
                    </Link>
                  )}
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                      inStock
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-red-50 text-red-500"
                    }`}
                  >
                    <span
                      className={`size-1.5 rounded-full ${inStock ? "bg-emerald-500" : "bg-red-500"}`}
                    />
                    {inStock ? "موجود در انبار" : "ناموجود"}
                  </span>
                  {hasDiscount && (
                    <span className="rounded-full bg-yellow-400 px-3 py-1 text-xs font-bold text-[#3E4095]">
                      {discountPercent}% تخفیف
                    </span>
                  )}
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                    {item.product_type === "group" ? "فروش گروهی" : "فروش تکی"}
                  </span>
                </div>

                <h1 className="font-YekanBakh-ExtraBlack text-2xl text-slate-800 sm:text-3xl">
                  {item.name}
                </h1>

                <h2 className="mt-6 font-bold text-slate-800">مشخصات محصول</h2>
                <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {item.machine && (
                    <div className="rounded-xl bg-slate-50 px-4 py-3">
                      <dt className="text-xs text-slate-500">نوع خودرو</dt>
                      <dd className="font-YekanBakh-ExtraBold mt-0.5 text-sm text-slate-800">
                        {item.machine}
                      </dd>
                    </div>
                  )}
                  {item.brand && (
                    <div className="rounded-xl bg-slate-50 px-4 py-3">
                      <dt className="text-xs text-slate-500">گروه خودرویی</dt>
                      <dd className="font-YekanBakh-ExtraBold mt-0.5 text-sm text-slate-800">
                        {item.brand}
                      </dd>
                    </div>
                  )}
                  {item.material && (
                    <div className="rounded-xl bg-slate-50 px-4 py-3">
                      <dt className="text-xs text-slate-500">برند محصول</dt>
                      <dd className="font-YekanBakh-ExtraBold mt-0.5 text-sm text-slate-800">
                        {item.material}
                      </dd>
                    </div>
                  )}
                </dl>

                <div className="mt-6 border-t border-slate-100 pt-6">
                  {callForPrice ? (
                    <span className="font-YekanBakh-ExtraBlack text-2xl text-[#3E4095]">
                      تماس برای قیمت
                    </span>
                  ) : hasDiscount ? (
                    <div className="flex flex-wrap items-end gap-3">
                      <span className="font-YekanBakh-ExtraBlack text-2xl text-yellow-600">
                        {formatPrice(item.price_with_off)}
                      </span>
                      <span className="text-sm text-slate-400 line-through">
                        {formatPrice(item.price)}
                      </span>
                    </div>
                  ) : (
                    <span className="font-YekanBakh-ExtraBlack text-2xl text-slate-800">
                      {formatPrice(item.price)}
                    </span>
                  )}
                </div>

                {callForPrice ? (
                  <Link
                    to="/contact"
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#3E4095] py-3.5 text-sm font-bold text-white transition hover:bg-[#2d2f6e] active:scale-[0.98]"
                  >
                    <HiChatBubbleLeftRight className="size-5" />
                    تماس برای استعلام قیمت
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => addToCart(item)}
                    disabled={!inStock}
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#3E4095] py-3.5 text-sm font-bold text-white transition hover:bg-[#2d2f6e] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-300"
                  >
                    <HiOutlineShoppingBag className="size-5" />
                    {inStock ? "افزودن به سبد خرید" : "ناموجود"}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {FEATURES.map(({ text, icon: Icon }) => (
              <div
                key={text}
                className="flex flex-col items-center gap-2 rounded-2xl border border-slate-100 bg-white p-4 text-center shadow-sm transition hover:border-[#3E4095]/20 hover:shadow-md"
              >
                <span className="flex size-10 items-center justify-center rounded-full bg-yellow-400/20 text-yellow-600">
                  <Icon className="size-5" />
                </span>
                <span className="text-xs font-medium text-slate-700">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ProductInfoTabs
        description={item.description}
        comments={item.comments ?? []}
        productId={item.id}
        reviews={product?.data?.reviews}
      />
    </>
  );
}
