import React, { useEffect, useState } from 'react';

import {
    ActivityIndicator,
    Linking,
    Modal,
    ScrollView,
    Switch,
    Text,
    TextInput,
    View,
    StyleSheet,
    Pressable,
    Alert,
} from 'react-native';

import Ionicons from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { Screen, Card } from '../components/UI';

import { COLORS } from '../../theme';
import {
    changeTeacherPassword,
    getApiErrorMessage,
    getTeacherClasses,
    getTeacherProfile,
    revokeAccessToken,
} from '../api';
import type { TeacherClass, TeacherProfile } from '../api';

type ProfileAction = 'personal' | 'assignments' | 'notifications' | 'password' | 'support';
type NotificationKey = 'announcements' | 'homework' | 'attendance';

const menuItems: Array<{ icon: string; label: string; action: ProfileAction }> = [
    { icon: 'person-outline', label: 'Personal information', action: 'personal' },
    { icon: 'school-outline', label: 'Teaching assignments', action: 'assignments' },
    { icon: 'notifications-outline', label: 'Notification settings', action: 'notifications' },
    { icon: 'lock-closed-outline', label: 'Change password', action: 'password' },
    { icon: 'help-circle-outline', label: 'Help & support', action: 'support' },
];

const ProfileScreen = (props) => {
    const [profile, setProfile] = useState<TeacherProfile | null>(null);
    const [error, setError] = useState('');
    const [activeAction, setActiveAction] = useState<ProfileAction | null>(null);
    const [assignments, setAssignments] = useState<TeacherClass[]>([]);
    const [assignmentsLoading, setAssignmentsLoading] = useState(false);
    const [notifications, setNotifications] = useState<Record<NotificationKey, boolean>>({
        announcements: true,
        homework: true,
        attendance: true,
    });
    const [notificationsLoading, setNotificationsLoading] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [passwordSaving, setPasswordSaving] = useState(false);
    const [actionError, setActionError] = useState('');
    const [actionMessage, setActionMessage] = useState('');

    useEffect(() => {
        let active = true;

        getTeacherProfile()
            .then(data => {
                if (active) {
                    setProfile(data);
                    setError('');
                }
            })
            .catch(requestError => {
                if (active) {
                    setError(getApiErrorMessage(requestError));
                }
            });

        return () => {
            active = false;
        };
    }, []);

    const openAction = async (action: ProfileAction) => {
        setActiveAction(action);
        setActionError('');
        setActionMessage('');

        if (action === 'assignments') {
            setAssignmentsLoading(true);
            try {
                const result = await getTeacherClasses();
                setAssignments(result.classes);
            } catch (requestError) {
                setActionError(getApiErrorMessage(requestError));
            } finally {
                setAssignmentsLoading(false);
            }
        }

        if (action === 'notifications') {
            setNotificationsLoading(true);
            try {
                const [announcements, homework, attendance] = await Promise.all([
                    AsyncStorage.getItem('teacher_notifications_announcements'),
                    AsyncStorage.getItem('teacher_notifications_homework'),
                    AsyncStorage.getItem('teacher_notifications_attendance'),
                ]);
                setNotifications({
                    announcements: announcements !== 'false',
                    homework: homework !== 'false',
                    attendance: attendance !== 'false',
                });
            } catch (requestError) {
                setActionError(getApiErrorMessage(requestError));
            } finally {
                setNotificationsLoading(false);
            }
        }
    };

    const toggleNotification = async (key: NotificationKey, value: boolean) => {
        const previous = notifications[key];
        setNotifications(current => ({ ...current, [key]: value }));
        setActionError('');

        try {
            await AsyncStorage.setItem(`teacher_notifications_${key}`, String(value));
            setActionMessage('Preference saved on this device.');
        } catch (requestError) {
            setNotifications(current => ({ ...current, [key]: previous }));
            setActionError(getApiErrorMessage(requestError));
        }
    };

    const submitPasswordChange = async () => {
        setActionError('');
        setActionMessage('');

        if (!currentPassword || !newPassword || !passwordConfirmation) {
            setActionError('Complete all three password fields.');
            return;
        }
        if (newPassword.length < 8) {
            setActionError('The new password must be at least 8 characters.');
            return;
        }
        if (newPassword !== passwordConfirmation) {
            setActionError('The new passwords do not match.');
            return;
        }

        setPasswordSaving(true);
        try {
            await changeTeacherPassword(currentPassword, newPassword, passwordConfirmation);
            setCurrentPassword('');
            setNewPassword('');
            setPasswordConfirmation('');
            setActionMessage('Your password has been changed.');
        } catch (requestError) {
            setActionError(getApiErrorMessage(requestError));
        } finally {
            setPasswordSaving(false);
        }
    };

    const openSupportContact = async (url: string) => {
        setActionError('');
        try {
            const supported = await Linking.canOpenURL(url);
            if (!supported) {
                throw new Error('No app is available to open this contact.');
            }
            await Linking.openURL(url);
        } catch (requestError) {
            setActionError(getApiErrorMessage(requestError));
        }
    };

    const closeAction = () => {
        setCurrentPassword('');
        setNewPassword('');
        setPasswordConfirmation('');
        setActiveAction(null);
        setActionError('');
        setActionMessage('');
    };

    const actionTitles: Record<ProfileAction, string> = {
        personal: 'Personal information',
        assignments: 'Teaching assignments',
        notifications: 'Notification settings',
        password: 'Change password',
        support: 'Help & support',
    };

    const handleLogout = () => {
        Alert.alert(
            'Log out',
            'Are you sure you want to log out?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Log out',
                    style: 'destructive',
                    onPress: async () => {
                        const rootNavigation = props.navigation.getParent();
                        if (!rootNavigation) {
                            Alert.alert('Logout failed', 'Unable to return to login.');
                            return;
                        }

                        let serverLogoutFailed = false;
                        try {
                            await revokeAccessToken();
                        } catch (requestError) {
                            serverLogoutFailed = true;
                            console.error('Failed to revoke API token:', requestError);
                        }

                        try {
                            await Promise.all([
                                'access_token',
                                'user_id',
                                'user',
                                'user_role',
                            ].map(key => AsyncStorage.removeItem(key)));
                            rootNavigation.reset({
                                index: 0,
                                routes: [{ name: 'Auth' }],
                            });
                            if (serverLogoutFailed) {
                                Alert.alert(
                                    'Logged out',
                                    'The local session was cleared, but the server could not be reached to revoke the token.',
                                );
                            }
                        } catch (requestError) {
                            console.error('Failed to log out:', requestError);
                            Alert.alert('Logout failed', 'Please try again.');
                        }
                    },
                },
            ],
            { cancelable: true },
        );
    };

    return (
        <Screen>
            <ScrollView showsVerticalScrollIndicator={false}>

                <Text style={styles.title}>
                    My Profile
                </Text>

                {profile ? (
                    <Card style={styles.profile}>
                        <View style={styles.avatar}>
                            <Text style={styles.initials}>
                                {profile.name
                                    .split(/\s+/)
                                    .slice(0, 2)
                                    .map(part => part.charAt(0))
                                    .join('')
                                    .toUpperCase()}
                            </Text>
                        </View>

                        <Text style={styles.name}>
                            {profile.name}
                        </Text>

                        <Text style={styles.role}>
                            {profile.designation ?? 'Teacher'}
                        </Text>

                        <Text style={styles.school}>
                            {profile.school}
                        </Text>

                        {profile.email ? (
                            <Text style={styles.email}>
                                {profile.email}
                            </Text>
                        ) : null}
                    </Card>
                ) : (
                    <Card style={styles.profile}>
                        {error ? (
                            <Text style={styles.error}>{error}</Text>
                        ) : (
                            <ActivityIndicator color={COLORS.primary} />
                        )}
                    </Card>
                )}

                <Card style={{ paddingVertical: 4 }}>
                    {menuItems.map(item => (
                        <Pressable
                            key={item.action}
                            style={styles.item}
                            onPress={() => openAction(item.action)}
                        >
                            <Ionicons
                                name={item.icon}
                                size={19}
                                color={COLORS.primary}
                            />

                            <Text style={styles.itemText}>
                                {item.label}
                            </Text>

                            <Ionicons
                                name="chevron-forward"
                                size={17}
                                color={COLORS.muted}
                            />
                        </Pressable>
                    ))}
                </Card>

                <Pressable
                    style={styles.logout}
                    onPress={handleLogout}
                >
                    <Ionicons
                        name="log-out-outline"
                        size={18}
                        color={COLORS.red}
                    />

                    <Text style={styles.logoutText}>
                        Log out
                    </Text>
                </Pressable>
            </ScrollView>

            <Modal
                visible={activeAction !== null}
                transparent
                animationType="slide"
                onRequestClose={closeAction}
            >
                <View style={styles.modalBackdrop}>
                    <View style={styles.modalCard}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                {activeAction ? actionTitles[activeAction] : ''}
                            </Text>
                            <Pressable
                                accessibilityLabel="Close profile details"
                                onPress={closeAction}
                                style={styles.closeButton}
                            >
                                <Ionicons name="close" size={22} color={COLORS.text} />
                            </Pressable>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false}>
                            {activeAction === 'personal' ? (
                                profile ? (
                                    <View>
                                        <InfoRow label="Name" value={profile.name} />
                                        <InfoRow label="Designation" value={profile.designation ?? 'Teacher'} />
                                        <InfoRow label="School" value={profile.school} />
                                        <InfoRow label="Email" value={profile.email ?? 'Not provided'} />
                                        <InfoRow label="Phone" value={profile.phone ?? 'Not provided'} />
                                    </View>
                                ) : (
                                    <ActivityIndicator color={COLORS.primary} />
                                )
                            ) : null}

                            {activeAction === 'assignments' ? (
                                assignmentsLoading ? (
                                    <ActivityIndicator color={COLORS.primary} />
                                ) : assignments.length ? (
                                    assignments.map(item => (
                                        <Card key={item.id} style={styles.assignmentCard}>
                                            <Text style={styles.assignmentName}>
                                                {item.name}{item.group ? ` · ${item.group}` : ''}
                                            </Text>
                                            <Text style={styles.assignmentDetail}>
                                                Sections: {item.sections.map(section => section.name).join(', ') || 'None'}
                                            </Text>
                                            <Text style={styles.assignmentDetail}>
                                                Subjects: {item.subjects.map(subject => subject.name).join(', ') || 'Not assigned'}
                                            </Text>
                                            <Text style={styles.assignmentDetail}>
                                                {item.students} students · {item.periods} periods per week
                                            </Text>
                                        </Card>
                                    ))
                                ) : (
                                    <Text style={styles.modalBody}>
                                        No teaching assignments were found for this account.
                                    </Text>
                                )
                            ) : null}

                            {activeAction === 'notifications' ? (
                                notificationsLoading ? (
                                    <ActivityIndicator color={COLORS.primary} />
                                ) : (
                                    <View>
                                        <Text style={styles.modalBody}>
                                            Choose which updates you want this app to remember.
                                        </Text>
                                        <NotificationSetting
                                            label="Announcements"
                                            value={notifications.announcements}
                                            onChange={value => toggleNotification('announcements', value)}
                                        />
                                        <NotificationSetting
                                            label="Homework updates"
                                            value={notifications.homework}
                                            onChange={value => toggleNotification('homework', value)}
                                        />
                                        <NotificationSetting
                                            label="Attendance reminders"
                                            value={notifications.attendance}
                                            onChange={value => toggleNotification('attendance', value)}
                                        />
                                        <Text style={styles.note}>
                                            Preferences are saved on this device. Push notifications are not connected in this app yet.
                                        </Text>
                                    </View>
                                )
                            ) : null}

                            {activeAction === 'password' ? (
                                <View>
                                    <Text style={styles.modalBody}>
                                        Use your current password to set a new password of at least 8 characters.
                                    </Text>
                                    <TextInput
                                        value={currentPassword}
                                        onChangeText={setCurrentPassword}
                                        placeholder="Current password"
                                        secureTextEntry
                                        autoCapitalize="none"
                                        style={styles.input}
                                    />
                                    <TextInput
                                        value={newPassword}
                                        onChangeText={setNewPassword}
                                        placeholder="New password"
                                        secureTextEntry
                                        autoCapitalize="none"
                                        style={styles.input}
                                    />
                                    <TextInput
                                        value={passwordConfirmation}
                                        onChangeText={setPasswordConfirmation}
                                        placeholder="Confirm new password"
                                        secureTextEntry
                                        autoCapitalize="none"
                                        style={styles.input}
                                    />
                                    <Pressable
                                        style={[styles.actionButton, passwordSaving && styles.actionButtonDisabled]}
                                        onPress={submitPasswordChange}
                                        disabled={passwordSaving}
                                    >
                                        <Text style={styles.actionButtonText}>
                                            {passwordSaving ? 'Updating...' : 'Update password'}
                                        </Text>
                                    </Pressable>
                                </View>
                            ) : null}

                            {activeAction === 'support' ? (
                                <View>
                                    <Text style={styles.modalBody}>
                                        Contact your school office for help with your account, classes, or attendance.
                                    </Text>
                                    {profile?.support.email ? (
                                        <Pressable
                                            style={styles.contactRow}
                                            onPress={() => openSupportContact(`mailto:${profile.support.email}`)}
                                        >
                                            <Ionicons name="mail-outline" size={19} color={COLORS.primary} />
                                            <Text style={styles.contactText}>{profile.support.email}</Text>
                                        </Pressable>
                                    ) : null}
                                    {profile?.support.phone ? (
                                        <Pressable
                                            style={styles.contactRow}
                                            onPress={() => openSupportContact(`tel:${profile.support.phone}`)}
                                        >
                                            <Ionicons name="call-outline" size={19} color={COLORS.primary} />
                                            <Text style={styles.contactText}>{profile.support.phone}</Text>
                                        </Pressable>
                                    ) : null}
                                    {profile?.support.address ? (
                                        <InfoRow label="Address" value={profile.support.address} />
                                    ) : null}
                                    {!profile?.support.email && !profile?.support.phone && !profile?.support.address ? (
                                        <Text style={styles.note}>
                                            School support contact details have not been configured.
                                        </Text>
                                    ) : null}
                                </View>
                            ) : null}

                            {actionError ? <Text style={styles.error}>{actionError}</Text> : null}
                            {actionMessage ? <Text style={styles.success}>{actionMessage}</Text> : null}
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        </Screen>
    );
}

function InfoRow({ label, value }: { label: string; value: string }) {
    return (
        <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>{label}</Text>
            <Text style={styles.infoValue}>{value}</Text>
        </View>
    );
}

function NotificationSetting({
    label,
    value,
    onChange,
}: {
    label: string;
    value: boolean;
    onChange: (value: boolean) => void;
}) {
    return (
        <View style={styles.notificationRow}>
            <Text style={styles.notificationLabel}>{label}</Text>
            <Switch
                value={value}
                onValueChange={onChange}
                trackColor={{ true: COLORS.primary }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    title: {
        fontSize: 24,
        fontWeight: '800',
        color: COLORS.text,
        marginTop: 8,
        marginBottom: 18,
    },

    profile: {
        alignItems: 'center',
        padding: 22,
        marginBottom: 16,
    },

    avatar: {
        width: 66,
        height: 66,
        borderRadius: 22,
        backgroundColor: '#DDE6FF',
        alignItems: 'center',
        justifyContent: 'center',
    },

    initials: {
        fontSize: 20,
        fontWeight: '800',
        color: COLORS.primary,
    },

    name: {
        fontSize: 17,
        fontWeight: '800',
        color: COLORS.text,
        marginTop: 12,
    },

    role: {
        fontSize: 12,
        color: COLORS.primary,
        marginTop: 4,
        fontWeight: '700',
    },

    school: {
        fontSize: 11,
        color: COLORS.muted,
        marginTop: 5,
    },

    email: {
        fontSize: 11,
        color: COLORS.muted,
        marginTop: 5,
    },
    error: {
        color: COLORS.red,
        textAlign: 'center',
        marginTop: 12,
    },

    success: {
        color: '#218838',
        textAlign: 'center',
        marginTop: 12,
    },

    modalBackdrop: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0, 0, 0, 0.45)',
    },

    modalCard: {
        maxHeight: '85%',
        backgroundColor: COLORS.background,
        borderTopLeftRadius: 22,
        borderTopRightRadius: 22,
        padding: 20,
        paddingBottom: 28,
    },

    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
    },

    modalTitle: {
        flex: 1,
        fontSize: 19,
        fontWeight: '800',
        color: COLORS.text,
    },

    closeButton: {
        padding: 4,
    },

    modalBody: {
        color: COLORS.muted,
        fontSize: 13,
        lineHeight: 19,
        marginBottom: 12,
    },

    infoRow: {
        paddingVertical: 11,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },

    infoLabel: {
        color: COLORS.muted,
        fontSize: 11,
        marginBottom: 4,
    },

    infoValue: {
        color: COLORS.text,
        fontSize: 14,
        fontWeight: '600',
    },

    assignmentCard: {
        padding: 14,
        marginBottom: 10,
    },

    assignmentName: {
        color: COLORS.text,
        fontSize: 15,
        fontWeight: '700',
        marginBottom: 6,
    },

    assignmentDetail: {
        color: COLORS.muted,
        fontSize: 12,
        marginTop: 3,
    },

    notificationRow: {
        minHeight: 52,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },

    notificationLabel: {
        color: COLORS.text,
        fontSize: 13,
    },

    note: {
        color: COLORS.muted,
        fontSize: 12,
        lineHeight: 18,
        marginTop: 14,
    },

    input: {
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 11,
        color: COLORS.text,
        marginBottom: 10,
    },

    actionButton: {
        backgroundColor: COLORS.primary,
        paddingVertical: 13,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 4,
    },

    actionButtonDisabled: {
        opacity: 0.65,
    },

    actionButtonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '700',
    },

    contactRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },

    contactText: {
        color: COLORS.primary,
        fontSize: 14,
    },

    item: {
        height: 52,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 13,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },

    itemText: {
        flex: 1,
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.text,
    },

    logout: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        marginTop: 20,
        padding: 14,
    },

    logoutText: {
        color: COLORS.red,
        fontWeight: '800',
    },
});

export default ProfileScreen;