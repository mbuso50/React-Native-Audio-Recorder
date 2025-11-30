import React, { useState } from 'react';
import { View, Text, StyleSheet, Switch, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SettingsScreen() {
    const [recordingQuality, setRecordingQuality] = useState<'high' | 'medium' | 'low'>('high');
    const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
    const [autoSave, setAutoSave] = useState(true);
    const [darkMode, setDarkMode] = useState(false);

    const clearAllData = () => {
        Alert.alert(
            'Clear All Data',
            'This will delete all your recordings and cannot be undone. Are you sure?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete All',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await AsyncStorage.removeItem('voiceRecordings');
                            Alert.alert('Success', 'All recordings have been deleted');
                        } catch {
                            Alert.alert('Error', 'Failed to clear data');
                        }
                    }
                },
            ]
        );
    };

    const exportData = async () => {
        try {
            const recordings = await AsyncStorage.getItem('voiceRecordings');
            if (recordings) {
                Alert.alert('Export', 'Data export feature would be implemented here');
            } else {
                Alert.alert('No Data', 'No recordings to export');
            }
        } catch {
            Alert.alert('Error', 'Failed to export data');
        }
    };

    const provideFeedback = () => {
        Alert.alert('Feedback', 'Feedback feature would open email or feedback form');
    };

    const getSupport = () => {
        Alert.alert('Support', 'Support feature would open help center or contact form');
    };

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.sectionTitle}>Recording Settings</Text>

            <View style={styles.settingItem}>
                <Text style={styles.settingLabel}>Recording Quality</Text>
                <View style={styles.qualityOptions}>
                    {(['high', 'medium', 'low'] as const).map((quality) => (
                        <TouchableOpacity
                            key={quality}
                            style={[
                                styles.qualityOption,
                                recordingQuality === quality && styles.qualityOptionSelected
                            ]}
                            onPress={() => setRecordingQuality(quality)}
                        >
                            <Text style={[
                                styles.qualityText,
                                recordingQuality === quality && styles.qualityTextSelected
                            ]}>
                                {quality.charAt(0).toUpperCase() + quality.slice(1)}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            <View style={styles.settingItem}>
                <Text style={styles.settingLabel}>Auto-save Recordings</Text>
                <Switch
                    value={autoSave}
                    onValueChange={setAutoSave}
                    trackColor={{ false: '#767577', true: '#81b0ff' }}
                    thumbColor={autoSave ? '#007AFF' : '#f4f3f4'}
                />
            </View>

            <Text style={styles.sectionTitle}>Playback Settings</Text>

            <View style={styles.settingItem}>
                <Text style={styles.settingLabel}>Playback Speed</Text>
                <View style={styles.speedOptions}>
                    {[0.5, 0.75, 1.0, 1.25, 1.5, 2.0].map((speed) => (
                        <TouchableOpacity
                            key={speed}
                            style={[
                                styles.speedOption,
                                playbackSpeed === speed && styles.speedOptionSelected
                            ]}
                            onPress={() => setPlaybackSpeed(speed)}
                        >
                            <Text style={[
                                styles.speedText,
                                playbackSpeed === speed && styles.speedTextSelected
                            ]}>
                                {speed}x
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            <Text style={styles.sectionTitle}>Appearance</Text>

            <View style={styles.settingItem}>
                <Text style={styles.settingLabel}>Dark Mode</Text>
                <Switch
                    value={darkMode}
                    onValueChange={setDarkMode}
                    trackColor={{ false: '#767577', true: '#81b0ff' }}
                    thumbColor={darkMode ? '#007AFF' : '#f4f3f4'}
                />
            </View>

            <Text style={styles.sectionTitle}>Data Management</Text>

            <TouchableOpacity style={styles.actionButton} onPress={exportData}>
                <Ionicons name="download-outline" size={20} color="#007AFF" />
                <Text style={styles.actionButtonText}>Export Recordings</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.actionButton, styles.dangerButton]} onPress={clearAllData}>
                <Ionicons name="trash-outline" size={20} color="#FF3B30" />
                <Text style={[styles.actionButtonText, styles.dangerText]}>Clear All Data</Text>
            </TouchableOpacity>

            <Text style={styles.sectionTitle}>Support</Text>

            <TouchableOpacity style={styles.actionButton} onPress={provideFeedback}>
                <Ionicons name="chatbubble-outline" size={20} color="#007AFF" />
                <Text style={styles.actionButtonText}>Provide Feedback</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={getSupport}>
                <Ionicons name="help-circle-outline" size={20} color="#007AFF" />
                <Text style={styles.actionButtonText}>Get Support</Text>
            </TouchableOpacity>

            <View style={styles.versionInfo}>
                <Text style={styles.versionText}>Voice Journal v1.0.0</Text>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
        padding: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1c1c1e',
        marginTop: 20,
        marginBottom: 12,
    },
    settingItem: {
        backgroundColor: 'white',
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    settingLabel: {
        fontSize: 16,
        color: '#1c1c1e',
    },
    qualityOptions: {
        flexDirection: 'row',
        gap: 8,
    },
    qualityOption: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#e5e5e5',
    },
    qualityOptionSelected: {
        backgroundColor: '#007AFF',
        borderColor: '#007AFF',
    },
    qualityText: {
        fontSize: 14,
        color: '#8e8e93',
    },
    qualityTextSelected: {
        color: 'white',
        fontWeight: '600',
    },
    speedOptions: {
        flexDirection: 'row',
        gap: 6,
    },
    speedOption: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: '#e5e5e5',
    },
    speedOptionSelected: {
        backgroundColor: '#007AFF',
        borderColor: '#007AFF',
    },
    speedText: {
        fontSize: 12,
        color: '#8e8e93',
    },
    speedTextSelected: {
        color: 'white',
        fontWeight: '600',
    },
    actionButton: {
        backgroundColor: 'white',
        padding: 16,
        borderRadius: 12,
        marginBottom: 8,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    actionButtonText: {
        fontSize: 16,
        color: '#007AFF',
        marginLeft: 12,
        fontWeight: '500',
    },
    dangerButton: {
        borderLeftWidth: 4,
        borderLeftColor: '#FF3B30',
    },
    dangerText: {
        color: '#FF3B30',
    },
    versionInfo: {
        alignItems: 'center',
        marginTop: 30,
        marginBottom: 20,
    },
    versionText: {
        fontSize: 14,
        color: '#8e8e93',
    },
});