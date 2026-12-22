import {HomeContentLayout} from './_components/HomeContentLayout';
import {HomeCoreValue} from '@/app/(with-header)/(with-footer)/(home)/_components/HomeCoreValue';
import {HomeCotatoReviewContainer} from '@/app/(with-header)/(with-footer)/(home)/_containers/HomeCotatoReviewContainer';
import {HomePartSectionContainer} from '@/app/(with-header)/(with-footer)/(home)/_containers/HomePartSectionContainer';
import {HomeMainScheduleContainer} from '@/app/(with-header)/(with-footer)/(home)/_containers/HomeMainScheduleContainer';
import {HomeRecruitmentContainer} from '@/app/(with-header)/(with-footer)/(home)/_containers/HomeRecruitmentContainer';
import {HomeBannerContainer} from '@/app/(with-header)/(with-footer)/(home)/_containers/HomeBannerContainer';
import {HomeMobileAttendanceContainer} from '@/app/(with-header)/(with-footer)/(home)/_mobile/_containers/HomeMobileAttendanceContainer';

export default function HomePage() {
  return (
    <div className='flex w-full flex-col gap-70'>
      <HomeBannerContainer />
      <HomeContentLayout>
        <HomeCoreValue />
        <HomeMainScheduleContainer />
        {/* 같은 사진 설정을 읽는 일정과 파트가 서로 다른 시점에 수화되지 않도록 한다. */}
        <HomePartSectionContainer />
        <HomeCotatoReviewContainer />
        <HomeRecruitmentContainer />
        <HomeMobileAttendanceContainer />
      </HomeContentLayout>
    </div>
  );
}
