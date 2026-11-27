import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  HiHome,
  HiChevronLeft,
  HiClock,
  HiCalendar,
  HiEye,
  HiFolder,
  HiArrowLeft,
} from "react-icons/hi2";
import { Helmet } from "react-helmet-async";
import useGet from "../hooks/useGet";
import { useAtom, useAtomValue } from "jotai";
import { checkViews, userProfile } from "../stores/store";
import usePost from "../hooks/usePost";
import { handleToast } from "../utils/message";
import useUpdate from "../hooks/useUpdate";
import CommentSection from "../components/CommentSection";

const API_BASE = import.meta.env.VITE_API_BASE_URL;

function getReadingTime(body = "") {
  return Math.max(1, Math.ceil(body.replace(/<[^>]*>/g, "").length / 500));
}

function formatDate(dateString) {
  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(dateString));
}

function PageSkeleton() {
  return (
    <section className="my-8 px-4">
      <div className="container mx-auto max-w-screen-xl animate-pulse space-y-6">
        <div className="h-14 rounded-2xl bg-slate-200" />
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="h-[500px] rounded-2xl bg-slate-200 lg:col-span-8" />
          <div className="h-64 rounded-2xl bg-slate-200 lg:col-span-4" />
        </div>
      </div>
    </section>
  );
}

function stripHtml(text = "") {
  return String(text)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function PopularPost({ post }) {
  const plain = stripHtml(post.body);
  const excerpt = plain
    ? plain.length > 60
      ? `${plain.slice(0, 60)}…`
      : plain
    : "";

  return (
    <Link
      to={`/blog/${post.slug}/${post.id}`}
      className="group flex gap-3 rounded-xl p-2 transition hover:bg-slate-50"
    >
      <div className="size-14 shrink-0 overflow-hidden rounded-xl bg-slate-100">
        {post.image_url ? (
          <img
            src={`${API_BASE}${post.image_url}`}
            alt={post.name}
            className="size-full object-cover transition group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-[#3E4095]/10 text-xs font-bold text-[#3E4095]">
            {post.name?.charAt(0)}
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <h4 className="font-YekanBakh-ExtraBold line-clamp-2 text-xs text-slate-800 transition group-hover:text-[#3E4095]">
          {post.name}
        </h4>
        {excerpt && (
          <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
            {excerpt}
          </p>
        )}
      </div>
    </Link>
  );
}

export default function BlogDetail() {
  const [comment, setComment] = useState("");
  const { id } = useParams();

  const user = useAtomValue(userProfile);
  const [isViewed, setIsViewed] = useAtom(checkViews);

  const { data: blog, isLoading } = useGet(
    ["show-blog", id],
    `/blog/show/${id}`
  );
  const { data: bestBlog } = useGet(["showblog", id], `/blog?best=true`);
  const { mutateAsync, isPending } = usePost("/comment", [
    "comment",
    "show-blog",
    id,
  ]);
  const { mutateAsync: addViews } = useUpdate("/blog", ["show-blog", id]);

  const post = blog?.data;
  const popularPosts = bestBlog?.data ?? [];

  useEffect(() => {
    const addView = async () => {
      try {
        await addViews({ slug: `${id}/views`, body: {} });
      } catch (error) {
        console.log(error);
      }
    };
    if (!isViewed) {
      setIsViewed(true);
      addView();
    }
  }, [id, isViewed, addViews, setIsViewed]);

  const handleSubmitComment = async () => {
    if (!comment.trim()) {
      handleToast("error", "لطفاً نظر خود را بنویسید");
      return;
    }

    try {
      await mutateAsync({
        username: `${user.first_name} ${user.last_name}`,
        blog_id: id,
        body: comment,
      });
      handleToast("success", "نظر شما با موفقیت ثبت شد");
      setComment("");
    } catch (error) {
      console.log(error);
    }
  };

  if (isLoading) return <PageSkeleton />;

  if (!post) {
    return (
      <section className="my-8 px-4 py-20 text-center">
        <p className="font-YekanBakh-ExtraBold text-lg text-slate-600">
          مقاله یافت نشد
        </p>
        <Link
          to="/blog"
          className="mt-4 inline-block rounded-full bg-[#3E4095] px-6 py-2.5 text-sm font-medium text-white"
        >
          بازگشت به وبلاگ
        </Link>
      </section>
    );
  }

  return (
    <>
      <Helmet>
        <title>{post.name} | نوراپارت</title>
        <meta property="og:title" content={post.name} />
        {post.image_url && (
          <meta
            property="og:image"
            content={`${API_BASE}${post.image_url}`}
          />
        )}
      </Helmet>

      <section className="my-8 px-4 pb-12">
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
                <Link to="/blog" className="transition hover:text-[#3E4095]">
                  وبلاگ
                </Link>
              </li>
              <li className="flex items-center gap-1 text-slate-400">
                <HiChevronLeft className="size-3.5" />
                <span className="line-clamp-1 max-w-[200px] font-medium text-[#3E4095] sm:max-w-none">
                  {post.name}
                </span>
              </li>
            </ol>
          </nav>

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Article */}
            <article className="lg:col-span-8">
              <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
                {post.image_url && (
                  <div className="aspect-[2/1] max-h-96 overflow-hidden bg-slate-100 sm:aspect-auto sm:max-h-none">
                    <img
                      src={`${API_BASE}${post.image_url}`}
                      alt={post.name}
                      className="size-full object-cover"
                    />
                  </div>
                )}

                <div className="p-6 sm:p-8">
                  <div className="mb-4 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    {post.category && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#3E4095]/10 px-3 py-1 font-medium text-[#3E4095]">
                        <HiFolder className="size-3.5" />
                        {post.category}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <HiCalendar className="size-3.5" />
                      {formatDate(post.createdAt)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <HiClock className="size-3.5" />
                      {getReadingTime(post.body)} دقیقه مطالعه
                    </span>
                    {post.views != null && (
                      <span className="inline-flex items-center gap-1">
                        <HiEye className="size-3.5" />
                        {new Intl.NumberFormat("fa-IR").format(post.views)}{" "}
                        بازدید
                      </span>
                    )}
                  </div>

                  <h1 className="font-YekanBakh-ExtraBlack text-2xl leading-snug text-slate-800 sm:text-3xl">
                    {post.name}
                  </h1>

                  {stripHtml(post.body) ? (
                    <div
                      className="prose prose-slate mt-6 max-w-none text-sm leading-8 text-slate-700 sm:text-base [&_blockquote]:border-r-4 [&_blockquote]:border-[#3E4095]/30 [&_blockquote]:pr-3 [&_blockquote]:text-slate-500 [&_h1]:mb-4 [&_h1]:mt-2 [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-slate-800 [&_h2]:mb-3 [&_h2]:mt-2 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-slate-800 [&_h3]:mb-3 [&_h3]:mt-2 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-slate-800 [&_h4]:mb-2 [&_h4]:mt-2 [&_h4]:text-base [&_h4]:font-semibold [&_h4]:text-slate-800 [&_h5]:mb-2 [&_h5]:mt-1.5 [&_h5]:text-sm [&_h5]:font-semibold [&_h5]:text-slate-800 [&_h6]:mb-1.5 [&_h6]:mt-1 [&_h6]:text-xs [&_h6]:font-semibold [&_h6]:text-slate-700 [&_ol]:list-decimal [&_ol]:pr-5 [&_p]:my-3 [&_ul]:list-disc [&_ul]:pr-5"
                      dangerouslySetInnerHTML={{ __html: post.body }}
                    />
                  ) : (
                    <p className="mt-6 text-sm text-slate-500">
                      محتوایی برای این مطلب ثبت نشده است.
                    </p>
                  )}
                </div>
              </div>

              {/* Comment form */}
              <div className="mt-6 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
                <h3 className="font-YekanBakh-ExtraBold text-lg text-slate-800">
                  ثبت نظر
                </h3>

                {user?.id ? (
                  <div className="mt-4">
                    <textarea
                      className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#3E4095] focus:ring-2 focus:ring-[#3E4095]/20"
                      rows={4}
                      placeholder="نظر خود را بنویسید..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={handleSubmitComment}
                      disabled={isPending}
                      className="mt-3 rounded-xl bg-[#3E4095] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#2d2f6e] disabled:opacity-60"
                    >
                      {isPending ? "در حال ارسال..." : "ارسال نظر"}
                    </button>
                  </div>
                ) : (
                  <div className="mt-4 rounded-xl border border-dashed border-[#3E4095]/20 bg-[#3E4095]/5 p-5 text-center">
                    <p className="text-sm text-slate-600">
                      برای ارسال نظر ابتدا وارد حساب کاربری شوید
                    </p>
                    <Link
                      to="/auth/login"
                      className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-[#3E4095] transition hover:text-[#2d2f6e]"
                    >
                      ورود به حساب
                      <HiArrowLeft className="size-4" />
                    </Link>
                  </div>
                )}

                <CommentSection comments={post.comments} />
              </div>
            </article>

            {/* Sidebar */}
            <aside className="lg:col-span-4">
              <div className="sticky top-24 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
                <div className="border-b border-slate-100 bg-gradient-to-l from-[#3E4095]/5 to-transparent px-5 py-4">
                  <h3 className="font-YekanBakh-ExtraBold text-base text-slate-800">
                    پربازدیدترین‌ها
                  </h3>
                </div>

                <div className="divide-y divide-slate-100 p-3">
                  {popularPosts.length > 0 ? (
                    popularPosts.map((item) => (
                      <PopularPost key={item.id} post={item} />
                    ))
                  ) : (
                    <p className="py-6 text-center text-sm text-slate-400">
                      مقاله‌ای یافت نشد
                    </p>
                  )}
                </div>

                <div className="border-t border-slate-100 p-4">
                  <Link
                    to="/blog"
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#3E4095]/20 py-2.5 text-sm font-medium text-[#3E4095] transition hover:bg-[#3E4095]/5"
                  >
                    مشاهده همه مقالات
                    <HiArrowLeft className="size-4" />
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
