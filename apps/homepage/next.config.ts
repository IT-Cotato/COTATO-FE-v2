import type {NextConfig} from 'next';
import svgrConfig from '@repo/svgr-config';
import {withSentryConfig} from '@sentry/nextjs';

const nextConfig: NextConfig = {
  // GCP 서버용 이미지에서만 켠다. Vercel과 로컬 빌드는 기존과 같다.
  output: process.env.HOMEPAGE_STANDALONE === 'true' ? 'standalone' : undefined,
  // 배포 후 운영 HTML에서 어느 빌드인지 확인할 수 있게 한다. null이면 Next 기본값을 쓴다.
  generateBuildId: () => process.env.HOMEPAGE_BUILD_ID || null,

  webpack: svgrConfig.webpack,
  turbopack: svgrConfig.turbopack,

  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'storage.googleapis.com',
        pathname: '/*/homepage/**',
      },
      ...(process.env.NODE_ENV !== 'production' &&
      process.env.NEXT_PUBLIC_HOMEPAGE_IMAGE_PREVIEW === 'true'
        ? [
            {
              protocol: 'http' as const,
              hostname: '127.0.0.1',
              port: '18110',
              pathname: '/v1/api/homepage-images/local-file',
            },
          ]
        : []),
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'example.com',
        port: '',
        pathname: '/**',
      },
      // S3 호스트. 빈 값을 넣으면 빌드가 실패하므로 값이 있을 때만 추가한다.
      ...(process.env.NEXT_PUBLIC_S3_HOSTNAME
        ? [
            {
              protocol: 'https' as const,
              hostname: process.env.NEXT_PUBLIC_S3_HOSTNAME,
              pathname: '/**',
            },
          ]
        : []),
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
  widenClientFileUpload: true,
});
