import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";

const inputClass = "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#3E4095]";
const clean = value => String(value || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const slugify = value => value.normalize("NFC").trim().toLowerCase().replace(/[^\p{L}\p{N}\u200c]+/gu, "-").replace(/^-+|-+$/g, "");
const validUrl = value => { try { const url = new URL(value); return url.protocol === "https:" && !url.username && !url.password && !url.hash; } catch { return false; } };
const initialSeo = product => ({ metaTitle: product.seo_title || "", metaDescription: product.seo_description || "", focusKeyword: "", secondaryKeywords: [], canonicalUrl: "", ogTitle: "", ogDescription: "", ogImage: "", index: true, follow: true, ...product.seo });
const fileIds = new WeakMap();
let nextFileId = 0;
const fileKey = file => { if (!fileIds.has(file)) fileIds.set(file, `upload-${nextFileId++}`); return fileIds.get(file); };

export default function ProductSeoFields({ product = {}, errors, newImages = [] }) {
  const root = useRef(null);
  const [seo, setSeo] = useState(() => initialSeo(product));
  const [slug, setSlug] = useState(product.slug || "");
  const [name, setName] = useState(product.name || "");
  const [description, setDescription] = useState(product.description || "");
  const [altTexts, setAltTexts] = useState({});
  const [keyword, setKeyword] = useState("");
  const [mobile, setMobile] = useState(false);
  const [open, setOpen] = useState(false);
  const existingImages = product.images || [];
  const update = (key, value) => setSeo(previous => ({ ...previous, [key]: value }));
  useEffect(() => {
    const form = root.current.closest("form");
    const sync = () => { setName(form.elements.namedItem("name")?.value || ""); setDescription(form.elements.namedItem("description")?.value || ""); };
    const reset = () => { setSeo(initialSeo({})); setSlug(""); setAltTexts({}); setName(""); setDescription(""); setKeyword(""); };
    sync(); form.addEventListener("input", sync); form.addEventListener("reset", reset);
    return () => { form.removeEventListener("input", sync); form.removeEventListener("reset", reset); };
  }, []);
  useEffect(() => {
    if (errors && Object.keys(errors).some(key => /^(seo|slug|image_alts|existing_image_alts)/.test(key))) setOpen(true);
  }, [errors]);
  const title = seo.metaTitle.trim() || `${name || "نام محصول"} | نوراپارت`;
  const excerpt = seo.metaDescription.trim() || clean(description).slice(0, 160);
  const effectiveSlug = slug || slugify(name);
  const site = import.meta.env.VITE_PUBLIC_SITE_URL || window.location.origin;
  const pageUrl = `${site.replace(/\/$/, "")}/shop/${encodeURIComponent(effectiveSlug)}/`;
  const existingAlts = existingImages.map(image => ({ id: image.id, alt_text: altTexts[`existing-${image.id}`] ?? image.alt_text ?? "" }));
  const newAlts = newImages.map(file => altTexts[fileKey(file)] || "");
  const checks = [
    ["عنوان سئو", Boolean(name || seo.metaTitle), true],
    ["طول پیشنهادی عنوان: ۵۰ تا ۶۰ کاراکتر", title.length >= 50 && title.length <= 60],
    ["توضیحات متا", Boolean(excerpt), true],
    ["طول پیشنهادی توضیحات: ۱۲۰ تا ۱۶۰ کاراکتر", excerpt.length >= 120 && excerpt.length <= 160],
    ["نامک خوانا", /^[\p{L}\p{N}]+(?:[-\u200c][\p{L}\p{N}]+)*$/u.test(effectiveSlug), true],
    ["کلمه هدف در عنوان", Boolean(seo.focusKeyword && title.includes(seo.focusKeyword))],
    ["کلمه هدف در توضیحات", Boolean(seo.focusKeyword && excerpt.includes(seo.focusKeyword))],
    ["متن جایگزین تصویر اصلی (دستی یا خودکار)", Boolean((existingImages.length || newImages.length) && (existingAlts[0]?.alt_text || newAlts[0] || name))],
    ["توضیحات کافی محصول", clean(description).length >= 80],
    ["آدرس اصلی معتبر", !seo.canonicalUrl || validUrl(seo.canonicalUrl), true],
    ["اجازه نمایش در جستجو", seo.index && product.statuse !== "inactive"],
  ];
  const field = (key, label, max, textarea = false, help = "") => (
    <label className="block text-sm text-slate-700" key={key}>{label}
      {textarea ? <textarea value={seo[key]} onChange={event => update(key, event.target.value)} maxLength={max} rows={3} className={inputClass} /> :
        <input value={seo[key]} onChange={event => update(key, event.target.value)} maxLength={max} className={inputClass} />}
      <span className="mt-1 block text-xs leading-6 text-slate-500">{help} {max <= 320 && `${seo[key].length} / ${max}`}</span>
      {errors?.[`seo.${key}`] && <span role="alert" className="text-xs text-red-600">{errors[`seo.${key}`][0]}</span>}
    </label>
  );
  const addKeyword = () => {
    const next = keyword.trim();
    if (next && !seo.secondaryKeywords.includes(next) && seo.secondaryKeywords.length < 20) update("secondaryKeywords", [...seo.secondaryKeywords, next]);
    setKeyword("");
  };
  return (
    <details ref={root} open={open} onToggle={event => setOpen(event.currentTarget.open)} className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <summary className="cursor-pointer text-sm font-bold text-[#3E4095]">بهینه‌سازی موتورهای جستجو (SEO)</summary>
      <input type="hidden" name="seo" value={JSON.stringify(seo)} />
      <input type="hidden" name="image_alts" value={JSON.stringify(newAlts)} />
      <input type="hidden" name="existing_image_alts" value={JSON.stringify(existingAlts)} />
      <div className="mt-4 space-y-5">
        <p className="text-xs leading-6 text-slate-500">همه تنظیمات اختیاری هستند. مقادیر خالی از اطلاعات محصول ساخته می‌شوند. طول‌های پیشنهادی فقط راهنما هستند.</p>
        {field("metaTitle", "عنوان سئو", 120, false, "پیشنهاد: ۵۰ تا ۶۰ کاراکتر.")}
        {field("metaDescription", "توضیحات متا", 320, true, "پیشنهاد: ۱۲۰ تا ۱۶۰ کاراکتر.")}
        <label className="block text-sm text-slate-700">نامک خوانا
          <input name="slug" dir="auto" value={slug} onChange={event => setSlug(event.target.value)} maxLength={255} placeholder={slugify(name)} className={inputClass} />
          <span className="mt-1 block text-xs text-slate-500">خالی: تولید خودکار هنگام ایجاد؛ حفظ نامک فعلی هنگام ویرایش. آدرس قبلی به نامک جدید هدایت می‌شود.</span>
          {errors?.slug && <span role="alert">{errors.slug[0]}</span>}
        </label>
        {field("focusKeyword", "کلمه کلیدی اصلی (فقط برای بررسی داخلی)", 120)}
        <div><label className="block text-sm text-slate-700">کلمات کلیدی دیگر
          <input value={keyword} onChange={event => setKeyword(event.target.value)} maxLength={120} className={inputClass} onKeyDown={event => { if (event.key === "Enter" || event.key === ",") { event.preventDefault(); addKeyword(); } }} />
          </label><button type="button" onClick={addKeyword} className="mt-2 text-sm text-[#3E4095]">افزودن کلمه</button>
          <div className="mt-2 flex flex-wrap gap-2">{seo.secondaryKeywords.map(tag => <button type="button" key={tag} aria-label={`حذف ${tag}`} onClick={() => update("secondaryKeywords", seo.secondaryKeywords.filter(value => value !== tag))} className="rounded-full bg-indigo-100 px-3 py-1 text-xs">{tag} ×</button>)}</div>
          <p className="mt-2 text-xs text-slate-500">حداکثر ۲۰ کلمه؛ فقط برای بررسی داخلی. از تکرار مصنوعی کلمات خودداری کنید.</p>
        </div>
        <fieldset className="space-y-3"><legend className="mb-2 text-sm font-bold">متن جایگزین تصاویر</legend>
          {existingImages.map((image, i) => <label key={image.id} className="block text-sm">تصویر ذخیره‌شده {i + 1}
            <input className={inputClass} maxLength={500} value={existingAlts[i].alt_text} placeholder={`${name} - تصویر ${i + 1}`} onChange={event => setAltTexts(previous => ({ ...previous, [`existing-${image.id}`]: event.target.value }))} />
          </label>)}
          {newImages.map((file, i) => <label key={`${fileKey(file)}-${i}`} className="block text-sm">تصویر جدید: {file.name}
            <input className={inputClass} maxLength={500} value={newAlts[i]} placeholder={`${name} - تصویر ${existingImages.length + i + 1}`} onChange={event => setAltTexts(previous => ({ ...previous, [fileKey(file)]: event.target.value }))} />
          </label>)}
          <p className="text-xs text-slate-500">خالی: نام محصول و شماره تصویر به صورت خودکار استفاده می‌شود.</p>
        </fieldset>
        <details className="rounded-xl border border-slate-200 p-3"><summary className="cursor-pointer text-sm font-bold">تنظیمات شبکه‌های اجتماعی</summary>
          <div className="mt-4 space-y-4">
            {field("ogTitle", "عنوان اشتراک‌گذاری", 120)}{field("ogDescription", "توضیحات اشتراک‌گذاری", 320, true)}
            {field("ogImage", "آدرس HTTPS تصویر اشتراک‌گذاری", 2048, false, "خالی: تصویر اصلی محصول. آدرس عمومی و دائمی وارد کنید.")}
            {existingImages.length > 0 && <label className="block text-sm">انتخاب از تصاویر محصول<select className={inputClass} value="" onChange={event => { if (event.target.value) update("ogImage", new URL(event.target.value, import.meta.env.VITE_API_BASE_URL || window.location.origin).href); }}>
              <option value="">انتخاب تصویر…</option>{existingImages.map((image, i) => <option key={image.id} value={image.image_url}>تصویر {i + 1}</option>)}
            </select></label>}
            <p className="text-xs text-slate-500">عنوان و توضیحات خالی از سئوی عمومی استفاده می‌کنند. تصاویر جدید پس از ذخیره قابل انتخاب هستند.</p>
          </div>
        </details>
        <details className="rounded-xl border border-slate-200 p-3"><summary className="cursor-pointer text-sm font-bold">تنظیمات پیشرفته سئو</summary>
          <div className="mt-4 space-y-4">
            {field("canonicalUrl", "آدرس اصلی صفحه (Canonical)", 2048, false, "خالی: آدرس همین محصول. فقط وقتی نسخه اصلی در آدرس دیگری است تغییر دهید.")}
            <label className="flex gap-2 text-sm"><input type="checkbox" checked={seo.index} onChange={event => update("index", event.target.checked)} />اجازه نمایش در نتایج جستجو (index)</label>
            <p className="text-xs text-slate-500">خاموش: درج noindex و حذف محصول از نقشه سایت.</p>
            <label className="flex gap-2 text-sm"><input type="checkbox" checked={seo.follow} onChange={event => update("follow", event.target.checked)} />اجازه دنبال‌کردن پیوندهای صفحه (follow)</label>
            <p className="text-xs text-slate-500">معمولاً روشن بماند؛ خاموش: دستور nofollow برای پیوندهای صفحه.</p>
          </div>
        </details>
        <section aria-label="پیش‌نمایش نتیجه جستجو" className="rounded-xl bg-white p-4">
          <div className="mb-3 flex gap-3 text-xs"><button type="button" aria-pressed={!mobile} onClick={() => setMobile(false)}>دسکتاپ</button><button type="button" aria-pressed={mobile} onClick={() => setMobile(true)}>موبایل</button></div>
          <div className={mobile ? "max-w-xs" : "max-w-xl"}>
            <p className="flex items-center gap-2 text-sm"><img src="/assets/images/new-img/logo.png" alt="" width="24" height="24" />نوراپارت</p>
            <p dir="ltr" className="mt-1 truncate text-xs text-slate-500">{pageUrl}</p>
            <p className="mt-2 text-xl text-blue-800">{title}</p><p className="mt-2 text-sm leading-6 text-slate-600">{excerpt || "خلاصه توضیحات محصول"}</p>
          </div><p className="mt-3 text-xs text-slate-500">پیش‌نمایش تقریبی است؛ گوگل ممکن است عنوان و توضیحات را تغییر دهد.</p>
        </section>
        <section aria-label="بررسی داخلی سئو"><h3 className="text-sm font-bold">چک‌لیست داخلی سئو — معیار رتبه‌بندی گوگل نیست</h3>
          <ul className="mt-3 space-y-2 text-xs">{checks.map(([label, passed, required]) => <li key={label} className={passed ? "text-emerald-700" : required ? "text-red-700" : "text-amber-700"}>{passed ? "✓ تأیید" : required ? "نیاز به بهبود" : "هشدار"}: {label}</li>)}</ul>
        </section>
        {errors && Object.entries(errors).filter(([key]) => /^(seo|image_alts|existing_image_alts)/.test(key)).map(([key, messages]) => <p role="alert" key={key} className="text-sm text-red-600">{messages[0]}</p>)}
      </div>
    </details>
  );
}
ProductSeoFields.propTypes = { product: PropTypes.object, errors: PropTypes.object, newImages: PropTypes.array };
