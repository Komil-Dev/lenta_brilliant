import { useSettings } from "@/hooks/useSiteData";
import { SITE_DEFAULTS } from "@/config/site";

// Merged site settings: database values override the fallback config.
export default function useSite() {
  const { data } = useSettings();
  const merged = { ...SITE_DEFAULTS };
  Object.entries(data || {}).forEach(([k, v]) => {
    if (v !== "" && v != null) merged[k] = v;
  });
  return merged;
}