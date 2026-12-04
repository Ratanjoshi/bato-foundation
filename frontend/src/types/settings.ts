export interface WebsiteSocial {
  social_title: string;
  social_url: string;
  fav_icon: string;
}

export interface WebsiteSettings {
  id: number;
  brand_name: string;
  email: string;
  primary_phone: string;
  secondary_phone: string;
  address: string;
  footer_desc: string;
  fav_icon: string;
  brandingImage: string;
  brandingFooterImage: string;
  google_analytics: string;
  createdAt?: string;
  updatedAt?: string;
  socials?: WebsiteSocial[];
}

export interface SettingsApiResponse {
  success: boolean;
  data: WebsiteSettings;
  errors?: unknown[];
  msg?: string;
}
