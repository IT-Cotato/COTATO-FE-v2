import type {HomepageImageSlot} from '@/schemas/homepage-images.schema';

// object-cover가 세로로 긴 카드까지 채우는 데 필요한 폭을 고려한다.
const square = '(min-width: 1280px) 360px, 180px';
const part = '(min-width: 1280px) 960px, 100vw';
const sizes: Partial<Record<HomepageImageSlot, string>> = {
  SCHEDULE_OT: square,
  SCHEDULE_MT: square,
  SCHEDULE_SESSION: '(min-width: 1280px) 800px, 480px',
  SCHEDULE_DEVTALK: '(min-width: 1280px) 420px, 200px',
  SCHEDULE_COKERTHON: '(min-width: 1280px) 560px, 324px',
  SCHEDULE_DEMODAY: '(min-width: 1280px) 820px, 324px',
};

// 서버 변환을 쓰는 파트 사진의 일반 PC(1440px, 1x)와 모바일(390px, 2x) 폭이다.
const PART_WARM_WIDTHS = [828, 1080];

export const homepageImageSizes = (slot?: HomepageImageSlot) =>
  (slot && sizes[slot]) || part;

/** 관리자 저장 또는 배포 후 호출한다. 변환을 거치는 파트 사진만 하나씩 준비해 서버 부하를 제한한다. */
export const warmHomepageImage = async (
  slot: HomepageImageSlot,
  source: string,
  origin: string
) => {
  if (!slot.startsWith('PART_')) return;
  for (const width of PART_WARM_WIDTHS) {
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
