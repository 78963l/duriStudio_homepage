/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // 서버(53)에 node_modules 설치 없이 배포 — send.sh 가 .next/standalone 을 올린다
  output: "standalone",
};

export default nextConfig;
