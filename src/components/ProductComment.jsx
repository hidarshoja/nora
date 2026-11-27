import { StarIcon } from "@heroicons/react/20/solid";
import { useState } from "react";
import { Link } from "react-router-dom";
import WriteComment from "./WriteComment";
import { useAtomValue } from "jotai";
import { userProfile } from "../stores/store";

function classNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

function StarRating({ value, size = "h-5 w-5" }) {
  return (
    <div className="flex items-center">
      {[0, 1, 2, 3, 4].map((rating) => (
        <StarIcon
          key={rating}
          aria-hidden="true"
          className={classNames(
            value > rating ? "text-yellow-400" : "text-slate-200",
            size,
            "flex-shrink-0"
          )}
        />
      ))}
    </div>
  );
}

export default function ProductComment({
  comments = [],
  id,
  reviews,
  embedded = false,
}) {
  const [open, setOpen] = useState(false);
  const user = useAtomValue(userProfile);

  const published = comments.filter((c) => c.status === "published");
  const average = reviews?.average ?? 0;
  const totalCount = reviews?.totalCount ?? 0;
  const counts = reviews?.counts ?? [];

  const content = (
          <div className={`grid gap-8 ${embedded ? "" : "p-6 lg:p-8"} lg:grid-cols-12`}>
            {/* Summary sidebar */}
            <div className="lg:col-span-4">
              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
                <div className="flex items-center gap-4">
                  <span className="font-YekanBakh-ExtraBlack text-4xl text-[#3E4095]">
                    {average.toFixed(1)}
                  </span>
                  <div>
                    <StarRating value={average} />
                    <p className="mt-1 text-xs text-slate-500">
                      بر اساس {new Intl.NumberFormat("fa-IR").format(totalCount)}{" "}
                      نظر
                    </p>
                  </div>
                </div>

                {counts.length > 0 && (
                  <dl className="mt-6 space-y-2">
                    {counts.map((count) => (
                      <div key={count.rating} className="flex items-center gap-2 text-sm">
                        <span className="w-3 font-medium text-slate-700">
                          {count.rating}
                        </span>
                        <StarIcon className="size-4 shrink-0 text-yellow-400" />
                        <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="absolute inset-y-0 right-0 rounded-full bg-yellow-400"
                            style={{
                              width: `${totalCount ? (count.count / totalCount) * 100 : 0}%`,
                            }}
                          />
                        </div>
                        <span className="w-8 text-left text-xs tabular-nums text-slate-500">
                          {totalCount
                            ? Math.round((count.count / totalCount) * 100)
                            : 0}
                          %
                        </span>
                      </div>
                    ))}
                  </dl>
                )}
              </div>

              <div className="mt-6 rounded-2xl border border-dashed border-[#3E4095]/20 bg-[#3E4095]/5 p-5">
                <h3 className="font-YekanBakh-ExtraBold text-sm text-slate-800">
                  نظر خود را بنویسید
                </h3>
                <p className="mt-1 text-xs leading-6 text-slate-500">
                  اگر این محصول را خریداری کرده‌اید، تجربه خود را با دیگران به
                  اشتراک بگذارید.
                </p>

                {user ? (
                  <button
                    type="button"
                    onClick={() => setOpen(true)}
                    className="mt-4 w-full rounded-xl bg-[#3E4095] py-3 text-sm font-bold text-white transition hover:bg-[#2d2f6e]"
                  >
                    ارسال نظر
                  </button>
                ) : (
                  <Link
                    to="/auth/login"
                    className="mt-4 block w-full rounded-xl border border-[#3E4095]/30 py-3 text-center text-sm font-bold text-[#3E4095] transition hover:bg-[#3E4095]/10"
                  >
                    برای ارسال نظر وارد شوید
                  </Link>
                )}
              </div>
            </div>

            {/* Reviews list */}
            <div className="lg:col-span-8">
              {published.length > 0 ? (
                <div className="divide-y divide-slate-100">
                  {published.map((review) => (
                    <article key={review.id} className="py-6 first:pt-0 last:pb-0">
                      <div className="flex items-start gap-4">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#3E4095] text-sm font-bold text-white">
                          {review.user?.first_name?.charAt(0) ?? "?"}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h4 className="font-YekanBakh-ExtraBold text-sm text-slate-800">
                              {review.user?.first_name} {review.user?.last_name}
                            </h4>
                            <StarRating value={review.rate} size="h-4 w-4" />
                          </div>
                          <p className="mt-3 text-sm leading-7 text-slate-600">
                            {review.body}
                          </p>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-slate-100 text-3xl">
                    💬
                  </div>
                  <p className="font-YekanBakh-ExtraBold text-slate-600">
                    هنوز نظری ثبت نشده
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    اولین نفری باشید که درباره این محصول نظر می‌دهد
                  </p>
                </div>
              )}
            </div>
          </div>
  );

  if (embedded) {
    return (
      <>
        {content}
        <WriteComment open={open} setOpen={setOpen} id={id} />
      </>
    );
  }

  return (
    <section className="border-t border-slate-100 bg-slate-50 px-4 py-12">
      <div className="container mx-auto max-w-screen-xl">
        <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <div className="border-b border-slate-100 bg-gradient-to-l from-[#3E4095]/5 to-transparent px-6 py-5">
            <h2 className="font-YekanBakh-ExtraBlack text-xl text-slate-800 sm:text-2xl">
              نظرات مشتریان
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              تجربه خریداران از این محصول
            </p>
          </div>
          {content}
        </div>
      </div>

      <WriteComment open={open} setOpen={setOpen} id={id} />
    </section>
  );
}
