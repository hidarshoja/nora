/**
 * Builds static sitemap files into public/ for cPanel SPA hosting.
 * Products/blogs are pulled from the live API so GSC can read them on the storefront domain.
 *
 * Usage:
 *   node scripts/generate-sitemap.mjs
 * Env (optional):
 *   SITE_URL=https://norapart.ir
 *   API_URL=https://api.norapart.ir
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const publicDir = path.join(root, 'public');
const sitemapsDir = path.join(publicDir, 'sitemaps');

const SITE_URL = (process.env.SITE_URL || process.env.VITE_PUBLIC_SITE_URL || 'https://norapart.ir').replace(/\/$/, '');
const API_URL = (process.env.API_URL || process.env.VITE_API_BASE_URL || 'https://api.norapart.ir').replace(/\/$/, '');
const PAGE_SIZE = 1000;

const STATIC_PAGES = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/shop', changefreq: 'daily', priority: '0.9' },
  { path: '/blog', changefreq: 'daily', priority: '0.8' },
  { path: '/about', changefreq: 'monthly', priority: '0.6' },
  { path: '/contact', changefreq: 'monthly', priority: '0.6' },
  { path: '/question', changefreq: 'monthly', priority: '0.5' },
];

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function urlEntry(loc, lastmod, changefreq, priority) {
  const date = lastmod ? new Date(lastmod) : null;
  const lastmodTag = date && !Number.isNaN(date.getTime())
    ? `<lastmod>${date.toISOString()}</lastmod>`
    : '';
  return `<url><loc>${escapeXml(loc)}</loc>${lastmodTag}<changefreq>${changefreq}</changefreq><priority>${priority}</priority></url>`;
}

function productEligible(product) {
  if (product?.statuse && product.statuse !== 'active') return false;
  if (product?.seo?.index === false) return false;
  if (!product?.slug) return false;
  const self = `${SITE_URL}/shop/${encodeURIComponent(product.slug)}/`;
  if (product?.seo?.canonicalUrl) {
    try {
      const canonical = new URL(product.seo.canonicalUrl, SITE_URL).href.replace(/\/$/, '') + '/';
      if (canonical !== self) return false;
    } catch {
      return false;
    }
  }
  return true;
}

async function fetchJson(url) {
  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`${url} → ${response.status}`);
  return response.json();
}

async function loadProducts() {
  try {
    const data = await fetchJson(`${API_URL}/api/product?all=true`);
    const rows = Array.isArray(data) ? data : (data?.rows || data?.products || []);
    return rows.filter(productEligible);
  } catch (error) {
    console.warn(`[sitemap] Could not fetch products from ${API_URL}: ${error.message}`);
    return [];
  }
}

async function loadBlogs() {
  const blogs = [];
  try {
    let page = 1;
    while (page <= 100) {
      const data = await fetchJson(`${API_URL}/api/blog?page=${page}&limit=50`);
      const rows = Array.isArray(data) ? data : (data?.rows || data?.blogs || data?.data || []);
      if (!rows.length) break;
      for (const blog of rows) {
        if (blog.status && blog.status !== 'published') continue;
        if (blog.id && blog.slug) blogs.push(blog);
      }
      if (rows.length < 50) break;
      page += 1;
    }
  } catch (error) {
    console.warn(`[sitemap] Could not fetch blogs from ${API_URL}: ${error.message}`);
  }
  return blogs;
}

async function writeFile(filePath, contents) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, contents, 'utf8');
}

async function main() {
  const products = await loadProducts();
  const blogs = await loadBlogs();
  const productPages = Math.max(1, Math.ceil(products.length / PAGE_SIZE));

  const pageEntries = [
    ...STATIC_PAGES.map((page) =>
      urlEntry(`${SITE_URL}${page.path === '/' ? '/' : page.path}`, null, page.changefreq, page.priority)
    ),
    ...blogs.map((blog) =>
      urlEntry(
        `${SITE_URL}/blog/${encodeURIComponent(blog.slug)}/${blog.id}`,
        blog.updatedAt,
        'weekly',
        '0.7'
      )
    ),
  ];

  await fs.rm(sitemapsDir, { recursive: true, force: true });
  await fs.mkdir(sitemapsDir, { recursive: true });

  await writeFile(
    path.join(sitemapsDir, 'pages.xml'),
    '<?xml version="1.0" encoding="UTF-8"?>' +
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      pageEntries.join('') +
      '</urlset>'
  );

  for (let i = 0; i < productPages; i += 1) {
    const chunk = products.slice(i * PAGE_SIZE, (i + 1) * PAGE_SIZE);
    const entries = chunk.map((product) =>
      urlEntry(
        `${SITE_URL}/shop/${encodeURIComponent(product.slug)}/`,
        product.updatedAt,
        'weekly',
        '0.8'
      )
    );
    await writeFile(
      path.join(sitemapsDir, `products-${i + 1}.xml`),
      '<?xml version="1.0" encoding="UTF-8"?>' +
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
        entries.join('') +
        '</urlset>'
    );
  }

  const indexChildren = [
    `<sitemap><loc>${escapeXml(SITE_URL)}/sitemaps/pages.xml</loc></sitemap>`,
    ...Array.from({ length: productPages }, (_, i) =>
      `<sitemap><loc>${escapeXml(SITE_URL)}/sitemaps/products-${i + 1}.xml</loc></sitemap>`
    ),
  ];

  await writeFile(
    path.join(publicDir, 'sitemap.xml'),
    '<?xml version="1.0" encoding="UTF-8"?>' +
      '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      indexChildren.join('') +
      '</sitemapindex>'
  );

  await writeFile(
    path.join(publicDir, 'robots.txt'),
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin/',
      'Disallow: /api/',
      'Disallow: /cart',
      'Disallow: /check-out',
      'Disallow: /user/',
      'Disallow: /auth/',
      '',
      `Sitemap: ${SITE_URL}/sitemap.xml`,
      '',
    ].join('\n')
  );

  console.log(
    `[sitemap] Wrote sitemap index + ${productPages} product file(s) + pages.xml ` +
      `(${products.length} products, ${blogs.length} blogs) → ${publicDir}`
  );
}

main().catch((error) => {
  console.error('[sitemap] Failed:', error);
  process.exit(1);
});
