declare module "*.css" {
  const content: string;
  export default content;
}

// Vite's "?url" suffix resolves an asset to its served URL as a string —
// used to point pdfjs-dist at its own worker script without a CDN.
declare module "*?url" {
  const url: string;
  export default url;
}
