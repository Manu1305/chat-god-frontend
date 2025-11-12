// sanatanaguru-inspired color palette and theme
export const colors = {
    // Primary sanatanaguru colors - Enhanced vibrant palette
    primary: '#FF6B35', // Vibrant saffron
    secondary: '#4A90E2', // Divine blue
    accent: '#F7931E', // Golden yellow
    tertiary: '#9C27B0', // Divine purple
    quaternary: '#00BCD4', // Spiritual cyan

    // Background colors - More dynamic
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    cardBackground: '#FFFFFF',
    cardBackgroundAlt: 'rgba(255, 255, 255, 0.95)',
    modalBackground: 'rgba(0, 0, 0, 0.5)',

    // Text colors
    text: '#2C3E50',
    textSecondary: '#7F8C8D',
    textLight: '#FFFFFF',
    placeholder: '#BDC3C7',

    // Status colors - More vibrant
    success: '#4CAF50',
    error: '#F44336',
    warning: '#FF9800',
    info: '#2196F3',

    // Chat colors
    userMessage: '#4A90E2',
    sanatanaguruMessage: '#FF6B35',
    systemMessage: '#95A5A6',

    // Gradient colors - Enhanced gradients
    gradientStart: '#FF6B35',
    gradientEnd: '#F7931E',
    gradientPurple: ['#667eea', '#764ba2'],
    gradientOrange: ['#FF8A80', '#FF6B35'],
    gradientBlue: ['#81C784', '#4A90E2'],
    gradientGold: ['#FFD54F', '#F7931E'],
    gradientRainbow: ['#FF6B35', '#F7931E', '#4A90E2', '#9C27B0'],

    // Border and divider
    border: '#E8E8E8',
    divider: '#ECF0F1',

    // sanatanaguru-specific colors - Enhanced
    lotus: '#FF69B4', // Bright lotus pink
    sacred: '#FFD700', // Sacred gold
    divine: '#9370DB', // Divine purple
    peace: '#87CEEB', // Sky blue
    spiritual: '#DDA0DD', // Plum
    wisdom: '#20B2AA', // Light sea green
    bliss: '#FF1493', // Deep pink
};

export const typography = {
    // Font families
    regular: 'System',
    medium: 'System',
    bold: 'System',

    // Font sizes
    sizes: {
        xs: 12,
        sm: 14,
        md: 16,
        lg: 18,
        xl: 20,
        xxl: 24,
        xxxl: 32,
        title: 28,
        header: 34,
    },

    // Line heights
    lineHeights: {
        tight: 1.2,
        normal: 1.5,
        relaxed: 1.8,
    },
};

export const spacing = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
    xxxl: 64,
};

export const borderRadius = {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    round: 50,
};

export const shadows = {
    small: {
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 1,
        },
        shadowOpacity: 0.18,
        shadowRadius: 1.0,
        elevation: 1,
    },
    medium: {
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.23,
        shadowRadius: 2.62,
        elevation: 4,
    },
    large: {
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

export const layout = {
    window: {
        width: '100%',
        height: '100%',
    },
    container: {
        paddingHorizontal: spacing.md,
    },
    header: {
        height: 60,
    },
    tabBar: {
        height: 80,
    },
};

export const theme = {
    colors,
    typography,
    spacing,
    borderRadius,
    shadows,
    layout,
};