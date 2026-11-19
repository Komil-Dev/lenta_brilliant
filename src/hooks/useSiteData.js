import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

const opts = { staleTime: 5 * 60 * 1000 };

export const useSettings = () => useQuery({ queryKey: ["settings"], queryFn: api.getSettings, ...opts });
export const useProducts = () => useQuery({ queryKey: ["products"], queryFn: api.listProducts, ...opts });
export const useCategories = () => useQuery({ queryKey: ["categories"], queryFn: api.listCategories, ...opts });
export const usePortfolio = () => useQuery({ queryKey: ["portfolio"], queryFn: api.listPortfolio, ...opts });
export const useTestimonials = () => useQuery({ queryKey: ["testimonials"], queryFn: api.listTestimonials, ...opts });
export const useInstitutions = () => useQuery({ queryKey: ["institutions"], queryFn: api.listInstitutions, ...opts });