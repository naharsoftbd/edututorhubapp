import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

import {
    ActivityIndicator,
    ScrollView,
    View,
    Text,
    StyleSheet,
    Pressable,
} from 'react-native';

import Ionicons from 'react-native-vector-icons/Ionicons';

import {
    Screen,
    Card,
    SectionTitle,
    Pill,
    TeacherAvatar,
} from '../components/UI';

import { COLORS } from '../../theme';

import {
    getApiErrorMessage,
    getTeacherDashboard,
    getTeacherEmployeeAttendance,
    checkInEmployee,
    checkOutEmployee,
} from '../api';
import type { TeacherDashboard, TeacherEmployeeAttendance } from '../api';
import { TeacherRoutineScreen } from './RoutineScreen';
import { TeacherExamRoutineScreen } from './ExamRoutineScreen';
import { TeacherMarksScreen } from './MarksEntryScreen';
import { getTeacherGreeting } from '../greeting';
import {
    CHECK_IN_RADIUS_METERS,
    getEmployeeCheckInLocation,
} from '../employeeLocation';

interface StatProps {
    icon: string;
    label: string;
    value: string;
    tint: string;
}

function Stat({
    icon,
    label,
    value,
    tint,
}: StatProps) {
    return (
        <Card style={styles.stat}>
            <View
                style={[
                    styles.iconBox,
                    { backgroundColor: `${tint}18` },
                ]}
            >
                <Ionicons
                    name={icon}
                    size={20}
                    color={tint}
                />
            </View>

            <Text style={styles.value}>
                {value}
            </Text>

            <Text style={styles.label}>
                {label}
            </Text>
        </Card>
    );
}

export function DashboardScreen() {
    const [dashboard, setDashboard] = useState<TeacherDashboard | null>(null);
    const [error, setError] = useState('');
    const [showRoutine, setShowRoutine] = useState(false);
    const [showExamRoutine, setShowExamRoutine] = useState(false);
    const [showMarks, setShowMarks] = useState(false);
    const [currentHour, setCurrentHour] = useState(() => new Date().getHours());
    const [employeeAttendance, setEmployeeAttendance] = useState<TeacherEmployeeAttendance | null>(null);
    const [attendanceLoading, setAttendanceLoading] = useState(true);
    const [checkingIn, setCheckingIn] = useState(false);
    const [checkInError, setCheckInError] = useState('');
    const [checkInMessage, setCheckInMessage] = useState('');

    useFocusEffect(
        useCallback(() => {
            let active = true;
            setCurrentHour(new Date().getHours());
            setAttendanceLoading(true);

            const greetingTimer = setInterval(() => {
                setCurrentHour(new Date().getHours());
            }, 60_000);

            getTeacherDashboard()
                .then(data => {
                    if (active) {
                        setDashboard(data);
                        setError('');
                    }
                })
                .catch(requestError => {
                    if (active) {
                        setError(getApiErrorMessage(requestError));
                    }
                });

            getTeacherEmployeeAttendance()
                .then(data => {
                    if (active) {
                        setEmployeeAttendance(data);
                        setCheckInError('');
                    }
                })
                .catch(requestError => {
                    if (active) {
                        setCheckInError(getApiErrorMessage(requestError));
                    }
                })
                .finally(() => {
                    if (active) {
                        setAttendanceLoading(false);
                    }
                });

            return () => {
                active = false;
                clearInterval(greetingTimer);
            };
        }, []),
    );

    const handleEmployeeCheckIn = async () => {
        if (checkingIn || employeeAttendance?.checked_out) {
            return;
        }

        setCheckingIn(true);
        setCheckInError('');
        setCheckInMessage('');
        try {
            const location = await getEmployeeCheckInLocation();
            const checkInInput = {
                latitude: location.latitude,
                longitude: location.longitude,
                captured_at: location.capturedAt,
            };
            const checkingOut = Boolean(employeeAttendance?.checked_in);
            const attendance = checkingOut
                ? await checkOutEmployee(checkInInput)
                : await checkInEmployee(checkInInput);
            setEmployeeAttendance(attendance);
            setCheckInMessage(
                checkingOut
                    ? 'Your check-out time was saved.'
                    : 'Your check-in time and GPS location were saved.',
            );
        } catch (requestError) {
            setCheckInError(getApiErrorMessage(requestError));
        } finally {
            setCheckingIn(false);
        }
    };

    if (showRoutine) {
        return <TeacherRoutineScreen onBack={() => setShowRoutine(false)} />;
    }
    if (showExamRoutine) {
        return <TeacherExamRoutineScreen onBack={() => setShowExamRoutine(false)} />;
    }
    if (showMarks) {
        return <TeacherMarksScreen onBack={() => setShowMarks(false)} />;
    }

    return (
        <Screen>
            <ScrollView showsVerticalScrollIndicator={false}>

                {/* Teacher information */}

                {dashboard ? (
                    <View style={styles.top}>
                        <View>
                            <Text style={styles.hello}>
                                {getTeacherGreeting(currentHour)}
                            </Text>

                            <Text style={styles.name}>
                                {dashboard.teacher.name} 👋
                            </Text>

                            <Text style={styles.school}>
                                {dashboard.teacher.school}
                            </Text>
                        </View>

                        <TeacherAvatar
                            name={dashboard.teacher.name}
                            photoUrl={dashboard.teacher.photo_url}
                            size={46}
                            borderRadius={16}
                            fontSize={14}
                        />
                    </View>
                ) : null}

                {error ? (
                    <Text style={styles.error}>
                        {error}
                    </Text>
                ) : null}
                {!dashboard && !error ? (
                    <ActivityIndicator color={COLORS.primary} />
                ) : null}

                {/* Welcome banner */}

                <Card style={styles.banner}>
                    <Text style={styles.bannerEyebrow}>
                        {dashboard?.date.toUpperCase() ?? ''}
                    </Text>

                    <Text style={styles.bannerTitle}>
                        Have a productive day!
                    </Text>

                    <Text style={styles.bannerSub}>
                        You have {dashboard?.stats.today_classes ?? 0} classes scheduled today.
                    </Text>
                </Card>

                {/* Statistics */}

                <View style={styles.stats}>
                    <Stat
                        icon="people-outline"
                        label="My students"
                        value={String(dashboard?.stats.students ?? 0)}
                        tint={COLORS.primary}
                    />

                    <Stat
                        icon="calendar-outline"
                        label="Today's classes"
                        value={String(dashboard?.stats.today_classes ?? 0).padStart(2, '0')}
                        tint={COLORS.purple}
                    />
                </View>

                <View style={styles.stats}>
                    <Stat
                        icon="checkmark-done-outline"
                        label="Today's attendance"
                        value={`${dashboard?.stats.attendance_rate ?? 0}%`}
                        tint={COLORS.green}
                    />

                    <Stat
                        icon="clipboard-outline"
                        label="Pending tasks"
                        value={String(dashboard?.stats.pending_homework ?? 0).padStart(2, '0')}
                        tint={COLORS.orange}
                    />
                </View>

                {/* Class schedule */}

                <SectionTitle
                    title="Today's schedule"
                    action="View routine"
                    onActionPress={() => setShowRoutine(true)}
                />

                {dashboard?.schedule.map(item => (
                    <Card
                        key={item.id}
                        style={styles.classCard}
                    >
                        <View style={styles.classTime}>
                            <Ionicons
                                name="time-outline"
                                size={15}
                                color={COLORS.muted}
                            />

                            <Text style={styles.time}>
                                {item.time}
                            </Text>

                            <View style={{ flex: 1 }} />

                            <Pill
                                label={item.status}
                                color={item.status === 'Ongoing' ? COLORS.green : COLORS.orange}
                                bg={item.status === 'Ongoing' ? COLORS.greenBg : COLORS.orangeBg}
                            />
                        </View>

                        <Text style={styles.subject}>
                            {item.subject}
                        </Text>

                        <Text style={styles.meta}>
                            {item.class_name} · {item.section} · {item.room ?? 'Room not set'}
                        </Text>
                    </Card>
                ))}
                {dashboard && dashboard.schedule.length === 0 ? (
                    <Text style={styles.empty}>
                        No classes scheduled for today.
                    </Text>
                ) : null}

                <Card style={styles.employeeCheckIn}>
                    <View style={styles.checkInHeader}>
                        <View style={styles.checkInIcon}>
                            <Ionicons name="location-outline" size={21} color={COLORS.primary} />
                        </View>
                        <View style={styles.checkInDetails}>
                            <Text style={styles.checkInTitle}>Employee Check In</Text>
                            <Text style={styles.checkInSubtitle}>
                                {attendanceLoading
                                    ? 'Loading today\'s attendance...'
                                    : employeeAttendance?.checked_out
                                        ? employeeAttendance.checked_out_at
                                            ? `Checked out at ${new Date(employeeAttendance.checked_out_at).toLocaleTimeString([], {
                                                hour: 'numeric',
                                                minute: '2-digit',
                                            })}`
                                            : 'Checked out today.'
                                        : employeeAttendance?.checked_in
                                        ? employeeAttendance.checked_in_at
                                            ? `Checked in at ${new Date(employeeAttendance.checked_in_at).toLocaleTimeString([], {
                                                hour: 'numeric',
                                                minute: '2-digit',
                                            })}`
                                            : 'Checked in today.'
                                        : 'Record your arrival for today.'}
                            </Text>
                        </View>
                        <Pressable
                            accessibilityRole="button"
                            onPress={handleEmployeeCheckIn}
                            disabled={attendanceLoading || checkingIn || Boolean(employeeAttendance?.checked_out)}
                            style={[
                                styles.checkInButton,
                                (attendanceLoading || checkingIn || employeeAttendance?.checked_out)
                                    && styles.checkInButtonDisabled,
                            ]}
                        >
                            {checkingIn ? (
                                <ActivityIndicator size="small" color="#FFFFFF" />
                            ) : (
                                <Text style={styles.checkInButtonText}>
                                    {employeeAttendance?.checked_out
                                        ? 'Done'
                                        : employeeAttendance?.checked_in
                                            ? 'Check Out'
                                            : 'Check In'}
                                </Text>
                            )}
                        </Pressable>
                    </View>
                    <Text style={styles.checkInNote}>
                        Check in and out within {employeeAttendance?.allowed_radius_meters ?? CHECK_IN_RADIUS_METERS} meters of the school.
                    </Text>
                    {checkInError ? <Text style={styles.checkInError}>{checkInError}</Text> : null}
                    {checkInMessage ? <Text style={styles.checkInSuccess}>{checkInMessage}</Text> : null}
                </Card>

                {/* Quick actions */}

                <SectionTitle title="Quick actions" />

                <View style={styles.quick}>
                    <Quick
                        icon="calendar-outline"
                        label="Exam Routine"
                        onPress={() => setShowExamRoutine(true)}
                    />

                    <Quick
                        icon="document-text-outline"
                        label="Add homework"
                    />

                    <Quick
                        icon="create-outline"
                        label="Enter marks"
                        onPress={() => setShowMarks(true)}
                    />
                </View>

            </ScrollView>
        </Screen>
    );
}

function Quick({
    icon,
    label,
    onPress,
}: {
    icon: string;
    label: string;
    onPress?: () => void;
}) {
    const card = (
        <Card style={styles.quickCard}>
            <Ionicons
                name={icon}
                size={22}
                color={COLORS.primary}
            />

            <Text style={styles.quickText}>
                {label}
            </Text>
        </Card>
    );

    return onPress ? (
        <Pressable
            accessibilityRole="button"
            onPress={onPress}
            style={({ pressed }) => [
                styles.quickAction,
                pressed && styles.quickActionPressed,
            ]}
        >
            {card}
        </Pressable>
    ) : card;
}

const styles = StyleSheet.create({
    top: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 8,
        marginBottom: 18,
    },

    hello: {
        fontSize: 13,
        color: COLORS.muted,
    },

    name: {
        fontSize: 22,
        fontWeight: '800',
        color: COLORS.text,
        marginTop: 3,
    },

    school: {
        fontSize: 12,
        color: COLORS.muted,
        marginTop: 4,
    },
    error: {
        color: COLORS.red,
        marginBottom: 12,
    },
    empty: {
        color: COLORS.muted,
        fontSize: 12,
        textAlign: 'center',
        padding: 18,
    },

    banner: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
        padding: 19,
    },

    bannerEyebrow: {
        color: '#DCE5FF',
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 1,
    },

    bannerTitle: {
        color: '#FFFFFF',
        fontSize: 19,
        fontWeight: '800',
        marginTop: 8,
    },

    bannerSub: {
        color: '#E4EAFF',
        fontSize: 12,
        marginTop: 5,
    },

    stats: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 12,
    },

    stat: {
        flex: 1,
        padding: 13,
    },

    iconBox: {
        width: 34,
        height: 34,
        borderRadius: 11,
        alignItems: 'center',
        justifyContent: 'center',
    },

    value: {
        fontSize: 22,
        fontWeight: '800',
        color: COLORS.text,
        marginTop: 10,
    },

    label: {
        fontSize: 11,
        color: COLORS.muted,
        marginTop: 3,
    },

    classCard: {
        marginBottom: 10,
    },

    employeeCheckIn: {
        marginTop: 16,
        marginBottom: 20,
    },

    checkInHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },

    checkInIcon: {
        width: 40,
        height: 40,
        borderRadius: 13,
        backgroundColor: COLORS.primary + '14',
        alignItems: 'center',
        justifyContent: 'center',
    },

    checkInDetails: {
        flex: 1,
    },

    checkInTitle: {
        fontSize: 14,
        fontWeight: '800',
        color: COLORS.text,
    },

    checkInSubtitle: {
        fontSize: 11,
        color: COLORS.muted,
        marginTop: 3,
    },

    checkInButton: {
        minWidth: 76,
        minHeight: 40,
        paddingHorizontal: 12,
        borderRadius: 12,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },

    checkInButtonDisabled: {
        opacity: 0.6,
    },

    checkInButtonText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: '800',
    },

    checkInNote: {
        color: COLORS.muted,
        fontSize: 11,
        marginTop: 10,
    },

    checkInError: {
        color: COLORS.red,
        fontSize: 12,
        marginTop: 8,
    },

    checkInSuccess: {
        color: COLORS.green,
        fontSize: 12,
        marginTop: 8,
    },

    classTime: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },

    time: {
        fontSize: 11,
        color: COLORS.muted,
        fontWeight: '600',
    },

    subject: {
        fontSize: 15,
        fontWeight: '800',
        color: COLORS.text,
        marginTop: 12,
    },

    meta: {
        fontSize: 11,
        color: COLORS.muted,
        marginTop: 5,
    },

    quick: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 25,
    },

    quickAction: {
        flex: 1,
        borderRadius: 16,
    },

    quickActionPressed: {
        opacity: 0.72,
    },

    quickCard: {
        flex: 1,
        padding: 12,
        alignItems: 'center',
        gap: 8,
    },

    quickText: {
        fontSize: 10,
        color: COLORS.text,
        fontWeight: '700',
        textAlign: 'center',
    },
});