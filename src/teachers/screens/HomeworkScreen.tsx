import React, { useEffect, useState } from 'react';

import {
    ActivityIndicator,
    Modal,
    ScrollView,
    TextInput,
    Text,
    View,
    StyleSheet,
    Pressable,
    Alert,
} from 'react-native';

import {
    Screen,
    Card,
    SectionTitle,
    Pill,
} from '../components/UI';

import { COLORS } from '../../theme';
import {
    createTeacherHomework,
    getApiErrorMessage,
    getTeacherClasses,
    getTeacherHomework,
} from '../api';
import type {
    HomeworkInput,
    TeacherClass,
    TeacherHomework,
} from '../api';

export function HomeworkScreen() {
    const [assignments, setAssignments] = useState<TeacherHomework[]>([]);
    const [classes, setClasses] = useState<TeacherClass[]>([]);
    const [academicYearId, setAcademicYearId] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [formVisible, setFormVisible] = useState(false);
    const [classId, setClassId] = useState<number | null>(null);
    const [sectionId, setSectionId] = useState<number | null>(null);
    const [subjectId, setSubjectId] = useState<number | null>(null);
    const [title, setTitle] = useState('');
    const [instructions, setInstructions] = useState('');
    const [dueDate, setDueDate] = useState('');

    useEffect(() => {
        let active = true;

        Promise.all([getTeacherHomework(), getTeacherClasses()])
            .then(([homework, classData]) => {
                if (active) {
                    setAssignments(homework);
                    setClasses(classData.classes);
                    setAcademicYearId(classData.academic_year_id);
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

    const selectedClass = classes.find(item => item.id === classId);

    const openForm = () => {
        const firstClass = classes[0];
        setClassId(firstClass?.id ?? null);
        setSectionId(firstClass?.sections[0]?.id ?? null);
        setSubjectId(firstClass?.subjects[0]?.id ?? null);
        setTitle('');
        setInstructions('');
        setDueDate('');
        setError('');
        setFormVisible(true);
    };

    const handleCreate = async () => {
        if (!academicYearId || !classId || !sectionId || !title.trim() || !instructions.trim()) {
            setError('Select a class and section, then enter a title and instructions.');
            return;
        }

        const input: HomeworkInput = {
            academic_year_id: academicYearId,
            class_id: classId,
            section_id: sectionId,
            subject_id: subjectId,
            title: title.trim(),
            instructions: instructions.trim(),
            due_at: dueDate.trim() ? `${dueDate.trim()}T23:59:59` : null,
        };

        setSaving(true);
        setError('');
        try {
            await createTeacherHomework(input);
            setAssignments(await getTeacherHomework());
            setFormVisible(false);
            Alert.alert('Homework', 'Assignment created successfully.');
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
                    Homework
                </Text>

                <Text style={styles.sub}>
                    Create and track student assignments.
                </Text>

                <SectionTitle
                    title="Recent assignments"
                />

                {loading ? <ActivityIndicator color={COLORS.primary} /> : null}
                {error && !formVisible ? <Text style={styles.error}>{error}</Text> : null}
                {!loading && !error && assignments.length === 0 ? (
                    <Text style={styles.empty}>No homework assignments found.</Text>
                ) : null}

                {assignments.map(item => (
                    <Card
                        key={item.id}
                        style={styles.card}
                    >

                        <View style={styles.row}>
                            <Text style={styles.subject}>
                                {item.subject}
                            </Text>

                            <Pill
                                label={item.status}
                                color={
                                    item.status === 'Open'
                                        ? COLORS.green
                                        : COLORS.orange
                                }
                                bg={
                                    item.status === 'Open'
                                        ? COLORS.greenBg
                                        : COLORS.orangeBg
                                }
                            />
                        </View>

                        <Text style={styles.className}>
                            {item.class_name} · Section {item.section_name}
                        </Text>

                        <Text style={styles.task}>
                            {item.title}
                        </Text>

                        <Text style={styles.due}>
                            Due: {item.due_label} · {item.submissions_count} submissions
                        </Text>

                    </Card>
                ))}

                <Pressable
                    style={styles.button}
                    onPress={openForm}
                    disabled={loading || classes.length === 0}
                >
                    <Text style={styles.buttonText}>
                        Create homework
                    </Text>
                </Pressable>

            </ScrollView>

            <Modal
                visible={formVisible}
                animationType="slide"
                onRequestClose={() => setFormVisible(false)}
            >
                <Screen>
                    <ScrollView showsVerticalScrollIndicator={false}>
                        <Text style={styles.title}>Create homework</Text>

                        <Text style={styles.formLabel}>CLASS</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            {classes.map(item => (
                                <Pressable
                                    key={item.id}
                                    onPress={() => {
                                        setClassId(item.id);
                                        setSectionId(item.sections[0]?.id ?? null);
                                        setSubjectId(item.subjects[0]?.id ?? null);
                                    }}
                                    style={[styles.choice, classId === item.id && styles.choiceActive]}
                                >
                                    <Text style={[styles.choiceText, classId === item.id && styles.choiceTextActive]}>
                                        {item.name}{item.group ? ` · ${item.group}` : ''}
                                    </Text>
                                </Pressable>
                            ))}
                        </ScrollView>

                        <Text style={styles.formLabel}>SECTION</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            {(selectedClass?.sections ?? []).map(section => (
                                <Pressable
                                    key={section.id}
                                    onPress={() => setSectionId(section.id)}
                                    style={[styles.choice, sectionId === section.id && styles.choiceActive]}
                                >
                                    <Text style={[styles.choiceText, sectionId === section.id && styles.choiceTextActive]}>
                                        {section.name}
                                    </Text>
                                </Pressable>
                            ))}
                        </ScrollView>

                        <Text style={styles.formLabel}>SUBJECT</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            <Pressable
                                onPress={() => setSubjectId(null)}
                                style={[styles.choice, subjectId === null && styles.choiceActive]}
                            >
                                <Text style={[styles.choiceText, subjectId === null && styles.choiceTextActive]}>
                                    General
                                </Text>
                            </Pressable>
                            {(selectedClass?.subjects ?? []).map(subject => (
                                <Pressable
                                    key={subject.id}
                                    onPress={() => setSubjectId(subject.id)}
                                    style={[styles.choice, subjectId === subject.id && styles.choiceActive]}
                                >
                                    <Text style={[styles.choiceText, subjectId === subject.id && styles.choiceTextActive]}>
                                        {subject.name}
                                    </Text>
                                </Pressable>
                            ))}
                        </ScrollView>

                        <Text style={styles.formLabel}>TITLE</Text>
                        <TextInput
                            value={title}
                            onChangeText={setTitle}
                            placeholder="Assignment title"
                            style={styles.input}
                        />

                        <Text style={styles.formLabel}>INSTRUCTIONS</Text>
                        <TextInput
                            value={instructions}
                            onChangeText={setInstructions}
                            placeholder="Describe the homework"
                            multiline
                            textAlignVertical="top"
                            style={[styles.input, styles.instructions]}
                        />

                        <Text style={styles.formLabel}>DUE DATE (OPTIONAL)</Text>
                        <TextInput
                            value={dueDate}
                            onChangeText={setDueDate}
                            placeholder="YYYY-MM-DD"
                            autoCapitalize="none"
                            style={styles.input}
                        />

                        {error ? <Text style={styles.error}>{error}</Text> : null}

                        <Pressable
                            style={[styles.button, saving && styles.buttonDisabled]}
                            onPress={handleCreate}
                            disabled={saving}
                        >
                            <Text style={styles.buttonText}>
                                {saving ? 'Saving...' : 'Save homework'}
                            </Text>
                        </Pressable>
                        <Pressable
                            style={styles.cancel}
                            onPress={() => setFormVisible(false)}
                            disabled={saving}
                        >
                            <Text style={styles.cancelText}>Cancel</Text>
                        </Pressable>
                    </ScrollView>
                </Screen>
            </Modal>
        </Screen>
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

    card: {
        marginBottom: 10,
    },

    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    subject: {
        fontSize: 12,
        fontWeight: '800',
        color: COLORS.primary,
    },

    className: {
        fontSize: 10,
        color: COLORS.muted,
        marginTop: 8,
    },

    task: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.text,
        marginTop: 9,
    },

    due: {
        fontSize: 10,
        color: COLORS.muted,
        marginTop: 9,
    },

    button: {
        backgroundColor: COLORS.primary,
        padding: 15,
        borderRadius: 13,
        alignItems: 'center',
        marginTop: 10,
        marginBottom: 25,
    },

    buttonText: {
        color: '#FFFFFF',
        fontWeight: '800',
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
    formLabel: {
        fontSize: 10,
        fontWeight: '800',
        color: COLORS.muted,
        marginTop: 16,
        marginBottom: 6,
    },
    choice: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 10,
        backgroundColor: '#F1F3F7',
        marginRight: 8,
        marginBottom: 4,
    },
    choiceActive: {
        backgroundColor: COLORS.primary,
    },
    choiceText: {
        color: COLORS.muted,
        fontSize: 11,
        fontWeight: '700',
    },
    choiceTextActive: {
        color: '#FFFFFF',
    },
    input: {
        minHeight: 46,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 12,
        paddingHorizontal: 12,
        color: COLORS.text,
        fontSize: 13,
    },
    instructions: {
        minHeight: 110,
        paddingTop: 12,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    cancel: {
        alignItems: 'center',
        padding: 14,
        marginBottom: 20,
    },
    cancelText: {
        color: COLORS.muted,
        fontWeight: '700',
    },
});