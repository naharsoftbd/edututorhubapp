import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

import apiUrl from '../../config';

export interface CommonDashboard {
    user: {
        id: number;
        name: string;
        role: string;
        role_label: string;
    };
    school_name: string;
    summary: {
        active_students?: number;
        active_employees?: number;
        today_attendance_rate?: number;
        today_attendance_present?: number;
        today_attendance_recorded?: number;
        result_percentage?: number;
    };
    profile: {
        name: string;
        designation: string | null;
        email: string | null;
        phone: string | null;
        duty_start: string | null;
        duty_end: string | null;
    } | null;
    linked_student: {
        name: string;
        class_name: string | null;
        section_name: string | null;
        attendance_rate: number;
    } | null;
    notices: Array<{
        id: number;
        title: string;
        content: string;
        published_at: string | null;
    }>;
}

export interface CommonEmployeeAttendance {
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

export async function getCommonDashboard(): Promise<CommonDashboard> {
    const response = await api.get<{ data: CommonDashboard }>('/common/dashboard');
    return response.data.data;
}

export async function changeCommonPassword(
    currentPassword: string,
    newPassword: string,
    passwordConfirmation: string,
): Promise<void> {
    await api.post('/change-password', {
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: passwordConfirmation,
    });
}

export function getCommonApiErrorMessage(error: unknown): string {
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

export async function getCommonEmployeeAttendance(): Promise<CommonEmployeeAttendance> {
    const response = await api.get<{ data: CommonEmployeeAttendance }>('/common/employee-attendance');
    return response.data.data;
}

export async function checkInCommonEmployee(input: {
    latitude: number;
    longitude: number;
    captured_at: string;
}): Promise<CommonEmployeeAttendance> {
    const response = await api.post<{ data: CommonEmployeeAttendance }>(
        '/common/employee-attendance/check-in',
        input,
    );
    return response.data.data;
}

export async function checkOutCommonEmployee(input: {
    latitude: number;
    longitude: number;
    captured_at: string;
}): Promise<CommonEmployeeAttendance> {
    const response = await api.post<{ data: CommonEmployeeAttendance }>(
        '/common/employee-attendance/check-out',
        input,
    );
    return response.data.data;
}

export async function logoutCommonUser(accessToken: string | null): Promise<void> {
    await api.post('/logout', {}, {
        headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
        timeout: 5000,
    });
}
