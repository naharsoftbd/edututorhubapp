import Geolocation from '@react-native-community/geolocation';

import { getEmployeeCheckInLocation } from '../src/teachers/employeeLocation';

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
