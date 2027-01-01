import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    NavigationProp,
    ParamListBase,
    RouteProp,
    useNavigation,
    useRoute,
} from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';

import { COLORS as APP_COLORS } from '../../theme';
import {
    changeStudentPassword,
    getStudentApiErrorMessage,
    getStudentAttendance,
    getStudentDashboard,
    getStudentExamSchedule,
    getStudentFees,
    getStudentHomework,
    getStudentNotices,
    getStudentProfile,
    getStudentResults,
    getStudentTimetable,
    revokeStudentAccessToken,
    submitStudentHomework,
} from '../api';
import type {
    StudentAttendance,
    StudentDashboard,
    StudentExam,
    StudentFees,
    StudentHomework,
    StudentNotice,
    StudentProfile,
    StudentRegistration,
    StudentResult,
    StudentRoutine,
} from '../api';

const COLORS = {
    ...APP_COLORS,
    primary: '#764ba2',
    primaryDark: '#5e3a82',
    secondary: '#f72585',
    background: '#f4f6f9',
    surface: '#ffffff',
    text: '#2b2d42',
    muted: '#8d99ae',
    border: '#e7e8ee',
    green: '#2a9d8f',
    orange: '#fb8500',
    red: '#e63946',
    purple: '#7209b7',
};

type StudentRecordsRouteParams = {
    Records: { section?: 'all' | 'attendance' | 'exam-routine' | 'results' | 'fees' } | undefined;
};

function Page({ children }: { children: React.ReactNode }) {
    return (
        <SafeAreaView style={styles.page} edges={['top']}>
            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                {children}
            </ScrollView>
        </SafeAreaView>
    );
}

function PageTitle({ title, subtitle }: { title: string; subtitle?: string }) {
    return (
        <View style={styles.pageTitle}>
            <Text style={styles.title}>{title}</Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
    );
}

function Panel({ children }: { children: React.ReactNode }) {
    return <View style={styles.panel}>{children}</View>;
}

function SectionHeading({ title }: { title: string }) {
    return <Text style={styles.sectionHeading}>{title}</Text>;
}

function ErrorMessage({ message }: { message: string }) {
    return message ? <Text style={styles.error}>{message}</Text> : null;
}

function EmptyMessage({ message }: { message: string }) {
    return <Text style={styles.empty}>{message}</Text>;
}

function LoadingIndicator() {
    return <ActivityIndicator style={styles.loader} color={COLORS.primary} />;
}

function formatDate(value: string | null): string {
    if (!value) {
        return 'Not set';
    }

    const date = new Date(value.length === 10 ? `${value}T00:00:00` : value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
}

function money(value: number): string {
    return `BDT ${value.toFixed(2)}`;
}

function RegistrationLine({
    registration,
    light = false,
}: {
    registration: StudentRegistration | null;
    light?: boolean;
}) {
    if (!registration) {
        return <Text style={light ? styles.registrationLight : styles.muted}>No active class registration found.</Text>;
    }

    return (
        <Text style={[styles.registration, light && styles.registrationLight]}>
            {registration.class_name ?? 'Class'}
            {registration.class_group ? ` · ${registration.class_group}` : ''}
            {registration.section_name ? ` · Section ${registration.section_name}` : ''}
            {registration.roll !== null ? ` · Roll ${registration.roll}` : ''}
        </Text>
    );
}

export function StudentDashboardScreen() {
    const navigation = useNavigation<NavigationProp<ParamListBase>>();
    const [dashboard, setDashboard] = useState<StudentDashboard | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;
        getStudentDashboard()
            .then(data => {
                if (active) {
                    setDashboard(data);
                }
            })
            .catch(requestError => {
                if (active) {
                    setError(getStudentApiErrorMessage(requestError));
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

    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
    const quickActions: Array<{
        icon: string;
        label: string;
        tab: string;
        color: string;
        recordSection?: 'attendance' | 'exam-routine' | 'results' | 'fees';
    }> = [
        { icon: 'calendar-outline', label: 'Timetable', tab: 'Schedule', color: '#4361ee' },
        {
            icon: 'checkmark-done-outline',
            label: 'Attendance',
            tab: 'Records',
            recordSection: 'attendance',
            color: '#2a9d8f',
        },
        { icon: 'book-outline', label: 'Homework', tab: 'Homework', color: '#fb8500' },
        { icon: 'megaphone-outline', label: 'Notices', tab: 'Records', color: '#f72585' },
        {
            icon: 'school-outline',
            label: 'Exam Routine',
            tab: 'Records',
            recordSection: 'exam-routine',
            color: '#f72585',
        },
        {
            icon: 'stats-chart-outline',
            label: 'Results',
            tab: 'Records',
            recordSection: 'results',
            color: '#2a9d8f',
        },
        {
            icon: 'wallet-outline',
            label: 'Fee History',
            tab: 'Records',
            recordSection: 'fees',
            color: '#7209b7',
        },
        { icon: 'person-outline', label: 'Profile', tab: 'Profile', color: '#4361ee' },
    ];

    return (
        <SafeAreaView style={styles.page} edges={['top']}>
            <ScrollView
                contentContainerStyle={styles.homeScroll}
                showsVerticalScrollIndicator={false}
            >
                <LinearGradient
                    colors={[COLORS.primary, COLORS.primaryDark]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.homeHeader}
                >
                    <View style={styles.headerTop}>
                        <View style={styles.headerGreeting}>
                            <Text style={styles.homeGreeting}>
                                {dashboard ? `${greeting}, ${dashboard.student.name}!` : 'Student Home'}
                            </Text>
                            {dashboard ? (
                                <RegistrationLine registration={dashboard.registration} light />
                            ) : null}
                        </View>
                        <View style={styles.headerActions}>
                            <TouchableOpacity
                                style={styles.headerIconButton}
                                onPress={() => navigation.navigate('Records')}
                                accessibilityLabel="Open notices and records"
                            >
                                <Ionicons name="notifications-outline" size={22} color="#FFFFFF" />
                                {dashboard?.recent_notices.length ? (
                                    <View style={styles.headerBadge}>
                                        <Text style={styles.headerBadgeText}>
                                            {Math.min(dashboard.recent_notices.length, 9)}
                                        </Text>
                                    </View>
                                ) : null}
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.headerIconButton}
                                onPress={() => navigation.navigate('Settings')}
                                accessibilityLabel="Open student settings"
                            >
                                <Ionicons name="settings-outline" size={22} color="#FFFFFF" />
                            </TouchableOpacity>
                        </View>
                    </View>
                </LinearGradient>

                <View style={styles.homeMain}>
                    {loading ? <LoadingIndicator /> : null}
                    <ErrorMessage message={error} />
                    {dashboard ? (
                        <>
                            <View style={styles.statsGrid}>
                                <StatCard
                                    label="Attendance"
                                    value={`${dashboard.summary.attendance_rate}%`}
                                    detail={`${dashboard.summary.attendance_recorded} days recorded`}
                                    icon="checkmark-done-outline"
                                    color="#4361ee"
                                />
                                <StatCard
                                    label="Homework"
                                    value={`${dashboard.summary.homework_pending} Pending`}
                                    detail="Assignments to submit"
                                    icon="document-text-outline"
                                    color="#fb8500"
                                />
                                <StatCard
                                    label="Next Class"
                                    value={dashboard.next_class
                                        ? `${dashboard.next_class.subject} · ${dashboard.next_class.start_time}`
                                        : 'No upcoming class'}
                                    detail={dashboard.next_class?.day_label ?? 'No future classes this week'}
                                    icon="time-outline"
                                    color="#2a9d8f"
                                />
                                <StatCard
                                    label="Fee Balance"
                                    value={money(dashboard.summary.fees_due)}
                                    detail="Outstanding"
                                    icon="wallet-outline"
                                    color="#7209b7"
                                />
                            </View>

                            <View style={styles.sectionHeader}>
                                <Text style={styles.sectionHeading}>Quick Access</Text>
                                <Text style={styles.sectionAction}>Student services</Text>
                            </View>
                            <View style={styles.actionsGrid}>
                                {quickActions.map(action => (
                                    <QuickAction
                                        key={action.label}
                                        icon={action.icon}
                                        label={action.label}
                                        color={action.color}
                                        onPress={() => action.tab === 'Records'
                                            ? navigation.navigate('Records', {
                                                section: action.recordSection ?? 'all',
                                            })
                                            : navigation.navigate(action.tab)}
                                    />
                                ))}
                            </View>

                            <View style={styles.sectionHeader}>
                                <Text style={styles.sectionHeading}>Today's Classes</Text>
                                <TouchableOpacity onPress={() => navigation.navigate('Schedule')}>
                                    <Text style={styles.sectionAction}>View timetable</Text>
                                </TouchableOpacity>
                            </View>
                            <Panel>
                                {dashboard.today_schedule.length ? dashboard.today_schedule.map(item => (
                                    <RoutineRow key={item.id} routine={item} />
                                )) : <EmptyMessage message="No classes scheduled for today." />}
                            </Panel>

                            <View style={styles.sectionHeader}>
                                <Text style={styles.sectionHeading}>Recent Updates</Text>
                                <TouchableOpacity onPress={() => navigation.navigate('Records')}>
                                    <Text style={styles.sectionAction}>See all</Text>
                                </TouchableOpacity>
                            </View>
                            <Panel>
                                {dashboard.recent_notices.length ? dashboard.recent_notices.map(notice => (
                                    <NoticeRow key={notice.id} notice={notice} />
                                )) : <EmptyMessage message="No recent notices." />}
                            </Panel>
                        </>
                    ) : null}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

function StatCard({
    label,
    value,
    detail,
    icon,
    color,
}: {
    label: string;
    value: string;
    detail: string;
    icon: string;
    color: string;
}) {
    return (
        <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: color }]}>
                <Ionicons name={icon} size={18} color="#FFFFFF" />
            </View>
            <Text style={styles.statLabel}>{label.toUpperCase()}</Text>
            <Text style={styles.statValue} numberOfLines={1}>{value}</Text>
            <Text style={styles.statDetail}>{detail}</Text>
        </View>
    );
}

function QuickAction({
    icon,
    label,
    color,
    onPress,
}: {
    icon: string;
    label: string;
    color: string;
    onPress: () => void;
}) {
    return (
        <Pressable style={styles.actionItem} onPress={onPress}>
            <View style={[styles.actionIcon, { backgroundColor: color }]}>
                <Ionicons name={icon} size={22} color="#FFFFFF" />
            </View>
            <Text style={styles.actionLabel}>{label}</Text>
        </Pressable>
    );
}

function RoutineRow({ routine }: { routine: StudentRoutine }) {
    return (
        <View style={styles.listRow}>
            <View style={styles.timeColumn}>
                <Text style={styles.timeText}>{routine.start_time}</Text>
                <Text style={styles.timeEnd}>{routine.end_time}</Text>
            </View>
            <View style={styles.rowBody}>
                <View style={styles.routineHeading}>
                    <Text style={styles.rowTitle}>{routine.subject}</Text>
                    {routine.status ? <StatusBadge status={routine.status} /> : null}
                </View>
                <Text style={styles.muted}>
                    {routine.teacher ?? 'Teacher not assigned'}
                    {routine.room ? ` · Room ${routine.room}` : ''}
                </Text>
            </View>
        </View>
    );
}

function NoticeRow({ notice }: { notice: StudentNotice }) {
    return (
        <View style={styles.listRow}>
            <Ionicons name="megaphone-outline" size={20} color={COLORS.primary} />
            <View style={styles.rowBody}>
                <Text style={styles.rowTitle}>{notice.title}</Text>
                <Text style={styles.muted} numberOfLines={2}>{notice.content}</Text>
                <Text style={styles.dateText}>{formatDate(notice.published_at)}</Text>
            </View>
        </View>
    );
}

export function StudentTimetableScreen() {
    const [routines, setRoutines] = useState<StudentRoutine[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;
        getStudentTimetable()
            .then(data => {
                if (active) {
                    setRoutines(data);
                }
            })
            .catch(requestError => {
                if (active) {
                    setError(getStudentApiErrorMessage(requestError));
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

    const days = Array.from(new Set(routines.map(item => item.day ?? '')));

    return (
        <Page>
            <PageTitle title="Timetable" subtitle="Your weekly class schedule." />
            {loading ? <LoadingIndicator /> : null}
            <ErrorMessage message={error} />
            {!loading && !error && !routines.length ? (
                <EmptyMessage message="No timetable has been published for your class yet." />
            ) : null}
            {days.map(day => (
                <View key={day}>
                    <SectionHeading title={day} />
                    <Panel>
                        {routines.filter(item => item.day === day).map(item => (
                            <RoutineRow key={item.id} routine={item} />
                        ))}
                    </Panel>
                </View>
            ))}
        </Page>
    );
}

export function StudentHomeworkScreen() {
    const [assignments, setAssignments] = useState<StudentHomework[]>([]);
    const [selected, setSelected] = useState<StudentHomework | null>(null);
    const [answer, setAnswer] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;
        getStudentHomework()
            .then(data => {
                if (active) {
                    setAssignments(data);
                }
            })
            .catch(requestError => {
                if (active) {
                    setError(getStudentApiErrorMessage(requestError));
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

    const openSubmission = (assignment: StudentHomework) => {
        setSelected(assignment);
        setAnswer(assignment.submission?.answer ?? '');
        setError('');
    };

    const submit = async () => {
        if (!selected || !answer.trim()) {
            setError('Write your answer before submitting.');
            return;
        }

        setSaving(true);
        setError('');
        try {
            await submitStudentHomework(selected.id, answer.trim());
            const submission = {
                answer: answer.trim(),
                submitted_at: new Date().toISOString(),
                review_status: 'pending',
                correctness_status: null,
            };
            setAssignments(current => current.map(item => item.id === selected.id
                ? { ...item, status: 'Submitted', submission }
                : item));
            setSelected(null);
            Alert.alert('Homework', 'Your answer was submitted.');
        } catch (requestError) {
            setError(getStudentApiErrorMessage(requestError));
        } finally {
            setSaving(false);
        }
    };

    return (
        <Page>
            <PageTitle title="Homework" subtitle="Review assignments and submit your answers." />
            {loading ? <LoadingIndicator /> : null}
            {!loading && !error && assignments.length === 0 ? (
                <EmptyMessage message="No homework assignments found." />
            ) : null}
            <ErrorMessage message={error && !selected ? error : ''} />

            {assignments.map(assignment => (
                <Panel key={assignment.id}>
                    <View style={styles.rowBetween}>
                        <Text style={styles.rowTitle}>{assignment.title}</Text>
                        <StatusBadge status={assignment.status} />
                    </View>
                    <Text style={styles.accentText}>
                        {assignment.subject} · {assignment.class_name}, Section {assignment.section_name}
                    </Text>
                    <Text style={styles.muted}>Due: {assignment.due_label}</Text>
                    <Text style={styles.bodyText}>{assignment.instructions}</Text>
                    {assignment.submission ? (
                        <Text style={styles.muted}>
                            Submitted {formatDate(assignment.submission.submitted_at)} · Review: {assignment.submission.review_status ?? 'Pending'}
                        </Text>
                    ) : null}
                    <Pressable style={styles.secondaryButton} onPress={() => openSubmission(assignment)}>
                        <Text style={styles.secondaryButtonText}>
                            {assignment.submission ? 'Edit submission' : 'Submit answer'}
                        </Text>
                    </Pressable>
                </Panel>
            ))}

            <Modal
                visible={selected !== null}
                transparent
                animationType="slide"
                onRequestClose={() => setSelected(null)}
            >
                <View style={styles.modalBackdrop}>
                    <View style={styles.modalPanel}>
                        <View style={styles.rowBetween}>
                            <Text style={styles.modalTitle}>Submit homework</Text>
                            <Pressable onPress={() => setSelected(null)} accessibilityLabel="Close submission">
                                <Ionicons name="close" size={24} color={COLORS.text} />
                            </Pressable>
                        </View>
                        <Text style={styles.muted}>{selected?.title}</Text>
                        <TextInput
                            value={answer}
                            onChangeText={setAnswer}
                            placeholder="Write your answer"
                            multiline
                            textAlignVertical="top"
                            style={styles.answerInput}
                        />
                        <ErrorMessage message={error} />
                        <Pressable
                            style={[styles.primaryButton, saving && styles.disabledButton]}
                            disabled={saving}
                            onPress={submit}
                        >
                            <Text style={styles.primaryButtonText}>
                                {saving ? 'Submitting...' : 'Submit answer'}
                            </Text>
                        </Pressable>
                        <Text style={styles.note}>
                            Text submissions are supported here. Contact your teacher if the assignment requires a file.
                        </Text>
                    </View>
                </View>
            </Modal>
        </Page>
    );
}

function StatusBadge({ status }: { status: string }) {
    const color = status === 'Submitted'
        ? COLORS.green
        : status === 'Ongoing' ? COLORS.green
            : status === 'Completed' ? COLORS.muted
                : status === 'Upcoming' ? COLORS.primary
                    : status === 'Overdue' ? COLORS.red : COLORS.orange;

    return (
        <Text style={[styles.badge, { color, borderColor: color }]}>
            {status}
        </Text>
    );
}

function StudentAttendanceChart({ records }: { records: StudentAttendance['records'] }) {
    const [range, setRange] = useState<'month' | 'week'>('month');
    const [anchorDate, setAnchorDate] = useState(() => new Date());
    const statusByDate = records.reduce<Record<string, StudentAttendance['records'][number]['status']>>(
        (statuses, record) => {
            statuses[record.date] = record.status;
            return statuses;
        },
        {},
    );
    const visibleDates: Date[] = [];

    if (range === 'month') {
        const monthLength = new Date(anchorDate.getFullYear(), anchorDate.getMonth() + 1, 0).getDate();
        for (let day = 1; day <= monthLength; day += 1) {
            visibleDates.push(new Date(anchorDate.getFullYear(), anchorDate.getMonth(), day));
        }
    } else {
        const weekStart = new Date(
            anchorDate.getFullYear(),
            anchorDate.getMonth(),
            anchorDate.getDate() - anchorDate.getDay(),
        );
        for (let day = 0; day < 7; day += 1) {
            const date = new Date(weekStart);
            date.setDate(weekStart.getDate() + day);
            visibleDates.push(date);
        }
    }

    const firstWeekday = range === 'month'
        ? new Date(anchorDate.getFullYear(), anchorDate.getMonth(), 1).getDay()
        : 0;
    const calendarCells: Array<Date | null> = Array.from({ length: firstWeekday }, () => null);
    calendarCells.push(...visibleDates);
    const selectedStatuses = visibleDates.map(date => {
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        return statusByDate[key];
    }).filter((status): status is StudentAttendance['records'][number]['status'] => Boolean(status));
    const presentCount = selectedStatuses.filter(status => status !== 'Absent').length;
    const absentCount = selectedStatuses.filter(status => status === 'Absent').length;
    const lateCount = selectedStatuses.filter(status => status === 'Late').length;
    const attendanceRate = selectedStatuses.length
        ? Math.round((presentCount / selectedStatuses.length) * 100)
        : 0;
    const rangeLabel = range === 'month'
        ? anchorDate.toLocaleDateString([], { month: 'long', year: 'numeric' })
        : `${visibleDates[0].toLocaleDateString([], { month: 'short', day: 'numeric' })} – ${visibleDates[6].toLocaleDateString([], { month: 'short', day: 'numeric' })}`;

    const moveRange = (direction: -1 | 1) => {
        setAnchorDate(current => {
            const nextDate = new Date(current);
            if (range === 'month') {
                nextDate.setDate(1);
                nextDate.setMonth(nextDate.getMonth() + direction);
            } else {
                nextDate.setDate(nextDate.getDate() + (direction * 7));
            }
            return nextDate;
        });
    };

    return (
        <View>
            <View style={styles.attendanceRangePicker}>
                {(['month', 'week'] as const).map(option => (
                    <Pressable
                        key={option}
                        accessibilityRole="button"
                        accessibilityState={{ selected: range === option }}
                        onPress={() => setRange(option)}
                        style={[
                            styles.attendanceRangeOption,
                            range === option && styles.attendanceRangeOptionActive,
                        ]}
                    >
                        <Text
                            style={[
                                styles.attendanceRangeText,
                                range === option && styles.attendanceRangeTextActive,
                            ]}
                        >
                            {option === 'month' ? 'Month' : 'Week'}
                        </Text>
                    </Pressable>
                ))}
            </View>
            <View style={styles.attendancePeriodPicker}>
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Previous ${range}`}
                    onPress={() => moveRange(-1)}
                    style={styles.attendancePeriodButton}
                >
                    <Ionicons name="chevron-back" size={20} color={COLORS.primary} />
                </Pressable>
                <Text style={styles.attendancePeriodLabel}>{rangeLabel}</Text>
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Next ${range}`}
                    onPress={() => moveRange(1)}
                    style={styles.attendancePeriodButton}
                >
                    <Ionicons name="chevron-forward" size={20} color={COLORS.primary} />
                </Pressable>
            </View>

            <View style={styles.attendanceWeekdays}>
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <Text key={day} style={styles.attendanceWeekday}>{day}</Text>
                ))}
            </View>
            <View style={styles.attendanceCalendar}>
                {calendarCells.map((date, index) => {
                    if (!date) {
                        return <View key={`empty-${index}`} style={styles.attendanceCalendarDay} />;
                    }

                    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
                    const status = statusByDate[key];
                    const statusStyle = status === 'Present'
                        ? styles.attendanceCalendarPresent
                        : status === 'Absent'
                            ? styles.attendanceCalendarAbsent
                            : status === 'Late'
                                ? styles.attendanceCalendarLate
                                : styles.attendanceCalendarUnrecorded;

                    return (
                        <View
                            key={key}
                            accessibilityLabel={`${key}: ${status ?? 'not recorded'}`}
                            style={[styles.attendanceCalendarDay, statusStyle]}
                        >
                            <Text style={styles.attendanceCalendarNumber}>{date.getDate()}</Text>
                            <Text style={styles.attendanceCalendarStatus}>
                                {status === 'Present' ? 'P' : status === 'Absent' ? 'A' : status === 'Late' ? 'L' : ''}
                            </Text>
                        </View>
                    );
                })}
            </View>

            <View style={styles.attendanceLegend}>
                <Text style={styles.attendanceLegendItem}>P Present</Text>
                <Text style={styles.attendanceLegendItem}>L Late</Text>
                <Text style={styles.attendanceLegendItem}>A Absent</Text>
            </View>
            <View style={styles.attendanceStats}>
                <Text style={styles.attendanceStat}>Rate {attendanceRate}%</Text>
                <Text style={styles.attendanceStat}>Present {presentCount - lateCount}</Text>
                <Text style={styles.attendanceStat}>Late {lateCount}</Text>
                <Text style={styles.attendanceStat}>Absent {absentCount}</Text>
            </View>
            {!selectedStatuses.length ? (
                <EmptyMessage message="No attendance has been recorded for this period." />
            ) : null}
        </View>
    );
}

export function StudentRecordsScreen() {
    const route = useRoute<RouteProp<StudentRecordsRouteParams, 'Records'>>();
    const [recordSection, setRecordSection] = useState<
        'all' | 'attendance' | 'exam-routine' | 'results' | 'fees'
    >('all');
    const [attendance, setAttendance] = useState<StudentAttendance | null>(null);
    const [notices, setNotices] = useState<StudentNotice[]>([]);
    const [exams, setExams] = useState<StudentExam[]>([]);
    const [results, setResults] = useState<StudentResult[]>([]);
    const [fees, setFees] = useState<StudentFees | null>(null);
    const [loading, setLoading] = useState(true);
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (route.params?.section) {
            setRecordSection(route.params.section);
        }
    }, [route.params?.section]);

    useEffect(() => {
        let active = true;
        const load = async () => {
            const loadResource = async <T,>(
                request: Promise<T>,
                setData: (data: T) => void,
                key: string,
            ) => {
                try {
                    const data = await request;
                    if (active) {
                        setData(data);
                    }
                } catch (requestError) {
                    if (active) {
                        setErrors(current => ({
                            ...current,
                            [key]: getStudentApiErrorMessage(requestError),
                        }));
                    }
                }
            };

            await Promise.all([
                loadResource(getStudentAttendance(), setAttendance, 'attendance'),
                loadResource(getStudentNotices(), setNotices, 'notices'),
                loadResource(getStudentExamSchedule(), setExams, 'exams'),
                loadResource(getStudentResults(), setResults, 'results'),
                loadResource(getStudentFees(), setFees, 'fees'),
            ]);
            if (!active) {
                return;
            }
            setLoading(false);
        };

        load();
        return () => {
            active = false;
        };
    }, []);

    return (
        <Page>
            <PageTitle
                title={recordSection === 'exam-routine'
                    ? 'Exam Routine'
                    : recordSection === 'results'
                        ? 'Results'
                        : recordSection === 'fees'
                            ? 'Fee History'
                            : recordSection === 'attendance'
                                ? 'Attendance'
                        : 'Student Records'}
                subtitle={recordSection === 'exam-routine'
                    ? 'Check your published exam dates and times.'
                    : recordSection === 'results'
                        ? 'Review your published exam results.'
                        : recordSection === 'fees'
                            ? 'Review your invoices, balances, and payment history.'
                            : recordSection === 'attendance'
                                ? 'Review your attendance by month or week.'
                        : 'Attendance, notices, exams, and fee history.'}
            />
            {recordSection !== 'all' ? (
                <Pressable
                    style={styles.secondaryButton}
                    onPress={() => setRecordSection('all')}
                >
                    <Text style={styles.secondaryButtonText}>View all records</Text>
                </Pressable>
            ) : null}
            {loading ? <LoadingIndicator /> : null}

            {recordSection === 'all' || recordSection === 'attendance' ? (
                <View>
                    <SectionHeading title="Attendance" />
                    <Panel>
                        <ErrorMessage message={errors.attendance ?? ''} />
                        <StudentAttendanceChart records={attendance?.records ?? []} />
                    </Panel>
                </View>
            ) : null}

            {recordSection === 'all' ? (
                <>
                    <SectionHeading title="Notices" />
                    <Panel>
                        <ErrorMessage message={errors.notices ?? ''} />
                        {notices.length ? notices.map(notice => (
                            <NoticeRow key={notice.id} notice={notice} />
                        )) : !errors.notices ? <EmptyMessage message="No published notices." /> : null}
                    </Panel>
                </>
            ) : null}

            {recordSection === 'all' || recordSection === 'exam-routine' ? (
                <>
                    <SectionHeading title="Exam schedule" />
            <Panel>
                <ErrorMessage message={errors.exams ?? ''} />
                {exams.length ? exams.map(exam => (
                    <View key={exam.id} style={styles.listRow}>
                        <View style={styles.rowBody}>
                            <Text style={styles.rowTitle}>{exam.exam} · {exam.subject}</Text>
                            <Text style={styles.muted}>
                                {formatDate(exam.date)} · {exam.start_time}–{exam.end_time}
                                {exam.room ? ` · Room ${exam.room}` : ''}
                            </Text>
                        </View>
                    </View>
                )) : !errors.exams ? <EmptyMessage message="No exam schedule has been published." /> : null}
                    </Panel>
                </>
            ) : null}

            {recordSection === 'all' || recordSection === 'results' ? (
                <>
                    <SectionHeading title="Published results" />
            <Panel>
                <ErrorMessage message={errors.results ?? ''} />
                {results.length ? results.map(result => (
                    <View key={result.exam_id} style={styles.resultItem}>
                        <View style={styles.rowBetween}>
                            <Text style={styles.rowTitle}>{result.exam}</Text>
                            <Text style={styles.accentText}>Grade {result.grade} · GPA {result.point.toFixed(2)}</Text>
                        </View>
                        <Text style={styles.muted}>
                            {result.total_marks} marks · {result.failed_subjects} failed subjects
                        </Text>
                        {result.subjects.map((subject, index) => (
                            <Text key={`${subject.name}-${index}`} style={styles.subjectResult}>
                                {subject.name}: {subject.present ? `${subject.marks}/${subject.total_marks}` : 'Absent'} · {subject.grade}
                            </Text>
                        ))}
                    </View>
                )) : !errors.results ? <EmptyMessage message="No results have been published." /> : null}
                    </Panel>
                </>
            ) : null}

            {recordSection === 'all' || recordSection === 'fees' ? (
                <>
                    <SectionHeading title="Fees" />
            <Panel>
                <ErrorMessage message={errors.fees ?? ''} />
                {fees ? (
                    <>
                        <Text style={styles.summaryText}>
                            Billed {money(fees.summary.billed)} · Paid {money(fees.summary.paid)} · Due {money(fees.summary.due)}
                        </Text>
                        {fees.invoices.map(invoice => (
                            <View key={invoice.id} style={styles.resultItem}>
                                <Text style={styles.rowTitle}>{invoice.invoice_no} · {invoice.status}</Text>
                                <Text style={styles.muted}>
                                    {invoice.academic_year ?? 'Academic year'} · Due {formatDate(invoice.due_date)}
                                </Text>
                                <Text style={styles.muted}>
                                    Total {money(invoice.total)} · Paid {money(invoice.paid)} · Balance {money(invoice.due)}
                                </Text>
                            </View>
                        ))}
                        {fees.payments.length ? (
                            <>
                                <Text style={styles.smallHeading}>Recent payments</Text>
                                {fees.payments.map(payment => (
                                    <View key={payment.receipt_no} style={styles.rowBetween}>
                                        <Text style={styles.muted}>{payment.receipt_no} · {payment.method}</Text>
                                        <Text style={styles.rowTitle}>{money(payment.amount)}</Text>
                                    </View>
                                ))}
                            </>
                        ) : null}
                        <Text style={styles.note}>
                            This screen displays balances only. Contact your school office for payment instructions.
                        </Text>
                    </>
                ) : null}
            </Panel>
                </>
            ) : null}
        </Page>
    );
}

export function StudentProfileScreen() {
    const navigation = useNavigation<NavigationProp<ParamListBase>>();
    const [student, setStudent] = useState<StudentProfile | null>(null);
    const [registration, setRegistration] = useState<StudentRegistration | null>(null);
    const [loading, setLoading] = useState(true);
    const [savingLogout, setSavingLogout] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;
        getStudentProfile()
            .then(data => {
                if (active) {
                    setStudent(data.student);
                    setRegistration(data.registration);
                }
            })
            .catch(requestError => {
                if (active) {
                    setError(getStudentApiErrorMessage(requestError));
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

    const logout = () => {
        Alert.alert('Log out', 'Are you sure you want to log out?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Log out',
                style: 'destructive',
                onPress: async () => {
                    const rootNavigation = navigation.getParent();
                    if (!rootNavigation) {
                        Alert.alert('Logout failed', 'Unable to return to login.');
                        return;
                    }

                    setSavingLogout(true);
                    let revokeFailed = false;
                    try {
                        await revokeStudentAccessToken();
                    } catch (requestError) {
                        revokeFailed = true;
                        console.error('Failed to revoke student API token:', requestError);
                    }

                    try {
                        await Promise.all(
                            ['access_token', 'user_id', 'user', 'user_role']
                                .map(key => AsyncStorage.removeItem(key)),
                        );
                        rootNavigation.reset({
                            index: 0,
                            routes: [{ name: 'Auth' }],
                        });
                        if (revokeFailed) {
                            Alert.alert(
                                'Logged out',
                                'The local session was cleared, but the server could not be reached to revoke the token.',
                            );
                        }
                    } catch (requestError) {
                        console.error('Failed to log out student:', requestError);
                        Alert.alert('Logout failed', 'Please try again.');
                    } finally {
                        setSavingLogout(false);
                    }
                },
            },
        ]);
    };

    return (
        <Page>
            <PageTitle title="My Profile" subtitle="Your student account information." />
            {loading ? <LoadingIndicator /> : null}
            <ErrorMessage message={error} />
            {student ? (
                <>
                    <Panel>
                        <View style={styles.profileHeader}>
                            <StudentAvatar name={student.name} photoUrl={student.photo_url} />
                            <View style={styles.rowBody}>
                                <Text style={styles.greeting}>{student.name}</Text>
                                <Text style={styles.school}>{student.school}</Text>
                            </View>
                        </View>
                    </Panel>
                    <Panel>
                        <InfoRow label="Class" value={[
                            registration?.class_name,
                            registration?.class_group,
                        ].filter(Boolean).join(' · ') || 'Not assigned'} />
                        <InfoRow label="Section" value={registration?.section_name ?? 'Not assigned'} />
                        <InfoRow label="Roll" value={registration?.roll === null || registration?.roll === undefined ? 'Not set' : String(registration.roll)} />
                        <InfoRow label="Student ID" value={registration?.student_code ?? 'Not set'} />
                        <InfoRow label="Academic year" value={registration?.academic_year ?? 'Not set'} />
                        <InfoRow label="Date of birth" value={formatDate(student.date_of_birth)} />
                        <InfoRow label="Gender" value={student.gender ?? 'Not provided'} />
                        <InfoRow label="Email" value={student.email ?? 'Not provided'} />
                        <InfoRow label="Phone" value={student.phone ?? 'Not provided'} />
                        <InfoRow label="Father" value={student.father_name ?? 'Not provided'} />
                        <InfoRow label="Mother" value={student.mother_name ?? 'Not provided'} />
                        <InfoRow label="Address" value={student.address ?? 'Not provided'} />
                    </Panel>
                </>
            ) : !loading && !error ? (
                <Panel>
                    <EmptyMessage message="Student profile information is not available. Please ask the school to link your student record to this login." />
                </Panel>
            ) : null}
            <Pressable
                style={[styles.logoutButton, savingLogout && styles.disabledButton]}
                onPress={logout}
                disabled={savingLogout}
            >
                <Ionicons name="log-out-outline" size={19} color={COLORS.red} />
                <Text style={styles.logoutText}>
                    {savingLogout ? 'Logging out...' : 'Log out'}
                </Text>
            </Pressable>
        </Page>
    );
}

export function StudentSettingsScreen() {
    const [passwordModalVisible, setPasswordModalVisible] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [passwordError, setPasswordError] = useState('');

    const closePasswordModal = () => {
        setPasswordModalVisible(false);
        setCurrentPassword('');
        setNewPassword('');
        setPasswordConfirmation('');
        setPasswordError('');
    };

    const submitPasswordChange = async () => {
        if (!currentPassword || !newPassword || !passwordConfirmation) {
            setPasswordError('Complete all password fields.');
            return;
        }
        if (newPassword.length < 8) {
            setPasswordError('Your new password must be at least 8 characters.');
            return;
        }
        if (newPassword !== passwordConfirmation) {
            setPasswordError('The new password and confirmation do not match.');
            return;
        }

        setSavingPassword(true);
        setPasswordError('');
        try {
            await changeStudentPassword(currentPassword, newPassword, passwordConfirmation);
            closePasswordModal();
            Alert.alert('Password updated', 'Your password was changed successfully.');
        } catch (requestError) {
            setPasswordError(getStudentApiErrorMessage(requestError));
        } finally {
            setSavingPassword(false);
        }
    };

    return (
        <Page>
            <PageTitle title="Settings" subtitle="Manage your student account security." />
            <Panel>
                <SectionHeading title="Security" />
                <Text style={styles.muted}>Update your account password to keep it secure.</Text>
                <Pressable
                    style={styles.secondaryButton}
                    onPress={() => {
                        setPasswordError('');
                        setPasswordModalVisible(true);
                    }}
                >
                    <Text style={styles.secondaryButtonText}>Change password</Text>
                </Pressable>
            </Panel>
            <Modal
                visible={passwordModalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => {
                    if (!savingPassword) {
                        closePasswordModal();
                    }
                }}
            >
                <View style={styles.modalBackdrop}>
                    <View style={styles.modalPanel}>
                        <View style={styles.rowBetween}>
                            <Text style={styles.modalTitle}>Change password</Text>
                            <Pressable
                                onPress={closePasswordModal}
                                disabled={savingPassword}
                                accessibilityLabel="Close change password"
                            >
                                <Ionicons name="close" size={24} color={COLORS.text} />
                            </Pressable>
                        </View>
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
                            placeholder="New password (at least 8 characters)"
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
                        <ErrorMessage message={passwordError} />
                        <Pressable
                            style={[styles.primaryButton, savingPassword && styles.disabledButton]}
                            disabled={savingPassword}
                            onPress={submitPasswordChange}
                        >
                            <Text style={styles.primaryButtonText}>
                                {savingPassword ? 'Updating...' : 'Update password'}
                            </Text>
                        </Pressable>
                    </View>
                </View>
            </Modal>
        </Page>
    );
}

function StudentAvatar({ name, photoUrl }: { name: string; photoUrl: string | null }) {
    const [failed, setFailed] = useState(false);
    const initials = name.split(/\s+/).slice(0, 2).map(part => part[0] ?? '').join('').toUpperCase();

    if (photoUrl && !failed) {
        return (
            <Image
                accessibilityLabel="Student profile photo"
                source={{ uri: photoUrl }}
                onError={() => setFailed(true)}
                style={styles.avatar}
            />
        );
    }

    return (
        <View style={[styles.avatar, styles.avatarFallback]}>
            <Text style={styles.avatarInitials}>{initials || '?'}</Text>
        </View>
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

const styles = StyleSheet.create({
    page: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    content: {
        padding: 18,
        paddingBottom: 28,
    },
    homeScroll: {
        paddingBottom: 20,
    },
    homeHeader: {
        paddingTop: 20,
        paddingHorizontal: 20,
        paddingBottom: 50,
        borderBottomLeftRadius: 25,
        borderBottomRightRadius: 25,
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerGreeting: {
        flex: 1,
        paddingRight: 10,
    },
    homeGreeting: {
        color: '#FFFFFF',
        fontSize: 20,
        fontWeight: '700',
    },
    registrationLight: {
        color: 'rgba(255,255,255,0.82)',
        fontSize: 12,
        marginTop: 4,
    },
    headerActions: {
        flexDirection: 'row',
        gap: 10,
    },
    headerIconButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.2)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerBadge: {
        position: 'absolute',
        top: -2,
        right: -2,
        minWidth: 16,
        height: 16,
        borderRadius: 8,
        paddingHorizontal: 4,
        backgroundColor: COLORS.secondary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerBadgeText: {
        color: '#FFFFFF',
        fontSize: 9,
        fontWeight: '800',
    },
    homeMain: {
        marginTop: -35,
        paddingHorizontal: 20,
        zIndex: 10,
    },
    pageTitle: {
        marginBottom: 16,
    },
    title: {
        color: COLORS.text,
        fontSize: 24,
        fontWeight: '800',
    },
    subtitle: {
        color: COLORS.muted,
        fontSize: 13,
        marginTop: 4,
    },
    panel: {
        backgroundColor: COLORS.surface,
        borderColor: COLORS.border,
        borderWidth: 1,
        borderRadius: 14,
        padding: 14,
        marginBottom: 12,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    greeting: {
        color: COLORS.text,
        fontSize: 18,
        fontWeight: '800',
    },
    registration: {
        color: COLORS.primary,
        fontSize: 13,
        fontWeight: '700',
        marginTop: 6,
    },
    school: {
        color: COLORS.muted,
        fontSize: 12,
        marginTop: 4,
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    statCard: {
        width: '48%',
        minHeight: 120,
        backgroundColor: COLORS.surface,
        borderRadius: 16,
        padding: 14,
        marginBottom: 13,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 3,
    },
    statIcon: {
        width: 34,
        height: 34,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 9,
    },
    statLabel: {
        color: COLORS.muted,
        fontSize: 10,
        fontWeight: '700',
        letterSpacing: 0.4,
    },
    statValue: {
        color: COLORS.text,
        fontSize: 15,
        fontWeight: '800',
        marginTop: 4,
    },
    statDetail: {
        color: COLORS.muted,
        fontSize: 10,
        marginTop: 3,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 10,
        marginBottom: 10,
    },
    sectionHeading: {
        color: COLORS.text,
        fontSize: 17,
        fontWeight: '700',
    },
    sectionAction: {
        color: COLORS.primary,
        fontSize: 12,
        fontWeight: '700',
    },
    actionsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        paddingTop: 4,
    },
    actionItem: {
        width: '25%',
        alignItems: 'center',
        marginBottom: 16,
    },
    actionIcon: {
        width: 48,
        height: 48,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 7,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    actionLabel: {
        color: COLORS.text,
        fontSize: 10,
        fontWeight: '600',
        textAlign: 'center',
    },
    listRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
        paddingVertical: 10,
        gap: 11,
    },
    timeColumn: {
        width: 52,
    },
    timeText: {
        color: COLORS.primary,
        fontSize: 12,
        fontWeight: '800',
    },
    timeEnd: {
        color: COLORS.muted,
        fontSize: 10,
        marginTop: 2,
    },
    rowBody: {
        flex: 1,
    },
    routineHeading: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 8,
    },
    rowTitle: {
        color: COLORS.text,
        fontSize: 13,
        fontWeight: '700',
    },
    muted: {
        color: COLORS.muted,
        fontSize: 11,
        lineHeight: 17,
        marginTop: 3,
    },
    dateText: {
        color: COLORS.muted,
        fontSize: 10,
        marginTop: 4,
    },
    loader: {
        marginVertical: 16,
    },
    error: {
        color: COLORS.red,
        fontSize: 12,
        marginBottom: 10,
    },
    empty: {
        color: COLORS.muted,
        fontSize: 12,
        paddingVertical: 8,
    },
    accentText: {
        color: COLORS.primary,
        fontSize: 11,
        fontWeight: '700',
        marginVertical: 6,
    },
    bodyText: {
        color: COLORS.text,
        fontSize: 12,
        lineHeight: 18,
        marginTop: 8,
    },
    rowBetween: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 8,
    },
    badge: {
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 8,
        paddingVertical: 3,
        overflow: 'hidden',
        fontSize: 10,
        fontWeight: '700',
    },
    secondaryButton: {
        alignSelf: 'flex-start',
        borderWidth: 1,
        borderColor: COLORS.primary,
        borderRadius: 9,
        paddingHorizontal: 12,
        paddingVertical: 8,
        marginTop: 12,
    },
    secondaryButtonText: {
        color: COLORS.primary,
        fontSize: 12,
        fontWeight: '700',
    },
    modalBackdrop: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0,0,0,0.45)',
    },
    modalPanel: {
        backgroundColor: COLORS.background,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 18,
        paddingBottom: 28,
    },
    modalTitle: {
        color: COLORS.text,
        fontSize: 18,
        fontWeight: '800',
    },
    answerInput: {
        minHeight: 160,
        backgroundColor: COLORS.surface,
        borderColor: COLORS.border,
        borderWidth: 1,
        borderRadius: 10,
        padding: 12,
        marginTop: 14,
        color: COLORS.text,
    },
    passwordInput: {
        height: 48,
        backgroundColor: COLORS.surface,
        borderColor: COLORS.border,
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 12,
        marginTop: 12,
        color: COLORS.text,
    },
    primaryButton: {
        alignItems: 'center',
        backgroundColor: COLORS.primary,
        borderRadius: 10,
        paddingVertical: 13,
        marginTop: 12,
    },
    primaryButtonText: {
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: '800',
    },
    disabledButton: {
        opacity: 0.6,
    },
    note: {
        color: COLORS.muted,
        fontSize: 11,
        lineHeight: 16,
        marginTop: 11,
    },
    summaryText: {
        color: COLORS.text,
        fontSize: 13,
        fontWeight: '700',
        marginBottom: 7,
    },
    attendanceRangePicker: {
        flexDirection: 'row',
        backgroundColor: COLORS.background,
        borderRadius: 10,
        padding: 3,
    },
    attendanceRangeOption: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
        borderRadius: 8,
    },
    attendanceRangeOptionActive: {
        backgroundColor: COLORS.surface,
    },
    attendanceRangeText: {
        color: COLORS.muted,
        fontSize: 12,
        fontWeight: '600',
        textTransform: 'capitalize',
    },
    attendanceRangeTextActive: {
        color: COLORS.primary,
        fontWeight: '800',
    },
    attendancePeriodPicker: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 10,
        marginBottom: 8,
    },
    attendancePeriodButton: {
        width: 36,
        height: 36,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 10,
        backgroundColor: COLORS.background,
    },
    attendancePeriodLabel: {
        color: COLORS.text,
        fontSize: 14,
        fontWeight: '800',
    },
    attendanceWeekdays: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 5,
    },
    attendanceWeekday: {
        width: '13.5%',
        color: COLORS.muted,
        fontSize: 10,
        fontWeight: '700',
        textAlign: 'center',
    },
    attendanceCalendar: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        rowGap: 4,
    },
    attendanceCalendarDay: {
        width: '13.5%',
        minHeight: 48,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 8,
        marginBottom: 2,
    },
    attendanceCalendarPresent: {
        backgroundColor: '#E4F6F0',
    },
    attendanceCalendarAbsent: {
        backgroundColor: '#FDEBEC',
    },
    attendanceCalendarLate: {
        backgroundColor: '#FFF2DF',
    },
    attendanceCalendarUnrecorded: {
        backgroundColor: COLORS.background,
    },
    attendanceCalendarNumber: {
        color: COLORS.text,
        fontSize: 12,
        fontWeight: '700',
    },
    attendanceCalendarStatus: {
        minHeight: 12,
        color: COLORS.muted,
        fontSize: 9,
        fontWeight: '800',
    },
    attendanceLegend: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginTop: 10,
    },
    attendanceLegendItem: {
        color: COLORS.muted,
        fontSize: 10,
        fontWeight: '600',
    },
    attendanceStats: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 12,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },
    attendanceStat: {
        color: COLORS.text,
        fontSize: 10,
        fontWeight: '700',
    },
    resultItem: {
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
        paddingVertical: 10,
    },
    smallHeading: {
        color: COLORS.text,
        fontSize: 12,
        fontWeight: '800',
        marginTop: 12,
        marginBottom: 5,
    },
    subjectResult: {
        color: COLORS.muted,
        fontSize: 11,
        marginTop: 5,
    },
    profileHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    avatar: {
        width: 64,
        height: 64,
        borderRadius: 22,
        backgroundColor: '#DDE6FF',
    },
    avatarFallback: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarInitials: {
        color: COLORS.primary,
        fontSize: 19,
        fontWeight: '800',
    },
    infoRow: {
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    infoLabel: {
        color: COLORS.muted,
        fontSize: 11,
    },
    infoValue: {
        color: COLORS.text,
        fontSize: 13,
        fontWeight: '600',
        marginTop: 3,
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        padding: 14,
    },
    logoutText: {
        color: COLORS.red,
        fontSize: 14,
        fontWeight: '800',
    },
});
