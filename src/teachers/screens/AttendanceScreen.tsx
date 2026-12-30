import React, { useEffect, useRef, useState } from 'react';

import {
    ActivityIndicator,
    Image,
    ScrollView,
    View,
    Text,
    StyleSheet,
    Pressable,
    Alert,
} from 'react-native';

import {
    Screen,
    Card,
    SectionTitle,
} from '../components/UI';

import { COLORS } from '../../theme';
import {
    getApiErrorMessage,
    getAttendanceRoster,
    getTeacherClasses,
    saveAttendance as submitAttendance,
} from '../api';
import type {
    AttendanceRoster,
    AttendanceStatus,
    TeacherClass,
} from '../api';

type Status = AttendanceStatus;

export function AttendanceScreen() {
    const [classes, setClasses] = useState<TeacherClass[]>([]);
    const [selectedClassId, setSelectedClassId] = useState<number | null>(null);
    const [selectedSectionId, setSelectedSectionId] = useState<number | null>(null);
    const [roster, setRoster] = useState<AttendanceRoster | null>(null);
    const [records, setRecords] = useState<Record<number, Status>>({});
    const recordsRef = useRef<Record<number, Status>>({});
    const [loadingClasses, setLoadingClasses] = useState(true);
    const [loadingRoster, setLoadingRoster] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const selectedClass = classes.find(item => item.id === selectedClassId);

    useEffect(() => {
        let active = true;

        getTeacherClasses()
            .then(result => {
                if (!active) {
                    return;
                }

                setClasses(result.classes);
                const firstClass = result.classes[0];
                setSelectedClassId(firstClass?.id ?? null);
                setSelectedSectionId(firstClass?.sections[0]?.id ?? null);
            })
            .catch(requestError => {
                if (active) {
                    setError(getApiErrorMessage(requestError));
                }
            })
            .finally(() => {
                if (active) {
                    setLoadingClasses(false);
                }
            });

        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        if (!selectedClassId || !selectedSectionId) {
            setRoster(null);
            recordsRef.current = {};
            setRecords({});
            return;
        }

        let active = true;
        setLoadingRoster(true);
        setRoster(null);
        recordsRef.current = {};
        setRecords({});

        getAttendanceRoster(selectedClassId, selectedSectionId)
            .then(data => {
                if (!active) {
                    return;
                }

                setRoster(data);
                const initialRecords = data.students.reduce<Record<number, Status>>(
                    (result, student) => {
                        result[student.registration_id] = student.status;
                        return result;
                    },
                    {},
                );
                recordsRef.current = initialRecords;
                setRecords(initialRecords);
                setError('');
            })
            .catch(requestError => {
                if (active) {
                    setRoster(null);
                    setError(getApiErrorMessage(requestError));
                }
            })
            .finally(() => {
                if (active) {
                    setLoadingRoster(false);
                }
            });

        return () => {
            active = false;
        };
    }, [selectedClassId, selectedSectionId]);

    const count = (status: Status) =>
        Object.values(records).filter(
            value => value === status,
        ).length;

    const setStatus = (
        id: number,
        status: Status,
    ) => {
        const nextRecords = {
            ...recordsRef.current,
            [id]: status,
        };
        recordsRef.current = nextRecords;
        setRecords(nextRecords);
    };

    const markAllPresent = () => {
        const presentRecords: Record<number, Status> = {};
        roster?.students.forEach(student => {
            presentRecords[student.registration_id] = 'Present';
        });
        recordsRef.current = presentRecords;
        setRecords(presentRecords);
    };

    const selectClass = (item: TeacherClass) => {
        setSelectedClassId(item.id);
        setSelectedSectionId(item.sections[0]?.id ?? null);
    };

    const saveAttendance = async () => {
        if (!roster || roster.students.length === 0) {
            return;
        }

        setSaving(true);
        setError('');
        try {
            const entries = roster.students.map(student => ({
                ...student,
                status: recordsRef.current[student.registration_id] ?? student.status,
            }));
            await submitAttendance(roster, entries);
            Alert.alert('Attendance', 'Attendance saved successfully.');
        } catch (requestError) {
            setError(getApiErrorMessage(requestError));
        } finally {
            setSaving(false);
        }
    };

    return (
        <Screen>
            <ScrollView showsVerticalScrollIndicator={false}>

                <Text style={styles.title}>
                    Attendance
                </Text>

                <Text style={styles.sub}>
                    Record student attendance for your class.
                </Text>

                <Card style={{ marginTop: 18 }}>
                    <Text style={styles.fieldLabel}>
                        SELECT CLASS
                    </Text>

                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        {classes.map(item => (
                            <Pressable
                                key={item.id}
                                onPress={() => selectClass(item)}
                                style={[
                                    styles.selector,
                                    selectedClassId === item.id && styles.selectorActive,
                                ]}
                            >
                                <Text style={[
                                    styles.selectorText,
                                    selectedClassId === item.id && styles.selectorTextActive,
                                ]}>
                                    {item.name}{item.group ? ` · ${item.group}` : ''}
                                </Text>
                            </Pressable>
                        ))}
                    </ScrollView>

                    <Text style={[styles.fieldLabel, styles.sectionLabel]}>
                        SELECT SECTION
                    </Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        {(selectedClass?.sections ?? []).map(section => (
                            <Pressable
                                key={section.id}
                                onPress={() => setSelectedSectionId(section.id)}
                                style={[
                                    styles.selector,
                                    selectedSectionId === section.id && styles.selectorActive,
                                ]}
                            >
                                <Text style={[
                                    styles.selectorText,
                                    selectedSectionId === section.id && styles.selectorTextActive,
                                ]}>
                                    {section.name}
                                </Text>
                            </Pressable>
                        ))}
                    </ScrollView>

                    <View style={styles.line} />

                    <Text style={styles.fieldLabel}>
                        DATE
                    </Text>

                    <Text style={styles.selected}>
                        {roster?.date
                            ? new Date(`${roster.date}T00:00:00`).toLocaleDateString()
                            : 'Today'}
                    </Text>
                </Card>

                {loadingClasses || loadingRoster ? (
                    <ActivityIndicator style={styles.loader} color={COLORS.primary} />
                ) : null}
                {error ? <Text style={styles.error}>{error}</Text> : null}
                {!loadingClasses && !error && classes.length === 0 ? (
                    <Text style={styles.empty}>No assigned classes found.</Text>
                ) : null}

                {/* Attendance summary */}

                <View style={styles.summary}>
                    <Summary
                        label="Present"
                        value={count('Present')}
                        color={COLORS.green}
                    />

                    <Summary
                        label="Absent"
                        value={count('Absent')}
                        color={COLORS.red}
                    />

                    <Summary
                        label="Late"
                        value={count('Late')}
                        color={COLORS.orange}
                    />
                </View>

                <SectionTitle
                    title={`Students (${roster?.students.length ?? 0})`}
                />

                <Pressable onPress={markAllPresent} disabled={!roster}>
                    <Text style={styles.markAll}>
                        Mark all students present
                    </Text>
                </Pressable>

                {roster?.students.map(student => (
                    <Card
                        key={student.registration_id}
                        style={styles.student}
                    >
                        <StudentAvatar
                            name={student.name}
                            photoUrl={student.photo_url}
                        />
                        <View style={{ flex: 1 }}>
                            <Text style={styles.studentName}>
                                {student.roll ?? '—'}. {student.name}
                            </Text>

                            <Text style={styles.studentId}>
                                {student.student_code}
                            </Text>
                        </View>

                        <View style={styles.actions}>
                            {(
                                ['Present', 'Absent', 'Late'] as Status[]
                            ).map(status => {
                                const active =
                                    records[student.registration_id] === status;

                                const activeColor =
                                    status === 'Present'
                                        ? COLORS.green
                                        : status === 'Absent'
                                            ? COLORS.red
                                            : COLORS.orange;

                                return (
                                    <Pressable
                                        key={status}
                                        onPress={() =>
                                            setStatus(student.registration_id, status)
                                        }
                                        style={[
                                            styles.action,
                                            {
                                                backgroundColor: active
                                                    ? activeColor
                                                    : '#F1F3F7',
                                            },
                                        ]}
                                    >
                                        <Text
                                            style={{
                                                fontSize: 10,
                                                fontWeight: '800',
                                                color: active
                                                    ? '#FFFFFF'
                                                    : COLORS.muted,
                                            }}
                                        >
                                            {status === 'Present'
                                                ? 'P'
                                                : status === 'Absent'
                                                    ? 'A'
                                                    : 'L'}
                                        </Text>
                                    </Pressable>
                                );
                            })}
                        </View>
                    </Card>
                ))}

                {roster && roster.students.length === 0 && !loadingRoster ? (
                    <Text style={styles.empty}>
                        No students are enrolled in this class and section for the current academic year.
                    </Text>
                ) : null}

                <Pressable
                    style={[styles.save, saving && styles.saveDisabled]}
                    onPress={saveAttendance}
                    disabled={saving || !roster || roster.students.length === 0}
                >
                    <Text style={styles.saveText}>
                        {saving ? 'Saving...' : 'Save attendance'}
                    </Text>
                </Pressable>

                <View style={{ height: 25 }} />

            </ScrollView>
        </Screen>
    );
}

function StudentAvatar({ name, photoUrl }: { name: string; photoUrl: string | null }) {
    const [imageFailed, setImageFailed] = useState(false);
    const initials = name
        .split(/\s+/)
        .slice(0, 2)
        .map(part => part.charAt(0))
        .join('')
        .toUpperCase();

    if (photoUrl && !imageFailed) {
        return (
            <Image
                accessibilityLabel={`${name}'s profile photo`}
                source={{ uri: photoUrl }}
                style={styles.studentAvatar}
                onError={() => setImageFailed(true)}
            />
        );
    }

    return (
        <View style={styles.studentAvatarFallback}>
            <Text style={styles.studentAvatarInitials}>
                {initials || '?'}
            </Text>
        </View>
    );
}

function Summary({
    label,
    value,
    color,
}: {
    label: string;
    value: number;
    color: string;
}) {
    return (
        <Card style={styles.summaryCard}>
            <Text
                style={{
                    fontSize: 21,
                    fontWeight: '800',
                    color,
                }}
            >
                {value}
            </Text>

            <Text style={styles.summaryLabel}>
                {label}
            </Text>
        </Card>
    );
}

const styles = StyleSheet.create({
    title: {
        fontSize: 24,
        fontWeight: '800',
        color: COLORS.text,
        marginTop: 8,
    },

    sub: {
        fontSize: 12,
        color: COLORS.muted,
        marginTop: 5,
    },

    fieldLabel: {
        fontSize: 9,
        fontWeight: '800',
        color: COLORS.muted,
        letterSpacing: 1,
    },

    selected: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.text,
        marginTop: 7,
    },
    sectionLabel: {
        marginTop: 14,
    },
    selector: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 10,
        backgroundColor: '#F1F3F7',
        marginRight: 8,
        marginTop: 8,
    },
    selectorActive: {
        backgroundColor: COLORS.primary,
    },
    selectorText: {
        color: COLORS.muted,
        fontSize: 11,
        fontWeight: '700',
    },
    selectorTextActive: {
        color: '#FFFFFF',
    },
    loader: {
        marginTop: 18,
    },
    error: {
        color: COLORS.red,
        marginTop: 12,
    },
    empty: {
        color: COLORS.muted,
        fontSize: 12,
        textAlign: 'center',
        padding: 18,
    },

    line: {
        height: 1,
        backgroundColor: COLORS.border,
        marginVertical: 13,
    },

    summary: {
        flexDirection: 'row',
        gap: 9,
        marginTop: 13,
    },

    summaryCard: {
        flex: 1,
        alignItems: 'center',
        padding: 12,
    },

    summaryLabel: {
        fontSize: 10,
        color: COLORS.muted,
        marginTop: 3,
    },

    markAll: {
        color: COLORS.primary,
        fontWeight: '700',
        fontSize: 12,
        marginBottom: 12,
    },

    student: {
        marginBottom: 8,
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
    },

    studentAvatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#DDE6FF',
        marginRight: 10,
    },

    studentAvatarFallback: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#DDE6FF',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
    },

    studentAvatarInitials: {
        color: COLORS.primary,
        fontSize: 14,
        fontWeight: '800',
    },

    studentName: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.text,
    },

    studentId: {
        fontSize: 10,
        color: COLORS.muted,
        marginTop: 3,
    },

    actions: {
        flexDirection: 'row',
        gap: 5,
    },

    action: {
        width: 28,
        height: 28,
        borderRadius: 9,
        alignItems: 'center',
        justifyContent: 'center',
    },

    save: {
        backgroundColor: COLORS.primary,
        padding: 15,
        borderRadius: 13,
        alignItems: 'center',
        marginTop: 10,
    },
    saveDisabled: {
        opacity: 0.6,
    },

    saveText: {
        color: '#FFFFFF',
        fontWeight: '800',
    },
});