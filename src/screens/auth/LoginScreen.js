import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    ImageBackground,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { colors, typography, spacing, borderRadius, shadows } from '../../utils/theme';

const LoginScreen = ({ navigation }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState({});

    const { login, isLoading, error } = useAuth();

    const validateForm = () => {
        const newErrors = {};

        if (!email) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(email)) {
            newErrors.email = 'Email is invalid';
        }

        if (!password) {
            newErrors.password = 'Password is required';
        } else if (password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleLogin = async () => {
        if (!validateForm()) return;

        const result = await login(email, password);
        if (!result.success) {
            // Error is handled by the context and shown via flash message
        }
    };

    const navigateToRegister = () => {
        navigation.navigate('Register');
    };

    return (
        <ImageBackground
            source={{ uri: 'https://i.pinimg.com/originals/37/7c/88/377c889f771405c7604050820f64759b.jpg' }}
            style={styles.container}
            resizeMode="cover"
        >
            <View style={styles.overlay}>
                <KeyboardAwareScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Header */}
                    <View style={styles.header}>
                        <Text style={styles.logo}>🕉️</Text>
                        <Text style={styles.title}>SanatanaGuru</Text>
                        <Text style={styles.subtitle}>Connect with Divine Wisdom</Text>
                    </View>

                    {/* Login Form */}
                    <View style={styles.formContainer}>
                        <View style={styles.form}>
                            <Text style={styles.formTitle}>Welcome Back</Text>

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
                                        value={email}
                                        onChangeText={setEmail}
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
                                        value={password}
                                        onChangeText={setPassword}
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

                            {/* Login Button */}
                            <TouchableOpacity
                                style={[styles.loginButton, isLoading && styles.disabledButton]}
                                onPress={handleLogin}
                                disabled={isLoading}
                            >
                                <LinearGradient
                                    colors={[colors.secondary, colors.primary]}
                                    style={styles.buttonGradient}
                                >
                                    {isLoading ? (
                                        <Text style={styles.buttonText}>Connecting...</Text>
                                    ) : (
                                        <Text style={styles.buttonText}>Sign In</Text>
                                    )}
                                </LinearGradient>
                            </TouchableOpacity>

                            {/* Register Link */}
                            <View style={styles.registerContainer}>
                                <Text style={styles.registerText}>New to spiritual journey? </Text>
                                <TouchableOpacity onPress={navigateToRegister}>
                                    <Text style={styles.registerLink}>Create Account</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>

                    {/* Footer */}
                    <View style={styles.footer}>
                        <Text style={styles.footerText}>
                            "When meditation is mastered, the mind is unwavering like the flame of a lamp in a windless place."
                        </Text>
                        <Text style={styles.footerCredit}>- Bhagavad Gita</Text>
                    </View>
                </KeyboardAwareScrollView>
            </View>
        </ImageBackground>
    );
}; const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.4)', // Semi-transparent overlay for better text readability
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'space-between',
    },
    header: {
        alignItems: 'center',
        paddingTop: spacing.xxxl,
        paddingBottom: spacing.xl,
    },
    logo: {
        fontSize: 60,
        marginBottom: spacing.sm,
    },
    title: {
        fontSize: typography.sizes.header,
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
        justifyContent: 'center',
        paddingHorizontal: spacing.lg,
    },
    form: {
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        borderRadius: borderRadius.lg,
        padding: spacing.xl,
        ...shadows.medium,
    },
    formTitle: {
        fontSize: typography.sizes.title,
        fontWeight: 'bold',
        color: colors.text,
        textAlign: 'center',
        marginBottom: spacing.xl,
    },
    inputContainer: {
        marginBottom: spacing.lg,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.background,
        borderRadius: borderRadius.md,
        borderWidth: 1,
        borderColor: colors.border,
        paddingHorizontal: spacing.md,
    },
    inputIcon: {
        marginRight: spacing.sm,
    },
    input: {
        flex: 1,
        height: 50,
        fontSize: typography.sizes.md,
        color: colors.text,
    },
    passwordToggle: {
        padding: spacing.sm,
    },
    errorText: {
        color: colors.error,
        fontSize: typography.sizes.sm,
        marginTop: spacing.xs,
        marginLeft: spacing.sm,
    },
    loginButton: {
        borderRadius: borderRadius.md,
        overflow: 'hidden',
        marginBottom: spacing.lg,
        marginTop: spacing.md,
    },
    buttonGradient: {
        paddingVertical: spacing.md,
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
    registerContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
    },
    registerText: {
        fontSize: typography.sizes.md,
        color: colors.textSecondary,
    },
    registerLink: {
        fontSize: typography.sizes.md,
        color: colors.primary,
        fontWeight: 'bold',
    },
    footer: {
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.xl,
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

export default LoginScreen;