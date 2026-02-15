import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import { Recording } from '../types';
import { ClayCard } from './ClayCard';
import { format } from 'date-fns';

interface RecordingItemProps {
  recording: Recording;
  onDelete: (id: string) => void;
  onArchive: (id: string) => void;
  onPress: (recording: Recording) => void;
}

export const RecordingItem: React.FC<RecordingItemProps> = ({
  recording,
  onDelete,
  onArchive,
  onPress,
}) => {
  const renderRightActions = () => {
    return (
      <View style={styles.rightActions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.archiveButton]}
          onPress={() => onArchive(recording.id)}
        >
          <Ionicons name="archive" size={24} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => {
            Alert.alert(
              'Delete Recording',
              'Are you sure you want to delete this recording?',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive', onPress: () => onDelete(recording.id) },
              ]
            );
          }}
        >
          <Ionicons name="trash" size={24} color="#fff" />
        </TouchableOpacity>
      </View>
    );
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'warmup': return 'sunny';
      case 'exercise': return 'fitness';
      case 'performance': return 'mic';
      case 'rest': return 'bed';
      default: return 'musical-note';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'warmup': return '#f59e0b';
      case 'exercise': return '#3b82f6';
      case 'performance': return '#8b5cf6';
      case 'rest': return '#10b981';
      default: return '#6b7280';
    }
  };

  return (
    <Swipeable renderRightActions={renderRightActions}>
      <TouchableOpacity onPress={() => onPress(recording)}>
        <ClayCard style={styles.card}>
          <View style={styles.row}>
            <View style={[styles.iconContainer, { backgroundColor: `${getTypeColor(recording.type)}20` }]}>
              <Ionicons name={getTypeIcon(recording.type)} size={24} color={getTypeColor(recording.type)} />
            </View>
            <View style={styles.content}>
              <Text style={styles.title}>{recording.title}</Text>
              <Text style={styles.date}>{format(new Date(recording.date), 'MMM d, yyyy')}</Text>
              <View style={styles.tags}>
                {recording.tags.slice(0, 2).map((tag, idx) => (
                  <View key={idx} style={styles.tag}>
                    <Text style={styles.tagText}>{tag}</Text>
                  </View>
                ))}
              </View>
            </View>
            <View style={styles.stats}>
              <Text style={styles.duration}>{recording.duration}m</Text>
              {recording.fatigueScore > 0 && (
                <View style={[styles.fatigueBadge, { 
                  backgroundColor: recording.fatigueScore > 60 ? '#fee2e2' : recording.fatigueScore > 30 ? '#fef3c7' : '#d1fae5'
                }]}>
                  <Text style={[styles.fatigueText, {
                    color: recording.fatigueScore > 60 ? '#dc2626' : recording.fatigueScore > 30 ? '#d97706' : '#059669'
                  }]}>
                    {recording.fatigueScore}%
                  </Text>
                </View>
              )}
            </View>
          </View>
        </ClayCard>
      </TouchableOpacity>
    </Swipeable>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginVertical: 6,
    padding: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  title: {
    fontFamily: 'Outfit_600SemiBold',
    fontSize: 16,
    color: '#1f2937',
    marginBottom: 2,
  },
  date: {
    fontFamily: 'Outfit_400Regular',
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 4,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tag: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 4,
    marginBottom: 2,
  },
  tagText: {
    fontFamily: 'Outfit_400Regular',
    fontSize: 11,
    color: '#6b7280',
  },
  stats: {
    alignItems: 'flex-end',
  },
  duration: {
    fontFamily: 'Outfit_600SemiBold',
    fontSize: 14,
    color: '#4b5563',
    marginBottom: 4,
  },
  fatigueBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  fatigueText: {
    fontFamily: 'Outfit_600SemiBold',
    fontSize: 11,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  actionButton: {
    width: 60,
    height: 60,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  archiveButton: {
    backgroundColor: '#6b7280',
  },
  deleteButton: {
    backgroundColor: '#ef4444',
  },
});