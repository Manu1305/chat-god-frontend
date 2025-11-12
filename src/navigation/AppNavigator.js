import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { colors } from '../utils/theme';

// Import screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import ConversationsScreen from '../screens/chat/ConversationsScreen';
import ChatScreen from '../screens/chat/ChatScreen';
import ProfileScreen from '../screens/ProfileScreen';
import LoadingScreen from '../screens/LoadingScreen';
import GitaQuotesScreen from '../screens/GitaQuotesScreen';
import DailyGuidanceScreen from '../screens/DailyGuidanceScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Auth Stack Navigator
const AuthStack = () => (
    <Stack.Navigator
        screenOptions={{
            headerShown: false,
            cardStyle: { backgroundColor: colors.background },
        }}
    >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
);

// Chat Stack Navigator
const ChatStack = () => (
    <Stack.Navigator
        screenOptions={{
            headerStyle: {
                backgroundColor: colors.primary,
            },
            headerTintColor: colors.textLight,
            headerTitleStyle: {
                fontWeight: 'bold',
            },
        }}
    >
        <Stack.Screen
            name="Conversations"
            component={ConversationsScreen}
            options={{
                title: '🕉️ SanatanaGuru',
                headerStyle: {
                    backgroundColor: colors.primary,
                },
            }}
        />
        <Stack.Screen
            name="Chat"
            component={ChatScreen}
            options={({ route }) => ({
                title: route.params?.title || 'Chat with sanatanaguru',
                headerBackTitle: 'Back',
            })}
        />
        <Stack.Screen
            name="GitaQuotes"
            component={GitaQuotesScreen}
            options={{
                headerShown: false,
            }}
        />
    </Stack.Navigator>
);

// Profile Stack Navigator
const ProfileStack = () => (
    <Stack.Navigator
        screenOptions={{
            headerStyle: {
                backgroundColor: colors.primary,
            },
            headerTintColor: colors.textLight,
            headerTitleStyle: {
                fontWeight: 'bold',
            },
        }}
    >
        <Stack.Screen
            name="ProfileMain"
            component={ProfileScreen}
            options={{
                title: 'Profile',
            }}
        />
    </Stack.Navigator>
);

// Daily Guidance Stack Navigator
const DailyGuidanceStack = () => (
    <Stack.Navigator
        screenOptions={{
            headerStyle: {
                backgroundColor: colors.primary,
            },
            headerTintColor: colors.textLight,
            headerTitleStyle: {
                fontWeight: 'bold',
            },
        }}
    >
        <Stack.Screen
            name="DailyGuidanceMain"
            component={DailyGuidanceScreen}
            options={{
                headerShown: false,
            }}
        />
    </Stack.Navigator>
);

// Main Tab Navigator
const MainTabNavigator = () => (
    <Tab.Navigator
        screenOptions={({ route }) => ({
            tabBarIcon: ({ focused, color, size }) => {
                let iconName;

                if (route.name === 'ChatTab') {
                    iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
                } else if (route.name === 'DailyGuidanceTab') {
                    iconName = focused ? 'star' : 'star-outline';
                } else if (route.name === 'ProfileTab') {
                    iconName = focused ? 'person' : 'person-outline';
                }

                return <Ionicons name={iconName} size={size} color={color} />;
            },
            tabBarActiveTintColor: colors.primary,
            tabBarInactiveTintColor: colors.textSecondary,
            tabBarStyle: {
                backgroundColor: colors.background,
                borderTopColor: colors.border,
                height: 60,
                paddingBottom: 8,
                paddingTop: 8,
            },
            tabBarLabelStyle: {
                fontSize: 12,
                fontWeight: '600',
            },
            headerShown: false,
        })}
    >
        <Tab.Screen
            name="ChatTab"
            component={ChatStack}
            options={{
                tabBarLabel: 'Chat',
            }}
        />
        <Tab.Screen
            name="DailyGuidanceTab"
            component={DailyGuidanceStack}
            options={{
                tabBarLabel: 'Guidance',
            }}
        />
        <Tab.Screen
            name="ProfileTab"
            component={ProfileStack}
            options={{
                tabBarLabel: 'Profile',
            }}
        />
    </Tab.Navigator>
);

// Main App Navigator
const AppNavigator = () => {
    const { isAuthenticated, isLoading } = useAuth();

    if (isLoading) {
        return <LoadingScreen />;
    }

    return isAuthenticated ? <MainTabNavigator /> : <AuthStack />;
};

export default AppNavigator;