import type {StaticImageData} from 'next/image';
import type {HomepageImageSlot} from '@/schemas/homepage-images.schema';
import ot384 from '@/assets/home/main-schedule/ot-384.webp';
import ot640 from '@/assets/home/main-schedule/ot-640.webp';
import ot750 from '@/assets/home/main-schedule/ot-750.webp';
import mt384 from '@/assets/home/main-schedule/mt-384.webp';
import mt640 from '@/assets/home/main-schedule/mt-640.webp';
import mt750 from '@/assets/home/main-schedule/mt-750.webp';
import session640 from '@/assets/home/main-schedule/session-640.webp';
import session828 from '@/assets/home/main-schedule/session-828.webp';
import session1080 from '@/assets/home/main-schedule/session-1080.webp';
import session1200 from '@/assets/home/main-schedule/session-1200.webp';
import session1920 from '@/assets/home/main-schedule/session-1920.webp';
import devtalk384 from '@/assets/home/main-schedule/devtalk-384.webp';
import devtalk640 from '@/assets/home/main-schedule/devtalk-640.webp';
import devtalk1080 from '@/assets/home/main-schedule/devtalk-1080.webp';
import cokerthon384 from '@/assets/home/main-schedule/cokerthon-384.webp';
import cokerthon640 from '@/assets/home/main-schedule/cokerthon-640.webp';
import cokerthon750 from '@/assets/home/main-schedule/cokerthon-750.webp';
import cokerthon1080 from '@/assets/home/main-schedule/cokerthon-1080.webp';
import cokerthon1200 from '@/assets/home/main-schedule/cokerthon-1200.webp';
import demoday384 from '@/assets/home/main-schedule/demoday-384.webp';
import demoday750 from '@/assets/home/main-schedule/demoday-750.webp';
import demoday828 from '@/assets/home/main-schedule/demoday-828.webp';
import demoday1080 from '@/assets/home/main-schedule/demoday-1080.webp';
import demoday1920 from '@/assets/home/main-schedule/demoday-1920.webp';

/**
 * public/images/main-schedule 원본을 카드 표시 크기에 맞춰 미리 줄인 WebP(품질 75)다. 폭은 오름차순이다.
 * 기본 사진을 바꾸면 이 파일들도 다시 만든다. 빌드가 파일명에 해시를 붙여 브라우저가 오래 캐시한다.
 */
const schedulePhotos: Partial<Record<HomepageImageSlot, StaticImageData[]>> = {
  SCHEDULE_OT: [ot384, ot640, ot750],
  SCHEDULE_MT: [mt384, mt640, mt750],
  SCHEDULE_SESSION: [
    session640,
    session828,
    session1080,
    session1200,
    session1920,
  ],
  SCHEDULE_DEVTALK: [devtalk384, devtalk640, devtalk1080],
  SCHEDULE_COKERTHON: [
    cokerthon384,
    cokerthon640,
    cokerthon750,
    cokerthon1080,
    cokerthon1200,
  ],
  SCHEDULE_DEMODAY: [
    demoday384,
    demoday750,
    demoday828,
    demoday1080,
    demoday1920,
  ],
};

/** next/image가 요청하는 폭 이상인 가장 작은 파일을 고른다. 더 큰 파일이 없으면 최대 크기를 쓴다. */
export const homepageDefaultPhotoLoader = (slot?: HomepageImageSlot) => {
  const photos = slot && schedulePhotos[slot];
  if (!photos) return undefined;
  return ({width}: {width: number}) =>
    (photos.find((photo) => photo.width >= width) ?? photos[photos.length - 1])
      .src;
};
