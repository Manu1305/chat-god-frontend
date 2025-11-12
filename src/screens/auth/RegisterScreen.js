import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { colors, typography, spacing, borderRadius, shadows } from '../../utils/theme';

const RegisterScreen = ({ navigation }) => {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [errors, setErrors] = useState({});

    const { register, isLoading } = useAuth();

    const updateFormData = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        // Clear error when user starts typing
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: null }));
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.firstName.trim()) {
            newErrors.firstName = 'First name is required';
        }

        if (!formData.lastName.trim()) {
            newErrors.lastName = 'Last name is required';
        }

        if (!formData.username.trim()) {
            newErrors.username = 'Username is required';
        } else if (formData.username.length < 3) {
            newErrors.username = 'Username must be at least 3 characters';
        } else if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
            newErrors.username = 'Username can only contain letters, numbers, and underscores';
        }

        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email is invalid';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
            newErrors.password = 'Password must contain uppercase, lowercase, and number';
        }

        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleRegister = async () => {
        if (!validateForm()) return;

        const userData = {
            firstName: formData.firstName.trim(),
            lastName: formData.lastName.trim(),
            username: formData.username.trim(),
            email: formData.email.trim().toLowerCase(),
            password: formData.password,
        };

        const result = await register(userData);
        if (!result.success) {
            // Error is handled by the context and shown via flash message
        }
    };

    const navigateToLogin = () => {
        navigation.navigate('Login');
    };

    return (
        <LinearGradient
            colors={[colors.gradientStart, colors.gradientEnd]}
            style={styles.container}
        >
            <KeyboardAwareScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                extraScrollHeight={20}
            >
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.logo}>🕉️</Text>
                    <Text style={styles.title}>Join SanatanaGuru</Text>
                    <Text style={styles.subtitle}>Begin Your Spiritual Journey</Text>
                </View>

                {/* Registration Form */}
                <View style={styles.formContainer}>
                    <View style={styles.form}>
                        <Text style={styles.formTitle}>Create Account</Text>

                        {/* Name Row */}
                        <View style={styles.nameRow}>
                            <View style={[styles.inputContainer, { flex: 1, marginRight: spacing.sm }]}>
                                <View style={styles.inputWrapper}>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="First Name"
                                        value={formData.firstName}
                                        onChangeText={(text) => updateFormData('firstName', text)}
                                        autoCapitalize="words"
                                        placeholderTextColor={colors.placeholder}
                                    />
                                </View>
                                {errors.firstName && <Text style={styles.errorText}>{errors.firstName}</Text>}
                            </View>

                            <View style={[styles.inputContainer, { flex: 1, marginLeft: spacing.sm }]}>
                                <View style={styles.inputWrapper}>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Last Name"
                                        value={formData.lastName}
                                        onChangeText={(text) => updateFormData('lastName', text)}
                                        autoCapitalize="words"
                                        placeholderTextColor={colors.placeholder}
                                    />
                                </View>
                                {errors.lastName && <Text style={styles.errorText}>{errors.lastName}</Text>}
                            </View>
                        </View>

                        {/* Username Input */}
                        <View style={styles.inputContainer}>
                            <View style={styles.inputWrapper}>
                                <Ionicons
                                    name="person-outline"
                                    size={20}
                                    color={colors.textSecondary}
                                    style={styles.inputIcon}
                                />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Username"
                                    value={formData.username}
                                    onChangeText={(text) => updateFormData('username', text)}
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    placeholderTextColor={colors.placeholder}
                                />
                            </View>
                            {errors.username && <Text style={styles.errorText}>{errors.username}</Text>}
                        </View>

                        {/* Email Input */}
                        <View style={styles.inputContainer}>
                            <View style={styles.inputWrapper}>
                                <Ionicons
                                    name="mail-outline"
                                    size={20}
                                    color={colors.textSecondary}
                                    style={styles.inputIcon}
                                />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Email"
                                    value={formData.email}
                                    onChangeText={(text) => updateFormData('email', text)}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    placeholderTextColor={colors.placeholder}
                                />
                            </View>
                            {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
                        </View>

                        {/* Password Input */}
                        <View style={styles.inputContainer}>
                            <View style={styles.inputWrapper}>
                                <Ionicons
                                    name="lock-closed-outline"
                                    size={20}
                                    color={colors.textSecondary}
                                    style={styles.inputIcon}
                                />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Password"
                                    value={formData.password}
                                    onChangeText={(text) => updateFormData('password', text)}
                                    secureTextEntry={!showPassword}
                                    placeholderTextColor={colors.placeholder}
                                />
                                <TouchableOpacity
                                    onPress={() => setShowPassword(!showPassword)}
                                    style={styles.passwordToggle}
                                >
                                    <Ionicons
                                        name={showPassword ? "eye-outline" : "eye-off-outline"}
                                        size={20}
                                        color={colors.textSecondary}
                                    />
                                </TouchableOpacity>
                            </View>
                            {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
                        </View>

                        {/* Confirm Password Input */}
                        <View style={styles.inputContainer}>
                            <View style={styles.inputWrapper}>
                                <Ionicons
                                    name="lock-closed-outline"
                                    size={20}
                                    color={colors.textSecondary}
                                    style={styles.inputIcon}
                                />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Confirm Password"
                                    value={formData.confirmPassword}
                                    onChangeText={(text) => updateFormData('confirmPassword', text)}
                                    secureTextEntry={!showConfirmPassword}
                                    placeholderTextColor={colors.placeholder}
                                />
                                <TouchableOpacity
                                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                                    style={styles.passwordToggle}
                                >
                                    <Ionicons
                                        name={showConfirmPassword ? "eye-outline" : "eye-off-outline"}
                                        size={20}
                                        color={colors.textSecondary}
                                    />
                                </TouchableOpacity>
                            </View>
                            {errors.confirmPassword && <Text style={styles.errorText}>{errors.confirmPassword}</Text>}
                        </View>

                        {/* Register Button */}
                        <TouchableOpacity
                            style={[styles.registerButton, isLoading && styles.disabledButton]}
                            onPress={handleRegister}
                            disabled={isLoading}
                        >
                            <LinearGradient
                                colors={[colors.secondary, colors.primary]}
                                style={styles.buttonGradient}
                            >
                                {isLoading ? (
                                    <Text style={styles.buttonText}>Creating Account...</Text>
                                ) : (
                                    <Text style={styles.buttonText}>Begin Journey</Text>
                                )}
                            </LinearGradient>
                        </TouchableOpacity>

                        {/* Login Link */}
                        <View style={styles.loginContainer}>
                            <Text style={styles.loginText}>Already have an account? </Text>
                            <TouchableOpacity onPress={navigateToLogin}>
                                <Text style={styles.loginLink}>Sign In</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                {/* Footer */}
                <View style={styles.footer}>
                    <Text style={styles.footerText}>
                        "Whatever you do, do it as an offering to the Divine."
                    </Text>
                    <Text style={styles.footerCredit}>- Bhagavad Gita</Text>
                </View>
            </KeyboardAwareScrollView>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'space-between',
    },
    header: {
        alignItems: 'center',
        paddingTop: spacing.xxxl,
        paddingBottom: spacing.lg,
    },
    logo: {
        fontSize: 50,
        marginBottom: spacing.sm,
    },
    title: {
        fontSize: typography.sizes.title,
        fontWeight: 'bold',
        color: colors.textLight,
        marginBottom: spacing.xs,
    },
    subtitle: {
        fontSize: typography.sizes.lg,
        color: colors.textLight,
        opacity: 0.9,
    },
    formContainer: {
        flex: 1,
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.lg,
    },
    form: {
        backgroundColor: colors.cardBackground,
        borderRadius: borderRadius.xl,
        padding: spacing.lg,
        ...shadows.large,
    },
    formTitle: {
        fontSize: typography.sizes.xl,
        fontWeight: 'bold',
        color: colors.text,
        textAlign: 'center',
        marginBottom: spacing.lg,
    },
    nameRow: {
        flexDirection: 'row',
        marginBottom: 0,
    },
    inputContainer: {
        marginBottom: spacing.md,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.background,
        borderRadius: borderRadius.md,
        borderWidth: 1,
        borderColor: colors.border,
        paddingHorizontal: spacing.sm,
    },
    inputIcon: {
        marginRight: spacing.sm,
    },
    input: {
        flex: 1,
        height: 45,
        fontSize: typography.sizes.md,
        color: colors.text,
    },
    passwordToggle: {
        padding: spacing.sm,
    },
    errorText: {
        color: colors.error,
        fontSize: typography.sizes.xs,
        marginTop: spacing.xs,
        marginLeft: spacing.xs,
    },
    registerButton: {
        borderRadius: borderRadius.md,
        overflow: 'hidden',
        marginBottom: spacing.lg,
        marginTop: spacing.sm,
    },
    buttonGradient: {
        paddingVertical: spacing.sm,
        alignItems: 'center',
    },
    buttonText: {
        color: colors.textLight,
        fontSize: typography.sizes.lg,
        fontWeight: 'bold',
    },
    disabledButton: {
        opacity: 0.6,
    },
    loginContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
    },
    loginText: {
        fontSize: typography.sizes.md,
        color: colors.textSecondary,
    },
    loginLink: {
        fontSize: typography.sizes.md,
        color: colors.primary,
        fontWeight: 'bold',
    },
    footer: {
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.lg,
        alignItems: 'center',
    },
    footerText: {
        fontSize: typography.sizes.sm,
        color: colors.textLight,
        textAlign: 'center',
        opacity: 0.8,
        fontStyle: 'italic',
        marginBottom: spacing.xs,
    },
    footerCredit: {
        fontSize: typography.sizes.xs,
        color: colors.textLight,
        opacity: 0.6,
    },
});

export default RegisterScreen;