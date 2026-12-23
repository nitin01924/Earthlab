export type ModuleStatus = 'live' | 'planned';

export type ModuleCategory =
  | 'astronomy'
  | 'planetology'
  | 'atmosphere'
  | 'climate'
  | 'geography';

export interface EarthLabModule {
  id: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  description: string;
  status: ModuleStatus;
  category: ModuleCategory;
  route: string;
  estimatedRelease?: string;
  topics: string[];
  accentColor: string;
  iconName: 'sun' | 'globe' | 'cloud-rain' | 'layers' | 'compass' | 'orbit';
  featured?: boolean;
}
