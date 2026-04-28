import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getHistory } from '../services/api';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../utils/theme';

const { width } = Dimensions.get('window');
const CHART_H = 140;
const BAR_W = 28;

function BarChart({ data }) {
  const maxVal = Math.max(...data.map((d) => d.total), 1);
  return (
    <View style={chart.container}>
      {data.map((item, i) => (
        <View key={i} style={chart.col}>
          <View style={chart.barArea}>
            {/* Grade A segment */}
            <View
              style={[
                chart.segment,
                {
                  height: (item.gradeA / maxVal) * CHART_H,
                  backgroundColor: COLORS.success,
                },
              ]}
            />
            <View
              style={[
                chart.segment,
                { height: (item.gradeB / maxVal) * CHART_H, backgroundColor: '#2980b9' },
              ]}
            />
            <View
              style={[
                chart.segment,
                { height: (item.gradeC / maxVal) * CHART_H, backgroundColor: COLORS.warning },
              ]}
            />
            <View
              style={[
                chart.segment,
                { height: (item.reject / maxVal) * CHART_H, backgroundColor: COLORS.error },
              ]}
            />
          </View>
          <Text style={chart.label}>{item.month}</Text>
          <Text style={chart.val}>{item.total}</Text>
        </View>
      ))}
    </View>
  );
}

const chart = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', height: CHART_H + 36 },
  col: { alignItems: 'center', gap: 3 },
  barArea: {
    width: BAR_W,
    height: CHART_H,
    flexDirection: 'column-reverse',
    alignItems: 'center',
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: COLORS.border,
  },
  segment: { width: BAR_W },
  label: { fontSize: 11, color: COLORS.textLight, fontWeight: '500' },
  val: { fontSize: 10, color: COLORS.textSecondary },
});

function HistoryItem({ item }) {
  const gradeColors = {
    'Grade A': { bg: '#e8f8f0', text: '#27ae60', border: '#a3e4b8' },
    'Grade B': { bg: '#eaf4fb', text: '#2980b9', border: '#aed6f1' },
    'Grade C': { bg: '#fef5e7', text: '#e67e22', border: '#f8c471' },
    Reject: { bg: '#fdedec', text: '#c0392b', border: '#f1948a' },
  };
  const c = gradeColors[item.grade] || gradeColors['Grade C'];

  return (
    <View style={styles.histItem}>
      <View style={[styles.histGradeDot, { backgroundColor: c.text }]} />
      <View style={styles.histInfo}>
        <Text style={styles.histGrade}>{item.grade}</Text>
        <Text style={styles.histDate}>
          {new Date(item.timestamp).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>
      </View>
      <View style={styles.histRight}>
        <View style={[styles.histBadge, { backgroundColor: c.bg, borderColor: c.border }]}>
          <Text style={[styles.histBadgeText, { color: c.text }]}>{item.confidence}%</Text>
        </View>
        <Text style={styles.histMoisture}>💧 {item.moisture}%</Text>
      </View>
    </View>
  );
}

export default function HistoryScreen({ route }) {
  const { user } = route.params || {};
  const insets = useSafeAreaInsets();
  const [history, setHistory] = useState([]);
  const [monthlySummary, setMonthlySummary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  const filters = ['All', 'Grade A', 'Grade B', 'Grade C', 'Reject'];

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setLoading(true);
    const res = await getHistory(user?.id);
    if (res.success) {
      setHistory(res.history);
      setMonthlySummary(res.monthlySummary);
    }
    setLoading(false);
  };

  const filtered = filter === 'All' ? history : history.filter((h) => h.grade === filter);

  const totalScans = history.length;
  const gradeACnt = history.filter((h) => h.grade === 'Grade A').length;
  const avgConf = history.length
    ? (history.reduce((acc, h) => acc + h.confidence, 0) / history.length).toFixed(1)
    : 0;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <LinearGradient colors={[COLORS.primaryDark, COLORS.primary]} style={styles.header}>
        <View style={styles.headerContent}>
          <Ionicons name="time" size={22} color={COLORS.accentLight} />
          <Text style={styles.headerTitle}>Scan History</Text>
        </View>
        <Text style={styles.headerSub}>Last 6 months overview</Text>
      </LinearGradient>

      {loading ? (
        <View style={styles.loadingState}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading history…</Text>
        </View>
      ) : (
        <ScrollView
          style={styles.body}
          contentContainerStyle={styles.bodyContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Summary cards */}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Ionicons name="scan-outline" size={20} color={COLORS.primary} />
              <Text style={styles.statValue}>{totalScans}</Text>
              <Text style={styles.statLabel}>Total Scans</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="ribbon-outline" size={20} color={COLORS.success} />
              <Text style={[styles.statValue, { color: COLORS.success }]}>{gradeACnt}</Text>
              <Text style={styles.statLabel}>Grade A</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="trending-up-outline" size={20} color={COLORS.primaryLight} />
              <Text style={[styles.statValue, { color: COLORS.primaryLight }]}>{avgConf}%</Text>
              <Text style={styles.statLabel}>Avg Conf.</Text>
            </View>
          </View>

          {/* Chart */}
          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Monthly Scan Volume</Text>
            {monthlySummary.length > 0 && <BarChart data={monthlySummary} />}
            {/* Legend */}
            <View style={styles.legend}>
              {[
                { color: COLORS.success, label: 'Grade A' },
                { color: '#2980b9', label: 'Grade B' },
                { color: COLORS.warning, label: 'Grade C' },
                { color: COLORS.error, label: 'Reject' },
              ].map((l) => (
                <View key={l.label} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: l.color }]} />
                  <Text style={styles.legendLabel}>{l.label}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Filter tabs */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
            style={styles.filterScroll}
          >
            {filters.map((f) => (
              <TouchableOpacity
                key={f}
                style={[styles.filterTab, filter === f && styles.filterTabActive]}
                onPress={() => setFilter(f)}
              >
                <Text style={[styles.filterTabText, filter === f && styles.filterTabTextActive]}>
                  {f}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* History list */}
          <View style={styles.histList}>
            {filtered.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="document-outline" size={40} color={COLORS.border} />
                <Text style={styles.emptyText}>No records found</Text>
              </View>
            ) : (
              filtered.map((item, idx) => <HistoryItem key={item.id || idx} item={item} />)
            )}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.lg, paddingTop: SPACING.md },
  headerContent: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  headerTitle: { fontSize: FONTS.sizes.xl, fontWeight: FONTS.weights.bold, color: COLORS.white },
  headerSub: { fontSize: FONTS.sizes.sm, color: 'rgba(255,255,255,0.7)' },
  loadingState: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: SPACING.md },
  loadingText: { fontSize: FONTS.sizes.sm, color: COLORS.textLight },
  body: { flex: 1 },
  bodyContent: { padding: SPACING.lg, paddingBottom: 100 },
  statsRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.md },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    gap: 4,
    ...SHADOW.small,
  },
  statValue: { fontSize: FONTS.sizes.xl, fontWeight: FONTS.weights.bold, color: COLORS.text },
  statLabel: { fontSize: FONTS.sizes.xs, color: COLORS.textLight, textAlign: 'center' },
  chartCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    ...SHADOW.small,
  },
  chartTitle: { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.bold, color: COLORS.text, marginBottom: SPACING.md },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md, marginTop: SPACING.sm },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary },
  filterScroll: { marginBottom: SPACING.md },
  filterRow: { gap: SPACING.sm, paddingRight: SPACING.sm },
  filterTab: {
    paddingVertical: 7,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  filterTabActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterTabText: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, fontWeight: FONTS.weights.medium },
  filterTabTextActive: { color: COLORS.white },
  histList: { gap: SPACING.sm },
  histItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    gap: SPACING.md,
    ...SHADOW.small,
  },
  histGradeDot: { width: 10, height: 10, borderRadius: 5 },
  histInfo: { flex: 1 },
  histGrade: { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.bold, color: COLORS.text },
  histDate: { fontSize: FONTS.sizes.xs, color: COLORS.textLight, marginTop: 2 },
  histRight: { alignItems: 'flex-end', gap: 4 },
  histBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  histBadgeText: { fontSize: FONTS.sizes.xs, fontWeight: FONTS.weights.bold },
  histMoisture: { fontSize: FONTS.sizes.xs, color: COLORS.textLight },
  emptyState: { alignItems: 'center', paddingVertical: SPACING.xl, gap: SPACING.sm },
  emptyText: { fontSize: FONTS.sizes.sm, color: COLORS.textLight },
});
