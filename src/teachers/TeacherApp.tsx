import React from 'react';

import {
    StatusBar,
    StyleSheet,
} from 'react-native';

import {
    createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';

import Ionicons from 'react-native-vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DashboardScreen } from '../../src/teachers/screens/DashboardScreen';
import { AttendanceScreen } from '../../src/teachers/screens/AttendanceScreen';
import { ClassesScreen } from '../../src/teachers/screens/ClassesScreen';
import { HomeworkScreen } from '../../src/teachers/screens/HomeworkScreen';
import ProfileScreen from '../../src/teachers/screens/ProfileScreen';

import { COLORS } from '../../src/theme';

export type RootTabParamList = {
    Home: undefined;
    Attendance: undefined;
    Classes: undefined;
    Homework: undefined;
    Profile: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

export default function TeacherApp() {
    const insets = useSafeAreaInsets();

    return (
        <>
            <StatusBar
                barStyle="dark-content"
            />

            <Tab.Navigator
                id="TeacherTabs"
                screenOptions={({ route }) => ({
                        headerShown: false,

                        tabBarActiveTintColor: COLORS.primary,
                        tabBarInactiveTintColor: COLORS.muted,

                        tabBarStyle: {
                            ...styles.tabBar,
                            height: 66 + insets.bottom,
                            paddingBottom: 9 + insets.bottom,
                        },

                        tabBarLabelStyle: {
                            fontSize: 11,
                            fontWeight: '600',
                        },

                        tabBarIcon: ({ color, size }) => {
                            const icons: Record<
                                keyof RootTabParamList,
                                string
                            > = {
                                Home: 'grid-outline',
                                Attendance: 'checkmark-circle-outline',
                                Classes: 'school-outline',
                                Homework: 'book-outline',
                                Profile: 'person-circle-outline',
                            };

                            return (
                                <Ionicons
                                    name={icons[route.name]}
                                    size={size}
                                    color={color}
                                />
                            );
                        },
                })}
            >
                <Tab.Screen
                    name="Home"
                    component={DashboardScreen}
                />

                <Tab.Screen
                    name="Attendance"
                    component={AttendanceScreen}
                />

                <Tab.Screen
                    name="Classes"
                    component={ClassesScreen}
                />

                <Tab.Screen
                    name="Homework"
                    component={HomeworkScreen}
                />

                <Tab.Screen
                    name="Profile"
                    component={ProfileScreen}
                />
            </Tab.Navigator>
        </>
    );
}

const styles = StyleSheet.create({
    tabBar: {
        height: 66,
        paddingTop: 8,
        paddingBottom: 9,
        borderTopColor: COLORS.border,
        backgroundColor: COLORS.surface,
    },
});