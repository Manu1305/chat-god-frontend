import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { authAPI, tokenManager } from '../services/api';
import { showMessage } from 'react-native-flash-message';

// Initial state
const initialState = {
    user: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
};

// Action types
const AuthActionTypes = {
    SET_LOADING: 'SET_LOADING',
    LOGIN_SUCCESS: 'LOGIN_SUCCESS',
    LOGOUT: 'LOGOUT',
    UPDATE_USER: 'UPDATE_USER',
    SET_ERROR: 'SET_ERROR',
    CLEAR_ERROR: 'CLEAR_ERROR',
};

// Reducer
const authReducer = (state, action) => {
    switch (action.type) {
        case AuthActionTypes.SET_LOADING:
            return {
                ...state,
                isLoading: action.payload,
            };
        case AuthActionTypes.LOGIN_SUCCESS:
            return {
                ...state,
                user: action.payload,
                isAuthenticated: true,
                isLoading: false,
                error: null,
            };
        case AuthActionTypes.LOGOUT:
            return {
                ...state,
                user: null,
                isAuthenticated: false,
                isLoading: false,
                error: null,
            };
        case AuthActionTypes.UPDATE_USER:
            return {
                ...state,
                user: { ...state.user, ...action.payload },
            };
        case AuthActionTypes.SET_ERROR:
            return {
                ...state,
                error: action.payload,
                isLoading: false,
            };
        case AuthActionTypes.CLEAR_ERROR:
            return {
                ...state,
                error: null,
            };
        default:
            return state;
    }
};

// Create context
const AuthContext = createContext();

// Auth provider component
export const AuthProvider = ({ children }) => {
    const [state, dispatch] = useReducer(authReducer, initialState);

    // Check for existing token on app start
    useEffect(() => {
        checkAuthStatus();
    }, []);

    const checkAuthStatus = async () => {
        try {
            const token = await tokenManager.getToken();
            if (token) {
                const response = await authAPI.getProfile();
                dispatch({
                    type: AuthActionTypes.LOGIN_SUCCESS,
                    payload: response.user,
                });
            } else {
                dispatch({ type: AuthActionTypes.SET_LOADING, payload: false });
            }
        } catch (error) {
            console.error('Auth check failed:', error);
            await tokenManager.removeToken();
            dispatch({ type: AuthActionTypes.SET_LOADING, payload: false });
        }
    };

    const login = async (email, password) => {
        try {
            dispatch({ type: AuthActionTypes.SET_LOADING, payload: true });
            dispatch({ type: AuthActionTypes.CLEAR_ERROR });

            const response = await authAPI.login(email, password);

            dispatch({
                type: AuthActionTypes.LOGIN_SUCCESS,
                payload: response.user,
            });

            showMessage({
                message: '🙏 Welcome back!',
                description: 'You have been successfully logged in',
                type: 'success',
            });

            return { success: true };
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Login failed';
            dispatch({
                type: AuthActionTypes.SET_ERROR,
                payload: errorMessage,
            });

            showMessage({
                message: 'Login Failed',
                description: errorMessage,
                type: 'danger',
            });

            return { success: false, error: errorMessage };
        }
    };

    const register = async (userData) => {
        try {
            dispatch({ type: AuthActionTypes.SET_LOADING, payload: true });
            dispatch({ type: AuthActionTypes.CLEAR_ERROR });

            const response = await authAPI.register(userData);

            dispatch({
                type: AuthActionTypes.LOGIN_SUCCESS,
                payload: response.user,
            });

            showMessage({
                message: '🕉️ Welcome to SanatanaGuru!',
                description: 'Your spiritual journey begins now',
                type: 'success',
            });

            return { success: true };
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Registration failed';
            dispatch({
                type: AuthActionTypes.SET_ERROR,
                payload: errorMessage,
            });

            showMessage({
                message: 'Registration Failed',
                description: errorMessage,
                type: 'danger',
            });

            return { success: false, error: errorMessage };
        }
    };

    const logout = async () => {
        try {
            await authAPI.logout();
            dispatch({ type: AuthActionTypes.LOGOUT });

            showMessage({
                message: 'Logged Out',
                description: 'May sanatanaguru\'s blessings be with you',
                type: 'info',
            });
        } catch (error) {
            console.error('Logout error:', error);
            // Force logout even if API call fails
            dispatch({ type: AuthActionTypes.LOGOUT });
        }
    };

    const updateProfile = async (profileData) => {
        try {
            const response = await authAPI.updateProfile(profileData);

            dispatch({
                type: AuthActionTypes.UPDATE_USER,
                payload: response.user,
            });

            showMessage({
                message: 'Profile Updated',
                description: 'Your profile has been successfully updated',
                type: 'success',
            });

            return { success: true };
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Update failed';

            showMessage({
                message: 'Update Failed',
                description: errorMessage,
                type: 'danger',
            });

            return { success: false, error: errorMessage };
        }
    };

    const changePassword = async (passwordData) => {
        try {
            await authAPI.changePassword(passwordData);

            showMessage({
                message: 'Password Changed',
                description: 'Your password has been successfully updated',
                type: 'success',
            });

            return { success: true };
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Password change failed';

            showMessage({
                message: 'Password Change Failed',
                description: errorMessage,
                type: 'danger',
            });

            return { success: false, error: errorMessage };
        }
    };

    const clearError = () => {
        dispatch({ type: AuthActionTypes.CLEAR_ERROR });
    };

    const value = {
        ...state,
        login,
        register,
        logout,
        updateProfile,
        changePassword,
        clearError,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use auth context
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};