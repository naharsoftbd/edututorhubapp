import React, { useEffect, useState } from 'react';

import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import Ionicons from 'react-native-vector-icons/Ionicons';

import { Card, Screen } from '../components/UI';
import { getApiErrorMessage, getTeacherRoutine } from '../api';
import type { TeacherRoutine } from '../api';
import { COLORS } from '../../theme';

const WEEK_DAYS = [
    'Saturday',
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
];

export function TeacherRoutineScreen({ onBack }: { onBack: () => void }) {
    const [routines, setRoutines] = useState<TeacherRoutine[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;

        getTeacherRoutine()
            .then(data => {
                if (active) {
                    setRoutines(data);
                    setError('');
                }
            })
            .catch(requestError => {
                if (active) {
                    setError(getApiErrorMessage(requestError));
                }
            })
            .finally(() => {
                if (active) {
                    setLoading(false);
                }
            });

        return () => {
            active = false;
        };
    }, []);

    return (
        <Screen>
            <ScrollView showsVerticalScrollIndicator={false}>
                <Pressable
                    accessibilityRole="button"
                    onPress={onBack}
                    style={styles.back}
                >
                    <Ionicons name="arrow-back" size={20} color={COLORS.primary} />
                    <Text style={styles.backText}>Back to dashboard</Text>
                </Pressable>

                <Text style={styles.title}>Weekly class routine</Text>
                <Text style={styles.subtitle}>Your full class schedule for the week.</Text>

                {loading ? (
                    <ActivityIndicator style={styles.loader} color={COLORS.primary} />
                ) : null}
                {error ? <Text style={styles.error}>{error}</Text> : null}
                {!loading && !error && routines.length === 0 ? (
                    <Text style={styles.empty}>No class routine is available for this academic year.</Text>
                ) : null}

                {!loading && !error ? WEEK_DAYS.map(day => {
                    const dayRoutines = routines.filter(item => item.day === day);

                    return (
                        <View key={day}>
                            <Text style={styles.day}>{day}</Text>
                            {dayRoutines.length ? dayRoutines.map(item => (
                                <Card key={item.id} style={styles.classCard}>
                                    <View style={styles.timeRow}>
                                        <Ionicons
                                            name="time-outline"
                                            size={15}
                                            color={COLORS.muted}
                                        />
                                        <Text style={styles.time}>
                                            {item.start_time} - {item.end_time}
                                        </Text>
                                    </View>
                                    <Text style={styles.subject}>{item.subject}</Text>
                                    <Text style={styles.meta}>
                                        {item.class_name}{item.section ? ` · ${item.section}` : ''}
                                        {item.room ? ` · Room ${item.room}` : ''}
                                    </Text>
                                </Card>
                            )) : (
                                <Text style={styles.noClasses}>No classes scheduled.</Text>
                            )}
                        </View>
                    );
                }) : null}
                <View style={styles.bottomSpace} />
            </ScrollView>
        </Screen>
    );
}

const styles = StyleSheet.create({
    back: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
        marginTop: 8,
        paddingVertical: 6,
        alignSelf: 'flex-start',
    },
    backText: {
        color: COLORS.primary,
        fontSize: 12,
        fontWeight: '700',
    },
    title: {
        color: COLORS.text,
        fontSize: 24,
        fontWeight: '800',
        marginTop: 12,
    },
    subtitle: {
        color: COLORS.muted,
        fontSize: 12,
        marginTop: 5,
    },
    loader: {
        marginTop: 24,
    },
    error: {
        color: COLORS.red,
        marginTop: 18,
    },
    empty: {
        color: COLORS.muted,
        fontSize: 12,
        textAlign: 'center',
        padding: 18,
    },
    day: {
        color: COLORS.text,
        fontSize: 15,
        fontWeight: '800',
        marginTop: 22,
        marginBottom: 10,
    },
    classCard: {
        marginBottom: 9,
    },
    timeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    time: {
        color: COLORS.muted,
        fontSize: 11,
        fontWeight: '600',
    },
    subject: {
        color: COLORS.text,
        fontSize: 15,
        fontWeight: '800',
        marginTop: 11,
    },
    meta: {
        color: COLORS.muted,
        fontSize: 11,
        marginTop: 5,
    },
    noClasses: {
        color: COLORS.muted,
        fontSize: 11,
        paddingVertical: 5,
    },
    bottomSpace: {
        height: 24,
    },
});
