import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Share,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, typography, spacing, borderRadius, shadows } from '../utils/theme';
import { gitaAPI } from '../services/api';

const GitaQuotesScreen = ({ navigation }) => {
    const [currentQuote, setCurrentQuote] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [quotaInfo, setQuotaInfo] = useState(null);

    useEffect(() => {
        loadDailyQuote();
    }, []);

    const loadDailyQuote = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await gitaAPI.getDailyQuote();
            if (response.success) {
                setCurrentQuote(response.data.quote);
                setQuotaInfo(response.data.quota);
            } else {
                throw new Error(response.message || 'Failed to load daily quote');
            }
        } catch (error) {
            console.error('Error loading daily quote:', error);
            setError('Failed to load daily wisdom. Please check your connection.');
            // Show error alert
            Alert.alert(
                'Connection Error',
                'Unable to load today\'s wisdom. Please check your internet connection and try again.',
                [
                    { text: 'Retry', onPress: loadDailyQuote },
                    { text: 'Cancel', style: 'cancel' }
                ]
            );
        } finally {
            setLoading(false);
        }
    };

    const getNewQuote = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await gitaAPI.getRandomQuote();
            if (response.success) {
                setCurrentQuote(response.data.quote);
                setQuotaInfo(response.data.quota);
            } else {
                throw new Error(response.message || 'Failed to load new quote');
            }
        } catch (error) {
            console.error('Error loading random quote:', error);
            setError('Failed to load new wisdom. Please try again.');
            Alert.alert(
                'Error',
                'Unable to load new wisdom. Please try again.',
                [{ text: 'OK' }]
            );
        } finally {
            setLoading(false);
        }
    }; const shareQuote = async () => {
        if (!currentQuote) return;

        const message = `📿 Daily Gita Wisdom 📿

${currentQuote.sanskrit}

"${currentQuote.english}"

- ${currentQuote.verse}

Shared from SanatanaGuru 🕉️`;

        try {
            await Share.share({
                message: message,
            });
        } catch (error) {
            console.error('Error sharing quote:', error);
        }
    };

    if (loading) {
        return (
            <LinearGradient
                colors={[colors.gradientStart, colors.gradientEnd]}
                style={styles.loadingContainer}
            >
                <Text style={styles.loadingText}>Loading divine wisdom...</Text>
                <View style={styles.loadingIcon}>
                    <Text style={styles.loadingEmoji}>🕉️</Text>
                </View>
            </LinearGradient>
        );
    }

    if (error && !currentQuote) {
        return (
            <LinearGradient
                colors={[colors.gradientStart, colors.gradientEnd]}
                style={styles.loadingContainer}
            >
                <Text style={styles.errorIcon}>⚠️</Text>
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity style={styles.retryButton} onPress={loadDailyQuote}>
                    <LinearGradient
                        colors={[colors.secondary, colors.primary]}
                        style={styles.retryButtonGradient}
                    >
                        <Text style={styles.retryButtonText}>Retry</Text>
                    </LinearGradient>
                </TouchableOpacity>
            </LinearGradient>
        );
    }

    return (
        <LinearGradient
            colors={[colors.gradientStart, colors.gradientEnd]}
            style={styles.container}
        >
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => navigation.goBack()}
                    >
                        <Ionicons name="arrow-back" size={24} color={colors.textLight} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Daily Gita Wisdom</Text>
                    <TouchableOpacity
                        style={styles.shareButton}
                        onPress={shareQuote}
                    >
                        <Ionicons name="share-outline" size={24} color={colors.textLight} />
                    </TouchableOpacity>
                </View>

                {/* Quote Card */}
                {currentQuote && (
                    <View style={styles.quoteCard}>
                        <Text style={styles.dateText}>
                            {new Date().toLocaleDateString('en-US', {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                            })}
                        </Text>

                        <Text style={styles.verseReference}>{currentQuote.verse}</Text>

                        <View style={styles.divider} />

                        <Text style={styles.sanskritText}>{currentQuote.sanskrit}</Text>

                        <Text style={styles.englishText}>"{currentQuote.english}"</Text>

                        <View style={styles.meaningContainer}>
                            <Text style={styles.meaningLabel}>💡 Essence:</Text>
                            <Text style={styles.meaningText}>{currentQuote.meaning}</Text>
                        </View>
                    </View>
                )}

                {/* Quota Display */}
                {quotaInfo && (
                    <View style={styles.quotaContainer}>
                        <View style={styles.quotaHeader}>
                            <Ionicons
                                name="calendar-outline"
                                size={16}
                                color={colors.accent}
                                style={styles.quotaIcon}
                            />
                            <Text style={styles.quotaText}>
                                {quotaInfo.remaining} quotes remaining today
                            </Text>
                        </View>
                        <Text style={styles.quotaSubtext}>
                            Daily limit: {quotaInfo.limit} • Resets at midnight
                        </Text>
                        {quotaInfo.remaining === 0 && (
                            <Text style={styles.quotaWarning}>
                                🌙 Come back tomorrow for more wisdom
                            </Text>
                        )}
                    </View>
                )}

                {/* Action Buttons */}
                <View style={styles.actionContainer}>
                    <TouchableOpacity
                        style={[
                            styles.actionButton,
                            quotaInfo && quotaInfo.remaining === 0 && styles.disabledButton
                        ]}
                        onPress={getNewQuote}
                        disabled={quotaInfo && quotaInfo.remaining === 0}
                    >
                        <LinearGradient
                            colors={quotaInfo && quotaInfo.remaining === 0
                                ? ['#666', '#444']
                                : [colors.secondary, colors.primary]
                            }
                            style={styles.actionButtonGradient}
                        >
                            <Ionicons
                                name="refresh"
                                size={20}
                                color={quotaInfo && quotaInfo.remaining === 0
                                    ? '#999'
                                    : colors.textLight
                                }
                            />
                            <Text style={[
                                styles.actionButtonText,
                                quotaInfo && quotaInfo.remaining === 0 && styles.disabledButtonText
                            ]}>
                                {quotaInfo && quotaInfo.remaining === 0 ? 'Limit Reached' : 'New Quote'}
                            </Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>

                {/* Footer */}
                <View style={styles.footer}>
                    <Text style={styles.footerText}>
                        "The Bhagavad Gita is a source of eternal wisdom that guides us through life's journey"
                    </Text>
                    <Text style={styles.footerIcon}>🕉️</Text>
                </View>
            </ScrollView>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: spacing.lg,
    },
    loadingText: {
        fontSize: typography.sizes.lg,
        color: colors.textLight,
        fontStyle: 'italic',
        textAlign: 'center',
        marginBottom: spacing.lg,
    },
    loadingIcon: {
        marginTop: spacing.md,
    },
    loadingEmoji: {
        fontSize: 40,
        opacity: 0.8,
    },
    errorIcon: {
        fontSize: 50,
        marginBottom: spacing.lg,
    },
    errorText: {
        fontSize: typography.sizes.md,
        color: colors.textLight,
        textAlign: 'center',
        marginBottom: spacing.xl,
        opacity: 0.9,
    },
    retryButton: {
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
    },
    retryButtonGradient: {
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.xl,
        alignItems: 'center',
    },
    retryButtonText: {
        color: colors.textLight,
        fontSize: typography.sizes.md,
        fontWeight: 'bold',
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        paddingBottom: spacing.xl,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.xl,
        paddingBottom: spacing.lg,
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: typography.sizes.xl,
        fontWeight: 'bold',
        color: colors.textLight,
    },
    shareButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    quoteCard: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        marginHorizontal: spacing.lg,
        borderRadius: borderRadius.xl,
        padding: spacing.xl,
        ...shadows.large,
    },
    dateText: {
        fontSize: typography.sizes.sm,
        color: colors.textSecondary,
        textAlign: 'center',
        marginBottom: spacing.md,
        fontWeight: '500',
    },
    verseReference: {
        fontSize: typography.sizes.md,
        color: colors.primary,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: spacing.lg,
    },
    divider: {
        height: 1,
        backgroundColor: colors.border,
        marginVertical: spacing.md,
        opacity: 0.3,
    },
    sanskritText: {
        fontSize: typography.sizes.lg,
        color: colors.text,
        textAlign: 'center',
        fontFamily: 'serif',
        fontWeight: '600',
        marginBottom: spacing.xl,
        lineHeight: typography.lineHeights.relaxed * typography.sizes.lg,
    },
    englishText: {
        fontSize: typography.sizes.md,
        color: colors.text,
        textAlign: 'left',
        lineHeight: typography.lineHeights.relaxed * typography.sizes.md,
        marginBottom: spacing.xl,
        fontStyle: 'italic',
    },
    meaningContainer: {
        backgroundColor: 'rgba(255, 193, 7, 0.1)',
        borderRadius: borderRadius.md,
        padding: spacing.md,
        borderLeftWidth: 4,
        borderLeftColor: colors.primary,
    },
    meaningLabel: {
        fontSize: typography.sizes.sm,
        color: colors.primary,
        fontWeight: 'bold',
        marginBottom: spacing.xs,
    },
    meaningText: {
        fontSize: typography.sizes.md,
        color: colors.text,
        lineHeight: typography.lineHeights.relaxed * typography.sizes.md,
    },
    actionContainer: {
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.xl,
    },
    actionButton: {
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
        ...shadows.medium,
    },
    actionButtonGradient: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.lg,
    },
    actionButtonText: {
        color: colors.textLight,
        fontSize: typography.sizes.lg,
        fontWeight: 'bold',
        marginLeft: spacing.sm,
    },
    footer: {
        alignItems: 'center',
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.xl,
    },
    footerText: {
        fontSize: typography.sizes.sm,
        color: colors.textLight,
        textAlign: 'center',
        opacity: 0.8,
        fontStyle: 'italic',
        marginBottom: spacing.sm,
    },
    footerIcon: {
        fontSize: 24,
        opacity: 0.6,
    },
    // Quota display styles
    quotaContainer: {
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        marginHorizontal: spacing.lg,
        marginTop: spacing.lg,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        ...shadows.light,
        borderLeftWidth: 4,
        borderLeftColor: colors.accent,
    },
    quotaHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing.xs,
    },
    quotaIcon: {
        marginRight: spacing.xs,
    },
    quotaText: {
        fontSize: typography.sizes.md,
        color: colors.text,
        fontWeight: '600',
    },
    quotaSubtext: {
        fontSize: typography.sizes.sm,
        color: colors.textSecondary,
        opacity: 0.8,
    },
    quotaWarning: {
        fontSize: typography.sizes.sm,
        color: colors.primary,
        textAlign: 'center',
        fontStyle: 'italic',
        marginTop: spacing.xs,
        fontWeight: '500',
    },
    // Disabled button styles
    disabledButton: {
        opacity: 0.6,
    },
    disabledButtonText: {
        color: '#999',
    },
});

export default GitaQuotesScreen;