import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert, ActivityIndicator } from 'react-native';
import { Audio } from 'expo-av';
import { useNavigation } from '@react-navigation/native';
import { NeobrutalismCard } from '../components/NeobrutalismCard';
import { saveRecording } from '../utils/storage';
import { Recording } from '../types';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';

const CATEGORIES = ['warm-up', 'exercise', 'performance', 'cool-down'] as const;

export const RecordScreen: React.FC = () => {
  const navigation = useNavigation();
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [duration, setDuration] = useState(0);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<typeof CATEGORIES[number]>('warm-up');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [fatigueScore, setFatigueScore] = useState(50);

  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const startRecording = async () => {
    try {
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission required', 'Please grant microphone permissions');
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      
      setRecording(recording);
      setIsRecording(true);
      scale.value = withSpring(1.2, { damping: 5 });
      
      const interval = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);
      
      (recording as any).intervalId = interval;
    } catch (err) {
      console.error('Failed to start recording', err);
    }
  };

  const stopRecording = async () => {
    if (!recording) return;
    
    setIsRecording(false);
    scale.value = withSpring(1);
    
    clearInterval((recording as any).intervalId);
    await recording.stopAndUnloadAsync();
  };

  const save = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    setLoading(true);
    
    const newRecording: Recording = {
      id: Date.now().toString(),
      title: title.trim(),
      category,
      duration,
      date: new Date().toISOString(),
      notes,
      audioUri: recording?.getURI() || undefined,
      fatigueScore,
      pitchRange: {
        lowest: 130 + Math.random() * 50,
        highest: 400 + Math.random() * 150,
      }
    };

    await saveRecording(newRecording);
    setLoading(false);
    
    Alert.alert(
      'Success',
      'Recording saved!',
      [{ text: 'OK', onPress: () => navigation.navigate('Home' as never) }]
    );
    
    setTitle('');
    setNotes('');
    setDuration(0);
    setRecording(null);
    setFatigueScore(50);
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>New Recording</Text>
      
      <NeobrutalismCard style={styles.recorderCard}>
        <View style={styles.timerContainer}>
          <Text style={styles.timer}>{formatDuration(duration)}</Text>
          <Text style={styles.timerLabel}>
            {isRecording ? 'Recording...' : 'Ready to record'}
          </Text>
        </View>

        <Animated.View style={[styles.recordButtonContainer, animatedStyle]}>
          <TouchableOpacity
            style={[styles.recordButton, isRecording && styles.recordingActive]}
            onPress={isRecording ? stopRecording : startRecording}
          >
            <Ionicons 
              name={isRecording ? "stop" : "mic"} 
              size={32} 
              color="white" 
            />
          </TouchableOpacity>
        </Animated.View>

        <View style={styles.waveform}>
          {isRecording && (
            <View style={styles.waveformBars}>
              {[...Array(5)].map((_, i) => (
                <Animated.View 
                  key={i} 
                  style={[
                    styles.bar, 
                    { 
                      height: 20 + Math.random() * 40,
                      backgroundColor: i % 2 === 0 ? '#FF6B6B' : '#4ECDC4'
                    }
                  ]} 
                />
              ))}
            </View>
          )}
        </View>
      </NeobrutalismCard>

      <NeobrutalismCard style={styles.formCard}>
        <Text style={styles.label}>Title</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="e.g., Morning Warm-up"
          placeholderTextColor="#999"
        />

        <Text style={styles.label}>Category</Text>
        <View style={styles.categoryContainer}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryButton,
                category === cat && styles.categoryButtonActive
              ]}
              onPress={() => setCategory(cat)}
            >
              <Text style={[
                styles.categoryText,
                category === cat && styles.categoryTextActive
              ]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Fatigue Score: {fatigueScore}</Text>
        <View style={styles.sliderContainer}>
          <TouchableOpacity 
            style={styles.sliderButton} 
            onPress={() => setFatigueScore(Math.max(0, fatigueScore - 5))}
          >
            <Text style={styles.sliderButtonText}>-</Text>
          </TouchableOpacity>
          <View style={styles.sliderTrack}>
            <View style={[styles.sliderFill, { width: `${fatigueScore}%` }]} />
          </View>
          <TouchableOpacity 
            style={styles.sliderButton} 
            onPress={() => setFatigueScore(Math.min(100, fatigueScore + 5))}
          >
            <Text style={styles.sliderButtonText}>+</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Notes</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={notes}
          onChangeText={setNotes}
          placeholder="How did it feel? Any strain?"
          placeholderTextColor="#999"
          multiline
          numberOfLines={4}
        />
      </NeobrutalismCard>

      <TouchableOpacity 
        style={[styles.saveButton, loading && styles.saveButtonDisabled]}
        onPress={save}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="black" />
        ) : (
          <Text style={styles.saveButtonText}>Save Recording</Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFEF0',
    padding: 16,
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    marginBottom: 16,
    marginTop: 8,
  },
  recorderCard: {
    alignItems: 'center',
    marginBottom: 16,
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  timer: {
    fontSize: 48,
    fontWeight: 'bold',
    fontVariant: ['tabular-nums'],
  },
  timerLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  recordButtonContainer: {
    marginBottom: 20,
  },
  recordButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FF6B6B',
    borderWidth: 4,
    borderColor: 'black',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  recordingActive: {
    backgroundColor: '#FF4444',
  },
  waveform: {
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  waveformBars: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bar: {
    width: 8,
    borderWidth: 2,
    borderColor: 'black',
    borderRadius: 4,
  },
  formCard: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    borderWidth: 4,
    borderColor: 'black',
    backgroundColor: 'white',
    padding: 12,
    fontSize: 16,
    borderRadius: 8,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryButton: {
    borderWidth: 3,
    borderColor: 'black',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'white',
  },
  categoryButtonActive: {
    backgroundColor: '#FF6B6B',
  },
  categoryText: {
    fontWeight: 'bold',
    textTransform: 'uppercase',
    fontSize: 12,
  },
  categoryTextActive: {
    color: 'white',
  },
  sliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sliderButton: {
    width: 40,
    height: 40,
    backgroundColor: '#4ECDC4',
    borderWidth: 3,
    borderColor: 'black',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  sliderButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  sliderTrack: {
    flex: 1,
    height: 20,
    backgroundColor: '#E0E0E0',
    borderWidth: 3,
    borderColor: 'black',
    borderRadius: 10,
    overflow: 'hidden',
  },
  sliderFill: {
    height: '100%',
    backgroundColor: '#FF6B6B',
  },
  saveButton: {
    backgroundColor: '#FF6B6B',
    borderWidth: 4,
    borderColor: 'black',
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
    marginBottom: 32,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    fontWeight: 'bold',
    fontSize: 16,
    textTransform: 'uppercase',
  },
});