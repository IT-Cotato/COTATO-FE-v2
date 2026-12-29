'use client';

import Image from 'next/image';
import {useHomepageImageDraft} from './HomepageImageDraftContext';
import {useState, type CSSProperties} from 'react';
import {homepageDefaultPhotoLoader} from '@/utils/homepage-default-photos';
import {homepageImageSizes} from '@/utils/homepage-image-delivery';
import {useHomepageImagesQuery} from '@/hooks/queries/useHomepageImages.query';
import {CENTERED_IMAGE_CROP} from '@/constants/homepage-images';
import {HOMEPAGE_IMAGE_PREVIEW_ENABLED} from './HomepageImagePreviewContext';
import type {HomepageImageSlot} from '@/schemas/homepage-images.schema';
import styles from './HomepageContentImage.module.css';

interface HomepageContentImageProps {
  slot?: HomepageImageSlot;
  fallbackSrc: string;
  alt: string;
  className?: string;
  /** 선택된 파트만 설정 조회 직후 준비해 빠른 스크롤에서도 사진이 보이게 한다. */
  loading?: 'lazy' | 'eager';
  unoptimized?: boolean;
  desktopFrom?: 'lg' | 'xl';
}

/** 기존 사진 프레임과 효과를 유지하며, 저장된 PC·모바일 크롭만 공통 방식으로 적용한다. */
export const HomepageContentImage = ({
  slot,
  fallbackSrc,
  alt,
  className = '',
  loading = 'lazy',
  unoptimized = false,
  desktopFrom = 'xl',
}: HomepageContentImageProps) => {
  const {data, isLoading} = useHomepageImagesQuery(Boolean(slot));
  const image = data?.find((value) => value.slot === slot);
  const candidate = useHomepageImageDraft();
  const draft = candidate?.slot === slot ? candidate : undefined;

  const [failedSources, setFailedSources] = useState<string[]>([]);
  const isSchedule = Boolean(slot?.startsWith('SCHEDULE_'));
  // 일정의 교체 사진을 받지 못하면 기본 사진으로 바꾼다.
  const saved =
    isSchedule && image?.imageUrl && failedSources.includes(image.imageUrl)
      ? undefined
      : image;
  const source = draft?.source ?? saved?.imageUrl ?? fallbackSrc;

  // 일정 사진은 서버 변환을 거치지 않는다. 기본 사진은 미리 만든 파일, 교체 사진은 저장소 원본을 받는다.
  const defaultLoader =
    source === fallbackSrc && !failedSources.includes(fallbackSrc)
      ? homepageDefaultPhotoLoader(slot)
      : undefined;
  const original =
    unoptimized ||
    HOMEPAGE_IMAGE_PREVIEW_ENABLED ||
    Boolean(draft) ||
    (isSchedule && !defaultLoader);

  // 최초 조회 중에는 기본 사진의 중복 요청을 막고, 편집 중인 초안은 즉시 표시한다.
  if (isLoading && !draft) return null;

  const desktop = draft?.desktop ?? saved?.desktop ?? CENTERED_IMAGE_CROP;
  const mobile = draft?.mobile ?? saved?.mobile ?? CENTERED_IMAGE_CROP;
  const variables = {
    '--crop-desktop-position': `${desktop.x}% ${desktop.y}%`,
    '--crop-desktop-zoom': desktop.zoom,
    '--crop-mobile-position': `${mobile.x}% ${mobile.y}%`,
    '--crop-mobile-zoom': mobile.zoom,
  } as CSSProperties;
  return (
    <Image
      src={source}
      data-homepage-image-slot={slot}
      alt={alt}
      fill
      loading={loading}
      sizes={homepageImageSizes(slot)}
      loader={original ? undefined : defaultLoader}
      unoptimized={original}
      // 교체 사진 → 미리 만든 기본 사진 → 기본 원본 순서로 한 번씩만 시도한다.
      onError={
        isSchedule && !draft && !failedSources.includes(source)
          ? () => setFailedSources((sources) => [...sources, source])
          : undefined
      }
      className={`${styles.image} ${desktopFrom === 'lg' ? styles.desktopLg : styles.desktopXl} ${className}`}
      style={variables}
    />
  );
};
