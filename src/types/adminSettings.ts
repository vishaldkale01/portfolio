import type {Settings} from './index';

export type PortfolioSettings = Settings;
export type SettingsPatch = { [K in 'homePage'|'contactPage'|'visibility'|'socialLinks']?: Partial<Settings[K]> };
export type AdminAccountSettings = {email:string;username:string;loginType:'password'|'otp'};
export type SettingsSection = 'profile'|'contact'|'social'|'visibility'|'appearance'|'account';
