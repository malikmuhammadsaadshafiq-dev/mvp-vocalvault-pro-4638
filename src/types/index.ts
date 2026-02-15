export interface Recording {
  id: string;
  title: string;
  category: 'warm-up' | 'exercise' | 'performance' | 'cool-down';
  duration: number;
  date: string;
  notes: string;
  audioUri?: string;
  pitchRange?: {
    lowest: number;
    highest: number;
  };
  fatigueScore?: number;
}

export interface VocalRangeData {
  date: string;
  lowestNote: number;
  highestNote: number;
  notes: string;
}