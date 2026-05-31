import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, A11y } from "swiper/modules";
import {
  HiHome,
  HiChevronLeft,
  HiWrenchScrewdriver,
  HiCalendar,
  HiFaceSmile,
  HiTicket,
} from "react-icons/hi2";
import "swiper/css";

const STATS = [
  {
    icon: HiWrenchScrewdriver,
    title: "۱۵۰۰+ محصول",
    desc: "انواع لوازم یدکی با بهترین کیفیت",
  },
  {
    icon: HiCalendar,
    title: "۵ سال فعالیت",
    desc: "تجربه فروش لوازم خودرو در تهران",
  },
  {
    icon: HiFaceSmile,
    title: "رضایت کاربران",
    desc: "اعتماد هزاران مشتری نوراپارت",
  },
  {
    icon: HiTicket,
    title: "قیمت رقابتی",
    desc: "بهترین قیمت با تخفیف‌های ویژه",
  },
];

const GALLERY = [
  { src: "/assets/images/new-img/serves.png", alt: "خدمات" },
  { src: "/assets/images/new-img/price.png", alt: "قیمت" },
  { src: "/assets/images/new-img/buy.png", alt: "خرید" },
  { src: "/assets/images/new-img/logo2.jpg", alt: "نوراپارت" },
  { src: "/assets/images/new-img/light.jpg", alt: "لوازم خودرو" },
  { src: "/assets/images/new-img/dande.jpg", alt: "قطعات" },
];

function StatCard({ icon: Icon, title, desc }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-slate-100 bg-white p-5 text-center shadow-sm transition hover:-translate-y-1 hover:border-[#3E4095]/20 hover:shadow-md">
      <span className="mb-3 flex size-12 items-center justify-center rounded-xl bg-yellow-400 text-[#3E4095]">
        <Icon className="size-6" />
      </span>
      <h3 className="font-YekanBakh-ExtraBold text-sm text-slate-800">{title}</h3>
      <p className="mt-1 text-xs leading-6 text-slate-500">{desc}</p>
    </div>
  );
}

export default function AboutUs() {
  return (
    <div>
      <section className="my-8 px-4">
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
                  درباره ما
                </span>
              </li>
            </ol>
          </nav>

          <div className="mb-10 text-center">
            <span className="mb-3 inline-block rounded-full bg-[#3E4095]/10 px-4 py-1.5 text-sm font-medium text-[#3E4095]">
              نوراپارت
            </span>
            <h1 className="font-YekanBakh-ExtraBlack text-2xl text-slate-800 sm:text-3xl">
              درباره ما
            </h1>
            <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500">
              بازرگانی تخصصی قطعات یدکی خودرو از سال ۱۳۹۸
            </p>
            <div className="mx-auto mt-4 h-1 w-14 rounded-full bg-yellow-400" />
          </div>

          <div className="grid items-center gap-6 lg:grid-cols-12">
            <div className="grid grid-cols-2 gap-4 lg:col-span-3">
              <StatCard {...STATS[0]} />
              <StatCard {...STATS[1]} />
            </div>

            <div className="overflow-hidden rounded-3xl border border-slate-100 shadow-lg lg:col-span-6">
              <img
                src="/assets/images/new-img/logo2.jpg"
                alt="نوراپارت"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            <div className="grid grid-cols-2 gap-4 lg:col-span-3">
              <StatCard {...STATS[2]} />
              <StatCard {...STATS[3]} />
            </div>
          </div>
        </div>
      </section>

      <section className="my-12 px-4">
        <div className="container mx-auto max-w-screen-lg">
          <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-10">
            <h2 className="font-YekanBakh-ExtraBlack mb-6 text-center text-xl text-slate-800 sm:text-2xl">
              درباره نوراپارت بخوانید
            </h2>
            <div className="space-y-4 text-sm leading-8 text-slate-600 sm:text-base">
              <p>
                فروشگاه لوازم یدکی نوراپارت از سال ۱۳۹۸ فعالیت خود را شروع کرد و
                قطعات مورد نیاز برای انواع مدل خودرو موجود در بازار با بهترین
                قیمت و بهترین کیفیت در دسترس شما قرار گرفته است. کافی است با توجه
                به مدل خودروی خود به دسته‌بندی مربوطه مراجعه کنید یا در کادر
                جستجوی سایت، قطعه مورد نیازتان را جستجو کنید.
              </p>
              <p>
                قطعات یدکی ماشین انواع برندهای خودروساز ایرانی، کره‌ای، آلمانی،
                ژاپنی، فرانسوی و چینی در فروشگاه نوراپارت قابل سفارش هستند. اگر
                قطعه‌ی خاصی مد نظرتان بود که در سایت موجود نبود با ما تماس بگیرید
                و درخواست خود را ثبت کنید. متخصصین بازرگانی نوراپارت برای ارائه
                مشاوره رایگان خرید لوازم یدکی همواره آماده پاسخگویی به شما
                مشتریان عزیز هستند.
              </p>
            </div>
            <div className="mt-8 flex justify-center">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-[#3E4095] px-8 py-3 text-sm font-bold text-white transition hover:bg-[#2d2f6e]"
              >
                تماس با ما
                <HiChevronLeft className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-slate-50 px-4 py-14">
        <div className="container mx-auto max-w-screen-xl">
          <div className="mb-8 text-center">
            <h2 className="font-YekanBakh-ExtraBlack text-xl text-slate-800 sm:text-2xl">
              بهترین‌های نوراپارت
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              نگاهی به فعالیت‌ها و خدمات ما
            </p>
          </div>

          <Swiper
            modules={[Autoplay, A11y]}
            spaceBetween={20}
            slidesPerView={1}
            loop
            autoplay={{ delay: 3500, disableOnInteraction: false }}
            breakpoints={{
              480: { slidesPerView: 2 },
              768: { slidesPerView: 3 },
              1024: { slidesPerView: 4 },
            }}
          >
            {GALLERY.map((image) => (
              <SwiperSlide key={image.src}>
                <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition hover:shadow-md">
                  <img
                    src={image.src}
                    alt={image.alt}
                    className="mx-auto h-48 w-full object-contain"
                    loading="lazy"
                  />
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </section>
    </div>
  );
}
