/**
 * @param {string} url
 * @param {RequestInit} [options]
 */
const request = async (url, options = {}) => {
  const res = await fetch(url, {
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...(options.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));

  if (res.status === 401 && typeof window !== "undefined" && window.location.pathname.startsWith("/admin")) {
    // Admin session expired: clear the local flag and reload the login screen.
    localStorage.removeItem("lb-admin-user");
    window.location.reload();
  }

  if (!res.ok) {
    throw new Error(data.error || `Request failed: ${res.status}`);
  }

  return data;
};

/** @param {string} name */
const entityApi = (name) => ({
  list: async (sort = "sort_order", limit = 500) =>
    request(`/api/entities/${name}?sort=${encodeURIComponent(sort)}&limit=${limit}`),
  /** @param {Record<string, any>} data */
  create: (data) =>
    request(`/api/entities/${name}`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id, data) =>
    request(`/api/entities/${name}/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  delete: (id) =>
    request(`/api/entities/${name}/${id}`, {
      method: "DELETE",
    }),
});

export const api = {
  getSettings: async () => {
    const rows = await request("/api/entities/SiteSettings?limit=1");
    return rows[0] || {};
  },

  updateSettings: (id, data) =>
    id ? entityApi("SiteSettings").update(id, data) : entityApi("SiteSettings").create(data),

  listProducts: async () =>
    (await entityApi("Product").list("sort_order", 200)).filter((product) => product.is_active !== false),

  listAllProducts: () => entityApi("Product").list("sort_order", 500),
  listCategories: () => entityApi("Category").list("sort_order", 50),
  listPortfolio: () => entityApi("PortfolioItem").list("sort_order", 200),
  listTestimonials: () => entityApi("Testimonial").list("sort_order", 100),
  listInstitutions: () => entityApi("TrustedInstitution").list("sort_order", 100),
  listOrders: () => entityApi("Order").list("-created_date", 500),
  listMessages: () => entityApi("ContactMessage").list("-created_date", 500),

  submitOrder: (payload) =>
    request("/api/orders", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  trackOrder: (number, phone) =>
    request(`/api/orders/track?number=${encodeURIComponent(number)}&phone=${encodeURIComponent(phone)}`),

  submitMessage: (payload) =>
    request("/api/messages", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  uploadImage: async (file) => {
    const form = new FormData();
    form.append("file", file);

    const data = await request("/api/upload", {
      method: "POST",
      body: form,
    });

    return data.file_url;
  },

  entity: entityApi,
};
