function formatDate(dateString) {
  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(dateString));
}

export default function CommentSection({ comments = [] }) {
  const published = comments.filter((c) => c.status === "published");

  if (published.length === 0) {
    return (
      <div className="mt-8 rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-12 text-center">
        <p className="font-YekanBakh-ExtraBold text-slate-600">
          هنوز نظری ثبت نشده
        </p>
        <p className="mt-1 text-sm text-slate-500">
          اولین نفری باشید که نظر می‌دهد
        </p>
      </div>
    );
  }

  return (
    <div className="mt-8 space-y-6">
      <h3 className="font-YekanBakh-ExtraBold text-lg text-slate-800">
        نظرات ({new Intl.NumberFormat("fa-IR").format(published.length)})
      </h3>

      <div className="divide-y divide-slate-100">
        {published.map((review) => (
          <article key={review.id ?? review.updatedAt} className="py-6 first:pt-0">
            <div className="flex gap-4">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#3E4095] text-sm font-bold text-white">
                {review.username?.charAt(0) ?? "?"}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-YekanBakh-ExtraBold text-sm text-slate-800">
                    {review.username}
                  </h4>
                  <time className="text-xs text-slate-400">
                    {formatDate(review.updatedAt)}
                  </time>
                </div>
                <p className="mt-2 text-sm leading-7 text-slate-600">
                  {review.body}
                </p>

                {review.replies?.length > 0 &&
                  review.replies.map((reply) => (
                    <div
                      key={reply.id ?? reply.updatedAt}
                      className="mt-4 rounded-xl border-r-4 border-[#3E4095] bg-[#3E4095]/5 p-4"
                    >
                      <div className="flex items-center gap-2">
                        <span className="flex size-8 items-center justify-center rounded-full bg-yellow-400 text-xs font-bold text-[#3E4095]">
                          ن
                        </span>
                        <div>
                          <p className="text-sm font-bold text-[#3E4095]">
                            ادمین نوراپارت
                          </p>
                          <time className="text-[11px] text-slate-400">
                            {formatDate(reply.updatedAt)}
                          </time>
                        </div>
                      </div>
                      <p className="mt-2 text-sm leading-7 text-slate-600">
                        {reply.body}
                      </p>
                    </div>
                  ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
