import React, { useState } from "react";
import { Upload, Loader2, ImageIcon } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "@/components/ui/use-toast";
import { useLanguage } from "@/lib/LanguageContext";

export default function ImageField({ value, onChange, compact = false }) {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);

  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    try {
      onChange(await api.uploadImage(file));
    } catch (err) {
      toast({ title: "Upload failed", description: err.message === "file_too_large" ? "Max 5 MB" : err.message === "unsupported_image_type" ? "JPG, PNG, WEBP or GIF only" : err.message });
    } finally {
      setLoading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="flex items-center gap-3">
      <div className={`${compact ? "h-12 w-12" : "h-16 w-16"} shrink-0 overflow-hidden rounded-xl border border-border bg-muted`}>
        {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : <ImageIcon className="m-auto mt-4 h-5 w-5 text-muted-foreground" />}
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <input className="field h-10 text-xs" placeholder="/images/products/product-01.jpg" value={value || ""} onChange={(e) => onChange(e.target.value)} />
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-gold hover:underline">
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
          {loading ? t("admin.uploading") : t("admin.upload")}
          <input type="file" accept="image/*" className="hidden" onChange={upload} disabled={loading} />
        </label>
      </div>
    </div>
  );
}