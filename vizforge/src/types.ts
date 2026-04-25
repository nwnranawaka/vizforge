
export type BusinessNiche = 
  | 'Fashion/Swimwear' 
  | 'Jewelry' 
  | 'Cosmetics' 
  | 'Streetwear' 
  | 'Food & Bev' 
  | 'Home Decor' 
  | 'Sports/Fitness' 
  | 'Other';

export type BrandTone = 
  | 'Luxury' 
  | 'Premium' 
  | 'Aspirational' 
  | 'Playful/Trendy' 
  | 'Wellness/Clean' 
  | 'Streetwear/Urban';

export type PricePoint = 'luxury' | 'mid' | 'accessible';

export interface BusinessDNA {
  brandName: string;
  niche: BusinessNiche;
  targetMarket: string;
  brandTone: BrandTone;
  pricePoint: PricePoint;
  brandColors: string[];
  logoUrl?: string;
}

export type ModelCategory = 
  | 'Swimwear & Beach' 
  | 'Fashion & Editorial' 
  | 'Fitness & Sport' 
  | 'Luxury & High Fashion' 
  | 'Street & Urban' 
  | 'Wellness & Lifestyle';

export const MODEL_CATEGORIES: ModelCategory[] = [
  'Swimwear & Beach', 
  'Fashion & Editorial', 
  'Fitness & Sport', 
  'Luxury & High Fashion', 
  'Street & Urban', 
  'Wellness & Lifestyle'
];

export interface Model {
  id: string;
  name: string;
  imageUrl: string;
  thumbnailUrl?: string;
  tags: string[]; // Use array as in SQL
  category: ModelCategory;
  packName?: string;
  descriptor?: string; // Character Lock description
  isGlobal?: boolean;
  isActive: boolean;
}

export interface StylePreset {
  id: string;
  name: string;
  description: string;
  locations: string[];
  lighting: string;
  cameraSpec: string;
}

export interface ApiSettings {
  geminiKey: string;
  nanoBananaKey: string;
  outputQuality: '1K' | '2K' | '4K';
}

export interface VizForgeState {
  dna: BusinessDNA;
  models: Model[];
  presets: StylePreset[];
  api: ApiSettings;
  catalog: string[]; // Base64 product images for Catalog Mode
}

export interface GeneratedPrompt {
  id: string;
  productId: number;
  type: string;
  prompt: string;
  aspect_ratio: string;
  productImage: string;
  imageUrl?: string;
  status: 'idle' | 'generating' | 'completed' | 'error';
}

export const DEFAULT_PRESETS: StylePreset[] = [
  {
    id: 'editorial',
    name: 'Editorial',
    description: 'Cinematic, magazine-style high-fashion imagery.',
    locations: ['Minimalist architectural studio', 'Parisian balcony at sunset', 'Brutalist concrete gallery'],
    lighting: 'Dramatic side lighting with soft rim highlights',
    cameraSpec: 'Hasselblad H6D, 80mm f/2.8 lens'
  },
  {
    id: 'ecommerce',
    name: 'E-commerce',
    description: 'Clean, professional product focus for retail platforms.',
    locations: ['Clean white cyc wall', 'Soft grey limestone surface', 'Frosted glass environment'],
    lighting: 'Balanced 3-point studio lighting, high key',
    cameraSpec: 'Sony A7R V, 90mm Macro lens'
  },
  {
    id: 'social',
    name: 'Social Ads',
    description: 'High-energy, trendy content optimized for social engagement.',
    locations: ['Neon-lit urban street', 'Contemporary poolside lounge', 'Vibrant textured color backdrop'],
    lighting: 'Golden hour warmth or punchy artificial highlights',
    cameraSpec: 'Leica Q3, 28mm f/1.7 lens'
  }
];

export const NICHE_OPTIONS: BusinessNiche[] = [
  'Fashion/Swimwear', 'Jewelry', 'Cosmetics', 'Streetwear', 'Food & Bev', 'Home Decor', 'Sports/Fitness', 'Other'
];

export const TONE_OPTIONS: BrandTone[] = [
  'Luxury', 'Premium', 'Aspirational', 'Playful/Trendy', 'Wellness/Clean', 'Streetwear/Urban'
];
