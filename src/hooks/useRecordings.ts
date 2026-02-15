import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Recording } from '../types';
import { getRecordings, saveRecordings } from '../utils/demoData';

const STORAGE_KEY = '@vocalvault_recordings';

export function useRecordings() {
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadRecordings = useCallback(async () => {
    try {
      const data = await getRecordings();
      setRecordings(data);
    } catch (error) {
      console.error('Error loading recordings:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadRecordings();
  }, [loadRecordings]);

  const addRecording = async (recording: Omit<Recording, 'id' | 'createdAt'>) => {
    try {
      const newRecording: Recording = {
        ...recording,
        id: Math.random().toString(36).substr(2, 9),
        createdAt: Date.now(),
      };
      const updated = [newRecording, ...recordings];
      await saveRecordings(updated);
      setRecordings(updated);
      return newRecording;
    } catch (error) {
      console.error('Error adding recording:', error);
      throw error;
    }
  };

  const updateRecording = async (id: string, updates: Partial<Recording>) => {
    try {
      const updated = recordings.map(r => r.id === id ? { ...r, ...updates } : r);
      await saveRecordings(updated);
      setRecordings(updated);
    } catch (error) {
      console.error('Error updating recording:', error);
      throw error;
    }
  };

  const deleteRecording = async (id: string) => {
    try {
      const updated = recordings.filter(r => r.id !== id);
      await saveRecordings(updated);
      setRecordings(updated);
    } catch (error) {
      console.error('Error deleting recording:', error);
      throw error;
    }
  };

  const archiveRecording = async (id: string) => {
    await updateRecording(id, { isArchived: true });
  };

  const unarchiveRecording = async (id: string) => {
    await updateRecording(id, { isArchived: false });
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadRecordings();
  };

  const calculateFatigueRisk = useCallback(() => {
    const activeRecordings = recordings.filter(r => !r.isArchived);
    const last7Days = activeRecordings.filter(r => {
      const daysDiff = (Date.now() - r.createdAt) / (1000 * 60 * 60 * 24);
      return daysDiff <= 7;
    });
    
    if (last7Days.length === 0) return 0;
    
    const avgFatigue = last7Days.reduce((sum, r) => sum + r.fatigueScore, 0) / last7Days.length;
    const totalDuration = last7Days.reduce((sum, r) => sum + r.duration, 0);
    const intensityFactor = Math.min(totalDuration / 300, 1); // Max at 5 hours
    
    return Math.min(Math.round((avgFatigue * 0.6 + intensityFactor * 40)), 100);
  }, [recordings]);

  const getVocalRangeProgress = useCallback(() => {
    const activeRecordings = recordings
      .filter(r => !r.isArchived && r.pitchHigh > 0)
      .sort((a, b) => a.createdAt - b.createdAt);
    
    return activeRecordings.map(r => ({
      date: r.date,
      lowPitch: r.pitchLow,
      highPitch: r.pitchHigh,
    }));
  }, [recordings]);

  return {
    recordings,
    loading,
    refreshing,
    addRecording,
    updateRecording,
    deleteRecording,
    archiveRecording,
    unarchiveRecording,
    onRefresh,
    calculateFatigueRisk,
    getVocalRangeProgress,
  };
}