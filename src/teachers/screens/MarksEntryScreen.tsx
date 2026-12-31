import React, { useEffect, useState } from 'react';

import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import Ionicons from 'react-native-vector-icons/Ionicons';

import { COLORS } from '../../theme';
import { Card, Screen, SectionTitle } from '../components/UI';
import {
    getApiErrorMessage,
    getTeacherClasses,
    getTeacherMarkEntry,
    getTeacherMarkExams,
    saveTeacherMarks,
} from '../api';
import type {
    TeacherClass,
    TeacherMarkEntry,
    TeacherMarkExam,
    TeacherMarksInput,
} from '../api';

interface MarksEntryScreenProps {
    onBack: () => void;
}

interface Choice {
    id: number;
    label: string;
}

export function TeacherMarksScreen({ onBack }: MarksEntryScreenProps) {
    const [classes, setClasses] = useState<TeacherClass[]>([]);
    const [selectedClassId, setSelectedClassId] = useState<number | null>(null);
    const [selectedSectionId, setSelectedSectionId] = useState<number | null>(null);
    const [selectedSubjectId, setSelectedSubjectId] = useState<number | null>(null);
    const [selectedExamId, setSelectedExamId] = useState<number | null>(null);
    const [exams, setExams] = useState<TeacherMarkExam[]>([]);
    const [entry, setEntry] = useState<TeacherMarkEntry | null>(null);
    const [markValues, setMarkValues] = useState<Record<number, Record<number, string>>>({});
    const [absentStudents, setAbsentStudents] = useState<Record<number, boolean>>({});
    const [loadingClasses, setLoadingClasses] = useState(true);
    const [loadingExams, setLoadingExams] = useState(false);
    const [loadingEntry, setLoadingEntry] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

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
                setSelectedSubjectId(firstClass?.subjects[0]?.id ?? null);
                setError('');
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
        if (!selectedClassId) {
            setExams([]);
            setSelectedExamId(null);
            return;
        }

        let active = true;
        setLoadingExams(true);
        setExams([]);
        setSelectedExamId(null);
        setEntry(null);
        setError('');
        setSuccess('');

        getTeacherMarkExams(selectedClassId)
            .then(data => {
                if (active) {
                    setExams(data);
                }
            })
            .catch(requestError => {
                if (active) {
                    setError(getApiErrorMessage(requestError));
                }
            })
            .finally(() => {
                if (active) {
                    setLoadingExams(false);
                }
            });

        return () => {
            active = false;
        };
    }, [selectedClassId]);

    useEffect(() => {
        if (!selectedClassId || !selectedSectionId || !selectedSubjectId || !selectedExamId) {
            setEntry(null);
            setMarkValues({});
            setAbsentStudents({});
            return;
        }

        let active = true;
        setLoadingEntry(true);
        setEntry(null);
        setMarkValues({});
        setAbsentStudents({});
        setError('');
        setSuccess('');

        getTeacherMarkEntry({
            class_id: selectedClassId,
            section_id: selectedSectionId,
            subject_id: selectedSubjectId,
            exam_id: selectedExamId,
        })
            .then(data => {
                if (active) {
                    setEntry(data);
                }
            })
            .catch(requestError => {
                if (active) {
                    setError(getApiErrorMessage(requestError));
                }
            })
            .finally(() => {
                if (active) {
                    setLoadingEntry(false);
                }
            });

        return () => {
            active = false;
        };
    }, [selectedClassId, selectedSectionId, selectedSubjectId, selectedExamId]);

    const selectClass = (classId: number) => {
        const nextClass = classes.find(item => item.id === classId);
        setSelectedClassId(classId);
        setSelectedSectionId(nextClass?.sections[0]?.id ?? null);
        setSelectedSubjectId(nextClass?.subjects[0]?.id ?? null);
        setSelectedExamId(null);
        setEntry(null);
    };

    const setStudentMark = (registrationId: number, type: number, value: string) => {
        setMarkValues(current => ({
            ...current,
            [registrationId]: {
                ...current[registrationId],
                [type]: value,
            },
        }));
    };

    const toggleAbsent = (registrationId: number) => {
        const becomesAbsent = !absentStudents[registrationId];
        setAbsentStudents(current => ({
            ...current,
            [registrationId]: becomesAbsent,
        }));
        setMarkValues(current => ({
            ...current,
            [registrationId]: Object.fromEntries(
                (entry?.distribution ?? []).map(component => [
                    component.type,
                    becomesAbsent ? '0' : '',
                ]),
            ),
        }));
    };

    const submitMarks = async () => {
        if (!entry || !selectedClassId || !selectedSectionId || !selectedSubjectId || !selectedExamId) {
            return;
        }

        for (const student of entry.students) {
            if (absentStudents[student.registration_id]) {
                continue;
            }

            for (const component of entry.distribution) {
                const value = markValues[student.registration_id]?.[component.type] ?? '';
                const mark = Number(value);
                if (!value.trim() || !Number.isFinite(mark) || mark < 0 || mark > component.total_marks) {
                    setError(
                        `Enter a mark from 0 to ${component.total_marks} for ${student.name}'s ${component.label}.`,
                    );
                    return;
                }
            }
        }

        const input: TeacherMarksInput = {
            class_id: selectedClassId,
            section_id: selectedSectionId,
            subject_id: selectedSubjectId,
            exam_id: selectedExamId,
            entries: entry.students.map(student => ({
                registration_id: student.registration_id,
                absent: Boolean(absentStudents[student.registration_id]),
                marks: Object.fromEntries(
                    entry.distribution.map(component => [
                        component.type,
                        Number(markValues[student.registration_id]?.[component.type] ?? 0),
                    ]),
                ),
            })),
        };

        setSaving(true);
        setError('');
        setSuccess('');
        try {
            await saveTeacherMarks(input);
            setSuccess('Exam marks saved successfully.');
            setMarkValues({});
            setAbsentStudents({});
            setLoadingEntry(true);

            try {
                const updatedEntry = await getTeacherMarkEntry({
                    class_id: selectedClassId,
                    section_id: selectedSectionId,
                    subject_id: selectedSubjectId,
                    exam_id: selectedExamId,
                });
                setEntry(updatedEntry);
            } catch (requestError) {
                setError(getApiErrorMessage(requestError));
            } finally {
                setLoadingEntry(false);
            }
        } catch (requestError) {
            setError(getApiErrorMessage(requestError));
        } finally {
            setSaving(false);
        }
    };

    return (
        <Screen>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                <Pressable
                    accessibilityRole="button"
                    onPress={onBack}
                    disabled={saving}
                    style={styles.back}
                >
                    <Ionicons name="arrow-back" size={20} color={COLORS.primary} />
                    <Text style={styles.backText}>Back to dashboard</Text>
                </Pressable>

                <Text style={styles.title}>Enter marks</Text>
                <Text style={styles.subtitle}>Select a class, subject, and exam to enter student marks.</Text>

                <Card style={styles.filters}>
                    <ChoiceRow
                        label="CLASS"
                        choices={classes.map(item => ({
                            id: item.id,
                            label: `${item.name}${item.group ? ` · ${item.group}` : ''}`,
                        }))}
                        selectedId={selectedClassId}
                        onSelect={selectClass}
                        emptyLabel="No assigned classes."
                        disabled={saving}
                    />

                    <ChoiceRow
                        label="SECTION"
                        choices={(selectedClass?.sections ?? []).map(item => ({
                            id: item.id,
                            label: item.name,
                        }))}
                        selectedId={selectedSectionId}
                        onSelect={id => setSelectedSectionId(id)}
                        emptyLabel="No sections available."
                        disabled={saving}
                    />

                    <ChoiceRow
                        label="SUBJECT"
                        choices={(selectedClass?.subjects ?? []).map(item => ({
                            id: item.id,
                            label: item.name,
                        }))}
                        selectedId={selectedSubjectId}
                        onSelect={id => setSelectedSubjectId(id)}
                        emptyLabel="No subjects assigned."
                        disabled={saving}
                    />

                    <ChoiceRow
                        label="EXAM"
                        choices={exams.map(item => ({ id: item.id, label: item.name }))}
                        selectedId={selectedExamId}
                        onSelect={id => setSelectedExamId(id)}
                        emptyLabel={selectedClassId ? 'No active exams for this class.' : 'Select a class first.'}
                        disabled={saving}
                    />
                    {(loadingClasses || loadingExams) ? (
                        <ActivityIndicator style={styles.loader} color={COLORS.primary} />
                    ) : null}
                </Card>

                {error ? <Text style={styles.error}>{error}</Text> : null}
                {success ? <Text style={styles.success}>{success}</Text> : null}
                {loadingEntry ? (
                    <ActivityIndicator style={styles.loader} color={COLORS.primary} />
                ) : null}

                {entry ? (
                    <>
                        <SectionTitle
                            title={`${entry.exam_name} · Students`}
                            action={`${entry.students.length}`}
                        />

                        {entry.students.length ? entry.students.map(student => {
                            const isAbsent = Boolean(absentStudents[student.registration_id]);
                            const studentValues = markValues[student.registration_id] ?? {};
                            const total = entry.distribution.reduce(
                                (sum, component) => sum + (Number(studentValues[component.type]) || 0),
                                0,
                            );

                            return (
                                <Card key={student.registration_id} style={styles.studentCard}>
                                    <View style={styles.studentHeader}>
                                        <View style={styles.studentDetails}>
                                            <Text style={styles.studentName}>
                                                {student.roll ?? '—'}. {student.name}
                                            </Text>
                                            <Text style={styles.studentCode}>
                                                {student.student_code}
                                            </Text>
                                        </View>
                                        <Pressable
                                            accessibilityRole="checkbox"
                                            accessibilityState={{ checked: isAbsent }}
                                            onPress={() => toggleAbsent(student.registration_id)}
                                            disabled={saving}
                                            style={styles.absentToggle}
                                        >
                                            <Ionicons
                                                name={isAbsent ? 'checkbox' : 'square-outline'}
                                                size={20}
                                                color={isAbsent ? COLORS.red : COLORS.muted}
                                            />
                                            <Text style={styles.absentLabel}>Absent</Text>
                                        </Pressable>
                                    </View>

                                    {entry.distribution.map(component => (
                                        <View key={component.type} style={styles.markRow}>
                                            <View style={styles.markDescription}>
                                                <Text style={styles.componentLabel}>{component.label}</Text>
                                                <Text style={styles.componentMax}>
                                                    Max {component.total_marks}
                                                </Text>
                                            </View>
                                            <TextInput
                                                accessibilityLabel={`${student.name} ${component.label} marks`}
                                                style={[styles.markInput, isAbsent && styles.markInputDisabled]}
                                                value={studentValues[component.type] ?? ''}
                                                onChangeText={value =>
                                                    setStudentMark(student.registration_id, component.type, value)
                                                }
                                                keyboardType="decimal-pad"
                                                editable={!isAbsent && !saving}
                                                maxLength={8}
                                                placeholder="0"
                                                placeholderTextColor={COLORS.muted}
                                            />
                                        </View>
                                    ))}

                                    <View style={styles.totalRow}>
                                        <Text style={styles.totalLabel}>Total marks</Text>
                                        <Text style={styles.totalValue}>{total.toFixed(2)}</Text>
                                    </View>
                                </Card>
                            );
                        }) : (
                            <Text style={styles.empty}>
                                No students are left for marks entry for this subject and exam.
                            </Text>
                        )}

                        <Pressable
                            accessibilityRole="button"
                            onPress={submitMarks}
                            disabled={saving || loadingEntry || entry.students.length === 0}
                            style={[
                                styles.saveButton,
                                (saving || loadingEntry || entry.students.length === 0) && styles.saveButtonDisabled,
                            ]}
                        >
                            {saving ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <Text style={styles.saveButtonText}>Save marks</Text>
                            )}
                        </Pressable>
                    </>
                ) : null}

                {!loadingClasses && !error && classes.length === 0 ? (
                    <Text style={styles.empty}>No assigned classes found.</Text>
                ) : null}

                <View style={styles.bottomSpace} />
            </ScrollView>
        </Screen>
    );
}

function ChoiceRow({
    label,
    choices,
    selectedId,
    onSelect,
    emptyLabel,
    disabled = false,
}: {
    label: string;
    choices: Choice[];
    selectedId: number | null;
    onSelect: (id: number) => void;
    emptyLabel: string;
    disabled?: boolean;
}) {
    return (
        <View style={styles.choiceGroup}>
            <Text style={styles.fieldLabel}>{label}</Text>
            {choices.length ? (
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {choices.map(choice => {
                        const selected = choice.id === selectedId;
                        return (
                            <Pressable
                                key={choice.id}
                                accessibilityRole="button"
                                accessibilityState={{ selected }}
                                onPress={() => onSelect(choice.id)}
                                disabled={disabled}
                                style={[styles.choice, selected && styles.choiceSelected]}
                            >
                                <Text style={[styles.choiceText, selected && styles.choiceTextSelected]}>
                                    {choice.label}
                                </Text>
                            </Pressable>
                        );
                    })}
                </ScrollView>
            ) : (
                <Text style={styles.noChoices}>{emptyLabel}</Text>
            )}
        </View>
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
    filters: {
        marginTop: 18,
    },
    choiceGroup: {
        marginBottom: 13,
    },
    fieldLabel: {
        color: COLORS.muted,
        fontSize: 9,
        fontWeight: '800',
        letterSpacing: 1,
        marginBottom: 2,
    },
    choice: {
        paddingHorizontal: 12,
        paddingVertical: 9,
        borderRadius: 10,
        backgroundColor: '#F1F3F7',
        marginRight: 8,
        marginTop: 7,
    },
    choiceSelected: {
        backgroundColor: COLORS.primary,
    },
    choiceText: {
        color: COLORS.muted,
        fontSize: 11,
        fontWeight: '700',
    },
    choiceTextSelected: {
        color: '#FFFFFF',
    },
    noChoices: {
        color: COLORS.muted,
        fontSize: 11,
        marginTop: 7,
    },
    loader: {
        marginVertical: 10,
    },
    error: {
        color: COLORS.red,
        fontSize: 12,
        marginTop: 13,
    },
    success: {
        color: COLORS.green,
        fontSize: 12,
        fontWeight: '700',
        marginTop: 13,
    },
    studentCard: {
        marginBottom: 9,
    },
    studentHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
        gap: 8,
    },
    studentDetails: {
        flex: 1,
    },
    studentName: {
        color: COLORS.text,
        fontSize: 13,
        fontWeight: '800',
    },
    studentCode: {
        color: COLORS.muted,
        fontSize: 10,
        marginTop: 3,
    },
    absentToggle: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        padding: 5,
    },
    absentLabel: {
        color: COLORS.muted,
        fontSize: 10,
        fontWeight: '700',
    },
    markRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 6,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },
    markDescription: {
        flex: 1,
    },
    componentLabel: {
        color: COLORS.text,
        fontSize: 11,
        fontWeight: '700',
    },
    componentMax: {
        color: COLORS.muted,
        fontSize: 9,
        marginTop: 2,
    },
    markInput: {
        width: 82,
        height: 38,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 9,
        paddingHorizontal: 9,
        paddingVertical: 0,
        color: COLORS.text,
        textAlign: 'right',
        fontSize: 12,
        backgroundColor: COLORS.surface,
    },
    markInputDisabled: {
        backgroundColor: '#F1F3F7',
        color: COLORS.muted,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 9,
        paddingTop: 9,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },
    totalLabel: {
        color: COLORS.muted,
        fontSize: 11,
        fontWeight: '700',
    },
    totalValue: {
        color: COLORS.text,
        fontSize: 11,
        fontWeight: '800',
    },
    empty: {
        color: COLORS.muted,
        fontSize: 12,
        textAlign: 'center',
        padding: 18,
    },
    saveButton: {
        backgroundColor: COLORS.primary,
        padding: 15,
        borderRadius: 13,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 8,
        minHeight: 48,
    },
    saveButtonDisabled: {
        opacity: 0.55,
    },
    saveButtonText: {
        color: '#FFFFFF',
        fontWeight: '800',
    },
    bottomSpace: {
        height: 25,
    },
});
