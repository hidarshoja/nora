import { useState } from "react";
import { HiDocumentText, HiChatBubbleLeftRight } from "react-icons/hi2";
import ProductComment from "./ProductComment";

function hasRichText(html) {
  if (!html) return false;
  const text = String(html)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .trim();
  return text.length > 0;
}

export default function ProductInfoTabs({
  description,
  comments = [],
  productId,
  reviews,
}) {
  const [activeTab, setActiveTab] = useState("description");
  const commentCount = comments.filter((c) => c.status === "published").length;

  const tabs = [
    {
      id: "description",
      label: "توضیحات محصول",
      icon: HiDocumentText,
    },
    {
      id: "comments",
      label: "نظرات مشتریان",
      icon: HiChatBubbleLeftRight,
      badge: commentCount,
    },
  ];

  return (
    <section className="border-t border-slate-100 bg-slate-50 px-4 py-12">
      <div className="container mx-auto max-w-screen-xl">
        <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <div className="border-b border-slate-100 bg-gradient-to-l from-[#3E4095]/5 to-transparent px-4 pt-4 sm:px-6">
            <div className="flex flex-wrap gap-2">
              {tabs.map(({ id, label, icon: Icon, badge }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    className={`relative inline-flex items-center gap-2 rounded-t-xl px-4 py-3 text-sm font-medium transition ${
                      isActive
                        ? "bg-white text-[#3E4095] shadow-[0_-1px_0_0_#fff]"
                        : "text-slate-500 hover:bg-white/70 hover:text-[#3E4095]"
                    }`}
                  >
                    <Icon className="size-4" />
                    {label}
                    {typeof badge === "number" && (
                      <span
                        className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                          isActive
                            ? "bg-[#3E4095]/10 text-[#3E4095]"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {new Intl.NumberFormat("fa-IR").format(badge)}
                      </span>
                    )}
                    {isActive && (
                      <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-[#3E4095]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-5 sm:p-8">
            {activeTab === "description" ? (
              hasRichText(description) ? (
                <div
                  className="prose prose-sm max-w-none text-sm leading-8 text-slate-700 [&_blockquote]:border-r-4 [&_blockquote]:border-[#3E4095]/30 [&_blockquote]:pr-3 [&_blockquote]:text-slate-500 [&_h1]:mb-4 [&_h1]:mt-2 [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-slate-800 [&_h2]:mb-3 [&_h2]:mt-2 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-slate-800 [&_h3]:mb-3 [&_h3]:mt-2 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-slate-800 [&_h4]:mb-2 [&_h4]:mt-2 [&_h4]:text-base [&_h4]:font-semibold [&_h4]:text-slate-800 [&_h5]:mb-2 [&_h5]:mt-1.5 [&_h5]:text-sm [&_h5]:font-semibold [&_h5]:text-slate-800 [&_h6]:mb-1.5 [&_h6]:mt-1 [&_h6]:text-xs [&_h6]:font-semibold [&_h6]:text-slate-700 [&_ol]:list-decimal [&_ol]:pr-5 [&_p]:my-3 [&_ul]:list-disc [&_ul]:pr-5"
                  dangerouslySetInnerHTML={{ __html: description }}
                />
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <span className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-[#3E4095]">
                    <HiDocumentText className="size-6" />
                  </span>
                  <p className="font-YekanBakh-ExtraBold text-slate-600">
                    توضیحاتی ثبت نشده است
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    جزئیات بیشتری برای این محصول موجود نیست
                  </p>
                </div>
              )
            ) : (
              <ProductComment
                comments={comments}
                id={productId}
                reviews={reviews}
                embedded
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
