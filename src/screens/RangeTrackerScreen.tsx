import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { ClayCard } from '../components/ClayCard';
import { useRecordings } from '../hooks/useRecordings';

const { width } = Dimensions.get('window');
const BAR_WIDTH = 24;

export default function RangeTrackerScreen() {
  const { recordings } = useRecordings();

  const rangeData = useMemo(() => {
    const active = recordings
      .filter(r => !r.isArchived && r.pitchHigh > 0)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-10);
    
    const maxPitch = Math.max(...active.map(r => r.pitchHigh), 880);
    const minPitch = Math.min(...active.map(r => r.pitchLow), 65);
    
    return active.map(r => ({
      ...r,
      lowPercent: ((r.pitchLow - minPitch) / (maxPitch - minPitch)) * 100,
      highPercent: ((r.pitchHigh - minPitch) / (maxPitch - minPitch)) * 100,
    }));
  }, [recordings]);

  const stats = useMemo(() => {
    if (rangeData.length === 0) return null;
    const currentRange = rangeData[rangeData.length - 1];
    const firstRange = rangeData[0];
    const expansion = currentRange.pitchHigh - firstRange.pitchHigh;
    return {
      currentHigh: currentRange.pitchHigh,
      currentLow: currentRange.pitchLow,
      expansion: expansion > 0 ? `+${expansion}Hz` : `${expansion}Hz`,
      totalRange: currentRange.pitchHigh - currentRange.pitchLow,
    };
  }, [rangeData]);

  return (
    <LinearGradient
      colors={['#dbeafe', '#eef2ff', '#f3e8ff']}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Vocal Range</Text>
          <Text style={styles.subtitle}>Track your expansion over time</Text>
        </View>

        {stats && (
          <Animated.View entering={FadeInUp.delay(100)} style={styles.statsGrid}>
            <ClayCard style={styles.statCard}>
              <Text style={styles.statLabel}>Highest Note</Text>
              <Text style={styles.statValue}>{stats.currentHigh}Hz</Text>
            </ClayCard>
            <ClayCard style={styles.statCard}>
              <Text style={styles.statLabel}>Range Width</Text>
              <Text style={styles.statValue}>{stats.totalRange}Hz</Text>
            </ClayCard>
            <ClayCard style={styles.statCard}>
              <Text style={styles.statLabel}>Expansion</Text>
              <Text style={[styles.statValue, { color: stats.expansion.startsWith('+') ? '#10b981' : '#6b7280' }]}>
                {stats.expansion}
              </Text>
            </ClayCard>
          </Animated.View>
        )}

        <Animated.View entering={FadeInUp.delay(200)}>
          <ClayCard style={styles.chartCard}>
            <Text style={styles.chartTitle}>Pitch Range History</Text>
            <View style={styles.chartContainer}>
              {rangeData.length === 0 ? (
                <Text style={styles.noData}>No range data available</Text>
              ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.chart}>
                    {rangeData.map((item, index) => (
                      <View key={item.id} style={styles.barContainer}>
                        <View style={styles.barWrapper}>
                          <View style={styles.rangeBar}>
                            <View 
                              style={[
                                styles.rangeFill, 
                                { 
                                  bottom: `${item.lowPercent}%`, 
                                  height: `${item.highPercent - item.lowPercent}%`,
                                  backgroundColor: index === rangeData.length - 1 ? '#818cf8' : '#c7d2fe'
                                }
                              ]} 
                            />
                          </View>
                        </View>
                        <Text style={styles.barLabel}>
                          {new Date(item.date).getDate()}/{new Date(item.date).getMonth() + 1}
                        </Text>
                      </View>
                    ))}
                  </View>
                </ScrollView>
              )}
            </View>
            <View style={styles.legend}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#c7d2fe' }]} />
                <Text style={styles.legendText}>Past</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#818cf8' }]} />
                <Text style={styles.legendText}>Current</Text>
              </View>
            </View>
          </ClayCard>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(300)}>
          <ClayCard style={styles.tipsCard}>
            <Text style={styles.tipsTitle}>Range Building Tips</Text>
            <View style={styles.tipItem}>
              <Text style={styles.tipNumber}>1</Text>
              <Text style={styles.tipText}>Practice sirens daily to smooth register breaks</Text>
            </View>
            <View style={styles.tipItem}>
              <Text style={styles.tipNumber}>2</Text>
              <Text style={styles.tipText}>Use SOVT exercises (straw phonation) for high notes</Text>
            </View>
            <View style={styles.tipItem}>
              <Text style={styles.tipNumber}>3</Text>
              <Text style={styles.tipText}>Track consistency, not just maximum range</Text>
            </View>
          </ClayCard>
        </Animated.View>
      </ScrollView>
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
  header: {
    paddingTop: 60,
    marginBottom: 24,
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
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
  },
  statLabel: {
    fontFamily: 'Outfit_400Regular',
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  statValue: {
    fontFamily: 'Outfit_700Bold',
    fontSize: 20,
    color: '#1f2937',
  },
  chartCard: {
    padding: 20,
    marginBottom: 16,
  },
  chartTitle: {
    fontFamily: 'Outfit_700Bold',
    fontSize: 18,
    color: '#1f2937',
    marginBottom: 20,
  },
  chartContainer: {
    height: 200,
  },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 180,
    paddingHorizontal: 8,
  },
  barContainer: {
    alignItems: 'center',
    marginHorizontal: 8,
    width: BAR_WIDTH,
  },
  barWrapper: {
    height: 150,
    justifyContent: 'flex-end',
  },
  rangeBar: {
    width: BAR_WIDTH,
    height: 150,
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  rangeFill: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderRadius: 12,
  },
  barLabel: {
    fontFamily: 'Outfit_400Regular',
    fontSize: 10,
    color: '#6b7280',
    marginTop: 8,
  },
  noData: {
    fontFamily: 'Outfit_400Regular',
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 80,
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
  },
  legendText: {
    fontFamily: 'Outfit_400Regular',
    fontSize: 14,
    color: '#6b7280',
  },
  tipsCard: {
    padding: 20,
  },
  tipsTitle: {
    fontFamily: 'Outfit_700Bold',
    fontSize: 18,
    color: '#1f2937',
    marginBottom: 16,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 12,
  },
  tipNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#818cf8',
    color: '#fff',
    textAlign: 'center',
    lineHeight: 24,
    fontFamily: 'Outfit_700Bold',
    fontSize: 12,
  },
  tipText: {
    flex: 1,
    fontFamily: 'Outfit_400Regular',
    fontSize: 14,
    color: '#4b5563',
    lineHeight: 20,
  },
});