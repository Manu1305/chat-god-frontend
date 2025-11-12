import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Alert,
    TextInput,
    ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { colors, typography, spacing } from '../utils/theme';

const ProfileScreen = ({ navigation }) => {
    const { user, logout } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [editedProfile, setEditedProfile] = useState({
        username: user?.username || '',
        email: user?.email || '',
    });

    const handleLogout = () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: logout,
                },
            ]
        );
    };

    const handleSaveProfile = () => {
        // TODO: Implement profile update API call
        setIsEditing(false);
        Alert.alert('Success', 'Profile updated successfully');
    };

    const formatJoinDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    return (
        <SafeAreaView style={styles.container}>
            <LinearGradient
                colors={[colors.gradientStart, colors.gradientEnd]}
                style={styles.gradient}
            >
                <ScrollView contentContainerStyle={styles.content}>
                    {/* Header */}
                    <View style={styles.header}>
                        <Text style={styles.headerTitle}>Profile</Text>
                    </View>

                    {/* Profile Card */}
                    <View style={styles.profileCard}>
                        {/* Avatar */}
                        <View style={styles.avatarContainer}>
                            <Text style={styles.avatarText}>
                                {user?.username?.charAt(0).toUpperCase() || 'U'}
                            </Text>
                        </View>

                        {/* User Info */}
                        <View style={styles.userInfo}>
                            {isEditing ? (
                                <>
                                    <View style={styles.inputContainer}>
                                        <Text style={styles.inputLabel}>Username</Text>
                                        <TextInput
                                            style={styles.input}
                                            value={editedProfile.username}
                                            onChangeText={(text) =>
                                                setEditedProfile(prev => ({ ...prev, username: text }))
                                            }
                                            placeholder="Enter username"
                                            placeholderTextColor={colors.textSecondary}
                                            multiline={false}
                                            numberOfLines={1}
                                        />
                                    </View>

                                    <View style={styles.inputContainer}>
                                        <Text style={styles.inputLabel}>Email</Text>
                                        <TextInput
                                            style={styles.input}
                                            value={editedProfile.email}
                                            onChangeText={(text) =>
                                                setEditedProfile(prev => ({ ...prev, email: text }))
                                            }
                                            placeholder="Enter email"
                                            placeholderTextColor={colors.textSecondary}
                                            keyboardType="email-address"
                                            autoCapitalize="none"
                                            multiline={false}
                                            numberOfLines={1}
                                        />
                                    </View>
                                </>
                            ) : (
                                <>
                                    <Text style={styles.userName}>{user?.username}</Text>
                                    <Text style={styles.userEmail}>{user?.email}</Text>
                                    <Text style={styles.joinDate}>
                                        Devotee since {formatJoinDate(user?.createdAt)}
                                    </Text>
                                </>
                            )}
                        </View>

                        {/* Edit/Save Button */}
                        <TouchableOpacity
                            style={styles.editButton}
                            onPress={isEditing ? handleSaveProfile : () => setIsEditing(true)}
                        >
                            <Text style={styles.editButtonText}>
                                {isEditing ? 'Save Changes' : 'Edit Profile'}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Spiritual Journey Stats */}
                    <View style={styles.statsCard}>
                        <Text style={styles.statsTitle}>Your Spiritual Journey</Text>

                        <View style={styles.statsRow}>
                            <View style={styles.statItem}>
                                <Text style={styles.statValue}>🕉️</Text>
                                <Text style={styles.statLabel}>Conversations</Text>
                                <Text style={styles.statNumber}>
                                    {user?.conversationsCount || 0}
                                </Text>
                            </View>

                            <View style={styles.statItem}>
                                <Text style={styles.statValue}>💫</Text>
                                <Text style={styles.statLabel}>Messages</Text>
                                <Text style={styles.statNumber}>
                                    {user?.messagesCount || 0}
                                </Text>
                            </View>

                            <View style={styles.statItem}>
                                <Text style={styles.statValue}>🙏</Text>
                                <Text style={styles.statLabel}>Days Active</Text>
                                <Text style={styles.statNumber}>
                                    {Math.ceil((new Date() - new Date(user?.createdAt)) / (1000 * 60 * 60 * 24)) || 1}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* Settings Section */}
                    <View style={styles.settingsCard}>
                        <Text style={styles.settingsTitle}>Settings</Text>

                        <TouchableOpacity style={styles.settingItem}>
                            <Text style={styles.settingIcon}>🔔</Text>
                            <Text style={styles.settingText}>Notifications</Text>
                            <Text style={styles.settingArrow}>›</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.settingItem}>
                            <Text style={styles.settingIcon}>🌙</Text>
                            <Text style={styles.settingText}>Dark Mode</Text>
                            <Text style={styles.settingArrow}>›</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.settingItem}>
                            <Text style={styles.settingIcon}>📱</Text>
                            <Text style={styles.settingText}>App Version</Text>
                            <Text style={styles.settingValue}>1.0.0</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Logout Button */}
                    <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                        <Text style={styles.logoutButtonText}>Logout</Text>
                    </TouchableOpacity>
                </ScrollView>
            </LinearGradient>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    gradient: {
        flex: 1,
    },
    content: {
        flexGrow: 1,
        padding: spacing.lg,
    },
    header: {
        alignItems: 'center',
        marginBottom: spacing.xl,
    },
    headerTitle: {
        fontSize: typography.sizes.header,
        fontWeight: 'bold',
        color: colors.textLight,
    },
    profileCard: {
        backgroundColor: colors.cardBackground,
        borderRadius: 20,
        padding: spacing.lg,
        alignItems: 'center',
        marginBottom: spacing.lg,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    avatarContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.md,
    },
    avatarText: {
        fontSize: 36,
        fontWeight: 'bold',
        color: colors.textLight,
    },
    userInfo: {
        alignItems: 'center',
        marginBottom: spacing.lg,
        width: '100%',
    },
    userName: {
        fontSize: typography.sizes.xl,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginBottom: spacing.xs,
    },
    userEmail: {
        fontSize: typography.sizes.md,
        color: colors.textSecondary,
        marginBottom: spacing.sm,
    },
    joinDate: {
        fontSize: typography.sizes.sm,
        color: colors.textSecondary,
        fontStyle: 'italic',
    },
    inputContainer: {
        width: '100%',
        marginBottom: spacing.md,
    },
    inputLabel: {
        fontSize: typography.sizes.sm,
        color: colors.textSecondary,
        marginBottom: spacing.xs,
        fontWeight: '600',
    },
    input: {
        backgroundColor: colors.inputBackground,
        borderRadius: 12,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        fontSize: typography.sizes.md,
        color: colors.textPrimary,
        borderWidth: 1,
        borderColor: colors.border,
    },
    editButton: {
        backgroundColor: colors.primary,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.sm,
        borderRadius: 25,
    },
    editButtonText: {
        color: colors.textLight,
        fontSize: typography.sizes.md,
        fontWeight: '600',
    },
    statsCard: {
        backgroundColor: colors.cardBackground,
        borderRadius: 15,
        padding: spacing.lg,
        marginBottom: spacing.lg,
    },
    statsTitle: {
        fontSize: typography.sizes.lg,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginBottom: spacing.md,
        textAlign: 'center',
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
    },
    statItem: {
        alignItems: 'center',
    },
    statValue: {
        fontSize: 24,
        marginBottom: spacing.xs,
    },
    statLabel: {
        fontSize: typography.sizes.sm,
        color: colors.textSecondary,
        marginBottom: spacing.xs,
    },
    statNumber: {
        fontSize: typography.sizes.lg,
        fontWeight: 'bold',
        color: colors.primary,
    },
    settingsCard: {
        backgroundColor: colors.cardBackground,
        borderRadius: 15,
        padding: spacing.lg,
        marginBottom: spacing.lg,
    },
    settingsTitle: {
        fontSize: typography.sizes.lg,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginBottom: spacing.md,
    },
    settingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    settingIcon: {
        fontSize: 20,
        marginRight: spacing.md,
    },
    settingText: {
        flex: 1,
        fontSize: typography.sizes.md,
        color: colors.textPrimary,
    },
    settingArrow: {
        fontSize: 20,
        color: colors.textSecondary,
    },
    settingValue: {
        fontSize: typography.sizes.sm,
        color: colors.textSecondary,
    },
    logoutButton: {
        backgroundColor: colors.error,
        borderRadius: 15,
        paddingVertical: spacing.md,
        alignItems: 'center',
        marginTop: spacing.lg,
    },
    logoutButtonText: {
        color: colors.textLight,
        fontSize: typography.sizes.md,
        fontWeight: '600',
    },
});

export default ProfileScreen;