import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { ClayCard } from '../components/ClayCard';
import { Toast } from '../components/Toast';
import { useRecordings } from '../hooks/useRecordings';

export default function ProfileScreen() {
  const { recordings, archiveRecording, unarchiveRecording } = useRecordings();
  const [showArchived, setShowArchived] = useState(false);
  const [cloudBackup, setCloudBackup] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' as const });

  const archivedCount = recordings.filter(r => r.isArchived).length;
  const activeCount = recordings.filter(r => !r.isArchived).length;

  const handleBackup = () => {
    setToast({ visible: true, message: 'Backup started to cloud...', type: 'success' });
    setTimeout(() => {
      setToast({ visible: true, message: 'Backup completed!', type: 'success' });
    }, 2000);
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete all recordings. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => setToast({ visible: true, message: 'Data cleared', type: 'success' })
        },
      ]
    );
  };

  const toggleArchiveView = () => {
    setShowArchived(!showArchived);
  };

  return (
    <LinearGradient
      colors={['#dbeafe', '#eef2ff', '#f3e8ff']}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
          <Text style={styles.subtitle}>Manage your vocal data</Text>
        </View>

        <Animated.View entering={FadeInUp.delay(100)}>
          <ClayCard style={styles.profileCard}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={40} color="#818cf8" />
            </View>
            <Text style={styles.name}>Professional Vocalist</Text>
            <Text style={styles.email}>Pro Plan • Member since 2024</Text>
            
            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Text style={styles.statNumber}>{activeCount}</Text>
                <Text style={styles.statLabel}>Active</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.stat}>
                <Text style={styles.statNumber}>{archivedCount}</Text>
                <Text style={styles.statLabel}>Archived</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.stat}>
                <Text style={styles.statNumber}>{Math.floor(activeCount * 0.8)}h</Text>
                <Text style={styles.statLabel}>Practice</Text>
              </View>
            </View>
          </ClayCard>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(200)}>
          <Text style={styles.sectionTitle}>Settings</Text>
          
          <ClayCard style={styles.settingsCard}>
            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <Ionicons name="cloud-upload" size={22} color="#818cf8" />
                <Text style={styles.settingText}>Cloud Backup</Text>
              </View>
              <Switch
                value={cloudBackup}
                onValueChange={setCloudBackup}
                trackColor={{ false: '#e5e7eb', true: '#818cf8' }}
                thumbColor="#fff"
              />
            </View>
            
            <View style={styles.divider} />
            
            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <Ionicons name="notifications" size={22} color="#818cf8" />
                <Text style={styles.settingText}>Daily Reminders</Text>
              </View>
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{ false: '#e5e7eb', true: '#818cf8' }}
                thumbColor="#fff"
              />
            </View>
            
            <View style={styles.divider} />
            
            <TouchableOpacity style={styles.settingItem} onPress={toggleArchiveView}>
              <View style={styles.settingLeft}>
                <Ionicons name="archive" size={22} color="#818cf8" />
                <Text style={styles.settingText}>View Archived</Text>
              </View>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{archivedCount}</Text>
              </View>
            </TouchableOpacity>
          </ClayCard>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(300)}>
          <Text style={styles.sectionTitle}>Data Management</Text>
          
          <ClayCard style={styles.actionCard}>
            <TouchableOpacity style={styles.actionButton} onPress={handleBackup}>
              <View style={styles.actionLeft}>
                <Ionicons name="sync" size={22} color="#10b981" />
                <Text style={styles.actionText}>Backup Now</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
            </TouchableOpacity>
            
            <View style={styles.divider} />
            
            <TouchableOpacity style={styles.actionButton} onPress={handleClearData}>
              <View style={styles.actionLeft}>
                <Ionicons name="trash" size={22} color="#ef4444" />
                <Text style={[styles.actionText, { color: '#ef4444' }]}>Clear All Data</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
            </TouchableOpacity>
          </ClayCard>
        </Animated.View>

        <Text style={styles.version}>VocalVault Pro v1.0.0</Text>
      </ScrollView>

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
  profileCard: {
    alignItems: 'center',
    padding: 24,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#eef2ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  name: {
    fontFamily: 'Outfit_700Bold',
    fontSize: 24,
    color: '#1f2937',
  },
  email: {
    fontFamily: 'Outfit_400Regular',
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontFamily: 'Outfit_700Bold',
    fontSize: 24,
    color: '#1f2937',
  },
  statLabel: {
    fontFamily: 'Outfit_400Regular',
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#e5e7eb',
  },
  sectionTitle: {
    fontFamily: 'Outfit_700Bold',
    fontSize: 18,
    color: '#1f2937',
    marginTop: 24,
    marginBottom: 12,
  },
  settingsCard: {
    padding: 8,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingText: {
    fontFamily: 'Outfit_600SemiBold',
    fontSize: 16,
    color: '#374151',
  },
  divider: {
    height: 1,
    backgroundColor: '#f3f4f6',
    marginHorizontal: 16,
  },
  badge: {
    backgroundColor: '#818cf8',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    fontFamily: 'Outfit_600SemiBold',
    fontSize: 12,
    color: '#fff',
  },
  actionCard: {
    padding: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  actionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionText: {
    fontFamily: 'Outfit_600SemiBold',
    fontSize: 16,
    color: '#374151',
  },
  version: {
    fontFamily: 'Outfit_400Regular',
    fontSize: 12,
    color: '#9ca3af',
    textAlign: 'center',
    marginTop: 32,
    marginBottom: 16,
  },
});