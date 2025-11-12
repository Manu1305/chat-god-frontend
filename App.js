import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider } from './src/context/AuthContext';
import { ChatProvider } from './src/context/ChatContext';
import AppNavigator from './src/navigation/AppNavigator';
import { LogBox } from 'react-native';

// Ignore specific warnings in development
LogBox.ignoreLogs([
    'Non-serializable values were found in the navigation state',
]);

export default function App() {
    return (
        <NavigationContainer>
            <AuthProvider>
                <ChatProvider>
                    <AppNavigator />
                    <StatusBar style="light" />
                </ChatProvider>
            </AuthProvider>
        </NavigationContainer>
    );
}