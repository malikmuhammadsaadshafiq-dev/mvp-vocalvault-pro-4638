import AsyncStorage from '@react-native-async-storage/async-storage';
import { Recording } from '../types';
import { subDays, format } from 'date-fns';

const DEMO_RECORDINGS: Recording[] = [
  {
    id: '1',
    title: 'Morning Siren Exercise',
    type: 'warmup',
    duration: 15,
    date: format(subDays(new Date(), 0), 'yyyy-MM-dd'),
    pitchLow: 130,
    pitchHigh: 392,
    fatigueScore: 25,
    tags: ['sirens', 'breathing', 'gentle'],
    notes: 'Felt smooth today, focused on breath support',
    isArchived: false,
    createdAt: Date.now(),
  },
  {
    id: '2',
    title: 'High Note Scaling',
    type: 'exercise',
    duration: 20,
    date: format(subDays(new Date(), 1), 'yyyy-MM-dd'),
    pitchLow: 261,
    pitchHigh: 523,
    fatigueScore: 45,
    tags: ['range', 'belting', 'technique'],
    notes: 'Struggled with the top notes, need more support',
    isArchived: false,
    createdAt: Date.now() - 86400000,
  },
  {
    id: '3',
    title: 'Vocal Rest Day',
    type: 'rest',
    duration: 0,
    date: format(subDays(new Date(), 2), 'yyyy-MM-dd'),
    pitchLow: 0,
    pitchHigh: 0,
    fatigueScore: 5,
    tags: ['recovery', 'silence'],
    notes: 'Complete vocal rest, steam inhalation',
    isArchived: false,
    createdAt: Date.now() - 172800000,
  },
  {
    id: '4',
    title: 'Performance Prep - Jazz Set',
    type: 'performance',
    duration: 45,
    date: format(subDays(new Date(), 3), 'yyyy-MM-dd'),
    pitchLow: 196,
    pitchHigh: 659,
    fatigueScore: 68,
    tags: ['gig', 'repertoire', 'scat'],
    notes: 'Ran through full setlist, voice felt strong but tired after',
    isArchived: false,
    createdAt: Date.now() - 259200000,
  },
  {
    id: '5',
    title: 'Lip Trills & Humming',
    type: 'warmup',
    duration: 12,
    date: format(subDays(new Date(), 4), 'yyyy-MM-dd'),
    pitchLow: 146,
    pitchHigh: 440,
    fatigueScore: 15,
    tags: ['resonance', 'light'],
    notes: 'Gentle morning routine',
    isArchived: false,
    createdAt: Date.now() - 345600000,
  },
  {
    id: '6',
    title: 'Voice Acting Session',
    type: 'performance',
    duration: 60,
    date: format(subDays(new Date(), 5), 'yyyy-MM-dd'),
    pitchLow: 110,
    pitchHigh: 880,
    fatigueScore: 72,
    tags: ['character', 'projection', 'commercial'],
    notes: 'Multiple character voices, throat feels strained',
    isArchived: false,
    createdAt: Date.now() - 432000000,
  },
  {
    id: '7',
    title: 'Breath Support Drills',
    type: 'exercise',
    duration: 18,
    date: format(subDays(new Date(), 6), 'yyyy-MM-dd'),
    pitchLow: 174,
    pitchHigh: 349,
    fatigueScore: 30,
    tags: ['diaphragm', 'sustains'],
    notes: 'Hiss exercises and counted breaths',
    isArchived: false,
    createdAt: Date.now() - 518400000,
  },
  {
    id: '8',
    title: 'Recovery Straw Phonation',
    type: 'warmup',
    duration: 10,
    date: format(subDays(new Date(), 7), 'yyyy-MM-dd'),
    pitchLow: 196,
    pitchHigh: 392,
    fatigueScore: 20,
    tags: ['SOVT', 'healing'],
    notes: 'Using straw in water, very relaxing',
    isArchived: false,
    createdAt: Date.now() - 604800000,
  },
  {
    id: '9',
    title: 'Podcast Recording',
    type: 'performance',
    duration: 90,
    date: format(subDays(new Date(), 8), 'yyyy-MM-dd'),
    pitchLow: 150,
    pitchHigh: 300,
    fatigueScore: 55,
    tags: ['speaking', 'endurance'],
    notes: 'Long session, maintained projection well',
    isArchived: false,
    createdAt: Date.now() - 691200000,
  },
  {
    id: '10',
    title: 'Vocal Fry Exploration',
    type: 'exercise',
    duration: 15,
    date: format(subDays(new Date(), 9), 'yyyy-MM-dd'),
    pitchLow: 65,
    pitchHigh: 130,
    fatigueScore: 35,
    tags: ['low', 'registers'],
    notes: 'Exploring lower register safely',
    isArchived: false,
    createdAt: Date.now() - 777600000,
  },
  {
    id: '11',
    title: 'Old Practice Session',
    type: 'exercise',
    duration: 30,
    date: format(subDays(new Date(), 30), 'yyyy-MM-dd'),
    pitchLow: 200,
    pitchHigh: 500,
    fatigueScore: 40,
    tags: ['archived'],
    notes: 'Regular practice',
    isArchived: true,
    createdAt: Date.now() - 2592000000,
  },
];

const STORAGE_KEY = '@vocalvault_recordings';

export async function initializeDemoData(): Promise<void> {
  try {
    const existing = await AsyncStorage.getItem(STORAGE_KEY);
    if (!existing) {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_RECORDINGS));
    }
  } catch (error) {
    console.error('Error initializing demo data:', error);
  }
}

export async function getRecordings(): Promise<Recording[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting recordings:', error);
    return [];
  }
}

export async function saveRecordings(recordings: Recording[]): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(recordings));
  } catch (error) {
    console.error('Error saving recordings:', error);
    throw error;
  }
}