import React, { useEffect, useState } from 'react';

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
} from '../components/UI';

import { COLORS } from '../../theme';
import {
    getApiErrorMessage,
    getTeacherClasses,
} from '../api';
import type { TeacherClass } from '../api';

export function ClassesScreen() {
    const [classes, setClasses] = useState<TeacherClass[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;

        getTeacherClasses()
            .then(result => {
                if (active) {
                    setClasses(result.classes);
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

                <Text style={styles.title}>
                    My Classes
                </Text>

                <Text style={styles.sub}>
                    Classes and subjects assigned to you.
                </Text>

                <SectionTitle
                    title="Assigned classes"
                    action={`${classes.length} classes`}
                />

                {loading ? (
                    <ActivityIndicator color={COLORS.primary} />
                ) : null}
                {error ? <Text style={styles.error}>{error}</Text> : null}
                {!loading && !error && classes.length === 0 ? (
                    <Text style={styles.empty}>No assigned classes found.</Text>
                ) : null}

                {classes.map(item => (
                    <Pressable key={item.id}>
                        <Card style={styles.card}>

                            <View style={styles.icon}>
                                <Ionicons
                                    name="school-outline"
                                    size={22}
                                    color={COLORS.primary}
                                />
                            </View>

                            <View style={{ flex: 1 }}>
                                <Text style={styles.name}>
                                    {item.name}{item.group ? ` · ${item.group}` : ''}
                                </Text>

                                <Text style={styles.subject}>
                                    {item.subjects.map(subject => subject.name).join(', ') || 'No subject assigned'}
                                </Text>

                                <Text style={styles.meta}>
                                    {item.sections.map(section => section.name).join(', ') || 'No sections'} · {item.students} students · {item.periods} periods/week
                                </Text>
                            </View>

                            <Ionicons
                                name="chevron-forward"
                                size={18}
                                color={COLORS.muted}
                            />

                        </Card>
                    </Pressable>
                ))}

            </ScrollView>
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

    card: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 10,
    },

    icon: {
        width: 42,
        height: 42,
        borderRadius: 13,
        backgroundColor: '#EAF0FF',
        alignItems: 'center',
        justifyContent: 'center',
    },

    name: {
        fontSize: 13,
        fontWeight: '800',
        color: COLORS.text,
    },

    subject: {
        fontSize: 11,
        color: COLORS.primary,
        marginTop: 4,
        fontWeight: '700',
    },

    meta: {
        fontSize: 10,
        color: COLORS.muted,
        marginTop: 5,
    },
});