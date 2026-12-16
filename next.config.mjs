/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      { source: "/books", destination: "/tuitions", permanent: false },
      { source: "/profile", destination: "/dashboard/profile", permanent: false },
      { source: "/add-book", destination: "/dashboard/tutor/post-tuition", permanent: false },
      { source: "/my-books", destination: "/dashboard/tutor/my-tuitions", permanent: false },
      { source: "/my-borrows", destination: "/dashboard/student/my-applications", permanent: false },
    ];
  },
};

export default nextConfig;
