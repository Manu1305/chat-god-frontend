import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Modal,
    TextInput,
    ScrollView,
    Alert,
    KeyboardAvoidingView,
    Platform,
    Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { colors } from '../utils/theme';
import api from '../services/api';

const DailyGuidanceScreen = ({ navigation }) => {
    const [userProfile, setUserProfile] = useState(null);
    const [showProfileModal, setShowProfileModal] = useState(false);
    const [dailyGuidance, setDailyGuidance] = useState(null);
    const [aiGuidance, setAiGuidance] = useState(null);
    const [loadingAiGuidance, setLoadingAiGuidance] = useState(false);
    const [loading, setLoading] = useState(false);

    // Profile form state
    const [formData, setFormData] = useState({
        name: '',
        birthDate: '',
        birthTime: '',
        birthPlace: ''
    });

    // Astrological calculation state
    const [calculatedData, setCalculatedData] = useState(null);
    const [calculating, setCalculating] = useState(false);
    const [showCalculatedData, setShowCalculatedData] = useState(false);

    const screenHeight = Dimensions.get('window').height;

    // Load user profile when screen focuses
    useFocusEffect(
        useCallback(() => {
            loadUserProfile();
        }, [])
    );

    const loadUserProfile = async () => {
        try {
            setLoading(true);
            console.log('Loading user profile...');
            const response = await api.get('/guidance/profile');
            console.log('Profile response:', response.data);

            if (response.data && response.data.success) {
                const profileData = response.data.profile || response.data.data;
                console.log('Setting profile data:', profileData);
                setUserProfile(profileData);
                if (profileData) {
                    generateDailyGuidance(profileData);
                    // Generate AI guidance as well
                    generateAiDailyGuidance(profileData);
                }
            } else {
                console.log('No profile found - first time user');
                setUserProfile(null);
            }
        } catch (error) {
            if (error.response?.status !== 404) {
                console.error('Error loading profile:', error);
                Alert.alert('Error', 'Failed to load your profile');
            } else {
                console.log('No profile found - first time user');
            }
            setUserProfile(null);
        } finally {
            setLoading(false);
        }
    };

    const generateDailyGuidance = async (profile) => {
        try {
            const response = await api.post('/guidance/daily', {
                date: new Date().toISOString().split('T')[0]
            });

            if (response.data && response.data.success) {
                setDailyGuidance(response.data.data);
            }
        } catch (error) {
            console.error('Error generating guidance:', error);
            // Don't show error to user for guidance generation failure
        }
    };

    // Function to generate AI-powered daily guidance
    const generateAiDailyGuidance = async (profile = null) => {
        const profileToUse = profile || userProfile;
        if (!profileToUse) {
            Alert.alert('Profile Required', 'Please create your birth profile first to get personalized AI guidance.');
            return;
        }

        try {
            setLoadingAiGuidance(true);
            const response = await api.get('/guidance/daily-ai');

            if (response.data && response.data.success) {
                setAiGuidance(response.data.data);
            }
        } catch (error) {
            console.error('Error generating AI guidance:', error);
            Alert.alert('Error', 'Failed to generate AI guidance. Please try again later.');
        } finally {
            setLoadingAiGuidance(false);
        }
    };

    // Function to automatically calculate astrological data
    const calculateAstrologicalData = async () => {
        if (!formData.birthDate.trim() || !formData.birthTime.trim() || !formData.birthPlace.trim()) {
            return; // Need all three to calculate
        }

        try {
            setCalculating(true);
            const response = await api.post('/guidance/calculate', {
                birthDate: formData.birthDate,
                birthTime: formData.birthTime,
                birthPlace: formData.birthPlace
            });

            if (response.data && response.data.success) {
                setCalculatedData(response.data.data);
                setShowCalculatedData(true);
            }
        } catch (error) {
            console.error('Error calculating astrological data:', error);
            // Use fallback calculation or simply don't show
        } finally {
            setCalculating(false);
        }
    };

    // Auto-trigger calculation when birth details change
    useEffect(() => {
        if (formData.birthDate && formData.birthTime && formData.birthPlace) {
            const timeoutId = setTimeout(calculateAstrologicalData, 1000); // Debounce for 1 second
            return () => clearTimeout(timeoutId);
        } else {
            setCalculatedData(null);
            setShowCalculatedData(false);
        }
    }, [formData.birthDate, formData.birthTime, formData.birthPlace]);

    const handleSaveProfile = async () => {
        // Validation
        if (!formData.name.trim() || !formData.birthDate.trim() || !formData.birthPlace.trim()) {
            Alert.alert('Missing Information', 'Please fill in your name, birth date, and birth place.');
            return;
        }

        try {
            setLoading(true);

            // Prepare data with default birth time if not provided
            const dataToSend = {
                ...formData,
                birthTime: formData.birthTime.trim() || '12:00', // Default to noon if no time provided
                name: formData.name.trim(),
                birthDate: formData.birthDate.trim(),
                birthPlace: formData.birthPlace.trim()
            };

            // Log the data being sent to see what's happening
            console.log('Sending profile data:', JSON.stringify(dataToSend, null, 2));

            const response = await api.post('/guidance/profile', dataToSend);
            console.log('Full API Response:', JSON.stringify(response.data, null, 2));

            if (response.data && response.data.success) {
                const savedProfile = response.data.profile || response.data.data;
                console.log('Profile saved successfully, setting state:', savedProfile);
                setUserProfile(savedProfile);
                setShowProfileModal(false);
                Alert.alert('Success', 'Your birth profile has been saved!');
                if (savedProfile) {
                    generateDailyGuidance(savedProfile);
                    generateAiDailyGuidance(savedProfile);
                }
            }
        } catch (error) {
            console.error('Error saving profile:', error);

            // More detailed error logging
            if (error.response && error.response.data) {
                console.error('API Response Error:', JSON.stringify(error.response.data, null, 2));

                if (error.response.data.errors) {
                    const errorMessages = error.response.data.errors.map(err =>
                        `${err.path || err.field || 'Field'}: ${err.msg || err.message}`
                    );
                    Alert.alert('Validation Error', errorMessages.join('\n'));
                } else {
                    Alert.alert('Error', error.response.data.message || 'Failed to save your profile. Please try again.');
                }
            } else {
                Alert.alert('Error', 'Failed to save your profile. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateProfile = () => {
        if (userProfile) {
            setFormData({
                name: userProfile.name || '',
                birthDate: userProfile.birthDate || '',
                birthTime: userProfile.birthTime || '',
                birthPlace: userProfile.birthPlace || ''
            });
        }
        setShowProfileModal(true);
    };

    const handleAddProfile = () => {
        console.log('Opening profile modal...');
        setFormData({
            name: '',
            birthDate: '',
            birthTime: '',
            birthPlace: ''
        });
        setShowProfileModal(true);
    };

    return (
        <View style={styles.container}>
            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                <View style={styles.header}>
                    <Text style={styles.title}>Daily Guidance</Text>
                    <Text style={styles.subtitle}>Personalized spiritual guidance from sanatanaguru</Text>
                </View>

                {!userProfile ? (
                    <View style={styles.emptyState}>
                        <Ionicons name="star-outline" size={80} color={colors.primary} />
                        <Text style={styles.emptyTitle}>Create Your Birth Profile</Text>
                        <Text style={styles.emptyText}>
                            Add your birth information to receive personalized daily guidance
                            based on Vedic astrology and sanatanaguru's teachings.
                        </Text>
                        <TouchableOpacity style={styles.addButton} onPress={handleAddProfile}>
                            <Ionicons name="add" size={24} color={colors.textLight} />
                            <Text style={styles.addButtonText}>Add Birth Details</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <View>
                        <View style={styles.profileCard}>
                            <View style={styles.profileHeader}>
                                <View>
                                    <Text style={styles.profileName}>{userProfile.name}</Text>
                                    <Text style={styles.profileDetails}>
                                        Born: {userProfile.birthDate}
                                        {userProfile.birthTime && ` at ${userProfile.birthTime}`}
                                    </Text>
                                    <Text style={styles.profileDetails}>
                                        Place: {userProfile.birthPlace}
                                    </Text>
                                </View>
                                <TouchableOpacity
                                    style={styles.editButton}
                                    onPress={handleUpdateProfile}
                                >
                                    <Ionicons name="pencil" size={20} color={colors.primary} />
                                </TouchableOpacity>
                            </View>
                        </View>

                        {dailyGuidance && (
                            <View style={styles.guidanceCard}>
                                <View style={styles.guidanceHeader}>
                                    <Ionicons name="sunny" size={24} color={colors.accent} />
                                    <Text style={styles.guidanceTitle}>Today's Guidance</Text>
                                </View>

                                <Text style={styles.guidanceDate}>
                                    {new Date().toLocaleDateString('en-US', {
                                        weekday: 'long',
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric'
                                    })}
                                </Text>

                                <View style={styles.guidanceSection}>
                                    <Text style={styles.guidanceSectionTitle}>🌅 Morning Reflection</Text>
                                    <Text style={styles.guidanceText}>{dailyGuidance.morningGuidance}</Text>
                                </View>

                                <View style={styles.guidanceSection}>
                                    <Text style={styles.guidanceSectionTitle}>🎯 Daily Focus</Text>
                                    <Text style={styles.guidanceText}>{dailyGuidance.dailyFocus}</Text>
                                </View>

                                <View style={styles.guidanceSection}>
                                    <Text style={styles.guidanceSectionTitle}>🌙 Evening Practice</Text>
                                    <Text style={styles.guidanceText}>{dailyGuidance.eveningPractice}</Text>
                                </View>

                                {dailyGuidance.spiritualAdvice && (
                                    <View style={styles.guidanceSection}>
                                        <Text style={styles.guidanceSectionTitle}>💫 Spiritual Insight</Text>
                                        <Text style={styles.guidanceText}>{dailyGuidance.spiritualAdvice}</Text>
                                    </View>
                                )}
                            </View>
                        )}

                        {/* AI-Powered Daily Guidance Section */}
                        {aiGuidance && aiGuidance.guidance && (
                            <View style={styles.aiGuidanceCard}>
                                <View style={styles.aiGuidanceHeader}>
                                    <Ionicons name="sparkles" size={24} color={colors.accent} />
                                    <Text style={styles.aiGuidanceTitle}>sanatanaguru's Personal Guidance</Text>
                                    {aiGuidance.fromCache && (
                                        <View style={styles.cacheIndicator}>
                                            <Text style={styles.cacheText}>Today's</Text>
                                        </View>
                                    )}
                                </View>

                                <Text style={styles.aiGuidanceDate}>
                                    Divine guidance for {new Date().toLocaleDateString('en-US', {
                                        weekday: 'long',
                                        month: 'long',
                                        day: 'numeric'
                                    })}
                                </Text>

                                {/* Lucky Color */}
                                <View style={styles.guidanceItem}>
                                    <View style={styles.guidanceItemHeader}>
                                        <View style={[styles.colorBox, { backgroundColor: aiGuidance.guidance.luckyColor?.toLowerCase() || '#FFD700' }]} />
                                        <Text style={styles.guidanceItemTitle}>Lucky Color: {aiGuidance.guidance.luckyColor}</Text>
                                    </View>
                                    <Text style={styles.guidanceItemDesc}>{aiGuidance.guidance.colorDescription}</Text>
                                </View>

                                {/* Lucky Number */}
                                <View style={styles.guidanceItem}>
                                    <View style={styles.guidanceItemHeader}>
                                        <View style={styles.numberBox}>
                                            <Text style={styles.numberText}>{aiGuidance.guidance.luckyNumber}</Text>
                                        </View>
                                        <Text style={styles.guidanceItemTitle}>Lucky Number: {aiGuidance.guidance.luckyNumber}</Text>
                                    </View>
                                    <Text style={styles.guidanceItemDesc}>{aiGuidance.guidance.numberDescription}</Text>
                                </View>

                                {/* Lucky Gemstone */}
                                <View style={styles.guidanceItem}>
                                    <View style={styles.guidanceItemHeader}>
                                        <Ionicons name="diamond-outline" size={20} color={colors.accent} />
                                        <Text style={styles.guidanceItemTitle}>Lucky Gemstone: {aiGuidance.guidance.luckyGemstone}</Text>
                                    </View>
                                    <Text style={styles.guidanceItemDesc}>{aiGuidance.guidance.gemstoneDescription}</Text>
                                </View>

                                {/* Daily Prediction */}
                                <View style={styles.guidanceItem}>
                                    <View style={styles.guidanceItemHeader}>
                                        <Ionicons name="sunny-outline" size={20} color={colors.accent} />
                                        <Text style={styles.guidanceItemTitle}>Daily Prediction</Text>
                                    </View>
                                    <Text style={styles.guidanceItemDesc}>{aiGuidance.guidance.dailyPrediction}</Text>
                                </View>

                                {/* Spiritual Advice */}
                                <View style={styles.guidanceItem}>
                                    <View style={styles.guidanceItemHeader}>
                                        <Ionicons name="leaf-outline" size={20} color={colors.accent} />
                                        <Text style={styles.guidanceItemTitle}>Spiritual Advice</Text>
                                    </View>
                                    <Text style={styles.guidanceItemDesc}>{aiGuidance.guidance.spiritualAdvice}</Text>
                                </View>

                                {/* Health Tip */}
                                <View style={styles.guidanceItem}>
                                    <View style={styles.guidanceItemHeader}>
                                        <Ionicons name="heart-outline" size={20} color={colors.accent} />
                                        <Text style={styles.guidanceItemTitle}>Health Tip</Text>
                                    </View>
                                    <Text style={styles.guidanceItemDesc}>{aiGuidance.guidance.healthTip}</Text>
                                </View>
                            </View>
                        )}

                        {/* Button to refresh AI guidance */}
                        {userProfile && (
                            <TouchableOpacity
                                style={styles.refreshAiButton}
                                onPress={() => generateAiDailyGuidance()}
                                disabled={loadingAiGuidance}
                            >
                                <Ionicons
                                    name={loadingAiGuidance ? "hourglass" : "refresh"}
                                    size={20}
                                    color={colors.textLight}
                                />
                                <Text style={styles.refreshAiButtonText}>
                                    {loadingAiGuidance ? 'Generating AI Guidance...' :
                                        aiGuidance?.fromCache ? "Today's Guidance (Generated)" : 'Get Today\'s AI Guidance'}
                                </Text>
                            </TouchableOpacity>
                        )}

                        {!dailyGuidance && !loading && (
                            <View style={styles.noGuidanceCard}>
                                <Ionicons name="refresh" size={48} color={colors.textSecondary} />
                                <Text style={styles.noGuidanceText}>
                                    Today's guidance will appear here once generated.
                                </Text>
                            </View>
                        )}
                    </View>
                )}

                {loading && (
                    <View style={styles.loadingContainer}>
                        <Text style={styles.loadingText}>Loading...</Text>
                    </View>
                )}
            </ScrollView>

            <Modal
                visible={showProfileModal}
                animationType="slide"
                presentationStyle="pageSheet"
                onRequestClose={() => setShowProfileModal(false)}
            >
                <KeyboardAvoidingView
                    style={styles.modalContainer}
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
                >
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Birth Information</Text>
                        <TouchableOpacity
                            style={styles.closeButton}
                            onPress={() => setShowProfileModal(false)}
                        >
                            <Ionicons name="close" size={24} color={colors.text} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView
                        style={styles.modalContent}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                    >
                        <View style={styles.formGroup}>
                            <Text style={styles.label}>Full Name *</Text>
                            <TextInput
                                style={styles.input}
                                value={formData.name}
                                onChangeText={(text) => setFormData({ ...formData, name: text })}
                                placeholder="Enter your full name"
                                placeholderTextColor={colors.placeholder}
                            />
                        </View>

                        <View style={styles.formGroup}>
                            <Text style={styles.label}>Birth Date *</Text>
                            <TextInput
                                style={styles.input}
                                value={formData.birthDate}
                                onChangeText={(text) => setFormData({ ...formData, birthDate: text })}
                                placeholder="DD/MM/YYYY"
                                placeholderTextColor={colors.placeholder}
                            />
                            <Text style={styles.helpText}>Format: Day/Month/Year (e.g., 15/08/1990)</Text>
                        </View>

                        <View style={styles.formGroup}>
                            <Text style={styles.label}>Birth Time</Text>
                            <TextInput
                                style={styles.input}
                                value={formData.birthTime}
                                onChangeText={(text) => setFormData({ ...formData, birthTime: text })}
                                placeholder="HH:MM AM/PM"
                                placeholderTextColor={colors.placeholder}
                            />
                            <Text style={styles.helpText}>Format: Hour:Minute AM/PM (e.g., 2:30 PM)</Text>
                        </View>

                        <View style={styles.formGroup}>
                            <Text style={styles.label}>Birth Place *</Text>
                            <TextInput
                                style={styles.input}
                                value={formData.birthPlace}
                                onChangeText={(text) => setFormData({ ...formData, birthPlace: text })}
                                placeholder="City, State/Province, Country"
                                placeholderTextColor={colors.placeholder}
                            />
                        </View>

                        {/* Show calculated astrological data */}
                        {calculating && (
                            <View style={styles.calculatingContainer}>
                                <Text style={styles.calculatingText}>🔮 Calculating astrological details...</Text>
                            </View>
                        )}

                        {showCalculatedData && calculatedData && (
                            <View style={styles.calculatedDataContainer}>
                                <View style={styles.calculatedHeader}>
                                    <Ionicons name="star" size={20} color={colors.accent} />
                                    <Text style={styles.calculatedTitle}>Calculated Astrological Data</Text>
                                </View>
                                <View style={styles.calculatedGrid}>
                                    <View style={styles.calculatedItem}>
                                        <Text style={styles.calculatedLabel}>Nakshatra:</Text>
                                        <Text style={styles.calculatedValue}>{calculatedData.nakshatra}</Text>
                                    </View>
                                    <View style={styles.calculatedItem}>
                                        <Text style={styles.calculatedLabel}>Rashi:</Text>
                                        <Text style={styles.calculatedValue}>{calculatedData.rashi}</Text>
                                    </View>
                                    <View style={styles.calculatedItem}>
                                        <Text style={styles.calculatedLabel}>Moon Sign:</Text>
                                        <Text style={styles.calculatedValue}>{calculatedData.moonSign}</Text>
                                    </View>
                                    <View style={styles.calculatedItem}>
                                        <Text style={styles.calculatedLabel}>Sun Sign:</Text>
                                        <Text style={styles.calculatedValue}>{calculatedData.sunSign}</Text>
                                    </View>
                                </View>
                                {calculatedData.fallback && (
                                    <Text style={styles.fallbackNote}>
                                        ⚠️ Using fallback calculation method
                                    </Text>
                                )}
                            </View>
                        )}

                        <TouchableOpacity
                            style={[styles.saveButton, loading && styles.disabledButton]}
                            onPress={handleSaveProfile}
                            disabled={loading}
                        >
                            <Text style={styles.saveButtonText}>
                                {loading ? 'Saving...' : 'Save Profile'}
                            </Text>
                        </TouchableOpacity>

                        <View style={{ height: 100 }} />
                    </ScrollView>
                </KeyboardAvoidingView>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    content: {
        flex: 1,
        padding: 20,
    },
    header: {
        marginBottom: 30,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: colors.text,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: colors.textSecondary,
        textAlign: 'center',
        marginTop: 5,
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
    },
    emptyTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.text,
        marginTop: 20,
        marginBottom: 10,
    },
    emptyText: {
        fontSize: 16,
        color: colors.textSecondary,
        textAlign: 'center',
        lineHeight: 24,
        marginBottom: 30,
    },
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.primary,
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 25,
    },
    addButtonText: {
        color: colors.textLight,
        fontSize: 16,
        fontWeight: '600',
        marginLeft: 8,
    },
    profileCard: {
        backgroundColor: colors.cardBackground,
        padding: 20,
        borderRadius: 15,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    profileHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    profileName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.text,
    },
    profileDetails: {
        fontSize: 14,
        color: colors.textSecondary,
        marginTop: 2,
    },
    editButton: {
        padding: 8,
        backgroundColor: colors.background,
        borderRadius: 20,
    },
    guidanceCard: {
        backgroundColor: colors.cardBackground,
        padding: 20,
        borderRadius: 15,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    guidanceHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
    },
    guidanceTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.text,
        marginLeft: 10,
    },
    guidanceDate: {
        fontSize: 14,
        color: colors.textSecondary,
        marginBottom: 20,
    },
    guidanceSection: {
        marginBottom: 20,
    },
    guidanceSectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
        marginBottom: 8,
    },
    guidanceText: {
        fontSize: 15,
        color: colors.textSecondary,
        lineHeight: 22,
    },
    // AI Guidance Styles
    aiGuidanceCard: {
        backgroundColor: colors.cardBackground,
        padding: 20,
        borderRadius: 15,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        borderLeftWidth: 4,
        borderLeftColor: colors.accent,
    },
    aiGuidanceHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
        justifyContent: 'space-between',
    },
    aiGuidanceTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.text,
        marginLeft: 10,
        flex: 1,
    },
    aiLoadingIndicator: {
        backgroundColor: colors.primary + '20',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 15,
    },
    aiLoadingText: {
        fontSize: 12,
        color: colors.primary,
        fontWeight: '600',
    },
    aiGuidanceDate: {
        fontSize: 14,
        color: colors.textSecondary,
        marginBottom: 15,
        fontStyle: 'italic',
    },
    aiGuidanceContent: {
        backgroundColor: colors.background + 'AA',
        padding: 15,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colors.accent + '30',
    },
    aiGuidanceText: {
        fontSize: 15,
        color: colors.text,
        lineHeight: 24,
        fontStyle: 'italic',
    },
    refreshAiButton: {
        backgroundColor: colors.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 15,
        borderRadius: 10,
        marginBottom: 20,
        marginTop: 10,
    },
    refreshAiButtonText: {
        color: colors.textLight,
        fontSize: 16,
        fontWeight: '600',
        marginLeft: 8,
    },
    // New structured guidance styles
    cacheIndicator: {
        backgroundColor: colors.success + '20',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 10,
    },
    cacheText: {
        fontSize: 10,
        color: colors.success,
        fontWeight: '600',
    },
    guidanceItem: {
        marginBottom: 16,
        padding: 12,
        backgroundColor: colors.background + '80',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.accent + '20',
    },
    guidanceItemHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    guidanceItemTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
        marginLeft: 8,
        flex: 1,
    },
    guidanceItemDesc: {
        fontSize: 14,
        color: colors.textSecondary,
        lineHeight: 20,
        marginLeft: 28,
    },
    colorBox: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: colors.text + '30',
    },
    numberBox: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: colors.accent,
        alignItems: 'center',
        justifyContent: 'center',
    },
    numberText: {
        color: colors.textLight,
        fontSize: 12,
        fontWeight: 'bold',
    },
    noGuidanceCard: {
        backgroundColor: colors.cardBackground,
        padding: 40,
        borderRadius: 15,
        alignItems: 'center',
        marginBottom: 20,
    },
    noGuidanceText: {
        fontSize: 16,
        color: colors.textSecondary,
        textAlign: 'center',
        marginTop: 15,
    },
    loadingContainer: {
        alignItems: 'center',
        paddingVertical: 20,
    },
    loadingText: {
        fontSize: 16,
        color: colors.textSecondary,
    },
    modalContainer: {
        flex: 1,
        backgroundColor: colors.background,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        paddingTop: 60,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    modalTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.text,
    },
    closeButton: {
        padding: 8,
        backgroundColor: colors.cardBackground,
        borderRadius: 20,
    },
    modalContent: {
        flex: 1,
        padding: 20,
    },
    formGroup: {
        marginBottom: 20,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
        marginBottom: 8,
    },
    input: {
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 10,
        padding: 15,
        fontSize: 16,
        color: colors.text,
        backgroundColor: colors.cardBackground,
    },
    textArea: {
        height: 80,
        textAlignVertical: 'top',
    },
    helpText: {
        fontSize: 12,
        color: colors.textSecondary,
        marginTop: 5,
    },
    saveButton: {
        backgroundColor: colors.primary,
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 20,
    },
    saveButtonText: {
        color: colors.textLight,
        fontSize: 18,
        fontWeight: '600',
    },
    disabledButton: {
        opacity: 0.6,
    },
    // Calculated data styles
    calculatingContainer: {
        backgroundColor: colors.cardBackground,
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginBottom: 20,
        borderLeftWidth: 4,
        borderLeftColor: colors.accent,
    },
    calculatingText: {
        color: colors.text,
        fontSize: 14,
        fontStyle: 'italic',
    },
    calculatedDataContainer: {
        backgroundColor: colors.cardBackground,
        padding: 15,
        borderRadius: 10,
        marginBottom: 20,
        borderLeftWidth: 4,
        borderLeftColor: colors.accent,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    calculatedHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
    },
    calculatedTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
        marginLeft: 8,
    },
    calculatedGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    calculatedItem: {
        width: '48%',
        marginBottom: 10,
    },
    calculatedLabel: {
        fontSize: 12,
        color: colors.textSecondary,
        fontWeight: '500',
    },
    calculatedValue: {
        fontSize: 14,
        color: colors.accent,
        fontWeight: '600',
        marginTop: 2,
    },
    fallbackNote: {
        fontSize: 11,
        color: colors.textSecondary,
        fontStyle: 'italic',
        marginTop: 10,
    },
});

export default DailyGuidanceScreen;