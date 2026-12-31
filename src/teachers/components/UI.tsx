import React, { useEffect, useState } from 'react';

import {
    Image,
    View,
    Text,
    StyleSheet,
    ViewStyle,
    Pressable,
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

interface TeacherAvatarProps {
    name: string;
    photoUrl: string | null;
    size: number;
    borderRadius: number;
    fontSize: number;
}

export function TeacherAvatar({
    name,
    photoUrl,
    size,
    borderRadius,
    fontSize,
}: TeacherAvatarProps) {
    const [imageFailed, setImageFailed] = useState(false);

    useEffect(() => {
        setImageFailed(false);
    }, [photoUrl]);

    const initials = name
        .split(/\s+/)
        .slice(0, 2)
        .map(part => part.charAt(0))
        .join('')
        .toUpperCase();
    const avatarStyle = [
        styles.teacherAvatar,
        { width: size, height: size, borderRadius },
    ];

    if (photoUrl && !imageFailed) {
        return (
            <Image
                accessibilityLabel={`${name}'s profile photo`}
                source={{ uri: photoUrl }}
                resizeMode="cover"
                style={avatarStyle}
                onError={() => setImageFailed(true)}
            />
        );
    }

    return (
        <View style={avatarStyle}>
            <Text style={[styles.teacherAvatarText, { fontSize }]}>
                {initials || '?'}
            </Text>
        </View>
    );
}

interface SectionTitleProps {
    title: string;
    action?: string;
    onActionPress?: () => void;
}

export function SectionTitle({
    title,
    action,
    onActionPress,
}: SectionTitleProps) {
    return (
        <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>
                {title}
            </Text>

            {action && onActionPress ? (
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={action}
                    onPress={onActionPress}
                    hitSlop={12}
                    style={({ pressed }) => [
                        styles.actionButton,
                        pressed && styles.actionButtonPressed,
                    ]}
                >
                    <Text style={styles.actionButtonText}>
                        {action}
                    </Text>
                </Pressable>
            ) : action ? (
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

    teacherAvatar: {
        backgroundColor: '#DDE6FF',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },

    teacherAvatarText: {
        fontWeight: '800',
        color: COLORS.primary,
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

    actionButton: {
        minHeight: 40,
        minWidth: 44,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 12,
        borderRadius: 10,
        backgroundColor: COLORS.primary,
    },

    actionButtonPressed: {
        opacity: 0.72,
    },

    actionButtonText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: '700',
    },

    pill: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 20,
    },
});