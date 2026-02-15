import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { NeobrutalismCard } from './NeobrutalismCard';

interface Props {
  score: number;
}

export const FatigueScore: React.FC<Props> = ({ score }) => {
  const scale = useSharedValue(1);
  
  React.useEffect(() => {
    scale.value = withSpring(1.1, { damping: 10 }, () => {
      scale.value = withSpring(1);
    });
  }, [score]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const getColor = () => {
    if (score < 30) return '#4ECDC4';
    if (score < 60) return '#FFE66D';
    return '#FF6B6B';
  };

  return (
    <NeobrutalismCard style={styles.container}>
      <Text style={styles.label}>DAILY FATIGUE RISK</Text>
      <Animated.View style={[styles.scoreCircle, { backgroundColor: getColor() }, animatedStyle]}>
        <Text style={styles.scoreText}>{score}</Text>
      </Animated.View>
      <Text style={styles.subtext}>
        {score < 30 ? 'Low Risk - Voice is healthy' : 
         score < 60 ? 'Moderate - Monitor closely' : 
         'High Risk - Rest recommended'}
      </Text>
    </NeobrutalismCard>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  scoreCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: 'black',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  scoreText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'black',
  },
  subtext: {
    fontSize: 12,
    textAlign: 'center',
    fontWeight: '600',
  },
});