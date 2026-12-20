import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// 1. UPDATED IMPORTS
// For Bare React Native CLI:
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';

// (If you are still using Expo, use these instead:
// import { LinearGradient } from 'expo-linear-gradient';
// import { Icon } from '@expo/vector-icons'; )

const { width } = Dimensions.get('window');

// Theme Colors
const COLORS = {
  primary: '#764ba2',
  primaryDark: '#764ba2',
  secondary: '#f72585',
  bg: '#f4f6f9',
  cardBg: '#ffffff',
  textMain: '#2b2d42',
  textMuted: '#8d99ae',
};

export default function HomeScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('Home');

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}
        <LinearGradient
          colors={[COLORS.primary, COLORS.primaryDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.greeting}>Good Morning, Alex! 👋</Text>
              <Text style={styles.subGreeting}>Grade 10 - Section A</Text>
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity style={styles.iconBtn}>
                <Icon name="notifications-outline" size={22} color="#fff" />
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>3</Text>
                </View>
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn}>
                <Icon name="settings-outline" size={22} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>

        {/* STATS GRID (Overlapping Header) */}
        <View style={styles.statsContainer}>
          <View style={styles.statsGrid}>
            <StatCard icon="checkmark-done-outline" label="Attendance" value="92.5%" color="#4361ee" />
            <StatCard icon="document-text-outline" label="Pending Tasks" value="4 Assignments" color="#fb8500" />
            <StatCard icon="time-outline" label="Next Class" value="Math - 10:30" color="#2a9d8f" />
            <StatCard icon="wallet-outline" label="Fee Balance" value="$450.00" color="#7209b7" />
          </View>
        </View>

        {/* QUICK ACTIONS */}
        <SectionTitle title="Quick Access" action="View All" />
        <View style={styles.actionsGrid}>
          <ActionItem icon="calendar-outline" label="Timetable" color="#4361ee" />
          <ActionItem icon="school-outline" label="Exams" color="#f72585" />
          <ActionItem icon="library-outline" label="Library" color="#4cc9f0" />
          <ActionItem icon="bus-outline" label="Transport" color="#f9c74f" />
          <ActionItem icon="stats-chart-outline" label="Results" color="#2a9d8f" />
          <ActionItem icon="chatbubbles-outline" label="Messages" color="#e63946" />
          <ActionItem icon="laptop-outline" label="E-Learning" color="#7209b7" />
          <ActionItem icon="ellipsis-horizontal-outline" label="More" color="#fb8500" />
        </View>

        {/* RECENT UPDATES */}
        <SectionTitle title="Recent Updates" action="See All" />
        <View style={styles.activityList}>
          <ActivityCard
            icon="megaphone-outline"
            iconBg="#eef2ff"
            iconColor={COLORS.primary}
            title="Annual Sports Day"
            desc="Registration for sports events is now open."
            time="2h ago"
          />
          <ActivityCard
            icon="clipboard-outline"
            iconBg="#ffeef2"
            iconColor={COLORS.secondary}
            title="Physics Assignment"
            desc="New assignment uploaded by Mr. Smith."
            time="5h ago"
          />
          <ActivityCard
            icon="star-outline"
            iconBg="#e8f5e9"
            iconColor="#2a9d8f"
            title="Math Quiz Results"
            desc="You scored 45/50. Great job!"
            time="1d ago"
          />
        </View>

        {/* Spacer for Bottom Nav */}
        <View style={{ height: 90 }} />
      </ScrollView>

      {/* BOTTOM NAVIGATION */}
      <View style={styles.bottomNav}>
        <BottomNavItem
          icon="home"
          label="Home"
          active={activeTab === 'Home'}
          onPress={() => setActiveTab('Home')}
        />
        <BottomNavItem
          icon="calendar"
          label="Schedule"
          active={activeTab === 'Schedule'}
          onPress={() => setActiveTab('Schedule')}
        />
        <BottomNavItem
          icon="chatbubble-ellipses"
          label="Chat"
          active={activeTab === 'Chat'}
          onPress={() => setActiveTab('Chat')}
        />
        <BottomNavItem
          icon="person"
          label="Profile"
          active={activeTab === 'Profile'}
          onPress={() => setActiveTab('Profile')}
        />
      </View>
    </SafeAreaView>
  );
}

// --- SUB COMPONENTS ---

const StatCard = ({ icon, label, value, color }) => (
  <View style={styles.statCard}>
    <View style={[styles.statIcon, { backgroundColor: color }]}>
      <Icon name={icon} size={18} color="#fff" />
    </View>
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={styles.statValue} numberOfLines={1}>{value}</Text>
  </View>
);

const ActionItem = ({ icon, label, color }) => (
  <TouchableOpacity style={styles.actionItem} activeOpacity={0.7}>
    <View style={[styles.actionIcon, { backgroundColor: color }]}>
      <Icon name={icon} size={24} color="#fff" />
    </View>
    <Text style={styles.actionLabel}>{label}</Text>
  </TouchableOpacity>
);

const ActivityCard = ({ icon, iconBg, iconColor, title, desc, time }) => (
  <TouchableOpacity style={styles.activityCard} activeOpacity={0.8}>
    <View style={[styles.activityIcon, { backgroundColor: iconBg }]}>
      <Icon name={icon} size={20} color={iconColor} />
    </View>
    <View style={styles.activityContent}>
      <Text style={styles.activityTitle}>{title}</Text>
      <Text style={styles.activityDesc} numberOfLines={1}>{desc}</Text>
    </View>
    <Text style={styles.activityTime}>{time}</Text>
  </TouchableOpacity>
);

const SectionTitle = ({ title, action }) => (
  <View style={styles.sectionHeader}>
    <Text style={styles.sectionTitle}>{title}</Text>
    <TouchableOpacity>
      <Text style={styles.sectionAction}>{action}</Text>
    </TouchableOpacity>
  </View>
);

const BottomNavItem = ({ icon, label, active, onPress }) => (
  <TouchableOpacity style={styles.navItem} onPress={onPress} activeOpacity={0.7}>
    <Icon
      name={active ? icon : `${icon}-outline`}
      size={24}
      color={active ? COLORS.primary : COLORS.textMuted}
    />
    <Text style={[styles.navLabel, { color: active ? COLORS.primary : COLORS.textMuted }]}>
      {label}
    </Text>
  </TouchableOpacity>
);

// --- STYLES ---

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  scrollContent: {
    paddingBottom: 20,
  },

  // Header
  header: {
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 50,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
  },
  subGreeting: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12, // Note: requires RN 0.71+. If on older version, use marginRight: 12 on iconBtn
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: COLORS.secondary,
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },

  // Stats
  statsContainer: {
    marginTop: -35, // Overlap header
    paddingHorizontal: 20,
    zIndex: 10,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    backgroundColor: COLORS.cardBg,
    padding: 15,
    borderRadius: 16,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textMain,
    marginTop: 4,
  },

  // Sections
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 10,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textMain,
  },
  sectionAction: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '500',
  },

  // Quick Actions
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
  },
  actionItem: {
    width: '25%',
    alignItems: 'center',
    marginBottom: 20,
  },
  actionIcon: {
    width: 50,
    height: 50,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  actionLabel: {
    fontSize: 12,
    color: COLORS.textMain,
    fontWeight: '500',
    textAlign: 'center',
  },

  // Activity List
  activityList: {
    paddingHorizontal: 20,
  },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardBg,
    padding: 15,
    borderRadius: 14,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  activityIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textMain,
    marginBottom: 2,
  },
  activityDesc: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  activityTime: {
    fontSize: 12,
    color: COLORS.textMuted,
  },

  // Bottom Nav
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    paddingBottom: 24, // Extra padding for iOS home indicator
    backgroundColor: COLORS.cardBg,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 10,
  },
  navItem: {
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 15,
    borderRadius: 12,
  },
  navLabel: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 4,
  },
});