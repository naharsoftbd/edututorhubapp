import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
    StudentDashboardScreen,
    StudentHomeworkScreen,
    StudentProfileScreen,
    StudentRecordsScreen,
    StudentSettingsScreen,
    StudentTimetableScreen,
} from './screens/StudentScreens';

const Tab = createBottomTabNavigator();
const TAB_ICONS: Record<string, string> = {
    Home: 'home',
    Schedule: 'calendar-outline',
    Homework: 'book-outline',
    Records: 'document-text-outline',
    Profile: 'person-outline',
    Settings: 'settings-outline',
};

function StudentTabIcon({
    routeName,
    color,
    size,
}: {
    routeName: string;
    color: string;
    size: number;
}) {
    return (
        <Ionicons
            name={TAB_ICONS[routeName] ?? 'ellipse-outline'}
            size={size}
            color={color}
        />
    );
}

type TabIconProps = { color: string; size: number };
const TAB_BAR_ICONS: Record<string, (props: TabIconProps) => React.ReactNode> = {
    Home: ({ color, size }) => <StudentTabIcon routeName="Home" color={color} size={size} />,
    Schedule: ({ color, size }) => <StudentTabIcon routeName="Schedule" color={color} size={size} />,
    Homework: ({ color, size }) => <StudentTabIcon routeName="Homework" color={color} size={size} />,
    Records: ({ color, size }) => <StudentTabIcon routeName="Records" color={color} size={size} />,
    Profile: ({ color, size }) => <StudentTabIcon routeName="Profile" color={color} size={size} />,
    Settings: ({ color, size }) => <StudentTabIcon routeName="Settings" color={color} size={size} />,
};

export default function StudentApp() {
    const insets = useSafeAreaInsets();

    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarActiveTintColor: '#764ba2',
                tabBarInactiveTintColor: '#8d99ae',
                tabBarStyle: {
                    height: 70 + insets.bottom,
                    paddingTop: 9,
                    paddingBottom: 12 + insets.bottom,
                    backgroundColor: '#FFFFFF',
                    borderTopLeftRadius: 20,
                    borderTopRightRadius: 20,
                    borderTopWidth: 0,
                    elevation: 10,
                    shadowColor: '#000000',
                    shadowOffset: { width: 0, height: -4 },
                    shadowOpacity: 0.05,
                    shadowRadius: 10,
                },
                tabBarIcon: TAB_BAR_ICONS[route.name],
            })}
        >
            <Tab.Screen name="Home" component={StudentDashboardScreen} />
            <Tab.Screen name="Schedule" component={StudentTimetableScreen} />
            <Tab.Screen name="Homework" component={StudentHomeworkScreen} />
            <Tab.Screen name="Records" component={StudentRecordsScreen} />
            <Tab.Screen name="Profile" component={StudentProfileScreen} />
            <Tab.Screen name="Settings" component={StudentSettingsScreen} />
        </Tab.Navigator>
    );
}
