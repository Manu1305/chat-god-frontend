import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    RefreshControl,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';
import { colors, typography, spacing, borderRadius, shadows } from '../../utils/theme';

const ConversationsScreen = ({ navigation }) => {
    const { user } = useAuth();
    const {
        conversations,
        isLoading,
        hasMoreConversations,
        loadConversations,
        deleteConversation,
        createConversation,
    } = useChat();

    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadInitialConversations();
    }, []);

    const loadInitialConversations = async () => {
        await loadConversations(true);
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await loadConversations(true);
        setRefreshing(false);
    };

    const loadMoreConversations = () => {
        if (!isLoading && hasMoreConversations) {
            loadConversations(false);
        }
    };

    const handleNewChat = async () => {
        try {
            const conversation = await createConversation('Chat with sanatanaguru', '🕉️ Namaste! I am sanatanaguru, here to guide you with wisdom and spiritual insights. How may I assist you today?');
            if (conversation) {
                navigation.navigate('Chat', {
                    conversationId: conversation._id,
                    title: conversation.title
                });
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to create new conversation. Please try again.');
        }
    };

    const handleGitaQuotes = () => {
        navigation.navigate('GitaQuotes');
    };

    const handleDeleteConversation = (conversationId, title) => {
        Alert.alert(
            'Delete Conversation',
            `Are you sure you want to delete "${title}"?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => deleteConversation(conversationId),
                },
            ]
        );
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) return 'Today';
        if (diffDays === 2) return 'Yesterday';
        if (diffDays <= 7) return `${diffDays - 1} days ago`;

        return date.toLocaleDateString();
    };

    const renderConversationItem = ({ item, index }) => {
        return (
            <TouchableOpacity
                style={styles.conversationItem}
                onPress={() =>
                    navigation.navigate('Chat', {
                        conversationId: item._id,
                        title: item.title,
                    })
                }
                activeOpacity={0.7}
            >
                <View style={styles.conversationContent}>
                    <View style={styles.conversationLeft}>
                        <View style={styles.avatarContainer}>
                            <Text style={styles.avatarEmoji}>🕉️</Text>
                        </View>
                        <View style={styles.conversationDetails}>
                            <Text style={styles.conversationTitle} numberOfLines={1}>
                                {item.title}
                            </Text>
                            {/* <Text style={styles.lastMessagePreview} numberOfLines={1}>
                                {item.messageCount} messages • Tap to continue
                            </Text> */}
                        </View>
                    </View>
                    <View style={styles.conversationRight}>
                        <Text style={styles.conversationDate}>
                            {formatDate(item.lastMessageAt)}
                        </Text>
                        <TouchableOpacity
                            style={styles.deleteButton}
                            onPress={() => handleDeleteConversation(item._id, item.title)}
                        >
                            <Ionicons name="trash-outline" size={18} color={colors.error} />
                        </TouchableOpacity>
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <LinearGradient
                colors={colors.gradientRainbow}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.welcomeCard}
            >
                <View style={styles.welcomeContent}>
                    <View style={styles.headerTop}>
                        <View style={styles.headerTitleContainer}>
                            <Text style={styles.welcomeEmoji}>🕉️</Text>
                            <Text style={styles.welcomeText}>sanatanaguru Chat</Text>
                        </View>
                        <TouchableOpacity
                            style={styles.newChatButton}
                            onPress={handleNewChat}
                            activeOpacity={0.8}
                        >
                            <Ionicons name="create-outline" size={24} color={colors.textLight} />
                        </TouchableOpacity>
                    </View>
                    <Text style={styles.welcomeSubtext}>
                        Divine wisdom and spiritual guidance
                    </Text>
                </View>
            </LinearGradient>
        </View>
    );

    const renderEmptyState = () => (
        <View style={styles.emptyState}>
            <Text style={styles.emptyStateIcon}>💬</Text>
            <Text style={styles.emptyStateTitle}>No conversations yet</Text>
            <Text style={styles.emptyStateText}>
                Start a conversation with sanatanaguru for spiritual guidance
            </Text>
            <TouchableOpacity style={styles.startButton} onPress={handleNewChat}>
                <LinearGradient
                    colors={[colors.secondary, colors.primary]}
                    style={styles.startButtonGradient}
                >
                    <Ionicons name="chatbubble" size={20} color={colors.textLight} />
                    <Text style={styles.startButtonText}>Start New Chat</Text>
                </LinearGradient>
            </TouchableOpacity>
        </View>
    );

    const renderFooter = () => {
        if (!isLoading || conversations.length === 0) return null;

        return (
            <View style={styles.loadingFooter}>
                <Text style={styles.loadingText}>Loading more conversations...</Text>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <FlatList
                data={conversations}
                keyExtractor={(item) => item._id}
                renderItem={renderConversationItem}
                ListHeaderComponent={renderHeader}
                ListEmptyComponent={!isLoading ? renderEmptyState : null}
                ListFooterComponent={renderFooter}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={[colors.primary]}
                        tintColor={colors.primary}
                    />
                }
                onEndReached={loadMoreConversations}
                onEndReachedThreshold={0.1}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={conversations.length === 0 ? styles.emptyContainer : null}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    emptyContainer: {
        flexGrow: 1,
    },
    header: {
        padding: spacing.lg,
        paddingBottom: spacing.md,
    },
    welcomeCard: {
        padding: spacing.lg,
        borderRadius: borderRadius.lg,
        ...shadows.medium,
    },
    welcomeText: {
        fontSize: typography.sizes.xl,
        fontWeight: 'bold',
        color: colors.textLight,
    },
    welcomeSubtext: {
        fontSize: typography.sizes.md,
        color: colors.textLight,
        opacity: 0.9,
    },
    gitaQuotesButton: {
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
        marginTop: spacing.md,
    },
    gitaQuotesGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.lg,
    },
    gitaQuotesText: {
        flex: 1,
        fontSize: typography.sizes.lg,
        fontWeight: '600',
        color: colors.textLight,
        marginLeft: spacing.md,
    },
    conversationItem: {
        backgroundColor: colors.cardBackground,
        marginHorizontal: spacing.lg,
        marginBottom: spacing.xs,
        borderRadius: borderRadius.sm,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    conversationContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: spacing.md,
    },
    conversationLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    avatarContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing.md,
    },
    avatarEmoji: {
        fontSize: 20,
    },
    conversationDetails: {
        flex: 1,
    },
    conversationRight: {
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        height: 50,
    },
    lastMessagePreview: {
        fontSize: typography.sizes.sm,
        color: colors.textSecondary,
        marginTop: 2,
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    headerTitleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    welcomeEmoji: {
        fontSize: 24,
        marginRight: spacing.sm,
    },
    newChatButton: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 20,
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.3)',
    },
    conversationHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: spacing.sm,
    },
    conversationTitle: {
        flex: 1,
        fontSize: typography.sizes.lg,
        fontWeight: '600',
        color: colors.text,
        marginRight: spacing.sm,
    },
    conversationDate: {
        fontSize: typography.sizes.sm,
        color: colors.textSecondary,
    },
    conversationDetails: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    messageCount: {
        fontSize: typography.sizes.sm,
        color: colors.textSecondary,
    },
    deleteButton: {
        padding: spacing.xs,
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: spacing.xl,
    },
    emptyStateIcon: {
        fontSize: 80,
        marginBottom: spacing.lg,
    },
    emptyStateTitle: {
        fontSize: typography.sizes.xl,
        fontWeight: 'bold',
        color: colors.text,
        marginBottom: spacing.sm,
        textAlign: 'center',
    },
    emptyStateText: {
        fontSize: typography.sizes.md,
        color: colors.textSecondary,
        textAlign: 'center',
        lineHeight: typography.lineHeights.relaxed * typography.sizes.md,
        marginBottom: spacing.xl,
    },
    startButton: {
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
    },
    startButtonGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.lg,
    },
    startButtonText: {
        color: colors.textLight,
        fontSize: typography.sizes.lg,
        fontWeight: 'bold',
        marginLeft: spacing.sm,
    },
    loadingFooter: {
        padding: spacing.lg,
        alignItems: 'center',
    },
    loadingText: {
        color: colors.textSecondary,
        fontSize: typography.sizes.sm,
    },
});

export default ConversationsScreen;