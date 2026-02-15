import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { NeobrutalismCard } from '../components/NeobrutalismCard';
import { getRecordings } from '../utils/storage';
import { Recording } from '../types';
import { predictRangeExpansion } from '../api/ai';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';

export const RangeScreen: React.FC = () => {
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [prediction, setPrediction] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const data = await getRecordings();
    setRecordings(data);
    const pred = await predictRangeExpansion(data);
    setPrediction(pred);
    setLoading(false);
  };

  const getRangeData = () => {
    return recordings
      .filter(r => r.pitchRange)
      .map(r => ({
        date: new Date(r.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        lowest: r.pitchRange?.lowest || 0,
        highest: r.pitchRange?.highest || 0,
      }))
      .reverse();
  };

  const rangeData = getRangeData();
  const maxFreq = Math.max(...rangeData.map(d => d.highest), 600);

  const Bar = ({ value, color }: { value: number; color: string }) => {
    const height = useSharedValue(0);
    
    React.useEffect(() => {
      height.value = withTiming((value / maxFreq) * 200, { duration: 1000 });
    }, [value]);

    const animatedStyle = useAnimatedStyle(() => ({
      height: height.value,
    }));

    return (
      <View style={styles.barContainer}>
        <Animated.View style={[styles.bar, { backgroundColor: color }, animatedStyle]} />
      </View>
    );
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Vocal Range Tracker</Text>
      
      <NeobrutalismCard style={styles.chartCard}>
        <Text style={styles.chartTitle}>Range Progression</Text>
        <View style={styles.chartContainer}>
          {rangeData.length === 0 ? (
            <Text style={styles.noData}>No range data available yet</Text>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.barsContainer}>
                {rangeData.map((data, index) => (
                  <View key={index} style={styles.dateGroup}>
                    <View style={styles.rangeBar}>
                      <Bar value={data.highest} color="#FF6B6B" />
                      <View style={styles.rangeSpacer} />
                      <Bar value={data.lowest} color="#4ECDC4" />
                    </View>
                    <Text style={styles.dateLabel}>{data.date}</Text>
                  </View>
                ))}
              </View>
            </ScrollView>
          )}
        </View>
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#FF6B6B' }]} />
            <Text style={styles.legendText}>Highest Note</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#4ECDC4' }]} />
            <Text style={styles.legendText}>Lowest Note</Text>
          </View>
        </View>
      </NeobrutalismCard>

      <NeobrutalismCard style={styles.statsCard}>
        <Text style={styles.cardTitle}>Current Statistics</Text>
        <View style={styles.statRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>
              {rangeData.length > 0 
                ? Math.min(...rangeData.map(d => Math.round(d.lowest))) 
                : 0}Hz
            </Text>
            <Text style={styles.statLabel}>Lowest Note</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>
              {rangeData.length > 0 
                ? Math.max(...rangeData.map(d => Math.round(d.highest))) 
                : 0}Hz
            </Text>
            <Text style={styles.statLabel}>Highest Note</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>
              {rangeData.length > 0 
                ? Math.round((Math.max(...rangeData.map(d => d.highest)) - 
                   Math.min(...rangeData.map(d => d.lowest))) / 10) 
                : 0}
            </Text>
            <Text style={styles.statLabel}>Range (st)</Text>
          </View>
        </View>
      </NeobrutalismCard>

      {prediction && (
        <NeobrutalismCard style={styles.predictionCard}>
          <Text style={styles.cardTitle}>AI Prediction</Text>
          <Text style={styles.predictionText}>
            Based on your progress, you could reach {Math.round(prediction.predictedHighest)}Hz 
            in approximately {prediction.timeline}.
          </Text>
          <View style={styles.confidenceBar}>
            <View style={[styles.confidenceFill, { width: `${prediction.confidence * 100}%` }]} />
          </View>
          <Text style={styles.confidenceText}>
            Confidence: {Math.round(prediction.confidence * 100)}%
          </Text>
        </NeobrutalismCard>
      )}

      <View style={styles.tipsCard}>
        <Text style={styles.tipsTitle}>Range Expansion Tips</Text>
        <View style={styles.tipItem}>
          <Text style={styles.tipBullet}>•</Text>
          <Text style={styles.tipText}>Practice sirens daily to smooth out vocal breaks</Text>
        </View>
        <View style={styles.tipItem}>
          <Text style={styles.tipBullet}>•</Text>
          <Text style={styles.tipText}>Use straw phonation to reduce vocal fold impact</Text>
        </View>
        <View style={styles.tipItem}>
          <Text style={styles.tipBullet}>•</Text>
          <Text style={styles.tipText}>Stay hydrated - aim for 2-3 liters of water daily</Text>
        </View>
      </View>
    </ScrollView>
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
  chartCard: {
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    textTransform: 'uppercase',
  },
  chartContainer: {
    height: 250,
    justifyContent: 'center',
  },
  noData: {
    textAlign: 'center',
    color: '#666',
    fontSize: 16,
  },
  barsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 200,
    paddingHorizontal: 8,
  },
  dateGroup: {
    alignItems: 'center',
    marginHorizontal: 8,
    width: 60,
  },
  rangeBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 200,
    gap: 4,
  },
  barContainer: {
    alignItems: 'center',
    width: 20,
  },
  bar: {
    width: 20,
    borderWidth: 2,
    borderColor: 'black',
    borderRadius: 4,
  },
  rangeSpacer: {
    height: 10,
  },
  dateLabel: {
    fontSize: 10,
    marginTop: 8,
    transform: [{ rotate: '-45deg' }],
    width: 60,
    textAlign: 'center',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
    marginTop: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: 'black',
  },
  legendText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statsCard: {
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 16,
    textTransform: 'uppercase',
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stat: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    textTransform: 'uppercase',
  },
  predictionCard: {
    marginBottom: 16,
    backgroundColor: '#FFE66D',
  },
  predictionText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  confidenceBar: {
    height: 20,
    backgroundColor: 'white',
    borderWidth: 3,
    borderColor: 'black',
    borderRadius: 10,
    overflow: 'hidden',
  },
  confidenceFill: {
    height: '100%',
    backgroundColor: '#FF6B6B',
  },
  confidenceText: {
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 8,
    textAlign: 'right',
  },
  tipsCard: {
    backgroundColor: 'white',
    borderWidth: 4,
    borderColor: 'black',
    padding: 16,
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 8, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 8,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  tipItem: {
    flexDirection: 'row',
    marginBottom: 8,
    gap: 8,
  },
  tipBullet: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
});