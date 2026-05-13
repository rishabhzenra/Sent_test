import { useState, useCallback, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from '../../store/auth.store';
import { getRecentSOS, SOSEvent } from '../../services/sos.service';
import LogoMark from '../../components/LogoMark';
import { Colors, Spacing, FontSize, FontWeight, Radius, LetterSpacing } from '../../constants/theme';

export default function HomeScreen() {
  const insets       = useSafeAreaInsets();
  const user         = useAuthStore((s) => s.user);
  const [events, setEvents] = useState<SOSEvent[]>([]);
  const pulseAnim    = useRef(new Animated.Value(1)).current;
  const pulseOpacity = useRef(new Animated.Value(0.55)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(pulseAnim,    { toValue: 1.32, duration: 1300, useNativeDriver: true }),
          Animated.timing(pulseAnim,    { toValue: 1,    duration: 1300, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.timing(pulseOpacity, { toValue: 0,    duration: 1300, useNativeDriver: true }),
          Animated.timing(pulseOpacity, { toValue: 0.55, duration: 1300, useNativeDriver: true }),
        ]),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  const fetchEvents = useCallback(async () => {
    if (!user?.phone) return;
    try { setEvents(await getRecentSOS(user.phone, 2)); } catch {}
  }, [user?.phone]);

  useFocusEffect(useCallback(() => { fetchEvents(); }, [fetchEvents]));

  const todayCount = events.filter(e =>
    new Date(e.timestamp).toDateString() === new Date().toDateString()
  ).length;

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleString('en-IN', {
      day: '2-digit', month: 'short',
      hour: '2-digit', minute: '2-digit', hour12: true,
    });

  const tabBarOffset = 46 + 10 + Math.max(insets.bottom, 8) + 4 + 8;

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: tabBarOffset }]}>

      {/* ── Block A: Header ── */}
      <View style={styles.header}>
        <LogoMark size="sm" orientation="horizontal" />
      </View>

      {/* ── Block B: SOS Hero (flex: 2) ── */}
      <View style={styles.sosSection}>
        <Text style={styles.capLabel}>EMERGENCY</Text>
        <View style={styles.sosCenterWrapper}>
          <Animated.View style={[
            styles.pulseRing,
            { transform: [{ scale: pulseAnim }], opacity: pulseOpacity },
          ]} />
          <TouchableOpacity
            style={styles.sosButton}
            onPress={() => router.push('/sos-modal')}
            activeOpacity={0.88}
          >
            <Text style={styles.sosLabel}>SOS</Text>
            <Text style={styles.sosHint}>TAP TO ALERT</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.sosCaption}>GPS coordinates sent instantly</Text>
      </View>

      {/* ── Block C: Stats ── */}
      <View style={styles.statsRow}>
        <StatCard label="TODAY"  value={todayCount.toString()} accent={Colors.danger} />
        <StatCard label="TOTAL"  value={events.length.toString()} accent={Colors.primary} />
        <StatCard label="STATUS" value="SAFE" accent={Colors.success} />
      </View>

      {/* ── Block D: Quick Actions ── */}
      <View style={styles.actionsRow}>
        <ActionCard
          icon="location-outline"
          label="Location"
          desc="GPS coordinates"
          onPress={() => router.push('/(tabs)/explore')}
        />
        <ActionCard
          icon="document-text-outline"
          label="Report"
          desc="File incident"
          onPress={() => router.push('/(tabs)/settings')}
        />
      </View>

      {/* ── Block E: Recent Alerts (flex: 1) ── */}
      <View style={styles.alertsBox}>
        <View style={styles.alertsHeader}>
          <Text style={styles.capLabel}>RECENT ALERTS</Text>
          {events.length > 0 && (
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{events.length}</Text>
            </View>
          )}
        </View>

        {events.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="shield-checkmark-outline" size={28} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>No alerts sent</Text>
            <Text style={styles.emptySubtitle}>You are safe</Text>
          </View>
        ) : (
          events.map((ev, idx) => (
            <View key={ev.id} style={[styles.alertRow, idx < events.length - 1 && styles.alertRowBorder]}>
              <View style={styles.alertDot} />
              <View style={styles.alertBody}>
                <Text style={styles.alertTime}>{formatTime(ev.timestamp)}</Text>
                {ev.latitude && ev.longitude && (
                  <Text style={styles.alertCoords}>
                    {ev.latitude.toFixed(4)}, {ev.longitude.toFixed(4)}
                  </Text>
                )}
              </View>
              <View style={styles.alertBadge}>
                <Text style={styles.alertBadgeText}>{ev.status.toUpperCase()}</Text>
              </View>
            </View>
          ))
        )}
      </View>

    </View>
  );
}

function StatCard({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={[styles.statValue, { color: accent }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function ActionCard({ icon, label, desc, onPress }: {
  icon: any; label: string; desc: string; onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.actionCard} onPress={onPress} activeOpacity={0.75}>
      <View style={styles.actionIconWrap}>
        <Ionicons name={icon} size={19} color={Colors.primary} />
      </View>
      <View style={styles.actionTextWrap}>
        <Text style={styles.actionLabel}>{label}</Text>
        <Text style={styles.actionDesc}>{desc}</Text>
      </View>
      <Ionicons name="chevron-forward" size={13} color={Colors.textMuted} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.lg,
  },

  // Block A — Header
  header: {
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Block B — SOS Hero
  sosSection: {
    flex: 2,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  capLabel: {
    fontSize: 10,
    fontWeight: FontWeight.bold,
    color: Colors.textMuted,
    letterSpacing: LetterSpacing.caps,
  },
  sosCenterWrapper: {
    width: 172, height: 172,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pulseRing: {
    position: 'absolute',
    width: 172, height: 172, borderRadius: 86,
    borderWidth: 2, borderColor: Colors.danger,
  },
  sosButton: {
    width: 140, height: 140, borderRadius: 70,
    backgroundColor: Colors.danger,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: Colors.dangerDim,
    shadowColor: Colors.danger,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5, shadowRadius: 18, elevation: 14,
  },
  sosLabel:   { fontSize: FontSize.xxxl, fontWeight: FontWeight.black, color: Colors.white, letterSpacing: 4 },
  sosHint:    { fontSize: 9, color: Colors.white + '99', letterSpacing: LetterSpacing.caps, marginTop: 3 },
  sosCaption: { fontSize: 10, color: Colors.textMuted, letterSpacing: 0.3 },

  // Block C — Stats
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderWidth: 1, borderColor: Colors.border,
    alignItems: 'center',
  },
  statValue: { fontSize: FontSize.xl, fontWeight: FontWeight.black, marginBottom: 3 },
  statLabel: {
    fontSize: 9, color: Colors.textMuted,
    fontWeight: FontWeight.semibold,
    letterSpacing: LetterSpacing.caps,
    textAlign: 'center',
  },

  // Block D — Actions
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  actionCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1, borderColor: Colors.border,
    paddingVertical: 11,
    paddingHorizontal: Spacing.sm,
    gap: Spacing.sm,
  },
  actionIconWrap: {
    width: 34, height: 34, borderRadius: Radius.sm,
    backgroundColor: Colors.primaryMuted,
    borderWidth: 1, borderColor: Colors.primarySubtle,
    justifyContent: 'center', alignItems: 'center',
  },
  actionTextWrap: { flex: 1 },
  actionLabel: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.textPrimary },
  actionDesc:  { fontSize: 10, color: Colors.textMuted, marginTop: 1 },

  // Block E — Alerts
  alertsBox: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1, borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
  },
  alertsHeader: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  countBadge: {
    backgroundColor: Colors.surfaceElevated,
    borderRadius: Radius.full,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  countBadgeText: { fontSize: 10, color: Colors.textMuted, fontWeight: FontWeight.semibold },

  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  emptyTitle:    { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.textSecondary },
  emptySubtitle: { fontSize: 11, color: Colors.textMuted },

  alertRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: Spacing.sm, gap: Spacing.sm,
  },
  alertRowBorder: { borderBottomWidth: 1, borderBottomColor: Colors.borderSubtle },
  alertDot:  { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.danger },
  alertBody: { flex: 1 },
  alertTime:   { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.textPrimary },
  alertCoords: { fontSize: 10, color: Colors.textMuted, marginTop: 1 },
  alertBadge: {
    backgroundColor: Colors.dangerMuted, borderRadius: Radius.full,
    paddingHorizontal: 6, paddingVertical: 2,
    borderWidth: 1, borderColor: Colors.danger + '30',
  },
  alertBadgeText: {
    fontSize: 9, color: Colors.danger,
    fontWeight: FontWeight.bold, letterSpacing: LetterSpacing.caps,
  },
});
