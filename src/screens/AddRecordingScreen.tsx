import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { ClayCard } from '../components/ClayCard';
import { useRecordings } from '../hooks/useRecordings';
import { RecordingType } from '../types';

const RECORDING_TYPES: { value: RecordingType; label: string; icon: string }[] = [
  { value: 'warmup', label: 'Warmup', icon: 'sunny' },
  { value: 'exercise', label: 'Exercise', icon: 'fitness' },
  { value: 'performance', label: 'Performance', icon: 'mic' },
  { value: 'rest', label: 'Rest Day', icon: 'bed' },
];

export default function AddRecordingScreen() {
  const navigation = useNavigation();
  const { addRecording } = useRecordings();
  
  const [title, setTitle] = useState('');
  const [type, setType] = useState<RecordingType>('warmup');
  const [duration, setDuration] = useState('');
  const [pitchLow, setPitchLow] = useState('');
  const [pitchHigh, setPitchHigh] = useState('');
  const [fatigue, setFatigue] = useState('');
  const [notes, setNotes] = useState('');
  const [tags, setTags] = useState('');
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!title.trim()) newErrors.title = 'Title is required';
    if (!duration.trim()) newErrors.duration = 'Duration is required';
    if (parseInt(duration) > 300) newErrors.duration = 'Max 300 minutes';
    if (type !== 'rest' && !pitchLow.trim()) newErrors.pitchLow = 'Low pitch required';
    if (type !== 'rest' && !pitchHigh.trim()) newErrors.pitchHigh = 'High pitch required';
    if (!fatigue.trim()) newErrors.fatigue = 'Fatigue score required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    
    setSaving(true);
    try {
      await addRecording({
        title: title.trim(),
        type,
        duration: parseInt(duration) || 0,
        date: new Date().toISOString().split('T')[0],
        pitchLow: parseInt(pitchLow) || 0,
        pitchHigh: parseInt(pitchHigh) || 0,
        fatigueScore: parseInt(fatigue) || 0,
        tags: tags.split(',').map(t => t.trim()).filter(Boolean),
        notes: notes.trim(),
        isArchived: false,
      });
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to save recording');
    } finally {
      setSaving(false);
    }
  };

  return (
    <LinearGradient
      colors={['#dbeafe', '#eef2ff', '#f3e8ff']}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ClayCard style={styles.card}>
          <Text style={styles.label}>Session Title *</Text>
          <TextInput
            style={[styles.input, errors.title && styles.inputError]}
            placeholder="e.g., Morning Siren Exercise"
            placeholderTextColor="#9ca3af"
            value={title}
            onChangeText={setTitle}
          />
          {errors.title && <Text style={styles.errorText}>{errors.title}</Text>}

          <Text style={styles.label}>Session Type</Text>
          <View style={styles.typeGrid}>
            {RECORDING_TYPES.map((t) => (
              <TouchableOpacity
                key={t.value}
                style={[styles.typeButton, type === t.value && styles.typeButtonActive]}
                onPress={() => setType(t.value)}
              >
                <Ionicons 
                  name={t.icon as any} 
                  size={20} 
                  color={type === t.value ? '#fff' : '#6b7280'} 
                />
                <Text style={[styles.typeText, type === t.value && styles.typeTextActive]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Duration (minutes) *</Text>
          <TextInput
            style={[styles.input, errors.duration && styles.inputError]}
            placeholder="15"
            placeholderTextColor="#9ca3af"
            keyboardType="numeric"
            value={duration}
            onChangeText={setDuration}
          />
          {errors.duration && <Text style={styles.errorText}>{errors.duration}</Text>}

          {type !== 'rest' && (
            <>
              <View style={styles.row}>
                <View style={styles.half}>
                  <Text style={styles.label}>Low Pitch (Hz) *</Text>
                  <TextInput
                    style={[styles.input, errors.pitchLow && styles.inputError]}
                    placeholder="130"
                    placeholderTextColor="#9ca3af"
                    keyboardType="numeric"
                    value={pitchLow}
                    onChangeText={setPitchLow}
                  />
                </View>
                <View style={styles.half}>
                  <Text style={styles.label}>High Pitch (Hz) *</Text>
                  <TextInput
                    style={[styles.input, errors.pitchHigh && styles.inputError]}
                    placeholder="440"
                    placeholderTextColor="#9ca3af"
                    keyboardType="numeric"
                    value={pitchHigh}
                    onChangeText={setPitchHigh}
                  />
                </View>
              </View>
              {(errors.pitchLow || errors.pitchHigh) && (
                <Text style={styles.errorText}>{errors.pitchLow || errors.pitchHigh}</Text>
              )}
            </>
          )}

          <Text style={styles.label}>Fatigue Score (0-100) *</Text>
          <View style={styles.sliderContainer}>
            <TextInput
              style={[styles.input, styles.sliderInput, errors.fatigue && styles.inputError]}
              placeholder="25"
              placeholderTextColor="#9ca3af"
              keyboardType="numeric"
              value={fatigue}
              onChangeText={setFatigue}
            />
            <View style={styles.fatigueVisual}>
              <View style={[styles.fatigueBar, { width: `${parseInt(fatigue) || 0}%`, backgroundColor: 
                parseInt(fatigue) > 60 ? '#ef4444' : parseInt(fatigue) > 30 ? '#f59e0b' : '#10b981'
              }]} />
            </View>
          </View>
          {errors.fatigue && <Text style={styles.errorText}>{errors.fatigue}</Text>}

          <Text style={styles.label}>Tags (comma separated)</Text>
          <TextInput
            style={styles.input}
            placeholder="breathing, scales, belting..."
            placeholderTextColor="#9ca3af"
            value={tags}
            onChangeText={setTags}
          />

          <Text style={styles.label}>Notes</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="How did it feel? Any observations..."
            placeholderTextColor="#9ca3af"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            value={notes}
            onChangeText={setNotes}
          />
        </ClayCard>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveButtonText}>Save Recording</Text>
          )}
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  card: {
    padding: 20,
  },
  label: {
    fontFamily: 'Outfit_600SemiBold',
    fontSize: 14,
    color: '#374151',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 14,
    fontFamily: 'Outfit_400Regular',
    fontSize: 16,
    color: '#1f2937',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  inputError: {
    borderColor: '#ef4444',
    backgroundColor: '#fef2f2',
  },
  errorText: {
    fontFamily: 'Outfit_400Regular',
    fontSize: 12,
    color: '#ef4444',
    marginTop: 4,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  typeButtonActive: {
    backgroundColor: '#818cf8',
    borderColor: '#818cf8',
  },
  typeText: {
    fontFamily: 'Outfit_600SemiBold',
    fontSize: 14,
    color: '#6b7280',
  },
  typeTextActive: {
    color: '#fff',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  half: {
    flex: 1,
  },
  sliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sliderInput: {
    width: 80,
  },
  fatigueVisual: {
    flex: 1,
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
  },
  fatigueBar: {
    height: '100%',
    borderRadius: 4,
  },
  textArea: {
    height: 100,
    paddingTop: 12,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  saveButton: {
    backgroundColor: '#818cf8',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#818cf8',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 5,
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    fontFamily: 'Outfit_700Bold',
    fontSize: 16,
    color: '#fff',
  },
});