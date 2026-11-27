export function buildProductSeo(product, siteUrl, imageBaseUrl) {
  const custom = product.seo || {};
  const title = custom.metaTitle?.trim() || product.seo_title?.trim() || `${product.name} | نوراپارت`;
  const description = custom.metaDescription?.trim() || product.seo_description?.trim() || String(product.description || product.name)
    .replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 160);
  const url = new URL(`/shop/${encodeURIComponent(product.slug)}/`, siteUrl).href;
  let image;
  if (product.images?.[0]?.image_url) {
    try {
      const resolved = new URL(product.images[0].image_url, imageBaseUrl || siteUrl);
      if (["https:", "http:"].includes(resolved.protocol)) image = resolved.href;
    } catch { /* Omit malformed image URLs from metadata. */ }
  }
  const absoluteHttps = value => { try { const parsed = new URL(value); return parsed.protocol === 'https:' && !parsed.username && !parsed.password ? parsed.href : undefined; } catch { return undefined; } };
  return { title, description, url, image: absoluteHttps(custom.ogImage) || image,
    canonical: absoluteHttps(custom.canonicalUrl) || url,
    ogTitle: custom.ogTitle?.trim() || title, ogDescription: custom.ogDescription?.trim() || description,
    imageAlt: product.images?.[0]?.alt_text || `${product.name} - تصویر 1`,
    robots: `${custom.index === false || product.statuse === 'inactive' ? 'noindex' : 'index'}, ${custom.follow === false ? 'nofollow' : 'follow'}`,
  };
}
