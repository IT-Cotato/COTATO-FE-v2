'use client';

import {useHomepageImageDraft} from './HomepageImageDraftContext';
import {useState, type CSSProperties} from 'react';
import {
  homepageDefaultPhotoFiles,
  homepageSavedPhotoFiles,
} from '@/utils/homepage-photo-files';
import {homepageImageSizes} from '@/utils/homepage-image-delivery';
import {useHomepageImagesQuery} from '@/hooks/queries/useHomepageImages.query';
import {CENTERED_IMAGE_CROP} from '@/constants/homepage-images';
import type {HomepageImageSlot} from '@/schemas/homepage-images.schema';
import styles from './HomepageContentImage.module.css';

interface HomepageContentImageProps {
  slot?: HomepageImageSlot;
  fallbackSrc: string;
  alt: string;
  className?: string;
  /** 선택된 파트만 설정 조회 직후 준비해 빠른 스크롤에서도 사진이 보이게 한다. */
  loading?: 'lazy' | 'eager';
  desktopFrom?: 'lg' | 'xl';
}

const CENTERED = {desktop: CENTERED_IMAGE_CROP, mobile: CENTERED_IMAGE_CROP};

/** 기존 사진 프레임과 효과를 유지하며, 저장된 PC·모바일 크롭만 공통 방식으로 적용한다. */
export const HomepageContentImage = ({
  slot,
  fallbackSrc,
  alt,
  className = '',
  loading = 'lazy',
  desktopFrom = 'xl',
}: HomepageContentImageProps) => {
  const {data, isLoading} = useHomepageImagesQuery(Boolean(slot));
  const image = data?.find((value) => value.slot === slot);
  const candidate = useHomepageImageDraft();
  const draft = candidate?.slot === slot ? candidate : undefined;
  const [failedKeys, setFailedKeys] = useState<string[]>([]);

  // 최초 조회 중에는 기본 사진의 중복 요청을 막고, 편집 중인 초안은 즉시 표시한다.
  if (isLoading && !draft) return null;

  // 서버 변환을 거치지 않는다. 교체 사진 → 기본 사진, 각각 크기별 파일 → 원본 순서로 한 번씩만 시도한다.
  const saved = image?.imageUrl
    ? [
        {
          src: image.imageUrl,
          files: homepageSavedPhotoFiles(image.imageUrl),
          crop: image,
        },
      ]
    : [];
  const photos = draft
    ? [{src: draft.source, files: [], crop: draft}]
    : [
        ...saved,
        {
          src: fallbackSrc,
          files: homepageDefaultPhotoFiles(slot),
          // 문구만 저장한 영역도 저장된 위치를 쓴다. 교체 사진의 위치는 기본 사진에 적용하지 않는다.
          crop: image && !image.imageUrl ? image : CENTERED,
        },
      ];
  const attempts = photos.flatMap(({src, files, crop}) => [
    ...(files.length
      ? [
          {
            key: `sized:${src}`,
            src: files[files.length - 1]!.src,
            srcSet: files.map((file) => `${file.src} ${file.width}w`).join(),
            crop,
          },
        ]
      : []),
    {key: src, src, srcSet: undefined, crop},
  ]);
  const current =
    attempts.find(({key}) => !failedKeys.includes(key)) ??
    attempts[attempts.length - 1]!;
  const {desktop, mobile} = current.crop;
  const variables = {
    '--crop-desktop-position': `${desktop.x}% ${desktop.y}%`,
    '--crop-desktop-zoom': desktop.zoom,
    '--crop-mobile-position': `${mobile.x}% ${mobile.y}%`,
    '--crop-mobile-zoom': mobile.zoom,
  } as CSSProperties;
  return (
    // next/image는 정해진 폭만 표기해 실제 파일 폭과 어긋나므로 직접 표기한다.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={current.key}
      data-homepage-image-slot={slot}
      alt={alt}
      loading={loading}
      decoding='async'
      sizes={current.srcSet && homepageImageSizes(slot)}
      srcSet={current.srcSet}
      src={current.src}
      onError={() =>
        setFailedKeys((keys) =>
          draft || keys.includes(current.key) ? keys : [...keys, current.key]
        )
      }
      className={`absolute inset-0 h-full w-full text-transparent ${styles.image} ${desktopFrom === 'lg' ? styles.desktopLg : styles.desktopXl} ${className}`}
      style={variables}
    />
  );
};
