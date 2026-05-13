import { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Image, Alert, ActivityIndicator, Modal,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from '../../store/auth.store';
import { useLocation } from '../../hooks/useLocation';
import { saveIncident, INCIDENT_TYPES, IncidentType } from '../../services/incident.service';
import { Colors, Spacing, FontSize, Radius, FontWeight } from '../../constants/theme';

export default function ReportIncidentScreen() {
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const { data: locationData, loading: locLoading, fetchLocation } = useLocation();

  const [type, setType] = useState<IncidentType>('Other');
  const [description, setDescription] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showTypePicker, setShowTypePicker] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => { fetchLocation(); }, []);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permission Needed', 'Please allow photo access.'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7, allowsEditing: true, aspect: [4, 3] });
    if (!result.canceled) setImageUri(result.assets[0].uri);
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permission Needed', 'Please allow camera access.'); return; }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.7, allowsEditing: true, aspect: [4, 3] });
    if (!result.canceled) setImageUri(result.assets[0].uri);
  };

  const handleImageOption = () => {
    Alert.alert('Add Photo', 'Choose source', [
      { text: 'Camera', onPress: takePhoto },
      { text: 'Gallery', onPress: pickImage },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const handleSubmit = async () => {
    if (!description.trim()) { Alert.alert('Required', 'Please describe the incident.'); return; }
    setSubmitting(true);
    try {
      await saveIncident({
        userId: user!.phone, type,
        description: description.trim(), imageUri,
        latitude: locationData?.latitude ?? null,
        longitude: locationData?.longitude ?? null,
      });
      setSubmitted(true);
    } catch (err: any) {
      Alert.alert('Submission Failed', err.message || 'Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setType('Other'); setDescription(''); setImageUri(null); setSubmitted(false); fetchLocation();
  };

  const tabBarOffset = 46 + 5 * 2 + Math.max(insets.bottom, 8) + 4 + 8;
  const topPad = insets.top + Spacing.md;
  const bottomPad = tabBarOffset + Spacing.md;

  // ── Success ──────────────────────────────────────────────────
  if (submitted) {
    return (
      <View style={[styles.successContainer, { paddingTop: topPad, paddingBottom: bottomPad }]}>
        <Ionicons name="checkmark-circle" size={52} color={Colors.success} />
        <Text style={styles.successTitle}>Report Submitted</Text>
        <Text style={styles.successSubtitle}>Your incident report has been saved.</Text>
        <View style={styles.successDetail}>
          <Text style={styles.successDetailText}>Type: {type}</Text>
          <Text style={styles.successDetailText}>
            Location: {locationData
              ? `${locationData.latitude.toFixed(4)}, ${locationData.longitude.toFixed(4)}`
              : 'Not captured'}
          </Text>
        </View>
        <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
          <Text style={styles.resetBtnText}>Submit Another Report</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── Type picker modal ────────────────────────────────────────
  const TypePickerModal = () => (
    <Modal visible={showTypePicker} transparent animationType="slide">
      <TouchableOpacity style={styles.modalOverlay} onPress={() => setShowTypePicker(false)} activeOpacity={1}>
        <View style={styles.modalSheet}>
          <View style={styles.modalHandle} />
          <Text style={styles.modalTitle}>Incident Type</Text>
          {INCIDENT_TYPES.map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.typeOption, type === t && styles.typeOptionSelected]}
              onPress={() => { setType(t); setShowTypePicker(false); }}
            >
              <Text style={[styles.typeOptionText, type === t && styles.typeOptionTextSelected]}>{t}</Text>
              {type === t && <Ionicons name="checkmark" size={16} color={Colors.primary} />}
            </TouchableOpacity>
          ))}
        </View>
      </TouchableOpacity>
    </Modal>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[styles.content, { paddingTop: topPad, paddingBottom: bottomPad }]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <Text style={styles.title}>Report Incident</Text>
        <Text style={styles.subtitle}>Document and submit an incident report</Text>

        {/* Type */}
        <Text style={styles.label}>INCIDENT TYPE</Text>
        <TouchableOpacity style={styles.typeSelector} onPress={() => setShowTypePicker(true)}>
          <Text style={styles.typeSelectorText}>{type}</Text>
          <Ionicons name="chevron-down" size={14} color={Colors.textMuted} />
        </TouchableOpacity>

        {/* Description */}
        <Text style={styles.label}>DESCRIPTION</Text>
        <TextInput
          style={styles.textarea}
          placeholder="What happened, when, and any details…"
          placeholderTextColor={Colors.textMuted}
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />

        {/* Image */}
        <Text style={styles.label}>PHOTO (OPTIONAL)</Text>
        {imageUri ? (
          <View style={styles.imagePreview}>
            <Image source={{ uri: imageUri }} style={styles.previewImg} resizeMode="cover" />
            <TouchableOpacity style={styles.removeImageBtn} onPress={() => setImageUri(null)}>
              <Ionicons name="close" size={14} color={Colors.white} />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity style={styles.imagePicker} onPress={handleImageOption}>
            <Ionicons name="camera-outline" size={22} color={Colors.textMuted} />
            <Text style={styles.imagePickerText}>Add Photo</Text>
          </TouchableOpacity>
        )}

        {/* Location */}
        <Text style={styles.label}>LOCATION</Text>
        <View style={styles.locationCard}>
          {locLoading ? (
            <View style={styles.locRow}>
              <ActivityIndicator size="small" color={Colors.primary} />
              <Text style={styles.locText}>Fetching…</Text>
            </View>
          ) : locationData ? (
            <View style={styles.locRow}>
              <Ionicons name="location-outline" size={14} color={Colors.primary} />
              <Text style={styles.locCoords}>
                {locationData.latitude.toFixed(5)}, {locationData.longitude.toFixed(5)}
              </Text>
              <Text style={styles.locAccuracy}>±{locationData.accuracy ? Math.round(locationData.accuracy) : '?'}m</Text>
            </View>
          ) : (
            <View style={styles.locRow}>
              <Ionicons name="warning-outline" size={14} color={Colors.warning} />
              <Text style={styles.locUnavailable}>Unavailable</Text>
              <TouchableOpacity onPress={() => fetchLocation()}>
                <Text style={styles.locRetry}>Retry</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Submit */}
        <TouchableOpacity
          style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={submitting}
        >
          {submitting ? (
            <View style={styles.submitRow}>
              <ActivityIndicator color={Colors.white} size="small" />
              <Text style={styles.submitBtnText}>Submitting…</Text>
            </View>
          ) : (
            <Text style={styles.submitBtnText}>Submit Report</Text>
          )}
        </TouchableOpacity>
      </ScrollView>

      <TypePickerModal />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingHorizontal: Spacing.lg },

  title:    { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  subtitle: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2, marginBottom: Spacing.md },

  label: {
    fontSize: 10, color: Colors.textMuted,
    fontWeight: FontWeight.bold,
    letterSpacing: 1, marginBottom: 5, marginTop: Spacing.sm,
  },

  typeSelector: {
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.md, paddingVertical: 11, paddingHorizontal: Spacing.md,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  typeSelectorText: { fontSize: FontSize.sm, color: Colors.textPrimary, fontWeight: '500' },

  textarea: {
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.md, padding: Spacing.md,
    color: Colors.textPrimary, fontSize: FontSize.sm,
    minHeight: 96,
  },

  imagePicker: {
    backgroundColor: Colors.surface, borderWidth: 1,
    borderColor: Colors.border, borderStyle: 'dashed',
    borderRadius: Radius.md, paddingVertical: Spacing.md,
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: Spacing.sm,
  },
  imagePickerText: { fontSize: FontSize.sm, color: Colors.textMuted, fontWeight: '500' },

  imagePreview: { borderRadius: Radius.md, overflow: 'hidden' },
  previewImg: { width: '100%', height: 160, borderRadius: Radius.md },
  removeImageBtn: {
    position: 'absolute', top: Spacing.sm, right: Spacing.sm,
    backgroundColor: Colors.danger + 'EE',
    borderRadius: Radius.full, padding: 5,
  },

  locationCard: {
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.md, paddingVertical: 11, paddingHorizontal: Spacing.md,
  },
  locRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  locText: { color: Colors.textSecondary, fontSize: FontSize.sm },
  locCoords: { fontSize: FontSize.sm, color: Colors.textPrimary, fontWeight: '600', flex: 1 },
  locAccuracy: { fontSize: 10, color: Colors.textMuted },
  locUnavailable: { color: Colors.warning, fontSize: FontSize.sm, flex: 1 },
  locRetry: { color: Colors.primary, fontSize: FontSize.sm, fontWeight: '600' },

  submitBtn: {
    backgroundColor: Colors.primary, borderRadius: Radius.md,
    paddingVertical: Spacing.md, alignItems: 'center', marginTop: Spacing.lg,
  },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { color: Colors.white, fontSize: FontSize.md, fontWeight: FontWeight.bold },
  submitRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },

  // Success
  successContainer: {
    flex: 1, backgroundColor: Colors.background,
    alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  successTitle:    { fontSize: FontSize.xxl, fontWeight: '800', color: Colors.success, marginTop: Spacing.md },
  successSubtitle: { fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'center', marginTop: Spacing.xs },
  successDetail: {
    backgroundColor: Colors.surface, borderRadius: Radius.md,
    padding: Spacing.md, marginTop: Spacing.lg, width: '100%',
    borderWidth: 1, borderColor: Colors.border, gap: Spacing.xs,
  },
  successDetailText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  resetBtn: {
    backgroundColor: Colors.primary, borderRadius: Radius.md,
    paddingVertical: Spacing.md, marginTop: Spacing.lg,
    width: '100%', alignItems: 'center',
  },
  resetBtnText: { color: Colors.white, fontWeight: '600', fontSize: FontSize.md },

  // Type picker
  modalOverlay: { flex: 1, backgroundColor: '#00000088', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: Colors.surface, borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl, padding: Spacing.lg, paddingBottom: Spacing.xxl,
  },
  modalHandle: {
    width: 36, height: 4, borderRadius: 2, backgroundColor: Colors.border,
    alignSelf: 'center', marginBottom: Spacing.md,
  },
  modalTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.textPrimary, marginBottom: Spacing.sm },
  typeOption: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 11, paddingHorizontal: Spacing.sm,
    borderRadius: Radius.md, marginBottom: 2,
  },
  typeOptionSelected: { backgroundColor: Colors.primary + '20' },
  typeOptionText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  typeOptionTextSelected: { color: Colors.primary, fontWeight: '700' },
});
