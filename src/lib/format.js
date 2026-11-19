export const formatPrice = (n, currency) =>
  `${new Intl.NumberFormat("ru-RU").format(Number(n || 0)).replace(/\u00a0/g, " ")} ${currency}`;

// Image for a selected colour, falling back to the product's default image.
export const productImage = (product, color) => {
  if (!product) return "";
  const match = (product.color_images || []).find((c) => c.color?.toLowerCase() === color?.toLowerCase());
  return match?.image || product.image;
};

export const hasColorImage = (product, color) =>
  !!(product?.color_images || []).find((c) => c.color?.toLowerCase() === color?.toLowerCase() && c.image);

export const isValidPhone = (v) => (v || "").replace(/\D/g, "").length >= 9;