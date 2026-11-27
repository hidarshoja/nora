import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildProductSeo } from '../src/utils/product-seo.js';
import { productSeoPayload } from '../src/utils/product-seo-form.js';
const product = { name: 'قطعه خودرو', slug: 'قطعه-خودرو', description: '<p>توضیح محصول</p>', images: [{ image_url: '/products/a.png' }] };
test('old product fallback metadata supports Unicode and absolute image URLs', () => {
    const seo = buildProductSeo(product, 'https://shop.example.com', 'https://media.example.com');
    assert.equal(seo.title, 'قطعه خودرو | نوراپارت');
    assert.equal(seo.description, 'توضیح محصول');
    assert.equal(seo.image, 'https://media.example.com/products/a.png');
    assert.equal(seo.url, `https://shop.example.com/shop/${encodeURIComponent(product.slug)}/`);
});
test('development fallback respects custom social, canonical and noindex settings', () => {
    const seo = buildProductSeo({ ...product, seo: { metaTitle: 'عنوان', metaDescription: 'توضیح', ogTitle: 'اجتماعی', canonicalUrl: 'https://shop.example.com/shop/main/', index: false, follow: false } }, 'http://localhost:5173');
    assert.equal(seo.title, 'عنوان'); assert.equal(seo.ogTitle, 'اجتماعی');
    assert.equal(seo.robots, 'noindex, nofollow'); assert.equal(seo.canonical, 'https://shop.example.com/shop/main/');
});
test('form payload preserves arrays, booleans, alt text and manual values', () => {
    const seo = { metaTitle: 'عنوان دستی', secondaryKeywords: ['قطعه'], index: false };
    const payload = productSeoPayload({ seo: JSON.stringify(seo), image_alts: '["تصویر"]', existing_image_alts: '[{"id":1,"alt_text":"قبلی"}]' });
    assert.deepEqual(payload.seo, seo); assert.equal(payload.image_alts[0], 'تصویر');
    assert.equal(payload.existing_image_alts[0].id, 1);
});
