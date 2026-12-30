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
import pm828 from '@/assets/home/part-section/pm-828.webp';
import pm1080 from '@/assets/home/part-section/pm-1080.webp';
import pm1200 from '@/assets/home/part-section/pm-1200.webp';
import pm1920 from '@/assets/home/part-section/pm-1920.webp';
import design828 from '@/assets/home/part-section/design-828.webp';
import design1080 from '@/assets/home/part-section/design-1080.webp';
import design1200 from '@/assets/home/part-section/design-1200.webp';
import design1920 from '@/assets/home/part-section/design-1920.webp';
import frontend828 from '@/assets/home/part-section/frontend-828.webp';
import frontend1080 from '@/assets/home/part-section/frontend-1080.webp';
import frontend1200 from '@/assets/home/part-section/frontend-1200.webp';
import frontend1920 from '@/assets/home/part-section/frontend-1920.webp';
import backend828 from '@/assets/home/part-section/backend-828.webp';
import backend1080 from '@/assets/home/part-section/backend-1080.webp';
import backend1200 from '@/assets/home/part-section/backend-1200.webp';
import backend1920 from '@/assets/home/part-section/backend-1920.webp';
import savedScheduleOt384 from '@/assets/home/saved-photos/schedule-ot-384.webp';
import savedScheduleOt640 from '@/assets/home/saved-photos/schedule-ot-640.webp';
import savedScheduleOt750 from '@/assets/home/saved-photos/schedule-ot-750.webp';
import savedScheduleMt384 from '@/assets/home/saved-photos/schedule-mt-384.webp';
import savedScheduleMt640 from '@/assets/home/saved-photos/schedule-mt-640.webp';
import savedScheduleMt750 from '@/assets/home/saved-photos/schedule-mt-750.webp';
import savedScheduleSession640 from '@/assets/home/saved-photos/schedule-session-640.webp';
import savedScheduleSession828 from '@/assets/home/saved-photos/schedule-session-828.webp';
import savedScheduleSession1080 from '@/assets/home/saved-photos/schedule-session-1080.webp';
import savedScheduleSession1200 from '@/assets/home/saved-photos/schedule-session-1200.webp';
import savedScheduleSession1920 from '@/assets/home/saved-photos/schedule-session-1920.webp';
import savedScheduleDevtalk384 from '@/assets/home/saved-photos/schedule-devtalk-384.webp';
import savedScheduleDevtalk640 from '@/assets/home/saved-photos/schedule-devtalk-640.webp';
import savedScheduleDevtalk1080 from '@/assets/home/saved-photos/schedule-devtalk-1080.webp';
import savedPartPm828 from '@/assets/home/saved-photos/part-pm-828.webp';
import savedPartPm1080 from '@/assets/home/saved-photos/part-pm-1080.webp';
import savedPartPm1200 from '@/assets/home/saved-photos/part-pm-1200.webp';
import savedPartPm1920 from '@/assets/home/saved-photos/part-pm-1920.webp';
import savedPartDesign828 from '@/assets/home/saved-photos/part-design-828.webp';
import savedPartDesign1080 from '@/assets/home/saved-photos/part-design-1080.webp';
import savedPartDesign1200 from '@/assets/home/saved-photos/part-design-1200.webp';
import savedPartDesign1920 from '@/assets/home/saved-photos/part-design-1920.webp';
import savedPartFrontend828 from '@/assets/home/saved-photos/part-frontend-828.webp';
import savedPartFrontend1080 from '@/assets/home/saved-photos/part-frontend-1080.webp';
import savedPartFrontend1200 from '@/assets/home/saved-photos/part-frontend-1200.webp';
import savedPartFrontend1920 from '@/assets/home/saved-photos/part-frontend-1920.webp';
import savedPartBackend828 from '@/assets/home/saved-photos/part-backend-828.webp';
import savedPartBackend1080 from '@/assets/home/saved-photos/part-backend-1080.webp';
import savedPartBackend1200 from '@/assets/home/saved-photos/part-backend-1200.webp';
import savedPartBackend1920 from '@/assets/home/saved-photos/part-backend-1920.webp';

/** 표시 크기에 맞춰 미리 줄인 파일 하나다. width는 실제 파일 폭이다. */
export interface HomepagePhotoFile {
  src: string;
  width: number;
}

/**
 * public/images의 기본 사진을 미리 줄인 WebP(품질 75)다. 폭은 오름차순이다.
 * 기본 사진을 바꾸면 이 파일들도 다시 만든다. 빌드가 파일명에 해시를 붙여 브라우저가 오래 캐시한다.
 */
const defaultPhotos: Partial<Record<HomepageImageSlot, StaticImageData[]>> = {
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
  PART_PM: [pm828, pm1080, pm1200, pm1920],
  PART_DESIGN: [design828, design1080, design1200, design1920],
  PART_FRONTEND: [frontend828, frontend1080, frontend1200, frontend1920],
  PART_BACKEND: [backend828, backend1080, backend1200, backend1920],
};

/**
 * 크기별 업로드가 생기기 전에 교체된 사진을 줄인 파일이다. 키는 저장소 파일 이름의 UUID다.
 * 관리자가 사진을 다시 바꾸면 쓰이지 않으므로, 여덟 장이 모두 바뀐 뒤에는 지워도 된다.
 */
const savedPhotos: Record<string, StaticImageData[]> = {
  '67ed0c9f-9110-4fbe-979e-0d2b8936a129': [
    savedScheduleOt384,
    savedScheduleOt640,
    savedScheduleOt750,
  ],
  '77e7072c-bbf3-4e0d-a870-fa6e0e26b4ed': [
    savedScheduleMt384,
    savedScheduleMt640,
    savedScheduleMt750,
  ],
  '59e1cbf2-bcd3-4eee-b62e-1067db511d29': [
    savedScheduleSession640,
    savedScheduleSession828,
    savedScheduleSession1080,
    savedScheduleSession1200,
    savedScheduleSession1920,
  ],
  '3313190d-7d2c-4900-b301-b552189f76e1': [
    savedScheduleDevtalk384,
    savedScheduleDevtalk640,
    savedScheduleDevtalk1080,
  ],
  '71b8f624-88fe-483d-9938-d79bb2c55844': [
    savedPartPm828,
    savedPartPm1080,
    savedPartPm1200,
    savedPartPm1920,
  ],
  'eede5ed8-eb1d-49d5-84a3-a8b825c2d6e6': [
    savedPartDesign828,
    savedPartDesign1080,
    savedPartDesign1200,
    savedPartDesign1920,
  ],
  '1f34d607-5bdf-4294-8670-ac78d8b4f103': [
    savedPartFrontend828,
    savedPartFrontend1080,
    savedPartFrontend1200,
    savedPartFrontend1920,
  ],
  'bf8f9cf1-aac1-4391-b81c-4498f46a68a6': [
    savedPartBackend828,
    savedPartBackend1080,
    savedPartBackend1200,
    savedPartBackend1920,
  ],
};

/** 크기별 파일이 있는 사진의 이름이다. 예: {uuid}-w384-640.webp → {uuid}-384.webp, {uuid}-640.webp */
const SIZED_NAME = /([0-9a-f-]{36})-w(\d+(?:-\d+)*)(\.\w+)$/;
const PLAIN_NAME = /([0-9a-f-]{36})\.\w+$/;

export const homepageDefaultPhotoFiles = (
  slot?: HomepageImageSlot
): HomepagePhotoFile[] => (slot && defaultPhotos[slot]) || [];

/** 교체 사진의 크기별 파일을 찾는다. 없으면 빈 배열이며 화면은 원본을 받는다. */
export const homepageSavedPhotoFiles = (
  imageUrl: string
): HomepagePhotoFile[] => {
  const sized = imageUrl.match(SIZED_NAME);
  if (sized) {
    const [name, id, widths, extension] = sized;
    const folder = imageUrl.slice(0, -name.length);
    return widths!.split('-').map((width) => ({
      src: `${folder}${id}-${width}${extension}`,
      width: Number(width),
    }));
  }
  const id = imageUrl.match(PLAIN_NAME)?.[1];
  return (id && savedPhotos[id]) || [];
};
