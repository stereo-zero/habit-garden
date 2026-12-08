// Habit Garden Visual Design System (Blueprint Section 6 + Cozy Dark Forest Mode)

export const BRAND_COLORS = {
  darkForest: '#244B36',
  sageGreen: '#8FAF91',
  lightGreen: '#DCEBDD',
  cream: '#F8F5E9',
  softBrown: '#A98467',
};

export const LIGHT_THEME = {
  mode: 'light',
  bg: '#F8F5E9',            // Cream - Main background
  bgElevated: '#FFFFFF',    // Crisp elevated card surface
  bgSoft: '#DCEBDD',        // Light Green - Soft card backgrounds and highlights
  bgSubtle: '#EFECE0',      // Warm stone subtle background
  sidebarBg: '#1E3F2D',     // Deep forest sidebar on desktop web
  sidebarText: '#F8F5E9',
  sidebarMuted: '#A8C4AE',
  sidebarActiveBg: '#2F5E45',
  primary: '#244B36',       // Dark Forest - Headings, primary buttons and navigation
  primaryHover: '#1B3A29',
  primaryText: '#F8F5E9',
  secondary: '#8FAF91',     // Sage Green - Secondary accents and progress indicators
  accentBrown: '#A98467',   // Soft Brown - Soil, wood and warm details
  accentGold: '#D99B26',    // Sunlight / XP / Streak warm gold
  accentGoldSoft: '#FDF3DC',
  accentCoral: '#C96A50',
  text: '#1D3528',
  textSecondary: '#4E6858',
  textMuted: '#768C7E',
  border: '#DFDDD0',
  borderStrong: '#C5D5C6',
  success: '#2E7D4F',
  successSoft: '#DCEBDD',
  danger: '#B84A39',
  dangerSoft: '#FBEAE7',
  shadowColor: '#244B36',
};

export const DARK_THEME = {
  mode: 'dark',
  bg: '#111D16',            // Deep moonlit moss
  bgElevated: '#192A20',    // Elevated forest card
  bgSoft: '#22392C',        // Soft mossy highlight
  bgSubtle: '#15241B',
  sidebarBg: '#0C1610',
  sidebarText: '#EDF5EE',
  sidebarMuted: '#88A690',
  sidebarActiveBg: '#223D2E',
  primary: '#8FAF91',       // Luminous sage for primary actions on dark
  primaryHover: '#A3C2A5',
  primaryText: '#102016',
  secondary: '#5B8767',
  accentBrown: '#C29B7C',
  accentGold: '#F0B849',
  accentGoldSoft: '#2F2918',
  accentCoral: '#E07D63',
  text: '#EDF5EE',
  textSecondary: '#B3C9B8',
  textMuted: '#789480',
  border: '#273D2F',
  borderStrong: '#385743',
  success: '#5CC482',
  successSoft: '#1E3828',
  danger: '#E06C5A',
  dangerSoft: '#361E1B',
  shadowColor: '#000000',
};

export const CATEGORY_META = {
  Health: { label: 'Health', color: '#2E7D5B', softBg: '#E0F2E9', icon: 'Heart' },
  Fitness: { label: 'Fitness', color: '#C46D3B', softBg: '#FCECE2', icon: 'Dumbbell' },
  Learning: { label: 'Learning', color: '#3B6E8C', softBg: '#E1EEF6', icon: 'Brain' },
  Reading: { label: 'Reading', color: '#7D5A3C', softBg: '#F4EAE0', icon: 'BookOpen' },
  Mindfulness: { label: 'Mindfulness', color: '#6A5B8E', softBg: '#ECE8F6', icon: 'Sparkles' },
  Personal: { label: 'Personal', color: '#4F7756', softBg: '#E4EFE5', icon: 'Sun' },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const RADIUS = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 26,
  pill: 999,
};
