import Geolocation from '@react-native-community/geolocation';

import {
    getEmployeeCheckInLocation,
    getDistanceInMeters,
    isWithinCheckInRadius,
} from '../src/teachers/employeeLocation';

jest.mock('@react-native-community/geolocation', () => ({
    __esModule: true,
    default: {
        getCurrentPosition: jest.fn(),
    },
}));

test('returns GPS coordinates with the timestamp of the location fix', async () => {
    const timestamp = 1_798_730_000_000;
    jest.mocked(Geolocation.getCurrentPosition).mockImplementation(success => {
        success({
            coords: {
                latitude: 23.8103,
                longitude: 90.4125,
                altitude: null,
                accuracy: 5,
                altitudeAccuracy: null,
                heading: null,
                speed: null,
            },
            timestamp,
        });
        return Promise.resolve();
    });

    await expect(getEmployeeCheckInLocation()).resolves.toEqual({
        latitude: 23.8103,
        longitude: 90.4125,
        capturedAt: new Date(timestamp).toISOString(),
    });
    expect(Geolocation.getCurrentPosition).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        {
            enableHighAccuracy: true,
            maximumAge: 0,
            timeout: 20_000,
        },
    );
});

test('allows an employee at 45 meters from the school', () => {
    const latitude = 23.8107045;
    const distance = getDistanceInMeters(
        latitude,
        90.4125,
        23.8103,
        90.4125,
    );

    expect(distance).toBeGreaterThanOrEqual(44);
    expect(distance).toBeLessThanOrEqual(46);
    expect(isWithinCheckInRadius(latitude, 90.4125)).toBe(true);
});

test('rejects an employee outside the 100 meter radius', () => {
    expect(isWithinCheckInRadius(23.8113, 90.4125)).toBe(false);
});

test('uses the institute coordinates and radius returned by the API', () => {
    expect(isWithinCheckInRadius(23.8107045, 90.4125, 23.8103, 90.4125, 100)).toBe(true);
    expect(isWithinCheckInRadius(23.8107045, 90.4125, 23.8103, 90.4125, 40)).toBe(false);
});
