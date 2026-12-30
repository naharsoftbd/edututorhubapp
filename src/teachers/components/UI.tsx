import React from 'react';

import {
    View,
    Text,
    StyleSheet,
    ViewStyle,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { COLORS } from '../../theme';

interface ScreenProps {
    children: React.ReactNode;
}

export function Screen({ children }: ScreenProps) {
    return (
        <SafeAreaView
            style={styles.screen}
            edges={['top']}
        >
            {children}
        </SafeAreaView>
    );
}

interface CardProps {
    children: React.ReactNode;
    style?: ViewStyle;
}

export function Card({ children, style }: CardProps) {
    return (
        <View style={[styles.card, style]}>
            {children}
        </View>
    );
}

interface SectionTitleProps {
    title: string;
    action?: string;
}

export function SectionTitle({
    title,
    action,
}: SectionTitleProps) {
    return (
        <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>
                {title}
            </Text>

            {action ? (
                <Text style={styles.action}>
                    {action}
                </Text>
            ) : null}
        </View>
    );
}

interface PillProps {
    label: string;
    color?: string;
    bg?: string;
}

export function Pill({
    label,
    color = COLORS.green,
    bg = COLORS.greenBg,
}: PillProps) {
    return (
        <View
            style={[
                styles.pill,
                { backgroundColor: bg },
            ]}
        >
            <Text
                style={{
                    color,
                    fontSize: 11,
                    fontWeight: '700',
                }}
            >
                {label}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: COLORS.background,
        paddingHorizontal: 18,
    },

    card: {
        backgroundColor: COLORS.surface,
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: COLORS.border,
    },

    sectionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
        marginTop: 22,
    },

    sectionTitle: {
        fontSize: 16,
        fontWeight: '800',
        color: COLORS.text,
    },

    action: {
        color: COLORS.primary,
        fontSize: 12,
        fontWeight: '700',
    },

    pill: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 20,
    },
});