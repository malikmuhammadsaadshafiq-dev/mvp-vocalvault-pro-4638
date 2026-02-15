import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, RefreshControl, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import { RecordingItem } from '../components/RecordingItem';
import { EmptyState } from '../components/EmptyState';
import { Toast } from '../components/Toast';
import { useRecordings } from '../hooks/useRecordings';
import { Recording, RecordingType } from '../types';

const FILTERS: { label: string; value: RecordingType | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Warmup', value: 'warmup' },
  { label: 'Exercise', value: 'exercise' },
  { label: 'Performance', value: 'performance' },
  { label: 'Rest', value: 'rest' },
];

export default function RecordingsScreen() {
  const { 
    recordings, 
    loading, 
    refreshing, 
    onRefresh, 
    deleteRecording, 
    archiveRecording 
  } = useRecordings();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<RecordingType | 'all'>('all');
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' as const });

  const filteredRecordings = useMemo(() => {
    return recordings
      .filter(r => !r.isArchived)
      .filter(r => {
        const matchesSearch = r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            r.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
        const matchesFilter = activeFilter === 'all' || r.type === activeFilter;
        return matchesSearch && matchesFilter;
      })
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [recordings, searchQuery, activeFilter]);

  const handleDelete = async (id: string) => {
    try {
      await deleteRecording(id);
      setToast({ visible: true, message: 'Recording deleted', type: 'success' });
    } catch (error) {
      setToast({ visible: true, message: 'Failed to delete', type: 'error' });
    }
  };

  const handleArchive = async (id: string) => {
    try {
      await archiveRecording(id);
      setToast({ visible: true, message: 'Recording archived', type: 'success' });
    } catch (error) {
      setToast({ visible: true, message: 'Failed to archive', type: 'error' });
    }
  };

  const renderItem = ({ item }: { item: Recording }) => (
    <RecordingItem
      recording={item}
      onDelete={handleDelete}
      onArchive={handleArchive}
      onPress={() => Alert.alert(item.title, item.notes || 'No notes')}
    />
  );

  return (
    <LinearGradient
      colors={['#dbeafe', '#eef2ff', '#f3e8ff']}
      style={styles.container}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Recordings</Text>
        <Text style={styles.subtitle}>{filteredRecordings.length} sessions</Text>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#9ca3af" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search recordings..."
          placeholderTextColor="#9ca3af"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color="#9ca3af" />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.filterContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={FILTERS}
          keyExtractor={(item) => item.value}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.filterChip,
                activeFilter === item.value && styles.filterChipActive,
              ]}
              onPress={() => setActiveFilter(item.value)}
            >
              <Text style={[
                styles.filterText,
                activeFilter === item.value && styles.filterTextActive,
              ]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.filterList}
        />
      </View>

      <FlatList
        data={filteredRecordings}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <EmptyState
            icon="mic-outline"
            title="No recordings found"
            message={searchQuery ? "Try adjusting your search" : "Start tracking your vocal journey"}
            buttonText="Add Recording"
            onButtonPress={() => {}}
          />
        }
      />

      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast({ ...toast, visible: false })}
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
  },
  title: {
    fontFamily: 'Outfit_700Bold',
    fontSize: 32,
    color: '#1f2937',
  },
  subtitle: {
    fontFamily: 'Outfit_400Regular',
    fontSize: 16,
    color: '#6b7280',
    marginTop: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'Outfit_400Regular',
    fontSize: 16,
    color: '#1f2937',
  },
  filterContainer: {
    marginBottom: 8,
  },
  filterList: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  filterChipActive: {
    backgroundColor: '#818cf8',
    borderColor: '#818cf8',
  },
  filterText: {
    fontFamily: 'Outfit_600SemiBold',
    fontSize: 14,
    color: '#6b7280',
  },
  filterTextActive: {
    color: '#fff',
  },
  listContent: {
    paddingBottom: 100,
  },
});