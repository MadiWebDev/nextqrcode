/**
 * Empty stub resolved on the server (SSR) for browser-only libraries
 * such as `heic2any` and `pdfjs-dist`, keeping heavy WASM/asm.js code
 * out of the Cloudflare Worker bundle while leaving client bundles intact.
 */
const emptyBrowserModule = {};
export default emptyBrowserModule;
