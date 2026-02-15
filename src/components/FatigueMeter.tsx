import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

interface FatigueMeterProps {
  score: number;
  size?: number;
}

export const FatigueMeter: React.FC<FatigueMeterProps> = ({ score, size = 120 }) => {
  const getColor = (value: number) => {
    if (value < 30) return '#10b981';
    if (value < 60) return '#f59e0b';
    return '#ef4444';
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      width: withSpring(`${score}%`, { damping: 20 }),
    };
  });

  const getRiskText = (value: number) => {
    if (value < 30) return 'Low Risk';
    if (value < 60) return 'Moderate';
    return 'High Risk';
  };

  return (
    <View style={[styles.container, { width: size, height: size * 0.6 }]}>
      <View style={styles.header}>
        <Text style={styles.label}>Fatigue Risk</Text>
        <Text style={[styles.score, { color: getColor(score) }]}>{score}%</Text>
      </View>
      <View style={styles.barBackground}>
        <Animated.View
          style={[
            styles.barFill,
            { backgroundColor: getColor(score) },
            animatedStyle,
          ]}
        />
      </View>
      <Text style={[styles.riskText, { color: getColor(score) }]}>
        {getRiskText(score)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontFamily: 'Outfit_600SemiBold',
    fontSize: 14,
    color: '#6b7280',
  },
  score: {
    fontFamily: 'Outfit_700Bold',
    fontSize: 24,
  },
  barBackground: {
    height: 12,
    backgroundColor: '#e5e7eb',
    borderRadius: 6,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 6,
  },
  riskText: {
    fontFamily: 'Outfit_600SemiBold',
    fontSize: 12,
    marginTop: 8,
    textAlign: 'right',
  },
});