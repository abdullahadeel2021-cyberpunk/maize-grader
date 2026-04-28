import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
  Modal,
  Dimensions,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { classifyImage, getRecentScans } from '../services/api';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../utils/theme';

const { width } = Dimensions.get('window');

function GradeTag({ grade }) {
  const colors = {
    'Grade A': { bg: '#e8f8f0', text: '#27ae60', border: '#a3e4b8' },
    'Grade B': { bg: '#eaf4fb', text: '#2980b9', border: '#aed6f1' },
    'Grade C': { bg: '#fef5e7', text: '#e67e22', border: '#f8c471' },
    Reject: { bg: '#fdedec', text: '#c0392b', border: '#f1948a' },
  };
  const c = colors[grade] || colors['Grade C'];
  return (
    <View style={[styles.gradeTag, { backgroundColor: c.bg, borderColor: c.border }]}>
      <Text style={[styles.gradeTagText, { color: c.text }]}>{grade}</Text>
    </View>
  );
}

function ResultModal({ visible, result, onClose }) {
  if (!result) return null;
  const gradeColor = {
    'Grade A': COLORS.success,
    'Grade B': '#2980b9',
    'Grade C': COLORS.warning,
    Reject: COLORS.error,
  }[result.grade] || COLORS.primary;

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <LinearGradient
            colors={[COLORS.primaryDark, COLORS.primary]}
            style={styles.modalHeader}
          >
            <Text style={styles.modalTitle}>Classification Result</Text>
            <TouchableOpacity onPress={onClose} style={styles.modalClose}>
              <Ionicons name="close" size={22} color={COLORS.white} />
            </TouchableOpacity>
          </LinearGradient>

          <ScrollView contentContainerStyle={styles.modalBody} showsVerticalScrollIndicator={false}>
            {/* Grade Badge */}
            <View style={[styles.gradeBadge, { borderColor: gradeColor }]}>
              <Text style={[styles.gradeBadgeText, { color: gradeColor }]}>{result.grade}</Text>
              <Text style={styles.gradeQuality}>{result.quality}</Text>
            </View>

            {/* Confidence */}
            <View style={styles.confidenceRow}>
              <Text style={styles.confLabel}>Confidence</Text>
              <View style={styles.confBarWrap}>
                <View style={[styles.confBar, { width: `${result.confidence}%`, backgroundColor: gradeColor }]} />
              </View>
              <Text style={[styles.confValue, { color: gradeColor }]}>{result.confidence}%</Text>
            </View>

            {/* Metrics */}
            <View style={styles.metricsGrid}>
              {[
                { label: 'Moisture', value: `${result.moisture}%`, icon: 'water-outline' },
                { label: 'Purity', value: `${result.purity}%`, icon: 'shield-checkmark-outline' },
                { label: 'Broken Kernels', value: `${result.brokenKernels}%`, icon: 'warning-outline' },
                { label: 'Foreign Matter', value: `${result.foreignMatter}%`, icon: 'alert-circle-outline' },
              ].map((m) => (
                <View key={m.label} style={styles.metricCard}>
                  <Ionicons name={m.icon} size={20} color={COLORS.primary} />
                  <Text style={styles.metricValue}>{m.value}</Text>
                  <Text style={styles.metricLabel}>{m.label}</Text>
                </View>
              ))}
            </View>

            {/* Recommendation */}
            <View style={styles.recommendBox}>
              <Ionicons name="information-circle-outline" size={18} color={COLORS.primary} />
              <Text style={styles.recommendText}>{result.recommendation}</Text>
            </View>
          </ScrollView>

          <TouchableOpacity style={styles.doneBtn} onPress={onClose} activeOpacity={0.85}>
            <LinearGradient
              colors={[COLORS.primaryLight, COLORS.primary]}
              style={styles.doneBtnGrad}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.doneBtnText}>Done</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

export default function ScanScreen({ route }) {
  const { user } = route.params || {};
  const insets = useSafeAreaInsets();
  const [recentScans, setRecentScans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    loadRecent();
  }, []);

  const loadRecent = async () => {
    setLoading(true);
    const res = await getRecentScans(user?.id);
    if (res.success) setRecentScans(res.scans);
    setLoading(false);
  };

  const openCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Camera access is needed to scan grains.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.85,
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (!result.canceled && result.assets[0]) {
      await processImage(result.assets[0].uri);
    }
  };

  const openGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Photo library access is needed to import images.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.85,
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (!res.canceled && res.assets[0]) {
      await processImage(res.assets[0].uri);
    }
  };

  const processImage = async (uri) => {
    setSelectedImage(uri);
    setProcessing(true);
    const classResult = await classifyImage(uri);
    setProcessing(false);
    if (classResult.success) {
      setResult(classResult.result);
      setShowResult(true);
      // Add to recent (prepend)
      setRecentScans((prev) => [classResult.result, ...prev].slice(0, 3));
    } else {
      Alert.alert('Classification Failed', classResult.error || 'Try again with a clearer image.');
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <LinearGradient colors={[COLORS.primaryDark, COLORS.primary]} style={styles.header}>
        <View style={styles.headerContent}>
          <Ionicons name="leaf" size={22} color={COLORS.accentLight} />
          <Text style={styles.headerTitle}>Grain Scanner</Text>
        </View>
        <Text style={styles.headerSub}>AI-powered maize classification</Text>
      </LinearGradient>

      <ScrollView
        style={styles.body}
        contentContainerStyle={styles.bodyContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Scan container */}
        <View style={styles.scanCard}>
          <Text style={styles.scanCardTitle}>Upload Grain Image</Text>
          <Text style={styles.scanCardSub}>Choose a method to classify your maize</Text>

          <View style={styles.scanOptions}>
            {/* Camera */}
            <TouchableOpacity
              style={styles.scanOption}
              onPress={openCamera}
              activeOpacity={0.8}
              disabled={processing}
            >
              <LinearGradient
                colors={[COLORS.primaryLight + '22', COLORS.primary + '11']}
                style={styles.scanOptionInner}
              >
                <View style={styles.scanIconWrap}>
                  <Ionicons name="camera" size={36} color={COLORS.primary} />
                </View>
                <Text style={styles.scanOptionLabel}>Camera</Text>
                <Text style={styles.scanOptionSub}>Take a photo</Text>
              </LinearGradient>
            </TouchableOpacity>

            {/* Gallery */}
            <TouchableOpacity
              style={styles.scanOption}
              onPress={openGallery}
              activeOpacity={0.8}
              disabled={processing}
            >
              <LinearGradient
                colors={[COLORS.accent + '22', COLORS.primaryLight + '11']}
                style={styles.scanOptionInner}
              >
                <View style={[styles.scanIconWrap, { backgroundColor: COLORS.accent + '22' }]}>
                  <Ionicons name="images" size={36} color={COLORS.primaryLight} />
                </View>
                <Text style={styles.scanOptionLabel}>Gallery</Text>
                <Text style={styles.scanOptionSub}>Import image</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Processing indicator */}
          {processing && (
            <View style={styles.processingRow}>
              <ActivityIndicator size="small" color={COLORS.primary} />
              <Text style={styles.processingText}>Analyzing grain sample…</Text>
            </View>
          )}

          {/* Preview */}
          {selectedImage && !processing && (
            <View style={styles.previewWrap}>
              <Image source={{ uri: selectedImage }} style={styles.previewImage} />
              <TouchableOpacity style={styles.rescanBtn} onPress={() => setSelectedImage(null)}>
                <Ionicons name="refresh-outline" size={14} color={COLORS.primary} />
                <Text style={styles.rescanText}>New Scan</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Recent scans */}
        <View style={styles.recentSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Scans</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{recentScans.length}</Text>
            </View>
          </View>

          {loading ? (
            <ActivityIndicator color={COLORS.primary} style={{ marginTop: 16 }} />
          ) : recentScans.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="scan-outline" size={40} color={COLORS.border} />
              <Text style={styles.emptyText}>No recent scans yet</Text>
            </View>
          ) : (
            <View style={styles.recentGrid}>
              {recentScans.slice(0, 3).map((scan, idx) => (
                <View key={scan.id || idx} style={styles.recentCard}>
                  <View style={styles.recentImageWrap}>
                    {scan.imageUri ? (
                      <Image source={{ uri: scan.imageUri }} style={styles.recentImage} />
                    ) : (
                      <View style={[styles.recentImage, styles.recentImagePlaceholder]}>
                        <Ionicons name="leaf" size={24} color={COLORS.accent} />
                      </View>
                    )}
                  </View>
                  <GradeTag grade={scan.grade} />
                  <Text style={styles.recentConf}>{scan.confidence}%</Text>
                  <Text style={styles.recentDate}>
                    {new Date(scan.timestamp).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <ResultModal
        visible={showResult}
        result={result}
        onClose={() => setShowResult(false)}
      />
    </View>
  );
}

const cardW = (width - SPACING.lg * 2 - SPACING.md) / 2;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.lg, paddingTop: SPACING.md },
  headerContent: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  headerTitle: { fontSize: FONTS.sizes.xl, fontWeight: FONTS.weights.bold, color: COLORS.white },
  headerSub: { fontSize: FONTS.sizes.sm, color: 'rgba(255,255,255,0.7)' },
  body: { flex: 1 },
  bodyContent: { padding: SPACING.lg, paddingBottom: 100 },
  scanCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    ...SHADOW.medium,
  },
  scanCardTitle: { fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.bold, color: COLORS.text, marginBottom: 4 },
  scanCardSub: { fontSize: FONTS.sizes.sm, color: COLORS.textLight, marginBottom: SPACING.lg },
  scanOptions: { flexDirection: 'row', gap: SPACING.md },
  scanOption: { flex: 1, borderRadius: RADIUS.md, overflow: 'hidden', borderWidth: 1.5, borderColor: COLORS.border },
  scanOptionInner: { padding: SPACING.md, alignItems: 'center', gap: 8 },
  scanIconWrap: {
    width: 64,
    height: 64,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceGreen,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanOptionLabel: { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.bold, color: COLORS.text },
  scanOptionSub: { fontSize: FONTS.sizes.xs, color: COLORS.textLight },
  processingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.md,
    padding: SPACING.md,
    backgroundColor: COLORS.surfaceGreen,
    borderRadius: RADIUS.md,
  },
  processingText: { fontSize: FONTS.sizes.sm, color: COLORS.primary, fontWeight: FONTS.weights.medium },
  previewWrap: { marginTop: SPACING.md, alignItems: 'center', gap: SPACING.sm },
  previewImage: { width: '100%', height: 160, borderRadius: RADIUS.md },
  rescanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.surfaceGreen,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  rescanText: { fontSize: FONTS.sizes.xs, color: COLORS.primary, fontWeight: FONTS.weights.medium },
  recentSection: {},
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.md },
  sectionTitle: { fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.bold, color: COLORS.text },
  badge: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: { fontSize: FONTS.sizes.xs, color: COLORS.white, fontWeight: FONTS.weights.bold },
  emptyState: { alignItems: 'center', paddingVertical: SPACING.xl, gap: SPACING.sm },
  emptyText: { fontSize: FONTS.sizes.sm, color: COLORS.textLight },
  recentGrid: { flexDirection: 'row', gap: SPACING.md },
  recentCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    alignItems: 'center',
    gap: 4,
    ...SHADOW.small,
  },
  recentImageWrap: { width: '100%', aspectRatio: 1, borderRadius: RADIUS.sm, overflow: 'hidden', marginBottom: 4 },
  recentImage: { width: '100%', height: '100%' },
  recentImagePlaceholder: {
    backgroundColor: COLORS.surfaceGreen,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gradeTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  gradeTagText: { fontSize: FONTS.sizes.xs, fontWeight: FONTS.weights.bold },
  recentConf: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary, fontWeight: FONTS.weights.medium },
  recentDate: { fontSize: FONTS.sizes.xs, color: COLORS.textLight },
  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '85%',
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  modalTitle: { fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.bold, color: COLORS.white },
  modalClose: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBody: { padding: SPACING.lg },
  gradeBadge: {
    alignItems: 'center',
    borderWidth: 2,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  gradeBadgeText: { fontSize: FONTS.sizes.xxxl, fontWeight: FONTS.weights.bold },
  gradeQuality: { fontSize: FONTS.sizes.md, color: COLORS.textLight, marginTop: 4 },
  confidenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  confLabel: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, width: 80 },
  confBarWrap: {
    flex: 1,
    height: 8,
    backgroundColor: COLORS.border,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  confBar: { height: '100%', borderRadius: RADIUS.full },
  confValue: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.bold, width: 46, textAlign: 'right' },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  metricCard: {
    width: (width - SPACING.lg * 2 - SPACING.sm) / 2 - 1,
    backgroundColor: COLORS.surfaceGreen,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  metricValue: { fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.bold, color: COLORS.text },
  metricLabel: { fontSize: FONTS.sizes.xs, color: COLORS.textLight, textAlign: 'center' },
  recommendBox: {
    flexDirection: 'row',
    gap: SPACING.sm,
    backgroundColor: COLORS.surfaceGreen,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
  },
  recommendText: { flex: 1, fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, lineHeight: 20 },
  doneBtn: { margin: SPACING.lg, borderRadius: RADIUS.md, overflow: 'hidden' },
  doneBtnGrad: { height: 52, justifyContent: 'center', alignItems: 'center' },
  doneBtnText: { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.bold, color: COLORS.white },
});
