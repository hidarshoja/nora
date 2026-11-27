import { Link } from "react-router-dom";
import PropTypes from "prop-types";
import { Autoplay, A11y } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { HiPhone, HiEnvelope, HiMapPin, HiArrowLeft } from "react-icons/hi2";
import useGet from "../hooks/useGet";

import "swiper/css";

const QUICK_LINKS = [
  { to: "/", label: "صفحه اصلی" },
  { to: "/shop", label: "فروشگاه" },
  { to: "/blog", label: "وبلاگ" },
  { to: "/about", label: "درباره ما" },
  { to: "/contact", label: "تماس با ما" },
  { to: "/Question", label: "سوالات متداول" },
];

const PARTNER_LOGOS = [
  { src: "/assets/images/new-img/kia.png", alt: "Kia" },
  { src: "/assets/images/new-img/nissan-Photoroom.png", alt: "Nissan" },
  { src: "/assets/images/new-img/logo.png", alt: "نوراپارت", featured: true },
  { src: "/assets/images/new-img/iran-Photoroom.png", alt: "Iran Khodro" },
  { src: "/assets/images/new-img/sipa.png", alt: "Saipa" },
];

const FOOTER_TAGLINE = "نوراپارت مرجع خرید لوازم یدکی عمده";

const FOOTER_ABOUT =
  "یکی از مهمترین مزیت‌های نوراپارت برای مشتریان، داشتن نمایندگی رسمی برندهای معتبر قطعات خودرو است. این تنوع باعث می‌شود تا مشتریان با خیالی آسوده از اصالت کالا مطمئن شوند و قدرت انتخاب در خرید داشته باشند.";

const DISTRIBUTOR_BRANDS = [
  "شرکت پولاسا",
  "شرکت مشهد واشر",
  "شرکت هرینگتون",
  "شرکت سیبک راد خراسان",
  "شرکت دیسکی لنت",
  "شرکت صنایع لاستیک‌سازی قدرت پور",
  "شرکت کاسه‌نمدهای تاساکی",
  "شرکت RSCO (بلبرینگ و کیت کلاچ)",
  "شرکت تپش صنعت (شیلنگ‌های ریل سوخت خودرو)",
];

function FooterSkeleton() {
  return (
    <footer className="bg-[#3E4095] px-4 pb-8 pt-12">
      <div className="container mx-auto max-w-screen-xl animate-pulse space-y-10">
        <div className="h-28 rounded-2xl bg-white/10" />
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="h-40 rounded-2xl bg-white/10 lg:col-span-5" />
          <div className="h-40 rounded-2xl bg-white/10 lg:col-span-3" />
          <div className="h-40 rounded-2xl bg-white/10 lg:col-span-4" />
        </div>
      </div>
    </footer>
  );
}

function FooterLink({ to, children }) {
  return (
    <Link
      to={to}
      className="group inline-flex items-center gap-1 text-sm text-white/75 transition hover:text-yellow-400"
    >
      <HiArrowLeft className="size-3 opacity-0 transition group-hover:opacity-100" />
      {children}
    </Link>
  );
}

FooterLink.propTypes = {
  to: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

export default function Footer() {
  const { data, isLoading } = useGet(["category"], "/category");
  const categories = data?.data ?? [];

  if (isLoading) return <FooterSkeleton />;

  return (
    <footer className="bg-gradient-to-b from-[#3E4095] to-[#2a2c6e] text-white">
      {/* Partners strip */}
      <div className="border-b border-white/10 px-4 py-10">
        <div className="container mx-auto max-w-screen-xl">
          <p className="mb-6 text-center text-xs font-medium uppercase tracking-widest text-white/50">
            برندهای همکار
          </p>
          <Swiper
            modules={[Autoplay, A11y]}
            spaceBetween={24}
            slidesPerView={2}
            loop
            autoplay={{ delay: 3000, disableOnInteraction: false }}
            breakpoints={{
              480: { slidesPerView: 3 },
              768: { slidesPerView: 4 },
              1024: { slidesPerView: 5 },
            }}
          >
            {PARTNER_LOGOS.map(({ src, alt, featured }) => (
              <SwiperSlide key={alt}>
                <div className="flex h-20 items-center justify-center rounded-xl bg-white/10 px-4 transition hover:bg-white/15">
                  <img
                    src={src}
                    alt={alt}
                    className={`max-h-full max-w-full object-contain brightness-0 invert opacity-80 transition hover:opacity-100 ${
                      featured ? "size-16 rounded-full" : "h-12"
                    }`}
                    loading="lazy"
                  />
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>

      {/* Main content */}
      <div className="px-4 py-12">
        <div className="container mx-auto max-w-screen-xl">
          <div className="mb-10 rounded-2xl border border-white/10 bg-white/5 p-6 sm:p-8">
            <h2 className="font-YekanBakh-ExtraBlack text-lg text-yellow-400 sm:text-xl">
              {FOOTER_TAGLINE}
            </h2>
            <span className="mt-3 block h-1 w-12 rounded-full bg-yellow-400" />
            <p className="mt-5 text-sm leading-8 text-white/70">
              {FOOTER_ABOUT}
            </p>
            <p className="mt-4 text-sm font-medium text-white/80">
              برخی از شرکت‌هایی که نمایندگی پخش خود را به نوراپارت سپرده‌اند:
            </p>
            <ul className="mt-3 grid gap-2 text-sm leading-7 text-white/70 sm:grid-cols-2 lg:grid-cols-3">
              {DISTRIBUTOR_BRANDS.map((brand) => (
                <li key={brand} className="flex items-start gap-2">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-yellow-400" />
                  {brand}
                </li>
              ))}
            </ul>
          </div>

          <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
            {/* Contact */}
            <div className="lg:col-span-4">
              <Link to="/" className="mb-5 inline-flex items-center gap-3">
                <img
                  src="/assets/images/new-img/logo.png"
                  alt="نوراپارت"
                  className="size-16 rounded-full object-cover ring-2 ring-white/20"
                />
                <span className="font-YekanBakh-ExtraBlack text-xl">
                  نوراپارت
                </span>
              </Link>
              <div className="space-y-3">
                <a
                  href="tel:+982112345678"
                  className="flex items-center gap-3 text-sm text-white/75 transition hover:text-yellow-400"
                >
                  <span className="flex size-9 items-center justify-center rounded-full bg-white/10">
                    <HiPhone className="size-4" />
                  </span>
                  تماس با پشتیبانی
                </a>
                <Link
                  to="/contact"
                  className="flex items-center gap-3 text-sm text-white/75 transition hover:text-yellow-400"
                >
                  <span className="flex size-9 items-center justify-center rounded-full bg-white/10">
                    <HiEnvelope className="size-4" />
                  </span>
                  ارسال پیام
                </Link>
                <Link
                  to="/contact"
                  className="flex items-center gap-3 text-sm text-white/75 transition hover:text-yellow-400"
                >
                  <span className="flex size-9 items-center justify-center rounded-full bg-white/10">
                    <HiMapPin className="size-4" />
                  </span>
                  آدرس و نقشه
                </Link>
              </div>
            </div>

            {/* Quick links */}
            <div className="lg:col-span-2">
              <h3 className="font-YekanBakh-ExtraBold mb-4 text-base text-yellow-400">
                دسترسی سریع
              </h3>
              <ul className="space-y-2.5">
                {QUICK_LINKS.map(({ to, label }) => (
                  <li key={to}>
                    <FooterLink to={to}>{label}</FooterLink>
                  </li>
                ))}
              </ul>
            </div>

            {/* Categories */}
            <div className="lg:col-span-3">
              <h3 className="font-YekanBakh-ExtraBold mb-4 text-base text-yellow-400">
                دسته‌بندی محصولات
              </h3>
              <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                {categories.map((item) => (
                  <li key={item.id}>
                    <FooterLink to={`/shop?category=${item.id}`}>
                      {item.name}
                    </FooterLink>
                  </li>
                ))}
              </ul>
            </div>

            {/* Trust badges */}
            <div className="lg:col-span-3">
              <h3 className="font-YekanBakh-ExtraBold mb-4 text-base text-yellow-400">
                نمادهای اعتماد
              </h3>
              <p className="mb-5 text-sm leading-7 text-white/70">
                خرید امن با مجوزهای رسمی و پشتیبانی تخصصی نوراپارت
              </p>
              <div className="flex flex-wrap gap-4">
                <a
                 className="rounded-xl bg-white p-2 transition hover:shadow-lg"
                  referrerPolicy="origin"
                  target="_blank"
                  href="https://trustseal.enamad.ir/?id=568522&Code=PplCPoEVNSBK5XuOGP1yOOo5cWvaWbt9"
                >
                  <img
                    referrerPolicy="origin"
                    src="https://trustseal.enamad.ir/logo.aspx?id=568522&Code=PplCPoEVNSBK5XuOGP1yOOo5cWvaWbt9"
                    alt=""
                    style={{ cursor: "pointer" }}
                    code="PplCPoEVNSBK5XuOGP1yOOo5cWvaWbt9"
                  />
                </a>
                {/* <a href="#" aria-label="نماد اعتماد الکترونیک">
                  <img
                    src="/assets/images/enamad_logo.png"
                    alt="نماد اعتماد الکترونیک"
                    className="h-20 w-auto object-contain"
                    loading="lazy"
                  />
                </a> */}
                <a
                  href="#"
                  className="rounded-xl bg-white p-2 transition hover:shadow-lg"
                  aria-label="نماد ساماندهی"
                >
                  <img
                    src="/assets/images/samandehi_logo.png"
                    alt="samandehi"
                    className="h-20 w-auto object-contain"
                    loading="lazy"
                  />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10 px-4 py-5">
        <div className="container mx-auto flex max-w-screen-xl flex-col items-center justify-between gap-3 text-center text-xs text-white/50 sm:flex-row sm:text-right">
          <p>
            © {new Date().getFullYear()} نوراپارت — بازرگانی قطعات یدکی خودرو
          </p>
          <p>تمامی حقوق محفوظ است</p>
        </div>
      </div>
    </footer>
  );
}
