import type { Settings } from './index';

export type HeroCopy = Pick<Settings['homePage'], 'title' | 'subtitle' | 'description'>;

export interface SocialProfile {
  label: string;
  href: string;
}
