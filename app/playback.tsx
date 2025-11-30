import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Audio } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { useAudio } from '../src/context/AudioContext';
import { useLocalSearchParams, router } from 'expo-router';

interface Recording {
    id: string;
    uri: string;
    name: string;
    duration: number;
    date: string;
    fileSize: number;
}

export default function PlaybackScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const { recordings } = useAudio();
    const [sound, setSound] = useState<Audio.Sound | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [position, setPosition] = useState(0);
    const [duration, setDuration] = useState(0);

    const recording = recordings.find((rec: Recording) => rec.id === id);

    useEffect(() => {
        return sound
            ? () => {
                sound.unloadAsync();
            }
            : undefined;
    }, [sound]);

    const playSound = async () => {
        if (!recording) return;

        try {
            if (sound) {
                await sound.stopAsync();
                await sound.unloadAsync();
                setSound(null);
            }

            const { sound: newSound } = await Audio.Sound.createAsync(
                { uri: recording.uri },
                { shouldPlay: true }
            );

            setSound(newSound);
            setIsPlaying(true);

            newSound.setOnPlaybackStatusUpdate((status) => {
                if (status.isLoaded) {
                    setPosition(status.positionMillis || 0);
                    setDuration(status.durationMillis || 0);

                    if (status.didJustFinish) {
                        setIsPlaying(false);
                        setPosition(0);
                    }
                }
            });
        } catch (error) {
            console.error('Error playing sound', error);
            Alert.alert('Error', 'Failed to play recording');
        }
    };

    const pauseSound = async () => {
        if (sound) {
            await sound.pauseAsync();
            setIsPlaying(false);
        }
    };

    const stopSound = async () => {
        if (sound) {
            await sound.stopAsync();
            setIsPlaying(false);
            setPosition(0);
        }
    };

    const formatTime = (milliseconds: number) => {
        const seconds = Math.floor(milliseconds / 1000);
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    if (!recording) {
        return (
            <View style={styles.container}>
                <Text>Recording not found</Text>
            </View>
        );
    }

    const progress = duration > 0 ? position / duration : 0;

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#007AFF" />
                </TouchableOpacity>
                <Text style={styles.title}>Play Recording</Text>
            </View>

            <View style={styles.content}>
                <View style={styles.recordingInfo}>
                    <Text style={styles.recordingName}>{recording.name}</Text>
                    <Text style={styles.recordingDetails}>
                        Duration: {formatTime(recording.duration * 1000)}
                    </Text>
                    <Text style={styles.recordingDetails}>
                        Date: {new Date(recording.date).toLocaleString()}
                    </Text>
                </View>

                <View style={styles.player}>
                    <View style={styles.progressBar}>
                        <View style={[styles.progress, { width: `${progress * 100}%` }]} />
                    </View>

                    <View style={styles.timeInfo}>
                        <Text style={styles.timeText}>{formatTime(position)}</Text>
                        <Text style={styles.timeText}>{formatTime(duration)}</Text>
                    </View>

                    <View style={styles.controls}>
                        <TouchableOpacity onPress={stopSound} style={styles.controlButton}>
                            <Ionicons name="stop" size={32} color="#8e8e93" />
                        </TouchableOpacity>

                        {isPlaying ? (
                            <TouchableOpacity onPress={pauseSound} style={styles.controlButton}>
                                <Ionicons name="pause" size={48} color="#007AFF" />
                            </TouchableOpacity>
                        ) : (
                            <TouchableOpacity onPress={playSound} style={styles.controlButton}>
                                <Ionicons name="play" size={48} color="#007AFF" />
                            </TouchableOpacity>
                        )}

                        <TouchableOpacity style={styles.controlButton} disabled>
                            <Ionicons name="square" size={32} color="#8e8e93" />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: 'white',
        borderBottomWidth: 1,
        borderBottomColor: '#e5e5e5',
    },
    backButton: {
        padding: 8,
        marginRight: 16,
    },
    title: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1c1c1e',
    },
    content: {
        flex: 1,
        padding: 20,
    },
    recordingInfo: {
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 12,
        marginBottom: 30,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    recordingName: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1c1c1e',
        marginBottom: 8,
    },
    recordingDetails: {
        fontSize: 14,
        color: '#8e8e93',
        marginBottom: 4,
    },
    player: {
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    progressBar: {
        height: 4,
        backgroundColor: '#e5e5e5',
        borderRadius: 2,
        marginBottom: 16,
        overflow: 'hidden',
    },
    progress: {
        height: '100%',
        backgroundColor: '#007AFF',
        borderRadius: 2,
    },
    timeInfo: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 30,
    },
    timeText: {
        fontSize: 14,
        color: '#8e8e93',
    },
    controls: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
    },
    controlButton: {
        padding: 16,
    },
});