import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';

// Kenya-inspired color palette
const colors = {
  // Primary colors (inspired by Kenyan flag)
  primary: '#006B3C', // Kenya green
  onPrimary: '#FFFFFF',
  primaryContainer: '#7FD4A0',
  onPrimaryContainer: '#002110',

  // Secondary colors
  secondary: '#DC143C', // Kenya red
  onSecondary: '#FFFFFF',
  secondaryContainer: '#FFDAD6',
  onSecondaryContainer: '#410002',

  // Tertiary colors (inspired by Kenyan sunset)
  tertiary: '#FF8C00', // Orange
  onTertiary: '#FFFFFF',
  tertiaryContainer: '#FFDCC0',
  onTertiaryContainer: '#2B1700',

  // Error colors
  error: '#BA1A1A',
  onError: '#FFFFFF',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#410002',

  // Background colors
  background: '#FDFCFF',
  onBackground: '#1A1C18',
  surface: '#FDFCFF',
  onSurface: '#1A1C18',
  surfaceVariant: '#DDE5DA',
  onSurfaceVariant: '#414941',

  // Outline colors
  outline: '#717971',
  outlineVariant: '#C1C9BE',

  // Other colors
  shadow: '#000000',
  scrim: '#000000',
  inverseSurface: '#2F312D',
  inverseOnSurface: '#F1F1EB',
  inversePrimary: '#63D788',

  // Custom colors for business app
  success: '#4CAF50',
  warning: '#FF9800',
  info: '#2196F3',
  
  // M-Pesa green
  mpesa: '#00A651',
  
  // Cash colors
  cash: '#795548',
  
  // Credit colors
  credit: '#F44336',
};

export const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    ...colors,
  },
  fonts: {
    ...MD3LightTheme.fonts,
    // You can customize fonts here for Swahili/local preferences
  },
};

export const darkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    // Dark theme variants of the colors above
    primary: '#63D788',
    onPrimary: '#003919',
    primaryContainer: '#005227',
    onPrimaryContainer: '#7FD4A0',
    
    secondary: '#FFB4AB',
    onSecondary: '#690005',
    secondaryContainer: '#93000A',
    onSecondaryContainer: '#FFDAD6',
    
    background: '#101410',
    onBackground: '#E2E3DD',
    surface: '#101410',
    onSurface: '#E2E3DD',
    
    // Keep custom colors
    success: '#4CAF50',
    warning: '#FF9800',
    info: '#2196F3',
    mpesa: '#00A651',
    cash: '#795548',
    credit: '#F44336',
  },
};

// Common spacing values
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

// Common border radius values
export const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  round: 50,
};

// Typography scale
export const typography = {
  h1: {
    fontSize: 32,
    fontWeight: 'bold' as const,
    lineHeight: 40,
  },
  h2: {
    fontSize: 28,
    fontWeight: 'bold' as const,
    lineHeight: 36,
  },
  h3: {
    fontSize: 24,
    fontWeight: '600' as const,
    lineHeight: 32,
  },
  h4: {
    fontSize: 20,
    fontWeight: '600' as const,
    lineHeight: 28,
  },
  body1: {
    fontSize: 16,
    fontWeight: 'normal' as const,
    lineHeight: 24,
  },
  body2: {
    fontSize: 14,
    fontWeight: 'normal' as const,
    lineHeight: 20,
  },
  caption: {
    fontSize: 12,
    fontWeight: 'normal' as const,
    lineHeight: 16,
  },
  button: {
    fontSize: 14,
    fontWeight: '600' as const,
    lineHeight: 20,
  },
};

// Shadow styles
export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.18,
    shadowRadius: 1.0,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.23,
    shadowRadius: 2.62,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.30,
    shadowRadius: 4.65,
    elevation: 8,
  },
};

