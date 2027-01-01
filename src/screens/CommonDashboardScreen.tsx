import React, { useCallback, useState } from 'react';
import {
    Alert,
    ActivityIndicator,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationProp, ParamListBase, useFocusEffect, useNavigation } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { COLORS } from '../theme';
import {
    changeCommonPassword,
    checkInCommonEmployee,
    checkOutCommonEmployee,
    CommonDashboard,
    CommonEmployeeAttendance,
    getCommonApiErrorMessage,
    getCommonDashboard,
    getCommonEmployeeAttendance,
    logoutCommonUser,
} from '../common/api';
import { CHECK_IN_RADIUS_METERS, getEmployeeCheckInLocation } from '../teachers/employeeLocation';

function formatDate(value: string | null): string {
    if (!value) {
        return '';
    }

    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString();
}

function formatTime(value: string | null): string | null {
    if (!value) {
        return null;
    }

    const date = new Date(value);
    return Number.isNaN(date.getTime())
        ? null
        : date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

const COMMON_TABS = [
    { key: 'home', label: 'Home', icon: 'home-outline' },
    { key: 'attendance', label: 'Attendance', icon: 'checkmark-circle-outline' },
    { key: 'profile', label: 'Profile', icon: 'person-circle-outline' },
    { key: 'notices', label: 'Notices', icon: 'megaphone-outline' },
] as const;

type CommonTab = typeof COMMON_TABS[number]['key'];

export default function CommonDashboardScreen() {
    const navigation = useNavigation<NavigationProp<ParamListBase>>();
    const insets = useSafeAreaInsets();
    const [activeTab, setActiveTab] = useState<CommonTab>('home');
    const [dashboard, setDashboard] = useState<CommonDashboard | null>(null);
    const [loading, setLoading] = useState(true);
    const [loggingOut, setLoggingOut] = useState(false);
    const [employeeAttendance, setEmployeeAttendance] = useState<CommonEmployeeAttendance | null>(null);
    const [attendanceLoading, setAttendanceLoading] = useState(true);
    const [checkingAttendance, setCheckingAttendance] = useState(false);
    const [attendanceError, setAttendanceError] = useState('');
    const [attendanceMessage, setAttendanceMessage] = useState('');
    const [error, setError] = useState('');
    const [passwordModalVisible, setPasswordModalVisible] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [passwordSaving, setPasswordSaving] = useState(false);
    const [passwordError, setPasswordError] = useState('');

    const loadDashboard = useCallback(() => {
        let active = true;
        setLoading(true);
        setAttendanceLoading(true);
        const load = async () => {
            try {
                const data = await getCommonDashboard();
                if (!active) {
                    return;
                }

                setDashboard(data);
                setError('');
                setAttendanceLoading(true);
                setAttendanceError('');
                try {
                    const attendance = await getCommonEmployeeAttendance();
                    if (active) {
                        setEmployeeAttendance(attendance);
                    }
                } catch (requestError) {
                    if (active) {
                        setAttendanceError(getCommonApiErrorMessage(requestError));
                    }
                } finally {
                    if (active) {
                        setAttendanceLoading(false);
                    }
                }
            } catch (requestError) {
                if (active) {
                    setError(getCommonApiErrorMessage(requestError));
                    setAttendanceLoading(false);
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };
        load();

        return () => {
            active = false;
        };
    }, []);

    useFocusEffect(loadDashboard);

    const closePasswordModal = () => {
        if (passwordSaving) {
            return;
        }

        setPasswordModalVisible(false);
        setCurrentPassword('');
        setNewPassword('');
        setPasswordConfirmation('');
        setPasswordError('');
    };

    const submitPasswordChange = async () => {
        setPasswordError('');
        if (!currentPassword || !newPassword || !passwordConfirmation) {
            setPasswordError('Complete all three password fields.');
            return;
        }
        if (newPassword.length < 8) {
            setPasswordError('The new password must be at least 8 characters.');
            return;
        }
        if (newPassword !== passwordConfirmation) {
            setPasswordError('The new passwords do not match.');
            return;
        }

        setPasswordSaving(true);
        try {
            await changeCommonPassword(currentPassword, newPassword, passwordConfirmation);
            setPasswordModalVisible(false);
            setCurrentPassword('');
            setNewPassword('');
            setPasswordConfirmation('');
            Alert.alert('Password updated', 'Your password was changed successfully.');
        } catch (requestError) {
            setPasswordError(getCommonApiErrorMessage(requestError));
        } finally {
            setPasswordSaving(false);
        }
    };

    const handleEmployeeAttendance = async () => {
        if (checkingAttendance || attendanceLoading || employeeAttendance?.checked_out) {
            return;
        }

        setCheckingAttendance(true);
        setAttendanceError('');
        setAttendanceMessage('');
        try {
            const location = await getEmployeeCheckInLocation();
            const input = {
                latitude: location.latitude,
                longitude: location.longitude,
                captured_at: location.capturedAt,
            };
            const checkingOut = Boolean(employeeAttendance?.checked_in);
            const attendance = checkingOut
                ? await checkOutCommonEmployee(input)
                : await checkInCommonEmployee(input);
            setEmployeeAttendance(attendance);
            setAttendanceMessage(
                checkingOut
                    ? 'Your check-out time was saved.'
                    : 'Your check-in time and GPS location were saved.',
            );
        } catch (requestError) {
            setAttendanceError(getCommonApiErrorMessage(requestError));
        } finally {
            setCheckingAttendance(false);
        }
    };

    const signOut = async () => {
        if (loggingOut) {
            return;
        }

        setLoggingOut(true);
        try {
            const accessToken = await AsyncStorage.getItem('access_token');
            if (accessToken) {
                logoutCommonUser(accessToken).catch(requestError => {
                    console.error('Failed to revoke common user API token:', requestError);
                    Alert.alert(
                        'Signed out',
                        'This device was signed out, but the server could not revoke the token.',
                    );
                });
            }
        } catch (requestError) {
            console.error('Could not read the common user API token:', requestError);
        }

        try {
            await AsyncStorage.multiRemove(['access_token', 'user_id', 'user', 'user_role']);
        } catch (storageError) {
            console.error('Failed to clear common user session:', storageError);
            Alert.alert(
                'Signed out',
                'Could not clear the saved session from this device. Please sign in again if it reopens.',
            );
        } finally {
            navigation.reset({
                index: 0,
                routes: [{ name: 'Auth' }],
            });
            setLoggingOut(false);
        }
    };

    const summary = dashboard?.summary;
    const metrics = [
        { label: 'Total students', value: dashboard ? String(summary?.active_students ?? 0) : '—' },
        { label: 'Employees', value: dashboard ? String(summary?.active_employees ?? 0) : '—' },
        { label: 'Attendance %', value: dashboard ? `${summary?.today_attendance_rate ?? 0}%` : '—' },
        { label: 'Result %', value: dashboard ? `${summary?.result_percentage ?? 0}%` : '—' },
    ];

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                <View style={styles.header}>
                    <View>
                        <Text style={styles.eyebrow}>{dashboard?.school_name ?? 'School App'}</Text>
                        <Text style={styles.greeting}>
                            {dashboard ? `Welcome, ${dashboard.user.name}` : 'Welcome'}
                        </Text>
                        <Text style={styles.role}>
                            {dashboard?.user.role_label ?? 'Dashboard'}
                        </Text>
                    </View>
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Sign out"
                        disabled={loggingOut}
                        onPress={signOut}
                        style={styles.signOut}
                    >
                        {loggingOut
                            ? <ActivityIndicator color={COLORS.primary} />
                            : <Ionicons name="log-out-outline" size={22} color={COLORS.primary} />}
                    </Pressable>
                </View>

                {loading ? <ActivityIndicator style={styles.loader} color={COLORS.primary} /> : null}
                {error ? <Text style={styles.error}>{error}</Text> : null}

                {activeTab === 'home' ? (
                    <>
                        <Text style={styles.sectionTitle}>School overview</Text>
                        <View style={styles.metrics}>
                            {metrics.map(metric => (
                                <View key={metric.label} style={styles.metric}>
                                    <Text style={styles.metricValue}>{metric.value}</Text>
                                    <Text style={styles.metricLabel}>{metric.label}</Text>
                                </View>
                            ))}
                        </View>
                        {dashboard?.linked_student ? (
                            <View style={styles.card}>
                                <Text style={styles.cardTitle}>Linked student</Text>
                                <Text style={styles.profileName}>{dashboard.linked_student.name}</Text>
                                <Text style={styles.detail}>
                                    {dashboard.linked_student.class_name ?? 'Class not assigned'}
                                    {dashboard.linked_student.section_name
                                        ? ` · ${dashboard.linked_student.section_name}`
                                        : ''}
                                </Text>
                                <Text style={styles.detail}>
                                    Attendance: {dashboard.linked_student.attendance_rate}%
                                </Text>
                            </View>
                        ) : null}
                    </>
                ) : null}

                {activeTab === 'attendance' ? (
                    <View style={styles.card}>
                        <View style={styles.attendanceHeader}>
                            <View style={styles.attendanceIcon}>
                                <Ionicons name="location-outline" size={21} color={COLORS.primary} />
                            </View>
                            <View style={styles.attendanceDetails}>
                                <Text style={styles.cardTitle}>Employee Check In</Text>
                                <Text style={styles.detail}>
                                    {!dashboard
                                        ? 'Loading attendance status...'
                                        : attendanceLoading
                                            ? "Loading today's attendance..."
                                            : employeeAttendance?.checked_out
                                                ? `Checked out${formatTime(employeeAttendance.checked_out_at)
                                                    ? ` at ${formatTime(employeeAttendance.checked_out_at)}`
                                                    : ' today.'}`
                                                : employeeAttendance?.checked_in
                                                    ? `Checked in${formatTime(employeeAttendance.checked_in_at)
                                                        ? ` at ${formatTime(employeeAttendance.checked_in_at)}`
                                                        : ' today.'}`
                                                    : 'Record your arrival for today.'}
                                </Text>
                            </View>
                            <Pressable
                                accessibilityRole="button"
                                disabled={
                                    attendanceLoading
                                    || checkingAttendance
                                    || Boolean(employeeAttendance?.checked_out)
                                }
                                onPress={handleEmployeeAttendance}
                                style={[
                                    styles.attendanceButton,
                                    (
                                        attendanceLoading
                                        || checkingAttendance
                                        || employeeAttendance?.checked_out
                                    ) && styles.attendanceButtonDisabled,
                                ]}
                            >
                                {checkingAttendance ? (
                                    <ActivityIndicator size="small" color="#FFFFFF" />
                                ) : (
                                    <Text style={styles.attendanceButtonText}>
                                        {employeeAttendance?.checked_out
                                            ? 'Done'
                                            : employeeAttendance?.checked_in
                                                ? 'Check Out'
                                                : 'Check In'}
                                    </Text>
                                )}
                            </Pressable>
                        </View>
                        <Text style={styles.attendanceNote}>
                            Check in and out within {
                                employeeAttendance?.allowed_radius_meters ?? CHECK_IN_RADIUS_METERS
                            } meters of the school.
                        </Text>
                        {attendanceError ? <Text style={styles.error}>{attendanceError}</Text> : null}
                        {attendanceMessage ? <Text style={styles.attendanceSuccess}>{attendanceMessage}</Text> : null}
                    </View>
                ) : null}

                {activeTab === 'profile' ? (
                    <>
                        <View style={styles.card}>
                            <Text style={styles.cardTitle}>Employee profile</Text>
                            <Text style={styles.profileName}>
                                {dashboard?.profile?.name ?? dashboard?.user.name ?? 'Loading profile...'}
                            </Text>
                            {dashboard?.profile?.designation ? (
                                <Text style={styles.detail}>{dashboard.profile.designation}</Text>
                            ) : dashboard ? (
                                <Text style={styles.detail}>{dashboard.user.role_label}</Text>
                            ) : null}
                            {dashboard?.profile?.email ? (
                                <Text style={styles.detail}>{dashboard.profile.email}</Text>
                            ) : null}
                            {dashboard?.profile?.phone ? (
                                <Text style={styles.detail}>{dashboard.profile.phone}</Text>
                            ) : null}
                            {dashboard?.profile?.duty_start || dashboard?.profile?.duty_end ? (
                                <Text style={styles.detail}>
                                    Duty: {dashboard.profile.duty_start ?? 'Not set'} – {dashboard.profile.duty_end ?? 'Not set'}
                                </Text>
                            ) : null}
                            {dashboard && !dashboard.profile ? (
                                <Text style={styles.detail}>Employee details are not linked to this account.</Text>
                            ) : null}
                        </View>

                        <View style={styles.card}>
                            <Text style={styles.cardTitle}>Account security</Text>
                            <Text style={styles.detail}>Change your password to keep your account secure.</Text>
                            <Pressable
                                accessibilityRole="button"
                                onPress={() => {
                                    setPasswordError('');
                                    setPasswordModalVisible(true);
                                }}
                                style={styles.passwordButton}
                            >
                                <Ionicons name="lock-closed-outline" size={18} color="#FFFFFF" />
                                <Text style={styles.passwordButtonText}>Change password</Text>
                            </Pressable>
                        </View>
                    </>
                ) : null}

                {activeTab === 'notices' ? (
                    <>
                        <Text style={styles.sectionTitle}>School notices</Text>
                        {!loading && dashboard?.notices.length === 0 ? (
                            <Text style={styles.empty}>No recent notices.</Text>
                        ) : null}
                        {dashboard?.notices.map(notice => (
                            <View key={notice.id} style={styles.notice}>
                                <View style={styles.noticeIcon}>
                                    <Ionicons name="megaphone-outline" size={19} color={COLORS.primary} />
                                </View>
                                <View style={styles.noticeText}>
                                    <Text style={styles.noticeTitle}>{notice.title}</Text>
                                    <Text style={styles.noticeBody} numberOfLines={3}>{notice.content}</Text>
                                    <Text style={styles.noticeDate}>{formatDate(notice.published_at)}</Text>
                                </View>
                            </View>
                        ))}
                    </>
                ) : null}
            </ScrollView>
            <View style={[styles.tabBar, { paddingBottom: 6 + insets.bottom }]}>
                {COMMON_TABS.map(tab => {
                    const selected = activeTab === tab.key;
                    return (
                        <Pressable
                            key={tab.key}
                            accessibilityRole="tab"
                            accessibilityState={{ selected }}
                            onPress={() => setActiveTab(tab.key)}
                            style={styles.tabItem}
                        >
                            <Ionicons
                                name={tab.icon}
                                size={21}
                                color={selected ? COLORS.primary : COLORS.muted}
                            />
                            <Text style={[styles.tabLabel, selected && styles.tabLabelActive]}>
                                {tab.label}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>
            <Modal
                visible={passwordModalVisible}
                transparent
                animationType="slide"
                onRequestClose={closePasswordModal}
            >
                <View style={styles.modalBackdrop}>
                    <View style={styles.modalPanel}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Change password</Text>
                            <Pressable
                                accessibilityRole="button"
                                accessibilityLabel="Close change password"
                                disabled={passwordSaving}
                                onPress={closePasswordModal}
                            >
                                <Ionicons name="close" size={24} color={COLORS.text} />
                            </Pressable>
                        </View>
                        <Text style={styles.detail}>
                            Enter your current password and choose a new password with at least 8 characters.
                        </Text>
                        <TextInput
                            value={currentPassword}
                            onChangeText={setCurrentPassword}
                            placeholder="Current password"
                            secureTextEntry
                            autoCapitalize="none"
                            autoComplete="current-password"
                            style={styles.passwordInput}
                        />
                        <TextInput
                            value={newPassword}
                            onChangeText={setNewPassword}
                            placeholder="New password"
                            secureTextEntry
                            autoCapitalize="none"
                            autoComplete="new-password"
                            style={styles.passwordInput}
                        />
                        <TextInput
                            value={passwordConfirmation}
                            onChangeText={setPasswordConfirmation}
                            placeholder="Confirm new password"
                            secureTextEntry
                            autoCapitalize="none"
                            autoComplete="new-password"
                            style={styles.passwordInput}
                        />
                        {passwordError ? <Text style={styles.error}>{passwordError}</Text> : null}
                        <Pressable
                            accessibilityRole="button"
                            disabled={passwordSaving}
                            onPress={submitPasswordChange}
                            style={[styles.passwordSubmit, passwordSaving && styles.attendanceButtonDisabled]}
                        >
                            {passwordSaving ? (
                                <ActivityIndicator size="small" color="#FFFFFF" />
                            ) : (
                                <Text style={styles.passwordButtonText}>Update password</Text>
                            )}
                        </Pressable>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    content: {
        padding: 18,
        paddingBottom: 32,
    },
    tabBar: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingTop: 8,
        paddingBottom: 6,
        backgroundColor: COLORS.surface,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },
    tabItem: {
        minWidth: 72,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 3,
        paddingVertical: 3,
    },
    tabLabel: {
        color: COLORS.muted,
        fontSize: 10,
        fontWeight: '600',
    },
    tabLabelActive: {
        color: COLORS.primary,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    eyebrow: {
        color: COLORS.muted,
        fontSize: 13,
        fontWeight: '600',
    },
    greeting: {
        color: COLORS.text,
        fontSize: 23,
        fontWeight: '700',
        marginTop: 4,
    },
    role: {
        color: COLORS.primary,
        fontSize: 14,
        marginTop: 3,
    },
    signOut: {
        width: 42,
        height: 42,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 14,
        backgroundColor: COLORS.surface,
    },
    loader: {
        marginVertical: 24,
    },
    error: {
        color: COLORS.red,
        marginBottom: 14,
    },
    card: {
        backgroundColor: COLORS.surface,
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
    },
    cardTitle: {
        color: COLORS.muted,
        fontSize: 13,
        fontWeight: '600',
        marginBottom: 8,
    },
    profileName: {
        color: COLORS.text,
        fontSize: 17,
        fontWeight: '700',
        marginBottom: 4,
    },
    passwordButton: {
        minHeight: 42,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        marginTop: 14,
        paddingHorizontal: 14,
        borderRadius: 10,
        backgroundColor: COLORS.primary,
    },
    passwordButtonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '700',
    },
    modalBackdrop: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(24, 34, 48, 0.45)',
    },
    modalPanel: {
        backgroundColor: COLORS.surface,
        borderTopLeftRadius: 22,
        borderTopRightRadius: 22,
        padding: 20,
        paddingBottom: 32,
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    modalTitle: {
        color: COLORS.text,
        fontSize: 19,
        fontWeight: '700',
    },
    passwordInput: {
        minHeight: 48,
        marginTop: 12,
        paddingHorizontal: 14,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 10,
        color: COLORS.text,
        backgroundColor: COLORS.background,
    },
    passwordSubmit: {
        minHeight: 46,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 16,
        borderRadius: 10,
        backgroundColor: COLORS.primary,
    },
    attendanceHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    attendanceIcon: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 13,
        backgroundColor: COLORS.purpleBg,
    },
    attendanceDetails: {
        flex: 1,
    },
    attendanceButton: {
        minWidth: 84,
        minHeight: 38,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 10,
        paddingHorizontal: 10,
        backgroundColor: COLORS.primary,
    },
    attendanceButtonDisabled: {
        opacity: 0.55,
    },
    attendanceButtonText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: '700',
    },
    attendanceNote: {
        color: COLORS.muted,
        fontSize: 12,
        marginTop: 12,
    },
    attendanceSuccess: {
        color: COLORS.green,
        fontSize: 12,
        marginTop: 8,
    },
    detail: {
        color: COLORS.muted,
        fontSize: 14,
        marginTop: 4,
    },
    metrics: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        marginBottom: 16,
    },
    metric: {
        flexGrow: 1,
        flexBasis: '45%',
        minHeight: 88,
        justifyContent: 'center',
        backgroundColor: COLORS.surface,
        borderRadius: 16,
        padding: 13,
    },
    metricValue: {
        color: COLORS.primary,
        fontSize: 20,
        fontWeight: '700',
    },
    metricLabel: {
        color: COLORS.muted,
        fontSize: 12,
        marginTop: 6,
    },
    sectionTitle: {
        color: COLORS.text,
        fontSize: 18,
        fontWeight: '700',
        marginTop: 8,
        marginBottom: 12,
    },
    empty: {
        color: COLORS.muted,
        marginBottom: 12,
    },
    notice: {
        flexDirection: 'row',
        backgroundColor: COLORS.surface,
        borderRadius: 14,
        padding: 14,
        marginBottom: 10,
    },
    noticeIcon: {
        width: 38,
        height: 38,
        borderRadius: 12,
        backgroundColor: COLORS.purpleBg,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    noticeText: {
        flex: 1,
    },
    noticeTitle: {
        color: COLORS.text,
        fontWeight: '700',
        fontSize: 15,
    },
    noticeBody: {
        color: COLORS.muted,
        fontSize: 13,
        marginTop: 4,
    },
    noticeDate: {
        color: COLORS.muted,
        fontSize: 11,
        marginTop: 8,
    },
});
