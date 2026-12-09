import * as React from "react"

const FALLBACK_IMAGE_URL = "/images/sharfli_lenta.png.jpg"

export const Image = React.forwardRef(({ src, alt = "", onError, ...props }, ref) => {
  const [failed, setFailed] = React.useState(false)
  React.useEffect(() => setFailed(false), [src])
  return (
    <img
      ref={ref}
      src={failed || !src ? FALLBACK_IMAGE_URL : src}
      alt={alt}
      onError={(e) => {
        if (!failed) setFailed(true)
        onError?.(e)
      }}
      {...props}
    />
  )
})
Image.displayName = "Image"
