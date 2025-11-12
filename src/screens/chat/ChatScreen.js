import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    FlatList,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useChat } from '../../context/ChatContext';
import { colors, typography, spacing, borderRadius, shadows } from '../../utils/theme';

const ChatScreen = ({ route, navigation }) => {
    // Handle both direct navigation and nested navigation from other tabs
    const { conversationId: directConversationId, title: directTitle, ...otherParams } = route.params || {};
    const conversationId = directConversationId || otherParams.conversationId;
    const title = directTitle || otherParams.title || 'Chat with sanatanaguru';

    const [inputText, setInputText] = useState('');
    const [inputHeight, setInputHeight] = useState(40);
    const flatListRef = useRef(null);

    // Debug logging
    console.log('ChatScreen params:', route.params);
    console.log('Extracted conversationId:', conversationId);
    console.log('Extracted title:', title);

    const {
        currentConversation,
        messages,
        isLoadingMessages,
        isSendingMessage,
        loadConversation,
        sendMessage,
        updateConversationTitle,
    } = useChat();

    useEffect(() => {
        if (conversationId) {
            console.log('Loading conversation:', conversationId);
            loadConversation(conversationId);
        } else {
            console.error('No conversationId provided to ChatScreen');
        }
    }, [conversationId]);

    useEffect(() => {
        // Auto-scroll to bottom when new messages arrive
        if (messages.length > 0 && flatListRef.current) {
            setTimeout(() => {
                flatListRef.current?.scrollToEnd({ animated: true });
            }, 100);
        }
    }, [messages]);

    const handleSendMessage = async () => {
        if (!inputText.trim() || isSendingMessage || !conversationId) {
            if (!conversationId) {
                console.error('Cannot send message: no conversationId');
                Alert.alert('Error', 'Conversation not properly loaded. Please go back and try again.');
            }
            return;
        }

        const messageText = inputText.trim();
        setInputText('');
        setInputHeight(40);

        console.log('Sending message to conversation:', conversationId);
        await sendMessage(conversationId, messageText);
    };

    const handleEditTitle = () => {
        Alert.prompt(
            'Edit Conversation Title',
            'Enter a new title for this conversation:',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Save',
                    onPress: async (newTitle) => {
                        if (newTitle && newTitle.trim()) {
                            const result = await updateConversationTitle(conversationId, newTitle.trim());
                            if (result.success) {
                                navigation.setOptions({ title: newTitle.trim() });
                            }
                        }
                    },
                },
            ],
            'plain-text',
            currentConversation?.title || title
        );
    };

    const formatMessageTime = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const renderMessage = ({ item, index }) => {
        const isUser = item.role === 'user';
        const issanatanaguru = item.role === 'sanatanaguru';
        const isSystem = item.role === 'system';

        // Show timestamp for first message or if more than 5 minutes apart
        const showTime = index === 0 ||
            (messages[index - 1] &&
                new Date(item.createdAt) - new Date(messages[index - 1].createdAt) > 300000);

        return (
            <View style={styles.messageContainer}>
                {showTime && (
                    <Text style={styles.messageTime}>
                        {formatMessageTime(item.createdAt)}
                    </Text>
                )}

                <View
                    style={[
                        styles.messageBubble,
                        isUser && styles.userBubble,
                        issanatanaguru && styles.sanatanaguruBubble,
                        isSystem && styles.systemBubble,
                    ]}
                >
                    {issanatanaguru && (
                        <View style={styles.sanatanaguruHeader}>
                            <Text style={styles.sanatanaguruName}>🕉️ sanatanaguru</Text>
                        </View>
                    )}

                    <Text
                        style={[
                            styles.messageText,
                            isUser && styles.userText,
                            issanatanaguru && styles.sanatanaguruText,
                            isSystem && styles.systemText,
                        ]}
                    >
                        {item.content}
                    </Text>

                    {item.isTemp && (
                        <Text style={styles.sendingIndicator}>Sending...</Text>
                    )}
                </View>
            </View>
        );
    };

    const renderTypingIndicator = () => {
        if (!isSendingMessage) return null;

        return (
            <View style={styles.typingContainer}>
                <View style={styles.typingBubble}>
                    <Text style={styles.typingText}>🕉️ sanatanaguru is responding...</Text>
                    <View style={styles.typingDots}>
                        <View style={[styles.dot, styles.dot1]} />
                        <View style={[styles.dot, styles.dot2]} />
                        <View style={[styles.dot, styles.dot3]} />
                    </View>
                </View>
            </View>
        );
    };

    const renderEmptyState = () => (
        <View style={styles.emptyState}>
            <Text style={styles.emptyStateIcon}>🙏</Text>
            <Text style={styles.emptyStateTitle}>Begin Your Dialogue</Text>
            <Text style={styles.emptyStateText}>
                Share your thoughts, questions, or seek guidance from sanatanaguru's divine wisdom
            </Text>
        </View>
    );

    if (isLoadingMessages) {
        return (
            <View style={styles.loadingContainer}>
                <Text style={styles.loadingIcon}>🕉️</Text>
                <Text style={styles.loadingText}>Loading conversation...</Text>
            </View>
        );
    }

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        >
            {/* Chat Header */}
            <View style={styles.chatHeader}>
                <TouchableOpacity onPress={handleEditTitle} style={styles.editTitleButton}>
                    <Ionicons name="create-outline" size={20} color={colors.textLight} />
                    <Text style={styles.editTitleText}>Edit Title</Text>
                </TouchableOpacity>
            </View>

            {/* Messages List */}
            <FlatList
                ref={flatListRef}
                data={messages}
                keyExtractor={(item, index) => item._id || index.toString()}
                renderItem={renderMessage}
                ListEmptyComponent={renderEmptyState}
                ListFooterComponent={renderTypingIndicator}
                style={styles.messagesList}
                contentContainerStyle={messages.length === 0 ? styles.emptyContainer : styles.messagesContent}
                showsVerticalScrollIndicator={false}
            />

            {/* Input Area */}
            <View style={styles.inputContainer}>
                <View style={styles.inputWrapper}>
                    <TextInput
                        style={[styles.textInput, { height: Math.max(40, inputHeight) }]}
                        placeholder="Ask sanatanaguru for guidance..."
                        placeholderTextColor={colors.placeholder}
                        value={inputText}
                        onChangeText={setInputText}
                        onContentSizeChange={(event) => {
                            setInputHeight(event.nativeEvent.contentSize.height);
                        }}
                        multiline
                        maxLength={2000}
                        editable={!isSendingMessage}
                    />
                    <TouchableOpacity
                        style={[
                            styles.sendButton,
                            (!inputText.trim() || isSendingMessage) && styles.sendButtonDisabled,
                        ]}
                        onPress={handleSendMessage}
                        disabled={!inputText.trim() || isSendingMessage}
                    >
                        <LinearGradient
                            colors={
                                inputText.trim() && !isSendingMessage
                                    ? [colors.secondary, colors.primary]
                                    : [colors.textSecondary, colors.textSecondary]
                            }
                            style={styles.sendButtonGradient}
                        >
                            <Ionicons
                                name="send"
                                size={20}
                                color={colors.textLight}
                            />
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background,
    },
    loadingIcon: {
        fontSize: 60,
        marginBottom: spacing.lg,
    },
    loadingText: {
        fontSize: typography.sizes.lg,
        color: colors.textSecondary,
    },
    chatHeader: {
        backgroundColor: colors.primary,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    editTitleButton: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-end',
    },
    editTitleText: {
        color: colors.textLight,
        fontSize: typography.sizes.sm,
        marginLeft: spacing.xs,
    },
    messagesList: {
        flex: 1,
    },
    messagesContent: {
        padding: spacing.md,
        paddingBottom: spacing.lg,
    },
    emptyContainer: {
        flexGrow: 1,
        justifyContent: 'center',
    },
    emptyState: {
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
    },
    messageContainer: {
        marginBottom: spacing.md,
    },
    messageTime: {
        textAlign: 'center',
        color: colors.textSecondary,
        fontSize: typography.sizes.xs,
        marginBottom: spacing.sm,
    },
    messageBubble: {
        maxWidth: '80%',
        padding: spacing.md,
        borderRadius: borderRadius.lg,
        ...shadows.small,
    },
    userBubble: {
        backgroundColor: colors.userMessage,
        alignSelf: 'flex-end',
        borderBottomRightRadius: spacing.xs,
    },
    sanatanaguruBubble: {
        backgroundColor: colors.sanatanaguruMessage,
        alignSelf: 'flex-start',
        borderBottomLeftRadius: spacing.xs,
    },
    systemBubble: {
        backgroundColor: colors.systemMessage,
        alignSelf: 'center',
    },
    sanatanaguruHeader: {
        marginBottom: spacing.xs,
    },
    sanatanaguruName: {
        fontSize: typography.sizes.sm,
        fontWeight: 'bold',
        color: colors.textLight,
        opacity: 0.9,
    },
    messageText: {
        fontSize: typography.sizes.md,
        lineHeight: typography.lineHeights.relaxed * typography.sizes.md,
    },
    userText: {
        color: colors.textLight,
    },
    sanatanaguruText: {
        color: colors.textLight,
    },
    systemText: {
        color: colors.textLight,
        fontStyle: 'italic',
    },
    sendingIndicator: {
        fontSize: typography.sizes.xs,
        color: colors.textLight,
        opacity: 0.7,
        marginTop: spacing.xs,
        fontStyle: 'italic',
    },
    typingContainer: {
        paddingHorizontal: spacing.md,
        marginBottom: spacing.md,
    },
    typingBubble: {
        backgroundColor: colors.sanatanaguruMessage,
        alignSelf: 'flex-start',
        padding: spacing.md,
        borderRadius: borderRadius.lg,
        borderBottomLeftRadius: spacing.xs,
        maxWidth: '60%',
        flexDirection: 'row',
        alignItems: 'center',
        ...shadows.small,
    },
    typingText: {
        color: colors.textLight,
        fontSize: typography.sizes.sm,
        marginRight: spacing.sm,
    },
    typingDots: {
        flexDirection: 'row',
    },
    dot: {
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: colors.textLight,
        marginHorizontal: 1,
    },
    inputContainer: {
        backgroundColor: colors.cardBackground,
        borderTopWidth: 1,
        borderTopColor: colors.border,
        padding: spacing.md,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'flex-end',
    },
    textInput: {
        flex: 1,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: borderRadius.lg,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        fontSize: typography.sizes.md,
        color: colors.text,
        backgroundColor: colors.background,
        marginRight: spacing.sm,
        maxHeight: 120,
    },
    sendButton: {
        borderRadius: 20,
        overflow: 'hidden',
    },
    sendButtonGradient: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    sendButtonDisabled: {
        opacity: 0.5,
    },
});

export default ChatScreen;