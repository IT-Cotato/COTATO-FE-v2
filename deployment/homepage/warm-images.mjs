import {warmHomepageImage} from '../../apps/homepage/src/utils/homepage-image-delivery.ts';

// 배포 후 필요한 경우에만 실행한다. 인증 정보나 개별 사진 주소는 기록하지 않는다.
const origin = (value) => {
  const url = new URL(value);
  const local =
    url.protocol === 'http:' &&
    ['localhost', '127.0.0.1'].includes(url.hostname);
  if ((!local && url.protocol !== 'https:') || url.href !== url.origin + '/') {
    throw new Error('홈페이지와 API의 기본 주소만 입력해 주세요.');
  }
  return url.origin;
};

const slots = [
  'SCHEDULE_OT',
  'SCHEDULE_MT',
  'SCHEDULE_SESSION',
  'SCHEDULE_DEVTALK',
  'SCHEDULE_COKERTHON',
  'SCHEDULE_DEMODAY',
  'PART_PM',
  'PART_DESIGN',
  'PART_FRONTEND',
  'PART_BACKEND',
];

const sourceFor = (slot, settings) => {
  const saved = settings.find((item) => item.slot === slot)?.imageUrl;
  if (saved == null) {
    const [group, name] = slot.split('_');
    const folder = group === 'PART' ? 'part-section' : 'main-schedule';
    return `/images/${folder}/${name.toLowerCase()}.webp`;
  }
  const url = new URL(saved);
  if (
    url.origin !== 'https://storage.googleapis.com' ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    !/^\/[^/]+\/homepage\/.+/.test(url.pathname)
  ) {
    throw new Error('공개 홈페이지 사진 주소를 확인해 주세요.');
  }
  return saved;
};

try {
  const front = origin(process.argv[2]);
  const api = origin(process.argv[3]);
  const response = await fetch(
    new URL('/v1/api/homepage-images?includeAboutUs=true', api),
    {
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
    }
  );
  if (!response.ok) throw new Error();
  const settings = await response.json();
  if (!Array.isArray(settings)) throw new Error();

  // 하나씩 요청해 동시 변환을 줄이고, 일부 실패 시 나머지 사진은 계속 준비한다.
  for (const slot of slots) {
    try {
      await warmHomepageImage(slot, sourceFor(slot, settings), front);
      console.log(slot, '준비 완료');
    } catch {
      console.error(slot, '준비 실패');
      process.exitCode = 1;
    }
  }
} catch {
  console.error('기본 주소 또는 공개 이미지 목록 조회를 확인해 주세요.');
  process.exitCode = 1;
}
