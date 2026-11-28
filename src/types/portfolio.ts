export type Language = 'uz' | 'en';

export type SkillCategory =
  | 'Frontend Development'
  | 'Backend Development'
  | 'UI/UX Design'
  | 'Creative Development'
  | 'AI & Automation'
  | 'Digital Technologies';

export interface LanguageProficiency {
  id: string;
  nameUz: string;
  nameEn: string;
  levelUz: string;
  levelEn: string;
}

export interface ProfileData {
  fullName: string;
  titleUz: string;
  titleEn: string;
  bioUz: string;
  bioEn: string;
  photoUrl: string;
  locationUz: string;
  locationEn: string;
  availabilityUz: string;
  availabilityEn: string;
  experienceYears: number;
  projectsCompleted: number;
  clientSatisfaction: number;
  languages: LanguageProficiency[];
}

export interface HeroData {
  heading: string;
  subtitle: string;
  descriptionUz: string;
  descriptionEn: string;
  primaryCtaUz: string;
  primaryCtaEn: string;
  secondaryCtaUz: string;
  secondaryCtaEn: string;
  kickerUz: string;
  kickerEn: string;
}

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  level: number;
  icon: string;
  descriptionUz: string;
  descriptionEn: string;
}

export interface ProjectItem {
  id: string;
  titleUz: string;
  titleEn: string;
  descriptionUz: string;
  descriptionEn: string;
  category: string;
  techStack: string[];
  imageUrl: string;
  galleryImages: string[];
  liveUrl: string;
  githubUrl: string;
  featured: boolean;
  year: string;
  order: number;
}

export interface ExperienceItem {
  id: string;
  type: 'experience' | 'education';
  roleUz: string;
  roleEn: string;
  organization: string;
  period: string;
  location: string;
  descriptionUz: string;
  descriptionEn: string;
}

export interface AchievementItem {
  id: string;
  titleUz: string;
  titleEn: string;
  issuer: string;
  year: string;
  descriptionUz: string;
  descriptionEn: string;
}

export interface ContactInfo {
  name: string;
  phone: string;
  email: string;
  telegramHandle: string;
  telegramUrl: string;
  instagramHandle: string;
  instagramUrl: string;
  githubUrl: string;
  linkedinUrl: string;
  locationUz: string;
  locationEn: string;
}

export interface ThemeSettings {
  bgPrimary: string;
  bgSurface: string;
  bgElevated: string;
  accentBronze: string;
  accentGold: string;
  accentGoldLight: string;
  textSecondary: string;
  textPrimary: string;
  borderRadius: 'sharp' | 'classic' | 'soft';
}

export type SectionKey = 'hero' | 'about' | 'skills' | 'projects' | 'experience' | 'contact';

export interface HomepageSectionConfig {
  id: string;
  key: SectionKey;
  labelUz: string;
  labelEn: string;
  visible: boolean;
  order: number;
}

export interface AnimationSettings {
  enabled: boolean;
  intensity: 'subtle' | 'cinematic' | 'high';
  smoothScroll: boolean;
  customCursor: boolean;
  particlesEnabled: boolean;
  preloaderEnabled: boolean;
  respectReducedMotion: boolean;
}

export interface WebsiteTexts {
  aboutKickerUz: string;
  aboutKickerEn: string;
  aboutHeadingUz: string;
  aboutHeadingEn: string;
  skillsKickerUz: string;
  skillsKickerEn: string;
  skillsHeadingUz: string;
  skillsHeadingEn: string;
  projectsKickerUz: string;
  projectsKickerEn: string;
  projectsHeadingUz: string;
  projectsHeadingEn: string;
  experienceKickerUz: string;
  experienceKickerEn: string;
  experienceHeadingUz: string;
  experienceHeadingEn: string;
  contactKickerUz: string;
  contactKickerEn: string;
  contactHeadingUz: string;
  contactHeadingEn: string;
  footerTagline: string;
  footerCopyright: string;
}

export interface SeoSettings {
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  canonicalUrl: string;
}

export interface SiteSettings {
  defaultLanguage: Language;
  maintenanceMode: boolean;
  maintenanceMessageUz: string;
  maintenanceMessageEn: string;
  analyticsTracking: boolean;
}

export interface PortfolioCMS {
  profile: ProfileData;
  hero: HeroData;
  skills: SkillItem[];
  projects: ProjectItem[];
  experience: ExperienceItem[];
  achievements: AchievementItem[];
  contactInfo: ContactInfo;
  theme: ThemeSettings;
  sections: HomepageSectionConfig[];
  animations: AnimationSettings;
  texts: WebsiteTexts;
  seo: SeoSettings;
  siteSettings: SiteSettings;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'archived';
  telegramSent: boolean;
  telegramError?: string;
  createdAt: string;
}

export interface AnalyticsData {
  totalViews: number;
  uniqueVisitors: number;
  projectClicks: Record<string, number>;
  dailyViews: { date: string; views: number }[];
  recentEvents: { id: string; type: string; label: string; timestamp: string }[];
}

export interface TelegramPublicStatus {
  hasToken: boolean;
  maskedToken: string;
  chatId: string;
  connected: boolean;
  notifyOnContact: boolean;
  notifyOnBooking: boolean;
  lastTestedAt: string | null;
  lastTestSuccess: boolean | null;
  lastTestMessage: string | null;
  envConfigured: boolean;
}

export interface AdminDashboardPayload {
  cms: PortfolioCMS;
  submissions: ContactSubmission[];
  analytics: AnalyticsData;
  telegram: TelegramPublicStatus;
}
