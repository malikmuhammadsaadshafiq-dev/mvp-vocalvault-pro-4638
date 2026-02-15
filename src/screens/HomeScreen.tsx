import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { FatigueScore } from '../components/FatigueScore';
import { NeobrutalismCard } from '../components/NeobrutalismCard';
import { getRecordings, Recording } from '../utils/storage';
import { analyzeVocalHealth } from '../api/ai';
import { Ionicons } from '@expo/vector-icons';

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation();
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [loading, setLoading] = useState(false);
  const [fatigueScore, setFatigueScore] = useState(0);
  const [aiInsight, setAiInsight] = useState('');

  const loadData = async () => {
    setLoading(true);
    const data = await getRecordings();
    setRecordings(data);
    
    const today = new Date().toISOString().split('T')[0];
    const todayRecordings = data.filter(r => r.date.startsWith(today));
    const avgFatigue = todayRecordings.length > 0 
      ? todayRecordings.reduce((acc, r) => acc + (r.fatigueScore || 0), 0) / todayRecordings.length 
      : 0;
    setFatigueScore(Math.round(avgFatigue));

    const analysis = await analyzeVocalHealth(data.slice(0, 7));
    setAiInsight(analysis.recommendation);
    
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const recentRecordings = recordings.slice(0, 3);

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={loadData} tintColor="#FF6B6B" />}
    >
      <View style={styles.header}>
        <Text style={styles.title}>VocalVault Pro</Text>
        <Text style={styles.subtitle}>Voice Health Command Center</Text>
      </View>

      <FatigueScore score={fatigueScore} />

      <NeobrutalismCard style={styles.aiCard}>
        <View style={styles.aiHeader}>
          <Ionicons name="sparkles" size={24} color="#FF6B6B" />
          <Text style={styles.aiTitle}>AI INSIGHT</Text>
        </View>
        <Text style={styles.aiText}>{aiInsight || 'Analyzing your vocal patterns...'}</Text>
      </NeobrutalismCard>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        <TouchableOpacity onPress={() => navigation.navigate('History' as never)}>
          <Text style={styles.seeAll}>See All</Text>
        </TouchableOpacity>
      </View>

      {recentRecordings.length === 0 ? (
        <NeobrutalismCard style={styles.emptyCard}>
          <Ionicons name="mic-outline" size={48} color="black" style={styles.emptyIcon} />
          <Text style={styles.emptyText}>No recordings yet</Text>
          <TouchableOpacity 
            style={styles.button}
            onPress={() => navigation.navigate('Record' as never)}
          >
            <Text style={styles.buttonText}>Record First Exercise</Text>
          </TouchableOpacity>
        </NeobrutalismCard>
      ) : (
        recentRecordings.map((recording) => (
          <TouchableOpacity 
            key={recording.id}
            onPress={() => navigation.navigate('RecordingDetail' as never, { id: recording.id } as never)}
          >
            <NeobrutalismCard style={styles.recordingCard}>
              <View style={styles.recordingHeader}>
                <Text style={styles.recordingTitle}>{recording.title}</Text>
                <View style={[styles.badge, { backgroundColor: getCategoryColor(recording.category) }]}>
                  <Text style={styles.badgeText}>{recording.category}</Text>
                </View>
              </View>
              <Text style={styles.recordingMeta}>
                {new Date(recording.date).toLocaleDateString()} • {formatDuration(recording.duration)}
              </Text>
              {recording.fatigueScore && (
                <View style={styles.fatigueBar}>
                  <View style={[styles.fatigueFill, { width: `${recording.fatigueScore}%`, backgroundColor: getFatigueColor(recording.fatigueScore) }]} />
                </View>
              )}
            </NeobrutalismCard>
          </TouchableOpacity>
        ))
      )}

      <View style={styles.statsGrid}>
        <NeobrutalismCard style={styles.statCard}>
          <Text style={styles.statNumber}>{recordings.length}</Text>
          <Text style={styles.statLabel}>Total Sessions</Text>
        </NeobrutalismCard>
        <NeobrutalismCard style={styles.statCard}>
          <Text style={styles.statNumber}>
            {Math.round(recordings.reduce((acc, r) => acc + r.duration, 0) / 60)}m
          </Text>
          <Text style={styles.statLabel}>Total Time</Text>
        </NeobrutalismCard>
      </View>
    </ScrollView>
  );
};

const getCategoryColor = (cat: string) => {
  switch(cat) {
    case 'warm-up': return '#FFE66D';
    case 'exercise': return '#4ECDC4';
    case 'performance': return '#FF6B6B';
    case 'cool-down': return '#95E1D3';
    default: return '#FFF';
  }
};

const getFatigueColor = (score: number) => {
  if (score < 30) return '#4ECDC4';
  if (score < 60) return '#FFE66D';
  return '#FF6B6B';
};

const formatDuration = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFEF0',
    padding: 16,
  },
  header: {
    marginBottom: 24,
    marginTop: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  aiCard: {
    marginBottom: 16,
    backgroundColor: '#FFF',
  },
  aiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  aiTitle: {
    fontWeight: 'bold',
    fontSize: 14,
  },
  aiText: {
    fontSize: 14,
    lineHeight: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  seeAll: {
    color: '#FF6B6B',
    fontWeight: 'bold',
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyIcon: {
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    marginBottom: 16,
    fontWeight: '600',
  },
  button: {
    backgroundColor: '#FF6B6B',
    borderWidth: 4,
    borderColor: 'black',
    paddingHorizontal: 24,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  buttonText: {
    color: 'black',
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  recordingCard: {
    marginBottom: 12,
  },
  recordingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  recordingTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
  },
  badge: {
    borderWidth: 2,
    borderColor: 'black',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  recordingMeta: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  fatigueBar: {
    height: 8,
    backgroundColor: '#E0E0E0',
    borderWidth: 2,
    borderColor: 'black',
    borderRadius: 4,
    overflow: 'hidden',
  },
  fatigueFill: {
    height: '100%',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
    marginBottom: 32,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    textTransform: 'uppercase',
    marginTop: 4,
  },
});