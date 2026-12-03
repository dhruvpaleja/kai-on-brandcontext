/** @type {import('next').NextConfig} */
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export default { output: "export", basePath: base, poweredByHeader: false, images: { unoptimized: true } };
