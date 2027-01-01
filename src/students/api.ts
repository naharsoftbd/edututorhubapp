import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

import apiUrl from '../../config';

export interface StudentProfile {
    id: number;
    name: string;
    photo_url: string | null;
    email: string | null;
    phone: string | null;
    date_of_birth: string | null;
    gender: string | null;
    father_name: string | null;
    mother_name: string | null;
    address: string | null;
    school: string;
}

export interface StudentRegistration {
    academic_year_id: number;
    academic_year: string | null;
    class_id: number;
    class_name: string | null;
    class_group: string | null;
    section_id: number;
    section_name: string | null;
    roll: number | null;
    student_code: string;
}

export interface StudentRoutine {
    id: number;
    day?: string;
    day_number?: number;
    start_time: string;
    end_time: string;
    subject: string;
    teacher: string | null;
    room: string | null;
    is_break?: boolean;
    status?: 'Upcoming' | 'Ongoing' | 'Completed';
}

export interface StudentNextClass extends StudentRoutine {
    day_label: string;
    date: string;
}

export interface StudentNotice {
    id: number;
    title: string;
    content: string;
    published_at: string | null;
}

export interface StudentHomework {
    id: number;
    title: string;
    instructions: string;
    subject: string;
    class_name: string;
    section_name: string;
    due_at: string | null;
    due_label: string;
    status: 'Pending' | 'Overdue' | 'Submitted';
    submission: {
        answer: string;
        submitted_at: string | null;
        review_status: string | null;
        correctness_status: string | null;
    } | null;
}

export interface StudentAttendance {
    summary: {
        recorded: number;
        present: number;
        absent: number;
        rate: number;
    };
    records: Array<{
        date: string;
        status: 'Present' | 'Absent' | 'Late';
    }>;
}

export interface StudentExam {
    id: number;
    exam: string;
    subject: string;
    date: string | null;
    start_time: string;
    end_time: string;
    room: string | null;
}

export interface StudentResult {
    exam_id: number;
    exam: string;
    total_marks: number;
    grade: string;
    point: number;
    failed_subjects: number;
    subjects: Array<{
        name: string;
        marks: number;
        total_marks: number;
        grade: string;
        point: number;
        present: boolean;
    }>;
}

export interface StudentFees {
    summary: {
        billed: number;
        paid: number;
        due: number;
    };
    invoices: Array<{
        id: number;
        invoice_no: string;
        academic_year: string | null;
        invoice_date: string | null;
        due_date: string | null;
        total: number;
        paid: number;
        due: number;
        status: string;
    }>;
    payments: Array<{
        receipt_no: string;
        date: string | null;
        amount: number;
        method: string;
    }>;
}

export interface StudentDashboard {
    student: StudentProfile;
    registration: StudentRegistration | null;
    next_class: StudentNextClass | null;
    summary: {
        attendance_recorded: number;
        attendance_present: number;
        attendance_rate: number;
        homework_pending: number;
        fees_due: number;
    };
    today_schedule: StudentRoutine[];
    recent_notices: StudentNotice[];
}

const api = axios.create({
    baseURL: apiUrl,
    headers: { Accept: 'application/json' },
});

api.interceptors.request.use(async config => {
    const token = await AsyncStorage.getItem('access_token');
    if (token) {
        config.headers.set('Authorization', `Bearer ${token}`);
    }

    return config;
});

export function getStudentApiErrorMessage(error: unknown): string {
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

export async function getStudentDashboard(): Promise<StudentDashboard> {
    const response = await api.get<{ data: StudentDashboard }>('/student/dashboard');
    return response.data.data;
}

export async function getStudentProfile(): Promise<{
    student: StudentProfile;
    registration: StudentRegistration | null;
}> {
    const response = await api.get<{
        data: { student: StudentProfile; registration: StudentRegistration | null };
    }>('/student/profile');
    return response.data.data;
}

export async function getStudentTimetable(): Promise<StudentRoutine[]> {
    const response = await api.get<{ data: StudentRoutine[] }>('/student/timetable');
    return response.data.data;
}

export async function getStudentAttendance(): Promise<StudentAttendance> {
    const response = await api.get<{ data: StudentAttendance }>('/student/attendance');
    return response.data.data;
}

export async function getStudentHomework(): Promise<StudentHomework[]> {
    const response = await api.get<{ data: StudentHomework[] }>('/student/homework');
    return response.data.data;
}

export async function submitStudentHomework(id: number, answer: string): Promise<void> {
    await api.post(`/student/homework/${id}/submit`, { answer });
}

export async function getStudentNotices(): Promise<StudentNotice[]> {
    const response = await api.get<{ data: StudentNotice[] }>('/notices', {
        params: { per_page: 30 },
    });
    return response.data.data;
}

export async function getStudentExamSchedule(): Promise<StudentExam[]> {
    const response = await api.get<{ data: StudentExam[] }>('/student/exam-schedule');
    return response.data.data;
}

export async function getStudentResults(): Promise<StudentResult[]> {
    const response = await api.get<{ data: StudentResult[] }>('/student/results');
    return response.data.data;
}

export async function getStudentFees(): Promise<StudentFees> {
    const response = await api.get<{ data: StudentFees }>('/student/fees');
    return response.data.data;
}

export async function revokeStudentAccessToken(): Promise<void> {
    await api.post('/logout');
}

export async function changeStudentPassword(
    currentPassword: string,
    password: string,
    passwordConfirmation: string,
): Promise<void> {
    await api.post('/change-password', {
        current_password: currentPassword,
        password,
        password_confirmation: passwordConfirmation,
    });
}
