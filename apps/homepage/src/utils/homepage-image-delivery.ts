import type {HomepageImageSlot} from '@/schemas/homepage-images.schema';

// object-cover가 세로로 긴 카드까지 채우는 데 필요한 폭을 고려한다.
// widths는 일반 PC(1440px, 1x)와 모바일(390px, 2x)의 Next.js 변환 폭이다.
const square = {sizes: '(min-width: 1280px) 360px, 180px', widths: [384]};
const part = {sizes: '(min-width: 1280px) 960px, 100vw', widths: [828, 1080]};
const variants: Partial<Record<HomepageImageSlot, typeof square>> = {
  SCHEDULE_OT: square,
  SCHEDULE_MT: square,
  SCHEDULE_SESSION: {
    sizes: '(min-width: 1280px) 800px, 480px',
    widths: [828, 1080],
  },
  SCHEDULE_DEVTALK: {sizes: '(min-width: 1280px) 420px, 200px', widths: [640]},
  SCHEDULE_COKERTHON: {
    sizes: '(min-width: 1280px) 560px, 324px',
    widths: [640, 750],
  },
  SCHEDULE_DEMODAY: {
    sizes: '(min-width: 1280px) 820px, 324px',
    widths: [750, 828],
  },
  PART_PM: part,
  PART_DESIGN: part,
  PART_FRONTEND: part,
  PART_BACKEND: part,
};

export const homepageImageSizes = (slot?: HomepageImageSlot) =>
  (slot && variants[slot]?.sizes) || part.sizes;

/** 관리자 저장 또는 배포 후 호출한다. 같은 사진의 변환을 직렬화해 서버 부하를 제한한다. */
export const warmHomepageImage = async (
  slot: HomepageImageSlot,
  source: string,
  origin: string
) => {
  const widths = variants[slot]?.widths;
  if (!widths) return;
  for (const width of widths) {
    const url = new URL('/_next/image', origin);
    url.searchParams.set('url', source);
    url.searchParams.set('w', String(width));
    url.searchParams.set('q', '75');
    const response = await fetch(url, {
      headers: {Accept: 'image/webp'},
      credentials: 'omit',
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
    });
    if (
      !response.ok ||
      !response.headers.get('content-type')?.startsWith('image/')
    ) {
      await response.body?.cancel();
      throw new Error('이미지 변환에 실패했습니다.');
    }
    await response.arrayBuffer();
  }
};
