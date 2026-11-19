import React from "react";
import { Switch } from "@/components/ui/switch";
import ImageField from "./ImageField";
import ColorImagesField from "./ColorImagesField";

export default function FieldInput({ field, value, onChange }) {
  switch (field.type) {
    case "textarea":
      return <textarea rows={3} className="field h-auto py-3" value={value || ""} onChange={(e) => onChange(e.target.value)} />;
    case "number":
      return <input type="number" className="field" value={value ?? ""} onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))} />;
    case "boolean":
      return <Switch checked={!!value} onCheckedChange={onChange} />;
    case "select":
      return (
        <select className="field cursor-pointer" value={value || ""} onChange={(e) => onChange(e.target.value)}>
          <option value="">—</option>
          {field.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      );
    case "image":
      return <ImageField value={value} onChange={onChange} />;
    case "colorImages":
      return <ColorImagesField value={value} onChange={onChange} />;
    default:
      return <input className="field" value={value || ""} onChange={(e) => onChange(e.target.value)} />;
  }
}