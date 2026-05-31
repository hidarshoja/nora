import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  HiHome,
  HiChevronLeft,
  HiArrowLeft,
  HiNewspaper,
  HiClock,
  HiEye,
} from "react-icons/hi2";
import useGet from "../hooks/useGet";

const API_BASE = import.meta.env.VITE_API_BASE_URL;
const PAGE_SIZE = 9;

function stripHtml(text = "") {
  return text.replace(/<[^>]*>/g, "").trim();
}

function getExcerpt(body, maxLength = 100) {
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

function BlogCardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="h-52 bg-slate-200" />
      <div className="space-y-3 p-5">
        <div className="h-4 w-3/4 rounded-full bg-slate-200" />
        <div className="h-3 w-full rounded-full bg-slate-200" />
      </div>
    </div>
  );
}

function BlogCard({ post }) {
  const { day, month, full } = formatPostDate(post.createdAt);
  const imageSrc = post.image_url ? `${API_BASE}${post.image_url}` : null;
  const postUrl = `/blog/${post.slug}/${post.id}`;
  const excerpt = getExcerpt(post.body);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#3E4095]/20 hover:shadow-xl hover:shadow-[#3E4095]/10">
      <Link to={postUrl} className="relative block overflow-hidden outline-none">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={post.name}
            className="h-52 w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-52 items-center justify-center bg-gradient-to-br from-[#3E4095] to-[#2d2f6e]">
            <HiNewspaper className="size-16 text-white/30" />
          </div>
        )}

        <div className="absolute right-4 top-4 flex flex-col items-center rounded-xl bg-white/95 px-3 py-2 text-center shadow-md backdrop-blur-sm">
          <span className="font-YekanBakh-ExtraBold text-xl leading-none text-[#3E4095]">
            {day}
          </span>
          <span className="font-YekanBakh-Bold mt-0.5 text-xs text-slate-500">
            {month}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          {post.category && (
            <span className="rounded-full bg-[#3E4095]/10 px-2.5 py-1 font-medium text-[#3E4095]">
              {post.category}
            </span>
          )}
          <span className="flex items-center gap-1">
            <HiClock className="size-3.5" />
            {getReadingTime(post.body)} دقیقه
          </span>
          {post.views != null && (
            <span className="flex items-center gap-1">
              <HiEye className="size-3.5" />
              {new Intl.NumberFormat("fa-IR").format(post.views)}
            </span>
          )}
        </div>

        <Link to={postUrl} className="outline-none">
          <h2 className="font-YekanBakh-ExtraBold line-clamp-2 min-h-[3rem] text-base text-slate-800 transition-colors group-hover:text-[#3E4095] sm:text-lg">
            {post.name}
          </h2>
        </Link>

        {excerpt && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-500">
            {excerpt}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="text-[11px] text-slate-400">{full}</span>
          <Link
            to={postUrl}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#3E4095] transition hover:text-[#2d2f6e]"
          >
            ادامه مطلب
            <HiArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function Blog() {
  const { data, isLoading } = useGet(["blog"], "/blog");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const posts = data?.data ?? [];

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [posts.length]);

  const visiblePosts = useMemo(
    () => posts.slice(0, visibleCount),
    [posts, visibleCount]
  );
  const hasMore = visibleCount < posts.length;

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
                وبلاگ
              </span>
            </li>
          </ol>
        </nav>

        <div className="mb-10 text-center">
          <span className="mb-3 inline-block rounded-full bg-[#3E4095]/10 px-4 py-1.5 text-sm font-medium text-[#3E4095]">
            وبلاگ
          </span>
          <h1 className="font-YekanBakh-ExtraBlack text-2xl text-slate-800 sm:text-3xl">
            مقالات و راهنماها
          </h1>
          <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500">
            نکات کاربردی درباره نگهداری، انتخاب و خرید قطعات خودرو
          </p>
          <div className="mx-auto mt-4 h-1 w-14 rounded-full bg-yellow-400" />
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <BlogCardSkeleton key={i} />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-20 text-center">
            <HiNewspaper className="mx-auto mb-4 size-12 text-slate-300" />
            <p className="font-YekanBakh-ExtraBold text-lg text-slate-600">
              پستی برای نمایش وجود ندارد
            </p>
          </div>
        ) : (
          <>
            <p className="mb-6 text-sm text-slate-500">
              نمایش{" "}
              <span className="font-YekanBakh-ExtraBold text-slate-800">
                {new Intl.NumberFormat("fa-IR").format(visiblePosts.length)}
              </span>{" "}
              از{" "}
              <span className="font-YekanBakh-ExtraBold text-slate-800">
                {new Intl.NumberFormat("fa-IR").format(posts.length)}
              </span>{" "}
              مقاله
            </p>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visiblePosts.map((post) => (
                <BlogCard key={post.id} post={post} />
              ))}
            </div>

            {hasMore && (
              <div className="mt-10 flex flex-col items-center gap-2">
                <p className="text-xs text-slate-500">
                  {new Intl.NumberFormat("fa-IR").format(
                    posts.length - visiblePosts.length
                  )}{" "}
                  مقاله دیگر
                </p>
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  className="rounded-full border-2 border-[#3E4095]/20 bg-white px-10 py-3 text-sm font-bold text-[#3E4095] transition hover:border-[#3E4095] hover:bg-[#3E4095] hover:text-white active:scale-95"
                >
                  بارگذاری بیشتر
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
