/** Serve a /public image through Netlify Image CDN, resized and as WebP. */
export const cdn = (path: string, w: number, h?: number) =>
  `/.netlify/images?url=${encodeURIComponent(path)}&w=${w}${h ? `&h=${h}&fit=cover` : ''}&fm=webp&q=80`
