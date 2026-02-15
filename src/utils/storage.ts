import AsyncStorage from '@react-native-async-storage/async-storage';
import { Recording } from '../types';

const RECORDINGS_KEY = '@vocalvault_recordings';

export const initStorage = async () => {
  const existing = await AsyncStorage.getItem(RECORDINGS_KEY);
  if (!existing) {
    const demoRecordings: Recording[] = [
      {
        id: '1',
        title: 'Morning Lip Trills',
        category: 'warm-up',
        duration: 180,
        date: '2024-01-15T08:00:00Z',
        notes: 'Felt smooth, no strain',
        pitchRange: { lowest: 130, highest: 440 },
        fatigueScore: 15
      },
      {
        id: '2',
        title: 'Scale Runs C3-C5',
        category: 'exercise',
        duration: 300,
        date: '2024-01-15T08:30:00Z',
        notes: 'Hit high C cleanly',
        pitchRange: { lowest: 130, highest: 523 },
        fatigueScore: 35
      },
      {
        id: '3',
        title: 'Podcast Recording Session',
        category: 'performance',
        duration: 2400,
        date: '2024-01-14T14:00:00Z',
        notes: 'Long session, slight hoarseness after',
        pitchRange: { lowest: 150, highest: 300 },
        fatigueScore: 65
      },
      {
        id: '4',
        title: 'Vocal Cool Down',
        category: 'cool-down',
        duration: 120,
        date: '2024-01-14T16:00:00Z',
        notes: 'Humming and sirens',
        pitchRange: { lowest: 140, highest: 350 },
        fatigueScore: 20
      },
      {
        id: '5',
        title: 'Arpeggio Practice',
        category: 'exercise',
        duration: 420,
        date: '2024-01-13T09:15:00Z',
        notes: 'Major and minor arpeggios',
        pitchRange: { lowest: 130, highest: 494 },
        fatigueScore: 40
      },
      {
        id: '6',
        title: 'Voice Acting Rehearsal',
        category: 'performance',
        duration: 900,
        date: '2024-01-12T11:00:00Z',
        notes: 'Character voices, moderate strain',
        pitchRange: { lowest: 110, highest: 400 },
        fatigueScore: 55
      },
      {
        id: '7',
        title: 'Breath Support Drills',
        category: 'exercise',
        duration: 240,
        date: '2024-01-11T07:45:00Z',
        notes: 'Staccato exercises',
        pitchRange: { lowest: 140, highest: 330 },
        fatigueScore: 25
      },
      {
        id: '8',
        title: 'Evening Sirens',
        category: 'warm-up',
        duration: 150,
        date: '2024-01-10T19:00:00Z',
        notes: 'Gentle range exploration',
        pitchRange: { lowest: 120, highest: 466 },
        fatigueScore: 10
      },
      {
        id: '9',
        title: 'Teaching Session',
        category: 'performance',
        duration: 3600,
        date: '2024-01-09T09:00:00Z',
        notes: 'Full day teaching, high fatigue',
        pitchRange: { lowest: 150, highest: 350 },
        fatigueScore: 85
      },
      {
        id: '10',
        title: 'Straw Phonation',
        category: 'cool-down',
        duration: 180,
        date: '2024-01-09T17:30:00Z',
        notes: 'Recovery after long day',
        pitchRange: { lowest: 140, highest: 320 },
        fatigueScore: 30
      }
    ];
    await AsyncStorage.setItem(RECORDINGS_KEY, JSON.stringify(demoRecordings));
  }
};

export const getRecordings = async (): Promise<Recording[]> => {
  const data = await AsyncStorage.getItem(RECORDINGS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveRecording = async (recording: Recording) => {
  const recordings = await getRecordings();
  recordings.unshift(recording);
  await AsyncStorage.setItem(RECORDINGS_KEY, JSON.stringify(recordings));
};

export const deleteRecording = async (id: string) => {
  const recordings = await getRecordings();
  const filtered = recordings.filter(r => r.id !== id);
  await AsyncStorage.setItem(RECORDINGS_KEY, JSON.stringify(filtered));
};

export const updateRecording = async (id: string, updates: Partial<Recording>) => {
  const recordings = await getRecordings();
  const index = recordings.findIndex(r => r.id === id);
  if (index !== -1) {
    recordings[index] = { ...recordings[index], ...updates };
    await AsyncStorage.setItem(RECORDINGS_KEY, JSON.stringify(recordings));
  }
};