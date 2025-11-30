import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import * as FileSystem from 'expo-file-system/legacy';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Recording } from '../types';

interface AudioContextType {
    recordings: Recording[];
    isRecording: boolean;
    setIsRecording: (recording: boolean) => void;
    isPlaying: boolean;
    setIsPlaying: (playing: boolean) => void;
    currentRecording: Recording | null;
    setCurrentRecording: (recording: Recording | null) => void;
    addRecording: (recording: Omit<Recording, 'id' | 'name' | 'date'>) => Promise<Recording>;
    deleteRecording: (id: string) => Promise<void>;
}

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export const useAudio = () => {
    const context = useContext(AudioContext);
    if (!context) {
        throw new Error('useAudio must be used within an AudioProvider');
    }
    return context;
};

interface AudioProviderProps {
    children: ReactNode;
}

export const AudioProvider = ({ children }: AudioProviderProps) => {
    const [recordings, setRecordings] = useState<Recording[]>([]);
    const [isRecording, setIsRecording] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentRecording, setCurrentRecording] = useState<Recording | null>(null);

    useEffect(() => {
        loadRecordings();
    }, []);

    const loadRecordings = async () => {
        try {
            const storedRecordings = await AsyncStorage.getItem('voiceRecordings');
            if (storedRecordings) {
                setRecordings(JSON.parse(storedRecordings));
            }
        } catch (error) {
            console.error('Error loading recordings:', error);
        }
    };

    const saveRecordings = async (newRecordings: Recording[]) => {
        try {
            await AsyncStorage.setItem('voiceRecordings', JSON.stringify(newRecordings));
        } catch (error) {
            console.error('Error saving recordings:', error);
        }
    };

    const addRecording = async (recordingData: Omit<Recording, 'id' | 'name' | 'date'>) => {
        const newRecording: Recording = {
            id: Date.now().toString(),
            uri: recordingData.uri,
            name: `Recording_${new Date().toLocaleString()}`,
            duration: recordingData.duration,
            date: new Date().toISOString(),
            fileSize: recordingData.fileSize || 0,
        };

        const updatedRecordings = [newRecording, ...recordings];
        setRecordings(updatedRecordings);
        await saveRecordings(updatedRecordings);
        return newRecording;
    };

    const deleteRecording = async (id: string) => {
        try {
            const recordingToDelete = recordings.find(rec => rec.id === id);
            if (recordingToDelete) {
                // Use legacy FileSystem API
                await FileSystem.deleteAsync(recordingToDelete.uri);
            }

            const updatedRecordings = recordings.filter(recording => recording.id !== id);
            setRecordings(updatedRecordings);
            await saveRecordings(updatedRecordings);
        } catch (error) {
            console.error('Error deleting recording:', error);
        }
    };

    const value: AudioContextType = {
        recordings,
        isRecording,
        setIsRecording,
        isPlaying,
        setIsPlaying,
        currentRecording,
        setCurrentRecording,
        addRecording,
        deleteRecording,
    };

    return (
        <AudioContext.Provider value={value}>
            {children}
        </AudioContext.Provider>
    );
};