import { PermissionsAndroid, Platform } from 'react-native';
import Geolocation from '@react-native-community/geolocation';

export interface EmployeeCheckInLocation {
    latitude: number;
    longitude: number;
    capturedAt: string;
}

export const SCHOOL_LOCATION = {
    latitude: 23.8103,
    longitude: 90.4125,
};

export const CHECK_IN_RADIUS_METERS = 100;

export function getDistanceInMeters(
    latitudeA: number,
    longitudeA: number,
    latitudeB: number,
    longitudeB: number,
): number {
    const earthRadiusMeters = 6371000;
    const latitudeDelta = (latitudeB - latitudeA) * Math.PI / 180;
    const longitudeDelta = (longitudeB - longitudeA) * Math.PI / 180;
    const latitudeARadians = latitudeA * Math.PI / 180;
    const latitudeBRadians = latitudeB * Math.PI / 180;
    const a = Math.sin(latitudeDelta / 2) ** 2
        + Math.cos(latitudeARadians)
        * Math.cos(latitudeBRadians)
        * Math.sin(longitudeDelta / 2) ** 2;

    return earthRadiusMeters * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function isWithinCheckInRadius(
    latitude: number,
    longitude: number,
    schoolLatitude = SCHOOL_LOCATION.latitude,
    schoolLongitude = SCHOOL_LOCATION.longitude,
    radiusMeters = CHECK_IN_RADIUS_METERS,
): boolean {
    return getDistanceInMeters(
        latitude,
        longitude,
        schoolLatitude,
        schoolLongitude,
    ) <= radiusMeters;
}

export async function getEmployeeCheckInLocation(): Promise<EmployeeCheckInLocation> {
    if (Platform.OS === 'android') {
        const permissions = await PermissionsAndroid.requestMultiple([
            PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        ]);
        const hasLocationPermission = [
            PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        ].some(permission => permissions[permission] === PermissionsAndroid.RESULTS.GRANTED);

        if (!hasLocationPermission) {
            const shouldOpenSettings = [
                PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
                PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
            ].some(permission => permissions[permission] === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN);

            throw new Error(
                shouldOpenSettings
                    ? 'Enable location permission in app settings to check in.'
                    : 'Location permission is required to check in.',
            );
        }
    }

    return new Promise((resolve, reject) => {
        Geolocation.getCurrentPosition(
            position => resolve({
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
                capturedAt: new Date(position.timestamp).toISOString(),
            }),
            error => {
                if (error.code === 1) {
                    reject(new Error('Location permission is required to check in.'));
                } else if (error.code === 2) {
                    reject(new Error('Current location is unavailable. Check that location services are enabled.'));
                } else {
                    reject(new Error('Could not get GPS location. Please try again.'));
                }
            },
            {
                enableHighAccuracy: true,
                maximumAge: 0,
                timeout: 20_000,
            },
        );
    });
}
