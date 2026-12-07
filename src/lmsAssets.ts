import heroBannerImg from './assets/images/student_dash_hero_1796642647864.jpg';
import avatar1Img from './assets/images/student_avatar_1_1796642648083.jpg';
import avatar2Img from './assets/images/student_avatar_2_1796642648425.jpg';
import avatar3Img from './assets/images/student_avatar_3_1796642648083.jpg';
import avatar4Img from './assets/images/student_avatar_4_1796642647562.jpg';

export type AvatarId = 'av1' | 'av2' | 'av3' | 'av4';

export const STUDENT_HERO_IMAGE = heroBannerImg;

export const STUDENT_AVATARS: {
  id: AvatarId;
  labelAr: string;
  labelEn: string;
  src: string;
}[] = [
  { id: 'av1', labelAr: 'المستكشف الكيميائي', labelEn: 'Boy Explorer', src: avatar1Img },
  { id: 'av2', labelAr: 'باحثة المختبر', labelEn: 'Girl Scientist', src: avatar2Img },
  { id: 'av3', labelAr: 'عالم الجزيئات', labelEn: 'Molecule Wiz', src: avatar3Img },
  { id: 'av4', labelAr: 'بطلة التجارب', labelEn: 'Lab Star', src: avatar4Img },
];

export function getStudentAvatarSrc(avatarId?: string): string {
  return STUDENT_AVATARS.find(a => a.id === avatarId)?.src ?? avatar1Img;
}
