export const DEFAULT_TRANSFORM_WIDTH = 1024
export const IMAGE_LOAD_MODE = { ORIGINAL: "original", FALLBACK: "fallback" }
export const splitImageProps = (props) => {
  const wrapperProps = {}
  const imageProps = {}
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith("data-")) wrapperProps[key] = value
    else imageProps[key] = value
  }
  return { wrapperProps, imageProps }
}
export const getImagePreviewClassName = (className = "") => className
export const parseWixMediaUrl = () => null
export const buildTransformUrl = ({ baseUrl }) => baseUrl
export const buildSrcSet = () => ""
export const getOriginalImageUrl = (src) => src
export const nextImageLoadMode = () => IMAGE_LOAD_MODE.FALLBACK
