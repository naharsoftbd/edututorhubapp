export const teacher = {
    id: 1,
    name: 'Sarah Ahmed',
    designation: 'Senior Teacher',
    school: 'Greenfield Model School',
    email: 'teacher@example.com',
};

export const todayClasses = [
    {
        id: 1,
        time: '08:30 - 09:15',
        subject: 'Mathematics',
        className: 'Class 8',
        section: 'Section A',
        room: 'Room 204',
        status: 'Ongoing',
    },
    {
        id: 2,
        time: '09:30 - 10:15',
        subject: 'General Science',
        className: 'Class 7',
        section: 'Section B',
        room: 'Room 105',
        status: 'Upcoming',
    },
    {
        id: 3,
        time: '11:00 - 11:45',
        subject: 'Mathematics',
        className: 'Class 9',
        section: 'Section A',
        room: 'Room 204',
        status: 'Upcoming',
    },
];

export const students = [
    { id: 'ST-1001', name: 'Arafat Hossain', roll: '01', status: 'Present' },
    { id: 'ST-1002', name: 'Nusrat Jahan', roll: '02', status: 'Present' },
    { id: 'ST-1003', name: 'Tanvir Hasan', roll: '03', status: 'Absent' },
    { id: 'ST-1004', name: 'Sadia Islam', roll: '04', status: 'Late' },
    { id: 'ST-1005', name: 'Rafi Ahmed', roll: '05', status: 'Present' },
];

export const assignedClasses = [
    {
        id: 1,
        name: 'Class 8',
        section: 'Section A',
        subject: 'Mathematics',
        students: 42,
        periods: 4,
    },
    {
        id: 2,
        name: 'Class 7',
        section: 'Section B',
        subject: 'General Science',
        students: 38,
        periods: 3,
    },
    {
        id: 3,
        name: 'Class 9',
        section: 'Section A',
        subject: 'Mathematics',
        students: 44,
        periods: 5,
    },
    {
        id: 4,
        name: 'Class 6',
        section: 'Section C',
        subject: 'Mathematics',
        students: 36,
        periods: 4,
    },
];

export const homeworkList = [
    {
        id: 1,
        subject: 'Mathematics',
        className: 'Class 8 · Section A',
        title: 'Exercise 5.2 — Questions 1–8',
        dueDate: '28 December 2026',
        status: 'Pending',
    },
    {
        id: 2,
        subject: 'General Science',
        className: 'Class 7 · Section B',
        title: 'Chapter 4: Short questions',
        dueDate: '29 December 2026',
        status: 'Submitted',
    },
    {
        id: 3,
        subject: 'Mathematics',
        className: 'Class 9 · Section A',
        title: 'Complete algebra worksheet',
        dueDate: '30 December 2026',
        status: 'Pending',
    },
];