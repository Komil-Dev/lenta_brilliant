import * as React from "react"
export function useResponsiveImage() {
  return {
    wrapperRef: React.useRef(null),
    imgRef: React.useRef(null),
    loaded: true,
    options: null,
    handleLoad: () => {}
  }
}
