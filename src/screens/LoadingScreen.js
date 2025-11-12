import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, typography, spacing } from '../utils/theme';

const LoadingScreen = () => {
    return (
        <LinearGradient
            colors={[colors.gradientStart, colors.gradientEnd]}
            style={styles.container}
        >
            <Text style={styles.logo}>🕉️</Text>
            <Text style={styles.title}>SanatanaGuru</Text>

            {/* Animated Loading GIF */}
            <Image
                source={{ uri: 'https://i.pinimg.com/originals/32/70/a0/3270a0ea4f33c3293ffbea976561a349.gif' }}
                style={styles.loadingGif}
                resizeMode="contain"
            />

            <Text style={styles.subtitle}>Connecting to Divine Wisdom...</Text>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    logo: {
        fontSize: 80,
        marginBottom: spacing.lg,
    },
    title: {
        fontSize: typography.sizes.header,
        fontWeight: 'bold',
        color: colors.textLight,
        marginBottom: spacing.xl,
    },
    loadingGif: {
        width: 120,
        height: 120,
        marginBottom: spacing.xl,
    },
    subtitle: {
        fontSize: typography.sizes.lg,
        color: colors.textLight,
        opacity: 0.9,
    },
});

export default LoadingScreen;