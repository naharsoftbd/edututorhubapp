import { getTeacherGreeting } from '../src/teachers/greeting';

describe('getTeacherGreeting', () => {
    it('uses the local morning, afternoon, and evening hour ranges', () => {
        expect(getTeacherGreeting(11)).toBe('Good morning,');
        expect(getTeacherGreeting(12)).toBe('Good afternoon,');
        expect(getTeacherGreeting(17)).toBe('Good afternoon,');
        expect(getTeacherGreeting(18)).toBe('Good evening,');
    });
});
