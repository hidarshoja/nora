export function productSeoPayload(formData) {
  return {
    seo: JSON.parse(formData.seo || '{}'),
    image_alts: JSON.parse(formData.image_alts || '[]'),
    existing_image_alts: JSON.parse(formData.existing_image_alts || '[]'),
  };
}
