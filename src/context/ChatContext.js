import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { chatAPI } from '../services/api';
import { showMessage } from 'react-native-flash-message';

// Initial state
const initialState = {
    conversations: [],
    currentConversation: null,
    messages: [],
    isLoading: false,
    isLoadingMessages: false,
    isSendingMessage: false,
    error: null,
    hasMoreConversations: true,
    page: 1,
};

// Action types
const ChatActionTypes = {
    SET_LOADING: 'SET_LOADING',
    SET_LOADING_MESSAGES: 'SET_LOADING_MESSAGES',
    SET_SENDING_MESSAGE: 'SET_SENDING_MESSAGE',
    SET_CONVERSATIONS: 'SET_CONVERSATIONS',
    ADD_CONVERSATIONS: 'ADD_CONVERSATIONS',
    SET_CURRENT_CONVERSATION: 'SET_CURRENT_CONVERSATION',
    SET_MESSAGES: 'SET_MESSAGES',
    ADD_MESSAGE: 'ADD_MESSAGE',
    ADD_MESSAGES: 'ADD_MESSAGES',
    UPDATE_CONVERSATION: 'UPDATE_CONVERSATION',
    REMOVE_CONVERSATION: 'REMOVE_CONVERSATION',
    SET_ERROR: 'SET_ERROR',
    CLEAR_ERROR: 'CLEAR_ERROR',
    SET_HAS_MORE: 'SET_HAS_MORE',
    INCREMENT_PAGE: 'INCREMENT_PAGE',
    RESET_PAGE: 'RESET_PAGE',
    RESET_CHAT: 'RESET_CHAT',
};

// Reducer
const chatReducer = (state, action) => {
    switch (action.type) {
        case ChatActionTypes.SET_LOADING:
            return {
                ...state,
                isLoading: action.payload,
            };
        case ChatActionTypes.SET_LOADING_MESSAGES:
            return {
                ...state,
                isLoadingMessages: action.payload,
            };
        case ChatActionTypes.SET_SENDING_MESSAGE:
            return {
                ...state,
                isSendingMessage: action.payload,
            };
        case ChatActionTypes.SET_CONVERSATIONS:
            return {
                ...state,
                conversations: action.payload,
                isLoading: false,
                error: null,
            };
        case ChatActionTypes.ADD_CONVERSATIONS:
            return {
                ...state,
                conversations: [...state.conversations, ...action.payload],
                isLoading: false,
                error: null,
            };
        case ChatActionTypes.SET_CURRENT_CONVERSATION:
            return {
                ...state,
                currentConversation: action.payload,
            };
        case ChatActionTypes.SET_MESSAGES:
            return {
                ...state,
                messages: action.payload,
                isLoadingMessages: false,
                error: null,
            };
        case ChatActionTypes.ADD_MESSAGE:
            return {
                ...state,
                messages: [...state.messages, action.payload],
            };
        case ChatActionTypes.ADD_MESSAGES:
            return {
                ...state,
                messages: [...state.messages, ...action.payload],
                isSendingMessage: false,
            };
        case ChatActionTypes.UPDATE_CONVERSATION:
            return {
                ...state,
                conversations: state.conversations.map((conv) =>
                    conv._id === action.payload._id ? action.payload : conv
                ),
            };
        case ChatActionTypes.REMOVE_CONVERSATION:
            return {
                ...state,
                conversations: state.conversations.filter(
                    (conv) => conv._id !== action.payload
                ),
            };
        case ChatActionTypes.SET_ERROR:
            return {
                ...state,
                error: action.payload,
                isLoading: false,
                isLoadingMessages: false,
                isSendingMessage: false,
            };
        case ChatActionTypes.CLEAR_ERROR:
            return {
                ...state,
                error: null,
            };
        case ChatActionTypes.SET_HAS_MORE:
            return {
                ...state,
                hasMoreConversations: action.payload,
            };
        case ChatActionTypes.INCREMENT_PAGE:
            return {
                ...state,
                page: state.page + 1,
            };
        case ChatActionTypes.RESET_PAGE:
            return {
                ...state,
                page: 1,
            };
        case ChatActionTypes.RESET_CHAT:
            return initialState;
        default:
            return state;
    }
};

// Create context
const ChatContext = createContext();

// Chat provider component
export const ChatProvider = ({ children }) => {
    const [state, dispatch] = useReducer(chatReducer, initialState);

    const loadConversations = async (refresh = false) => {
        try {
            if (refresh) {
                dispatch({ type: ChatActionTypes.RESET_PAGE });
                dispatch({ type: ChatActionTypes.SET_HAS_MORE, payload: true });
            }

            dispatch({ type: ChatActionTypes.SET_LOADING, payload: true });
            dispatch({ type: ChatActionTypes.CLEAR_ERROR });

            const page = refresh ? 1 : state.page;
            const response = await chatAPI.getConversations(page, 10);

            if (refresh) {
                dispatch({
                    type: ChatActionTypes.SET_CONVERSATIONS,
                    payload: response.conversations,
                });
            } else {
                dispatch({
                    type: ChatActionTypes.ADD_CONVERSATIONS,
                    payload: response.conversations,
                });
            }

            dispatch({
                type: ChatActionTypes.SET_HAS_MORE,
                payload: response.page < response.pages,
            });

            if (response.page < response.pages) {
                dispatch({ type: ChatActionTypes.INCREMENT_PAGE });
            }

            return { success: true };
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Failed to load conversations';
            dispatch({
                type: ChatActionTypes.SET_ERROR,
                payload: errorMessage,
            });

            return { success: false, error: errorMessage };
        }
    };

    const createConversation = async (title, initialMessage) => {
        try {
            dispatch({ type: ChatActionTypes.SET_LOADING, payload: true });
            dispatch({ type: ChatActionTypes.CLEAR_ERROR });

            const response = await chatAPI.createConversation(title, initialMessage);

            // Add the new conversation to the beginning of the list
            dispatch({
                type: ChatActionTypes.SET_CONVERSATIONS,
                payload: [response.conversation, ...state.conversations],
            });

            showMessage({
                message: '🕉️ New Conversation Started',
                description: 'Your spiritual dialogue begins',
                type: 'success',
            });

            return { success: true, conversation: response.conversation };
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Failed to create conversation';
            dispatch({
                type: ChatActionTypes.SET_ERROR,
                payload: errorMessage,
            });

            showMessage({
                message: 'Failed to Start Conversation',
                description: errorMessage,
                type: 'danger',
            });

            return { success: false, error: errorMessage };
        }
    };

    const loadConversation = async (conversationId) => {
        try {
            dispatch({ type: ChatActionTypes.SET_LOADING_MESSAGES, payload: true });
            dispatch({ type: ChatActionTypes.CLEAR_ERROR });

            const response = await chatAPI.getConversation(conversationId);

            dispatch({
                type: ChatActionTypes.SET_CURRENT_CONVERSATION,
                payload: response.conversation,
            });

            dispatch({
                type: ChatActionTypes.SET_MESSAGES,
                payload: response.conversation.messages || [],
            });

            return { success: true };
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Failed to load conversation';
            dispatch({
                type: ChatActionTypes.SET_ERROR,
                payload: errorMessage,
            });

            return { success: false, error: errorMessage };
        }
    };

    const sendMessage = async (conversationId, content) => {
        try {
            dispatch({ type: ChatActionTypes.SET_SENDING_MESSAGE, payload: true });
            dispatch({ type: ChatActionTypes.CLEAR_ERROR });

            // Add user message immediately for better UX
            const userMessage = {
                _id: `temp_${Date.now()}`,
                content,
                role: 'user',
                createdAt: new Date().toISOString(),
                isTemp: true,
            };

            dispatch({
                type: ChatActionTypes.ADD_MESSAGE,
                payload: userMessage,
            });

            const response = await chatAPI.sendMessage(conversationId, content);

            // Remove temp message and add real messages
            dispatch({
                type: ChatActionTypes.SET_MESSAGES,
                payload: [
                    ...state.messages.filter((msg) => !msg.isTemp),
                    response.userMessage,
                    ...(response.sanatanaguruMessage ? [response.sanatanaguruMessage] : []),
                ],
            });

            dispatch({ type: ChatActionTypes.SET_SENDING_MESSAGE, payload: false });

            return { success: true };
        } catch (error) {
            // Remove temp message on error
            dispatch({
                type: ChatActionTypes.SET_MESSAGES,
                payload: state.messages.filter((msg) => !msg.isTemp),
            });

            const errorMessage = error.response?.data?.message || 'Failed to send message';
            dispatch({
                type: ChatActionTypes.SET_ERROR,
                payload: errorMessage,
            });

            showMessage({
                message: 'Failed to Send Message',
                description: errorMessage,
                type: 'danger',
            });

            return { success: false, error: errorMessage };
        }
    };

    const deleteConversation = async (conversationId) => {
        try {
            await chatAPI.deleteConversation(conversationId);

            dispatch({
                type: ChatActionTypes.REMOVE_CONVERSATION,
                payload: conversationId,
            });

            if (state.currentConversation?._id === conversationId) {
                dispatch({
                    type: ChatActionTypes.SET_CURRENT_CONVERSATION,
                    payload: null,
                });
                dispatch({
                    type: ChatActionTypes.SET_MESSAGES,
                    payload: [],
                });
            }

            showMessage({
                message: 'Conversation Deleted',
                description: 'The conversation has been removed',
                type: 'success',
            });

            return { success: true };
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Failed to delete conversation';

            showMessage({
                message: 'Delete Failed',
                description: errorMessage,
                type: 'danger',
            });

            return { success: false, error: errorMessage };
        }
    };

    const updateConversationTitle = async (conversationId, title) => {
        try {
            const response = await chatAPI.updateConversation(conversationId, title);

            dispatch({
                type: ChatActionTypes.UPDATE_CONVERSATION,
                payload: response.conversation,
            });

            if (state.currentConversation?._id === conversationId) {
                dispatch({
                    type: ChatActionTypes.SET_CURRENT_CONVERSATION,
                    payload: response.conversation,
                });
            }

            return { success: true };
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Failed to update conversation';
            return { success: false, error: errorMessage };
        }
    };

    const clearError = () => {
        dispatch({ type: ChatActionTypes.CLEAR_ERROR });
    };

    const resetChat = () => {
        dispatch({ type: ChatActionTypes.RESET_CHAT });
    };

    const value = {
        ...state,
        loadConversations,
        createConversation,
        loadConversation,
        sendMessage,
        deleteConversation,
        updateConversationTitle,
        clearError,
        resetChat,
    };

    return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

// Custom hook to use chat context
export const useChat = () => {
    const context = useContext(ChatContext);
    if (!context) {
        throw new Error('useChat must be used within a ChatProvider');
    }
    return context;
};