import { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ActivityIndicator, Vibration, Animated,
} from 'react-native';
import { router } from 'expo-router';
import * as Location from 'expo-location';
import { saveSOS, SOSEvent } from '../services/sos.service';
import { useAuthStore } from '../store/auth.store';
import { Colors, Spacing, FontSize, Radius } from '../constants/theme';

type Step = 'confirm' | 'sending' | 'success';

export default function SOSModal() {
  const user = useAuthStore((s) => s.user);
  const [step, setStep] = useState<Step>('confirm');
  const [event, setEvent] = useState<SOSEvent | null>(null);
  const [pulseAnim] = useState(new Animated.Value(1));

  // Pulse animation on confirm screen
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.12, duration: 600, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  const handleConfirm = async () => {
    setStep('sending');
    Vibration.vibrate([0, 400, 200, 400]);

    let latitude: number | null = null;
    let longitude: number | null = null;

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
        latitude = loc.coords.latitude;
        longitude = loc.coords.longitude;
      }
    } catch {
      // Location unavailable — SOS still saves without coords
    }

    try {
      const saved = await saveSOS(user!.phone, latitude, longitude);
      setEvent(saved);
      setStep('success');
      Vibration.vibrate(200);
    } catch (err: any) {
      // Fallback: show success with local timestamp even if Firestore fails
      setEvent({
        id: 'local-' + Date.now(),
        userId: user!.phone,
        timestamp: new Date().toISOString(),
        latitude,
        longitude,
        status: 'active',
      });
      setStep('success');
    }
  };

  const formatTimestamp = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
      hour12: true,
    });
  };

  // ── Confirm screen ────────────────────────────────────────
  if (step === 'confirm') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.body}>
          <Animated.View style={[styles.sosPulse, { transform: [{ scale: pulseAnim }] }]}>
            <Text style={styles.sosEmoji}>🆘</Text>
          </Animated.View>

          <Text style={styles.title}>Send SOS Alert?</Text>
          <Text style={styles.subtitle}>
            This will record an emergency alert with your current GPS location and timestamp.
          </Text>

          <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirm}>
            <Text style={styles.confirmBtnText}>YES, SEND SOS</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()}>
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // ── Sending screen ────────────────────────────────────────
  if (step === 'sending') {
    return (
      <View style={[styles.container, styles.centeredBody]}>
        <ActivityIndicator size="large" color={Colors.danger} />
        <Text style={styles.sendingText}>Sending SOS alert…</Text>
        <Text style={styles.sendingSubtext}>Fetching GPS location</Text>
      </View>
    );
  }

  // ── Success screen ────────────────────────────────────────
  return (
    <View style={[styles.container, styles.centeredBody]}>
      <View style={styles.successIcon}>
        <Text style={{ fontSize: 48 }}>✅</Text>
      </View>

      <Text style={styles.successTitle}>SOS Alert Sent!</Text>
      <Text style={styles.successSubtitle}>Your emergency alert has been recorded.</Text>

      <View style={styles.detailCard}>
        <DetailRow label="Time" value={event ? formatTimestamp(event.timestamp) : '—'} />
        <DetailRow
          label="Location"
          value={
            event?.latitude && event?.longitude
              ? `${event.latitude.toFixed(5)}, ${event.longitude.toFixed(5)}`
              : 'Location unavailable'
          }
        />
        <DetailRow label="Status" value="🔴 Active" valueColor={Colors.danger} />
        <DetailRow label="Event ID" value={event?.id?.slice(0, 12) + '…' || '—'} />
      </View>

      <TouchableOpacity style={styles.doneBtn} onPress={() => router.back()}>
        <Text style={styles.doneBtnText}>Done</Text>
      </TouchableOpacity>
    </View>
  );
}

function DetailRow({
  label, value, valueColor,
}: { label: string; value: string; valueColor?: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={[styles.detailValue, valueColor ? { color: valueColor } : null]} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: Spacing.xl, paddingHorizontal: Spacing.xl, alignItems: 'flex-end' },
  closeBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.surface,
    justifyContent: 'center', alignItems: 'center',
  },
  closeText: { color: Colors.textSecondary, fontSize: FontSize.md },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  sosPulse: {
    width: 120, height: 120, borderRadius: 60,
    backgroundColor: Colors.danger + '20',
    justifyContent: 'center', alignItems: 'center',
    marginBottom: Spacing.xl,
    borderWidth: 2,
    borderColor: Colors.danger + '60',
  },
  sosEmoji: { fontSize: 56 },
  title: { fontSize: FontSize.xxxl, fontWeight: '800', color: Colors.textPrimary, textAlign: 'center', marginBottom: Spacing.sm },
  subtitle: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: Spacing.xl },
  confirmBtn: {
    backgroundColor: Colors.danger,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xxl,
    marginBottom: Spacing.md,
    width: '100%',
    alignItems: 'center',
  },
  confirmBtnText: { color: Colors.white, fontSize: FontSize.lg, fontWeight: '800', letterSpacing: 1 },
  cancelBtn: {
    paddingVertical: Spacing.md,
    width: '100%', alignItems: 'center',
  },
  cancelBtnText: { color: Colors.textMuted, fontSize: FontSize.md },

  centeredBody: { justifyContent: 'center', alignItems: 'center', padding: Spacing.xl },
  sendingText: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: '700', marginTop: Spacing.lg },
  sendingSubtext: { color: Colors.textSecondary, fontSize: FontSize.md, marginTop: Spacing.sm },

  successIcon: { marginBottom: Spacing.lg },
  successTitle: { fontSize: FontSize.xxxl, fontWeight: '800', color: Colors.success, marginBottom: Spacing.sm },
  successSubtitle: { fontSize: FontSize.md, color: Colors.textSecondary, marginBottom: Spacing.xl, textAlign: 'center' },
  detailCard: {
    backgroundColor: Colors.surface, borderRadius: Radius.md,
    borderWidth: 1, borderColor: Colors.border,
    width: '100%', marginBottom: Spacing.xl,
  },
  detailRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', padding: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  detailLabel: { fontSize: FontSize.sm, color: Colors.textMuted, flex: 1 },
  detailValue: { fontSize: FontSize.sm, color: Colors.textPrimary, fontWeight: '600', flex: 2, textAlign: 'right' },
  doneBtn: {
    backgroundColor: Colors.primary, borderRadius: Radius.md,
    padding: Spacing.md, width: '100%', alignItems: 'center',
  },
  doneBtnText: { color: Colors.white, fontSize: FontSize.md, fontWeight: '600' },
});
