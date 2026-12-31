import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

import {
    ActivityIndicator,
    ScrollView,
    View,
    Text,
    StyleSheet,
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
} from '../api';
import type { TeacherDashboard } from '../api';
import { TeacherRoutineScreen } from './RoutineScreen';
import { getTeacherGreeting } from '../greeting';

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
    const [currentHour, setCurrentHour] = useState(() => new Date().getHours());

    useFocusEffect(
        useCallback(() => {
            let active = true;
            setCurrentHour(new Date().getHours());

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

            return () => {
                active = false;
                clearInterval(greetingTimer);
            };
        }, []),
    );

    if (showRoutine) {
        return <TeacherRoutineScreen onBack={() => setShowRoutine(false)} />;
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
                        label="Attendance"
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

                {/* Quick actions */}

                <SectionTitle title="Quick actions" />

                <View style={styles.quick}>
                    <Quick
                        icon="checkmark-circle-outline"
                        label="Take attendance"
                    />

                    <Quick
                        icon="document-text-outline"
                        label="Add homework"
                    />

                    <Quick
                        icon="create-outline"
                        label="Enter marks"
                    />
                </View>

            </ScrollView>
        </Screen>
    );
}

function Quick({
    icon,
    label,
}: {
    icon: string;
    label: string;
}) {
    return (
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