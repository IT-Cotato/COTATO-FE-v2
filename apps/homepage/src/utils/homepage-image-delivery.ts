import type {HomepageImageSlot} from '@/schemas/homepage-images.schema';

interface PhotoDelivery {
  /** object-cover가 세로로 긴 카드까지 채우는 데 필요한 폭을 고려한다. */
  sizes: string;
  /** 새 사진을 올릴 때 만드는 파일 폭이다. 일반·고해상도 PC와 모바일에 맞춘다. */
  widths: number[];
}

const square: PhotoDelivery = {
  sizes: '(min-width: 1280px) 360px, 180px',
  widths: [384, 640, 750],
};
const wide = [828, 1080, 1200, 1920];
const part: PhotoDelivery = {
  sizes: '(min-width: 1280px) 960px, 100vw',
  widths: wide,
};
const deliveries: Partial<Record<HomepageImageSlot, PhotoDelivery>> = {
  SCHEDULE_OT: square,
  SCHEDULE_MT: square,
  SCHEDULE_SESSION: {
    sizes: '(min-width: 1280px) 800px, 480px',
    widths: [640, ...wide],
  },
  SCHEDULE_DEVTALK: {
    sizes: '(min-width: 1280px) 420px, 200px',
    widths: [384, 640, 1080],
  },
  SCHEDULE_COKERTHON: {
    sizes: '(min-width: 1280px) 560px, 324px',
    widths: [384, 640, 750, 1080, 1200],
  },
  SCHEDULE_DEMODAY: {
    sizes: '(min-width: 1280px) 820px, 324px',
    widths: [384, 750, 828, 1080, 1920],
  },
};

export const homepageImageSizes = (slot?: HomepageImageSlot) =>
  ((slot && deliveries[slot]) || part).sizes;

/** 원본보다 크게 늘리지 않는다. 작은 사진은 원본 폭을 가장 큰 파일로 쓴다. */
export const homepageImageWidths = (
  slot: HomepageImageSlot,
  originalWidth: number
) => {
  const {widths} = deliveries[slot] ?? part;
  const smaller = widths.filter((width) => width < originalWidth);
  return smaller.length === widths.length
    ? widths
    : [...smaller, originalWidth];
};
