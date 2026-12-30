
import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator,
    SafeAreaView,
} from 'react-native';
import axios from 'axios';

import apiUrl from '../../config';

interface ApiResponse {
    success: boolean;
    message: string;
}

const ApiTestScreen = () => {
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<ApiResponse | null>(null);
    const [error, setError] = useState('');

    const testConnection = async () => {
        setLoading(true);
        setResult(null);
        setError('');

        try {
            const response = await axios.get<ApiResponse>(
                `${apiUrl}/test`,
                {
                    timeout: 30000,
                    headers: {
                        Accept: 'application/json',
                        'Content-Type': 'application/json',
                    },
                },
            );

            setResult(response.data);

            console.log('Laravel API Response:', response.data);
            console.log('HTTP Status:', response.status);

        } catch (err: unknown) {
            console.log('Laravel API Error:', err);

            if (axios.isAxiosError(err)) {
                if (err.response) {
                    setError(
                        `HTTP ${err.response.status}: ${err.response.data?.message || 'Server error'
                        }`,
                    );
                } else if (err.request) {
                    setError(
                        `Unable to connect to Laravel server: ${err.message}`,
                    );
                } else {
                    setError(err.message || 'Request configuration error');
                }
            } else {
                setError(
                    err instanceof Error
                        ? err.message
                        : 'Unknown error',
                );
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.title}>
                    Laravel API Connection
                </Text>

                <Text style={styles.subtitle}>
                    Test your live Laravel API connection
                </Text>

                <TouchableOpacity
                    style={styles.button}
                    onPress={testConnection}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.buttonText}>
                            Test API Connection
                        </Text>
                    )}
                </TouchableOpacity>

                {result && (
                    <View style={styles.successBox}>
                        <Text style={styles.successTitle}>
                            ✓ Connected Successfully!
                        </Text>

                        <Text style={styles.message}>
                            {result.message}
                        </Text>

                        <Text style={styles.status}>
                            API Status: {String(result.success)}
                        </Text>
                    </View>
                )}

                {!!error && (
                    <View style={styles.errorBox}>
                        <Text style={styles.errorTitle}>
                            Connection Failed
                        </Text>

                        <Text style={styles.errorMessage}>
                            {error}
                        </Text>
                    </View>
                )}
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F7FB',
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        padding: 24,
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: '#172033',
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 14,
        color: '#64748B',
        textAlign: 'center',
        marginTop: 8,
        marginBottom: 30,
    },
    button: {
        backgroundColor: '#2563EB',
        padding: 16,
        borderRadius: 10,
        alignItems: 'center',
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    successBox: {
        marginTop: 24,
        padding: 18,
        backgroundColor: '#DCFCE7',
        borderRadius: 10,
    },
    successTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: '#166534',
    },
    message: {
        marginTop: 10,
        color: '#166534',
        fontSize: 14,
    },
    status: {
        marginTop: 8,
        color: '#166534',
    },
    errorBox: {
        marginTop: 24,
        padding: 18,
        backgroundColor: '#FEE2E2',
        borderRadius: 10,
    },
    errorTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: '#991B1B',
    },
    errorMessage: {
        marginTop: 10,
        color: '#991B1B',
        fontSize: 14,
    },
});

export default ApiTestScreen;
