import { Link } from "react-router-dom";
import {
  HiArrowLeft,
  HiNewspaper,
  HiClock,
  HiEye,
  HiSparkles,
} from "react-icons/hi2";
import useGet from "../hooks/useGet";

const API_BASE = import.meta.env.VITE_API_BASE_URL;

function stripHtml(text = "") {
  return text.replace(/<[^>]*>/g, "").trim();
}

function getExcerpt(body, maxLength = 120) {
  const text = stripHtml(body);
  if (!text) return "";
  return text.length > maxLength ? `${text.slice(0, maxLength)}…` : text;
}

function getReadingTime(body) {
  const text = stripHtml(body);
  return Math.max(1, Math.ceil(text.length / 500));
}

function formatPostDate(dateString) {
  const date = new Date(dateString);
  return {
    day: new Intl.DateTimeFormat("fa-IR", { day: "numeric" }).format(date),
    month: new Intl.DateTimeFormat("fa-IR", { month: "short" }).format(date),
    full: new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(date),
  };
}

function SectionHeader() {
  return (
    <div className="mb-10 text-center">
      <span className="mb-3 inline-block rounded-full bg-[#3E4095]/10 px-4 py-1.5 text-sm font-medium text-[#3E4095]">
        وبلاگ
      </span>
      <h2 className="font-YekanBakh-ExtraBlack text-2xl text-slate-800 sm:text-3xl">
        خواندنی‌های جدید
      </h2>
      <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500">
        مقالات، راهنماها و نکات کاربردی درباره نگهداری و انتخاب قطعات خودرو
      </p>
      <div className="mx-auto mt-4 h-1 w-14 rounded-full bg-yellow-400" />
    </div>
  );
}

function PostMeta({ post, className = "" }) {
  const readingTime = getReadingTime(post.body);

  return (
    <div className={`flex flex-wrap items-center gap-3 text-xs text-slate-500 ${className}`}>
      {post.category && (
        <span className="rounded-full bg-[#3E4095]/10 px-2.5 py-1 font-medium text-[#3E4095]">
          {post.category}
        </span>
      )}
      <span className="flex items-center gap-1">
        <HiClock className="size-3.5" />
        {readingTime} دقیقه مطالعه
      </span>
      {post.views != null && (
        <span className="flex items-center gap-1">
          <HiEye className="size-3.5" />
          {new Intl.NumberFormat("fa-IR").format(post.views)} بازدید
        </span>
      )}
    </div>
  );
}

function FeaturedSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-3xl border border-slate-100 bg-white lg:col-span-3">
      <div className="h-64 bg-slate-200 lg:h-80" />
      <div className="space-y-3 p-6">
        <div className="h-4 w-24 rounded-full bg-slate-200" />
        <div className="h-6 w-3/4 rounded-full bg-slate-200" />
        <div className="h-4 w-full rounded-full bg-slate-200" />
      </div>
    </div>
  );
}

function CompactSkeleton() {
  return (
    <div className="animate-pulse flex gap-4 rounded-2xl border border-slate-100 bg-white p-4">
      <div className="size-24 shrink-0 rounded-xl bg-slate-200" />
      <div className="flex flex-1 flex-col justify-center gap-2">
        <div className="h-3 w-16 rounded-full bg-slate-200" />
        <div className="h-4 w-full rounded-full bg-slate-200" />
        <div className="h-3 w-2/3 rounded-full bg-slate-200" />
      </div>
    </div>
  );
}

function FeaturedPost({ post }) {
  const { day, month, full } = formatPostDate(post.createdAt);
  const imageSrc = post.image_url ? `${API_BASE}${post.image_url}` : null;
  const postUrl = `/blog/${post.slug}/${post.id}`;
  const excerpt = getExcerpt(post.body, 160);

  return (
    <article className="group relative overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#3E4095]/10 lg:col-span-3">
      <Link to={postUrl} className="relative block h-64 overflow-hidden lg:h-80">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={post.name}
            className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-gradient-to-br from-[#3E4095] to-[#2d2f6e]">
            <HiNewspaper className="size-20 text-white/30" />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#1a1b3a]/90 via-[#3E4095]/40 to-transparent" />

        <span className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-yellow-400 px-3 py-1.5 text-xs font-bold text-[#3E4095] shadow-md">
          <HiSparkles className="size-3.5" />
          جدیدترین مطلب
        </span>

        <div className="absolute bottom-0 inset-x-0 p-6 text-white">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex flex-col items-center rounded-xl bg-white/15 px-3 py-2 backdrop-blur-sm">
              <span className="font-YekanBakh-ExtraBold text-2xl leading-none">{day}</span>
              <span className="text-xs opacity-80">{month}</span>
            </div>
            <span className="text-sm opacity-80">{full}</span>
          </div>

          <h3 className="font-YekanBakh-ExtraBlack text-xl leading-snug sm:text-2xl lg:text-3xl">
            {post.name}
          </h3>
        </div>
      </Link>

      <div className="p-6">
        {excerpt && (
          <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-slate-600">
            {excerpt}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <PostMeta post={post} />
          <Link
            to={postUrl}
            className="inline-flex items-center gap-2 rounded-full bg-[#3E4095] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#2d2f6e] active:scale-95"
          >
            مطالعه مقاله
            <HiArrowLeft className="size-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}

function CompactPost({ post }) {
  const imageSrc = post.image_url ? `${API_BASE}${post.image_url}` : null;
  const postUrl = `/blog/${post.slug}/${post.id}`;
  const excerpt = getExcerpt(post.body, 70);
  const { full } = formatPostDate(post.createdAt);

  return (
    <article className="group flex gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#3E4095]/20 hover:shadow-lg hover:shadow-[#3E4095]/10">
      <Link
        to={postUrl}
        className="relative shrink-0 overflow-hidden rounded-xl outline-none"
      >
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={post.name}
            className="size-24 object-cover transition-transform duration-500 group-hover:scale-110 sm:size-28"
            loading="lazy"
          />
        ) : (
          <div className="flex size-24 items-center justify-center bg-gradient-to-br from-[#3E4095] to-[#2d2f6e] sm:size-28">
            <HiNewspaper className="size-8 text-white/40" />
          </div>
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <PostMeta post={post} className="mb-2" />

        <Link to={postUrl} className="outline-none">
          <h3 className="font-YekanBakh-ExtraBold line-clamp-2 text-sm text-slate-800 transition-colors group-hover:text-[#3E4095] sm:text-base">
            {post.name}
          </h3>
        </Link>

        {excerpt && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
            {excerpt}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="text-[11px] text-slate-400">{full}</span>
          <Link
            to={postUrl}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#3E4095] transition hover:text-[#2d2f6e]"
          >
            بیشتر
            <HiArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function BlogComponent() {
  const { data, isLoading } = useGet(["blog"], "/blog?limit=3");
  const posts = data?.data ?? [];
  const [featured, ...rest] = posts;

  return (
    <section className="my-14 px-4">
      <div className="container mx-auto max-w-screen-xl">
        <div className="overflow-hidden rounded-3xl border border-slate-100 bg-gradient-to-b from-slate-50/80 to-white p-6 shadow-sm sm:p-10">
          <SectionHeader />

          {isLoading ? (
            <div className="grid gap-6 lg:grid-cols-5">
              <FeaturedSkeleton />
              <div className="flex flex-col gap-4 lg:col-span-2">
                <CompactSkeleton />
                <CompactSkeleton />
              </div>
            </div>
          ) : posts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-16 text-center">
              <HiNewspaper className="mx-auto mb-4 size-12 text-slate-300" />
              <p className="font-YekanBakh-ExtraBold text-lg text-slate-600">
                پستی برای نمایش وجود ندارد
              </p>
              <Link
                to="/blog"
                className="mt-4 inline-block rounded-full bg-[#3E4095] px-6 py-2.5 text-sm font-medium text-white transition hover:bg-[#2d2f6e]"
              >
                رفتن به وبلاگ
              </Link>
            </div>
          ) : (
            <>
              <div className="grid gap-6 lg:grid-cols-5">
                <FeaturedPost post={featured} />

                {rest.length > 0 && (
                  <div className="flex flex-col gap-4 lg:col-span-2">
                    {rest.map((post) => (
                      <CompactPost key={post.id} post={post} />
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-8 flex justify-center">
                <Link
                  to="/blog"
                  className="inline-flex items-center gap-2 rounded-full border-2 border-[#3E4095]/20 bg-white px-8 py-3 text-sm font-bold text-[#3E4095] transition hover:border-[#3E4095] hover:bg-[#3E4095] hover:text-white"
                >
                  مشاهده همه مقالات
                  <HiArrowLeft className="size-4" />
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
