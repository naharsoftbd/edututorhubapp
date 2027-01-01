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
import { getApiErrorMessage, getTeacherExamRoutine } from '../api';
import type { TeacherExamRoutine } from '../api';
import { COLORS } from '../../theme';

export function TeacherExamRoutineScreen({ onBack }: { onBack: () => void }) {
    const [routines, setRoutines] = useState<TeacherExamRoutine[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;

        getTeacherExamRoutine()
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

                <Text style={styles.title}>Exam Routine</Text>
                <Text style={styles.subtitle}>Exam schedules for your classes and invigilation duties.</Text>

                {loading ? (
                    <ActivityIndicator style={styles.loader} color={COLORS.primary} />
                ) : null}
                {error ? <Text style={styles.error}>{error}</Text> : null}
                {!loading && !error && routines.length === 0 ? (
                    <Text style={styles.empty}>No exam routines are available for your classes this academic year.</Text>
                ) : null}

                {!loading && !error ? routines.map(routine => (
                    <Card key={routine.id} style={styles.examCard}>
                        <View style={styles.examHeading}>
                            <Ionicons name="school-outline" size={19} color={COLORS.primary} />
                            <Text style={styles.examName}>{routine.exam}</Text>
                        </View>
                        <Text style={styles.subject}>{routine.subject}</Text>
                        <View style={styles.detailRow}>
                            <Ionicons name="calendar-outline" size={15} color={COLORS.muted} />
                            <Text style={styles.detail}>{formatExamDate(routine.date)}</Text>
                        </View>
                        <View style={styles.detailRow}>
                            <Ionicons name="time-outline" size={15} color={COLORS.muted} />
                            <Text style={styles.detail}>{routine.start_time} - {routine.end_time}</Text>
                        </View>
                        <Text style={styles.meta}>
                            {routine.class_name}{routine.section ? ` · ${routine.section}` : ''}
                            {routine.room ? ` · Room ${routine.room}` : ''}
                        </Text>
                    </Card>
                )) : null}
                <View style={styles.bottomSpace} />
            </ScrollView>
        </Screen>
    );
}

function formatExamDate(date: string | null): string {
    if (!date) {
        return 'Date to be announced';
    }

    const [year, month, day] = date.split('-').map(Number);
    return new Date(year, month - 1, day).toLocaleDateString(undefined, {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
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
    examCard: {
        marginTop: 12,
    },
    examHeading: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    examName: {
        color: COLORS.text,
        fontSize: 16,
        fontWeight: '800',
        flex: 1,
    },
    subject: {
        color: COLORS.primary,
        fontSize: 13,
        fontWeight: '700',
        marginTop: 8,
        marginBottom: 10,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
        marginTop: 5,
    },
    detail: {
        color: COLORS.text,
        fontSize: 12,
    },
    meta: {
        color: COLORS.muted,
        fontSize: 12,
        marginTop: 9,
    },
    bottomSpace: {
        height: 24,
    },
});
