import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { signOut } from '../services/api';
import { getUser } from '../utils/storage';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../utils/theme';

const { width } = Dimensions.get('window');

function StatBadge({ label, value, color, icon }) {
  return (
    <View style={styles.statBadge}>
      <Ionicons name={icon} size={22} color={color} />
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function MenuItem({ icon, label, sublabel, onPress, danger }) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.75}>
      <View style={[styles.menuIcon, { backgroundColor: danger ? '#fdedec' : COLORS.surfaceGreen }]}>
        <Ionicons name={icon} size={20} color={danger ? COLORS.error : COLORS.primary} />
      </View>
      <View style={styles.menuText}>
        <Text style={[styles.menuLabel, danger && { color: COLORS.error }]}>{label}</Text>
        {sublabel && <Text style={styles.menuSublabel}>{sublabel}</Text>}
      </View>
      <Ionicons name="chevron-forward" size={16} color={COLORS.textLight} />
    </TouchableOpacity>
  );
}

export default function ProfileScreen({ navigation, route }) {
  const { user: routeUser } = route.params || {};
  const insets = useSafeAreaInsets();
  const [user, setUser] = useState(routeUser);
  const [avatarUri, setAvatarUri] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const stored = await getUser();
    if (stored) setUser(stored);
  };

  const pickAvatar = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return;
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!res.canceled && res.assets[0]) {
      setAvatarUri(res.assets[0].uri);
    }
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          navigation.replace('Login');
        },
      },
    ]);
  };

  const displayName = user?.fullName || 'Farmer';
  const email = user?.email || 'user@example.com';
  const totalScans = user?.totalScans ?? 47;
  const gradeBreakdown = user?.gradeBreakdown ?? { A: 22, B: 15, C: 7, Reject: 3 };
  const joinedDate = user?.joinedDate
    ? new Date(user.joinedDate).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : 'January 2024';

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero header */}
        <LinearGradient
          colors={[COLORS.primaryDark, COLORS.primary, COLORS.primaryLight]}
          style={styles.heroSection}
        >
          <View style={[styles.leafCircle, styles.lc1]} />
          <View style={[styles.leafCircle, styles.lc2]} />

          {/* Avatar */}
          <TouchableOpacity style={styles.avatarWrap} onPress={pickAvatar} activeOpacity={0.85}>
            {avatarUri ? (
              <Image source={{ uri: avatarUri }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarInitials}>
                  {displayName
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .toUpperCase()
                    .slice(0, 2)}
                </Text>
              </View>
            )}
            <View style={styles.avatarEditBtn}>
              <Ionicons name="camera" size={13} color={COLORS.white} />
            </View>
          </TouchableOpacity>

          <Text style={styles.userName}>{displayName}</Text>
          <Text style={styles.userEmail}>{email}</Text>

          <View style={styles.joinedRow}>
            <Ionicons name="calendar-outline" size={13} color="rgba(255,255,255,0.6)" />
            <Text style={styles.joinedText}>Member since {joinedDate}</Text>
          </View>
        </LinearGradient>

        {/* Stats */}
        <View style={styles.statsCard}>
          <StatBadge
            label="Total Scans"
            value={totalScans}
            color={COLORS.primary}
            icon="scan-outline"
          />
          <View style={styles.statDivider} />
          <StatBadge
            label="Grade A"
            value={gradeBreakdown.A}
            color={COLORS.success}
            icon="ribbon-outline"
          />
          <View style={styles.statDivider} />
          <StatBadge
            label="Grade B"
            value={gradeBreakdown.B}
            color="#2980b9"
            icon="star-half-outline"
          />
          <View style={styles.statDivider} />
          <StatBadge
            label="Reject"
            value={gradeBreakdown.Reject}
            color={COLORS.error}
            icon="close-circle-outline"
          />
        </View>

        {/* Grade breakdown bar */}
        <View style={styles.breakdownCard}>
          <Text style={styles.cardTitle}>Grade Distribution</Text>
          <View style={styles.breakdownBar}>
            {totalScans > 0 && (
              <>
                <View
                  style={[
                    styles.breakdownSegment,
                    { flex: gradeBreakdown.A / totalScans, backgroundColor: COLORS.success },
                  ]}
                />
                <View
                  style={[
                    styles.breakdownSegment,
                    { flex: gradeBreakdown.B / totalScans, backgroundColor: '#2980b9' },
                  ]}
                />
                <View
                  style={[
                    styles.breakdownSegment,
                    { flex: gradeBreakdown.C / totalScans, backgroundColor: COLORS.warning },
                  ]}
                />
                <View
                  style={[
                    styles.breakdownSegment,
                    { flex: gradeBreakdown.Reject / totalScans, backgroundColor: COLORS.error },
                  ]}
                />
              </>
            )}
          </View>
          <View style={styles.breakdownLegend}>
            {[
              { color: COLORS.success, label: `A (${gradeBreakdown.A})` },
              { color: '#2980b9', label: `B (${gradeBreakdown.B})` },
              { color: COLORS.warning, label: `C (${gradeBreakdown.C})` },
              { color: COLORS.error, label: `Rej (${gradeBreakdown.Reject})` },
            ].map((l) => (
              <View key={l.label} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: l.color }]} />
                <Text style={styles.legendLabel}>{l.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Account settings */}
        <View style={styles.menuCard}>
          <Text style={styles.cardTitle}>Account</Text>
          <MenuItem
            icon="person-circle-outline"
            label="Edit Profile"
            sublabel="Update your name and details"
            onPress={() => Alert.alert('Coming Soon', 'Profile editing will be available soon.')}
          />
          <MenuItem
            icon="notifications-outline"
            label="Notifications"
            sublabel="Manage alerts and reminders"
            onPress={() => Alert.alert('Coming Soon', 'Notification settings coming soon.')}
          />
          <MenuItem
            icon="cloud-upload-outline"
            label="Sync Data"
            sublabel="Backup scans to cloud"
            onPress={() => Alert.alert('Coming Soon', 'Cloud sync coming soon.')}
          />
        </View>

        {/* App settings */}
        <View style={styles.menuCard}>
          <Text style={styles.cardTitle}>App</Text>
          <MenuItem
            icon="information-circle-outline"
            label="About MaizeGrader"
            sublabel="Version 1.0.0"
            onPress={() =>
              Alert.alert(
                'MaizeGrader',
                'AI-powered maize grain grading and classification system.\n\nVersion 1.0.0\n\nPowered by deep learning and computer vision.',
              )
            }
          />
          <MenuItem
            icon="help-circle-outline"
            label="Help & Support"
            sublabel="Get assistance"
            onPress={() => Alert.alert('Support', 'Contact: support@maizegrader.com')}
          />
          <MenuItem
            icon="log-out-outline"
            label="Sign Out"
            danger
            onPress={handleLogout}
          />
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { flex: 1 },
  scrollContent: {},
  heroSection: {
    alignItems: 'center',
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xxl,
    overflow: 'hidden',
  },
  leafCircle: { position: 'absolute', borderRadius: 9999, backgroundColor: 'rgba(255,255,255,0.06)' },
  lc1: { width: 200, height: 200, top: -70, right: -40 },
  lc2: { width: 150, height: 150, bottom: -40, left: -30 },
  avatarWrap: { marginBottom: SPACING.md, position: 'relative' },
  avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: COLORS.white },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  avatarInitials: { fontSize: FONTS.sizes.xxl, fontWeight: FONTS.weights.bold, color: COLORS.white },
  avatarEditBtn: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  userName: { fontSize: FONTS.sizes.xxl, fontWeight: FONTS.weights.bold, color: COLORS.white, marginBottom: 4 },
  userEmail: { fontSize: FONTS.sizes.sm, color: 'rgba(255,255,255,0.75)', marginBottom: 8 },
  joinedRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  joinedText: { fontSize: FONTS.sizes.xs, color: 'rgba(255,255,255,0.6)' },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.lg,
    marginTop: -24,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    ...SHADOW.large,
  },
  statBadge: { flex: 1, alignItems: 'center', gap: 4 },
  statDivider: { width: 1, backgroundColor: COLORS.border },
  statValue: { fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.bold },
  statLabel: { fontSize: FONTS.sizes.xs, color: COLORS.textLight, textAlign: 'center' },
  breakdownCard: {
    backgroundColor: COLORS.surface,
    margin: SPACING.lg,
    marginBottom: 0,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOW.small,
  },
  cardTitle: { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.bold, color: COLORS.text, marginBottom: SPACING.md },
  breakdownBar: {
    height: 12,
    borderRadius: RADIUS.full,
    flexDirection: 'row',
    overflow: 'hidden',
    backgroundColor: COLORS.border,
    marginBottom: SPACING.sm,
  },
  breakdownSegment: { height: '100%' },
  breakdownLegend: { flexDirection: 'row', gap: SPACING.md, flexWrap: 'wrap' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary },
  menuCard: {
    backgroundColor: COLORS.surface,
    margin: SPACING.lg,
    marginBottom: 0,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOW.small,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  menuIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuText: { flex: 1 },
  menuLabel: { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.medium, color: COLORS.text },
  menuSublabel: { fontSize: FONTS.sizes.xs, color: COLORS.textLight, marginTop: 1 },
});
