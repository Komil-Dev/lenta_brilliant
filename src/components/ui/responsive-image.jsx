import * as React from "react"

export const ResponsiveImage = React.forwardRef(({ src, className, style, fittingType = "fill", ...props }, ref) => (
  <span ref={ref} className={`inline-block relative ${className || ""}`} style={style}>
    <img src={src} {...props} className={`w-full h-full ${fittingType === "fit" ? "object-contain" : "object-cover"}`} />
  </span>
))
ResponsiveImage.displayName = "ResponsiveImage"
