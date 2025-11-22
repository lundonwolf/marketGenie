
export enum Condition {
  NEW = 'New',
  LIKE_NEW = 'Like New',
  VERY_GOOD = 'Very Good',
  GOOD = 'Good',
  FAIR = 'Fair',
  FOR_PARTS = 'For Parts/Not Working'
}

export interface PriceSuggestion {
  amount: number;
  currency: string;
  min: number;
  max: number;
  justification: string;
}

export interface ListingData {
  title: string;
  description: string;
  category: string;
  condition: Condition;
  price: PriceSuggestion;
  attributes: Record<string, string>;
  missingInfo: string[];
  keywords: string[];
}

export interface GenerationStatus {
  isGenerating: boolean;
  step: 'idle' | 'uploading' | 'analyzing' | 'complete' | 'error';
  message?: string;
}

export type Marketplace = 'ebay' | 'facebook' | 'poshmark' | 'mercari';

export interface UserSettings {
  ebayApiKey: string;
  ebayUserToken: string; // Added for OAuth User Token
  isSandbox: boolean; // Added for environment toggling
  facebookApiKey: string;
  defaultCurrency: string;
}

export type ViewState = 'generator' | 'settings';
