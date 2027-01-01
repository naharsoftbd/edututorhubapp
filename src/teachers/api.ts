import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

import apiUrl from '../../config';

export type AttendanceStatus = 'Present' | 'Absent' | 'Late';

export interface TeacherProfile {
    id: number;
    name: string;
    photo_url: string | null;
    designation: string | null;
    school: string;
    email: string | null;
    phone: string | null;
    support: {
        email: string | null;
        phone: string | null;
        address: string | null;
    };
}

export interface TeacherClassSection {
    id: number;
    name: string;
    students: number;
}

export interface TeacherClassSubject {
    id: number;
    name: string;
}

export interface TeacherClass {
    id: number;
    name: string;
    group: string | null;
    sections: TeacherClassSection[];
    subjects: TeacherClassSubject[];
    students: number;
    periods: number;
}

export interface TeacherDashboard {
    teacher: TeacherProfile;
    date: string;
    schedule: Array<{
        id: number;
        time: string;
        subject: string;
        class_name: string;
        section: string;
        room: string | null;
        status: 'Upcoming' | 'Ongoing' | 'Completed';
    }>;
    stats: {
        students: number;
        today_classes: number;
        attendance_rate: number;
        pending_homework: number;
    };
}

export interface TeacherRoutine {
    id: number;
    day: string;
    day_number: number;
    start_time: string;
    end_time: string;
    subject: string;
    class_name: string;
    section: string;
    room: string | null;
}

export interface TeacherExamRoutine {
    id: number;
    exam: string;
    subject: string;
    class_name: string;
    section: string;
    date: string | null;
    start_time: string;
    end_time: string;
    room: string | null;
}

export interface TeacherMarkExam {
    id: number;
    name: string;
}

export interface TeacherMarkDistribution {
    type: number;
    label: string;
    total_marks: number;
    pass_marks: number;
}

export interface TeacherMarkStudent {
    registration_id: number;
    student_code: string;
    roll: number | null;
    name: string;
}

export interface TeacherMarkEntry {
    exam_name: string;
    distribution: TeacherMarkDistribution[];
    students: TeacherMarkStudent[];
}

export interface TeacherMarksInput {
    class_id: number;
    section_id: number;
    subject_id: number;
    exam_id: number;
    entries: Array<{
        registration_id: number;
        absent: boolean;
        marks: Record<number, number>;
    }>;
}

export interface TeacherEmployeeAttendance {
    checked_in: boolean;
    checked_out: boolean;
    checked_in_at: string | null;
    checked_out_at: string | null;
    working_hour: string | null;
    latitude: number | null;
    longitude: number | null;
    school_location: {
        latitude: number;
        longitude: number;
    };
    allowed_radius_meters: number;
}

export interface AttendanceRoster {
    date: string;
    class_id: number;
    section_id: number;
    students: Array<{
        registration_id: number;
        student_code: string;
        roll: number | null;
        name: string;
        photo_url: string | null;
        status: AttendanceStatus;
    }>;
}

export interface TeacherHomework {
    id: number;
    title: string;
    instructions: string;
    subject: string;
    class_name: string;
    section_name: string;
    due_at: string | null;
    due_label: string;
    status: 'Open' | 'Overdue';
    submissions_count: number;
}

export interface HomeworkInput {
    academic_year_id: number;
    class_id: number;
    section_id: number;
    subject_id?: number | null;
    title: string;
    instructions: string;
    due_at?: string | null;
}

export interface TeacherClasses {
    academic_year_id: number | null;
    classes: TeacherClass[];
}

const api = axios.create({
    baseURL: apiUrl,
    headers: {
        Accept: 'application/json',
    },
});

api.interceptors.request.use(async config => {
    const token = await AsyncStorage.getItem('access_token');
    if (token) {
        config.headers.set('Authorization', `Bearer ${token}`);
    }

    return config;
});

export function getApiErrorMessage(error: unknown): string {
    if (axios.isAxiosError(error)) {
        const response = error.response?.data;
        const validationErrors = response?.errors;
        if (validationErrors && typeof validationErrors === 'object') {
            const firstError = Object.values(validationErrors).flat()[0];
            if (typeof firstError === 'string') {
                return firstError;
            }
        }

        if (typeof response?.message === 'string') {
            return response.message;
        }

        return error.message;
    }

    return error instanceof Error ? error.message : 'Unexpected API error.';
}

export async function getTeacherProfile(): Promise<TeacherProfile> {
    const response = await api.get<{ data: TeacherProfile }>('/teacher/profile');
    return response.data.data;
}

export async function getTeacherDashboard(): Promise<TeacherDashboard> {
    const response = await api.get<{ data: TeacherDashboard }>('/teacher/dashboard');
    return response.data.data;
}

export async function getTeacherRoutine(): Promise<TeacherRoutine[]> {
    const response = await api.get<{ data: TeacherRoutine[] }>('/teacher/routine');
    return response.data.data;
}

export async function getTeacherExamRoutine(): Promise<TeacherExamRoutine[]> {
    const response = await api.get<{ data: TeacherExamRoutine[] }>('/teacher/exam-routine');
    return response.data.data;
}

export async function getTeacherMarkExams(classId: number): Promise<TeacherMarkExam[]> {
    const response = await api.get<{ data: TeacherMarkExam[] }>('/teacher/marks/exams', {
        params: { class_id: classId },
    });
    return response.data.data;
}

export async function getTeacherMarkEntry(
    filters: Pick<TeacherMarksInput, 'class_id' | 'section_id' | 'subject_id' | 'exam_id'>,
): Promise<TeacherMarkEntry> {
    const response = await api.get<{ data: TeacherMarkEntry }>('/teacher/marks/entry', {
        params: filters,
    });
    return response.data.data;
}

export async function saveTeacherMarks(input: TeacherMarksInput): Promise<void> {
    await api.post('/teacher/marks', input);
}

export async function getTeacherEmployeeAttendance(): Promise<TeacherEmployeeAttendance> {
    const response = await api.get<{ data: TeacherEmployeeAttendance }>('/teacher/employee-attendance');
    return response.data.data;
}

export async function checkInEmployee(input: {
    latitude: number;
    longitude: number;
    captured_at: string;
}): Promise<TeacherEmployeeAttendance> {
    const response = await api.post<{ data: TeacherEmployeeAttendance }>(
        '/teacher/employee-attendance/check-in',
        input,
    );
    return response.data.data;
}

export async function checkOutEmployee(input: {
    latitude: number;
    longitude: number;
    captured_at: string;
}): Promise<TeacherEmployeeAttendance> {
    const response = await api.post<{ data: TeacherEmployeeAttendance }>(
        '/teacher/employee-attendance/check-out',
        input,
    );
    return response.data.data;
}

export async function getTeacherClasses(): Promise<TeacherClasses> {
    const response = await api.get<{
        data: TeacherClass[];
        meta: { academic_year_id: number | null };
    }>('/teacher/classes');

    return {
        classes: response.data.data,
        academic_year_id: response.data.meta.academic_year_id,
    };
}

export async function getAttendanceRoster(
    classId: number,
    sectionId: number,
    date?: string,
): Promise<AttendanceRoster> {
    const response = await api.get<{ data: AttendanceRoster }>('/teacher/attendance', {
        params: { class_id: classId, section_id: sectionId, date },
    });

    return response.data.data;
}

export async function saveAttendance(
    roster: Pick<AttendanceRoster, 'date' | 'class_id' | 'section_id'>,
    entries: AttendanceRoster['students'],
): Promise<void> {
    await api.post('/teacher/attendance', {
        class_id: roster.class_id,
        section_id: roster.section_id,
        date: roster.date,
        entries: entries.map(student => ({
            registration_id: student.registration_id,
            status: student.status,
        })),
    });
}

export async function getTeacherHomework(): Promise<TeacherHomework[]> {
    const response = await api.get<{ data: TeacherHomework[] }>('/teacher/homework');
    return response.data.data;
}

export async function createTeacherHomework(input: HomeworkInput): Promise<void> {
    await api.post('/teacher/homework', input);
}

export async function revokeAccessToken(): Promise<void> {
    await api.post('/logout');
}

export async function changeTeacherPassword(
    currentPassword: string,
    password: string,
    passwordConfirmation: string,
): Promise<void> {
    await api.post('/teacher/change-password', {
        current_password: currentPassword,
        password,
        password_confirmation: passwordConfirmation,
    });
}
