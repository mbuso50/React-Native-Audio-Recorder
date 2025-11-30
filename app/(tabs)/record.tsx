import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Audio } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { useAudio } from '../../src/context/AudioContext';
import * as FileSystem from 'expo-file-system/legacy';
import { router } from 'expo-router';

export default function RecordingScreen() {
    const [recording, setRecording] = useState<Audio.Recording | null>(null);
    const [isRecording, setIsRecording] = useState(false);
    const [recordingDuration, setRecordingDuration] = useState(0);
    const { addRecording, setIsRecording: setGlobalRecording } = useAudio();

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isRecording) {
            interval = setInterval(() => {
                setRecordingDuration(prev => prev + 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isRecording]);

    useEffect(() => {
        (async () => {
            try {
                await Audio.requestPermissionsAsync();
                await Audio.setAudioModeAsync({
                    allowsRecordingIOS: true,
                    playsInSilentModeIOS: true,
                    staysActiveInBackground: false,
                });
            } catch {
                Alert.alert('Permission Error', 'Microphone permission is required to record audio.');
            }
        })();
    }, []);

    const startRecording = async () => {
        try {
            setRecordingDuration(0);

            const { status } = await Audio.requestPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission needed', 'Microphone permission is required.');
                return;
            }

            await Audio.setAudioModeAsync({
                allowsRecordingIOS: true,
                playsInSilentModeIOS: true,
            });

            const { recording: newRecording } = await Audio.Recording.createAsync(
                Audio.RecordingOptionsPresets.HIGH_QUALITY
            );

            setRecording(newRecording);
            setIsRecording(true);
            setGlobalRecording(true);
        } catch (error) {
            console.error('Failed to start recording', error);
            Alert.alert('Error', 'Failed to start recording. Please try again.');
        }
    };

    const stopRecording = async () => {
        try {
            if (!recording) return;

            await recording.stopAndUnloadAsync();
            const uri = recording.getURI();

            if (uri) {
                // Use legacy FileSystem API
                const fileInfo = await FileSystem.getInfoAsync(uri);

                setIsRecording(false);
                setGlobalRecording(false);
                setRecording(null);

                const fileSize = fileInfo.exists ? fileInfo.size || 0 : 0;

                const newRecording = await addRecording({
                    uri,
                    duration: recordingDuration,
                    fileSize: fileSize,
                });

                router.push({ pathname: '/playback', params: { id: newRecording.id } });
            }
        } catch (error) {
            console.error('Failed to stop recording', error);
            Alert.alert('Error', 'Failed to stop recording. Please try again.');
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <View style={styles.container}>
            <View style={styles.recordingArea}>
                <View style={styles.circle}>
                    {isRecording && <View style={styles.pulsingCircle} />}
                    <Ionicons
                        name="mic"
                        size={48}
                        color={isRecording ? '#FF3B30' : '#007AFF'}
                    />
                </View>

                <Text style={styles.durationText}>
                    {formatTime(recordingDuration)}
                </Text>

                <Text style={styles.statusText}>
                    {isRecording ? 'Recording...' : 'Ready to record'}
                </Text>
            </View>

            <TouchableOpacity
                style={[
                    styles.recordButton,
                    isRecording ? styles.stopButton : styles.startButton
                ]}
                onPress={isRecording ? stopRecording : startRecording}
            >
                <Ionicons
                    name={isRecording ? 'square' : 'mic'}
                    size={24}
                    color="white"
                />
                <Text style={styles.recordButtonText}>
                    {isRecording ? 'Stop Recording' : 'Start Recording'}
                </Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
        padding: 20,
        justifyContent: 'space-between',
    },
    recordingArea: {
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
    },
    circle: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: 'white',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
        marginBottom: 30,
    },
    pulsingCircle: {
        position: 'absolute',
        width: 140,
        height: 140,
        borderRadius: 70,
        backgroundColor: '#FF3B30',
        opacity: 0.3,
    },
    durationText: {
        fontSize: 48,
        fontWeight: '200',
        color: '#1c1c1e',
        marginBottom: 10,
    },
    statusText: {
        fontSize: 18,
        color: '#8e8e93',
    },
    recordButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        paddingHorizontal: 24,
        borderRadius: 25,
        marginBottom: 30,
    },
    startButton: {
        backgroundColor: '#007AFF',
    },
    stopButton: {
        backgroundColor: '#FF3B30',
    },
    recordButtonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: '600',
        marginLeft: 8,
    },
});