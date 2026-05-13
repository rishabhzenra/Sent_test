import { useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, Clipboard, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocation } from '../../hooks/useLocation';
import { Colors, Spacing, FontSize, Radius } from '../../constants/theme';

export default function LocationScreen() {
  const insets = useSafeAreaInsets();
  const { data, loading, error, fetchLocation, openSettings } = useLocation();

  // Auto-fetch on mount
  useEffect(() => {
    fetchLocation();
  }, []);

  const copyCoords = () => {
    if (!data) return;
    const text = `${data.latitude}, ${data.longitude}`;
    Clipboard.setString(text);
    Alert.alert('Copied', `Coordinates copied:\n${text}`);
  };

  const formatTs = (iso: string) =>
    new Date(iso).toLocaleString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
      hour12: true,
    });

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + Spacing.lg,
          paddingBottom: 60 + Math.max(insets.bottom, 8) + Spacing.xl,
        },
      ]}
    >
      <Text style={styles.title}>My Location</Text>
      <Text style={styles.subtitle}>Current GPS coordinates</Text>

      {/* Main coordinate card */}
      <View style={styles.coordCard}>
        <View style={styles.coordHeader}>
          <Text style={styles.coordHeaderIcon}>📍</Text>
          <Text style={styles.coordHeaderTitle}>
            {loading ? 'Fetching location…' : data ? 'Location Found' : 'No Location'}
          </Text>
          {data && !loading && (
            <View style={styles.accuracyBadge}>
              <Text style={styles.accuracyText}>
                ±{data.accuracy ? Math.round(data.accuracy) : '?'}m
              </Text>
            </View>
          )}
        </View>

        {loading && (
          <View style={styles.loadingBox}>
            <ActivityIndicator color={Colors.primary} size="large" />
            <Text style={styles.loadingText}>Acquiring GPS signal…</Text>
          </View>
        )}

        {error && !loading && (
          <View style={styles.errorBox}>
            <Text style={styles.errorIcon}>⚠️</Text>
            <Text style={styles.errorText}>{error}</Text>
            {error.includes('permission') && (
              <TouchableOpacity style={styles.settingsBtn} onPress={openSettings}>
                <Text style={styles.settingsBtnText}>Open Settings</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {data && !loading && (
          <View style={styles.coordBody}>
            <CoordRow
              label="Latitude"
              value={data.latitude.toFixed(6)}
              unit="°N"
            />
            <CoordRow
              label="Longitude"
              value={data.longitude.toFixed(6)}
              unit="°E"
            />
            {data.altitude !== null && (
              <CoordRow
                label="Altitude"
                value={data.altitude.toFixed(1)}
                unit="m"
              />
            )}
            <CoordRow
              label="Accuracy"
              value={data.accuracy ? Math.round(data.accuracy).toString() : '—'}
              unit="m"
            />
            <View style={styles.timestampRow}>
              <Text style={styles.tsLabel}>Captured at</Text>
              <Text style={styles.tsValue}>{formatTs(data.timestamp)}</Text>
            </View>
          </View>
        )}
      </View>

      {/* Action buttons */}
      <View style={styles.btnRow}>
        <TouchableOpacity
          style={[styles.btn, styles.btnPrimary]}
          onPress={fetchLocation}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color={Colors.white} size="small" />
            : <Text style={styles.btnPrimaryText}>🔄 Refresh</Text>}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btn, styles.btnSecondary, !data && styles.btnDisabled]}
          onPress={copyCoords}
          disabled={!data}
        >
          <Text style={styles.btnSecondaryText}>📋 Copy</Text>
        </TouchableOpacity>
      </View>

      {/* Maps hint */}
      {data && (
        <View style={styles.mapsCard}>
          <Text style={styles.mapsLabel}>Coordinates</Text>
          <Text style={styles.mapsCoords} selectable>
            {data.latitude.toFixed(6)}, {data.longitude.toFixed(6)}
          </Text>
          <Text style={styles.mapsHint}>
            Long-press the coordinates above to select and copy manually.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

function CoordRow({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <View style={styles.coordRow}>
      <Text style={styles.coordLabel}>{label}</Text>
      <View style={styles.coordValueRow}>
        <Text style={styles.coordValue}>{value}</Text>
        <Text style={styles.coordUnit}>{unit}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg },
  title: { fontSize: FontSize.xxl, fontWeight: '700', color: Colors.textPrimary },
  subtitle: { fontSize: FontSize.md, color: Colors.textSecondary, marginTop: 4, marginBottom: Spacing.xl },

  coordCard: {
    backgroundColor: Colors.surface, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.border, marginBottom: Spacing.lg,
    overflow: 'hidden',
  },
  coordHeader: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    padding: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
    backgroundColor: Colors.surfaceElevated,
  },
  coordHeaderIcon: { fontSize: 18 },
  coordHeaderTitle: { fontSize: FontSize.md, fontWeight: '600', color: Colors.textPrimary, flex: 1 },
  accuracyBadge: {
    backgroundColor: Colors.success + '25',
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm, paddingVertical: 3,
  },
  accuracyText: { fontSize: FontSize.xs, color: Colors.success, fontWeight: '600' },

  loadingBox: { padding: Spacing.xl, alignItems: 'center', gap: Spacing.md },
  loadingText: { color: Colors.textSecondary, fontSize: FontSize.md },

  errorBox: { padding: Spacing.lg, alignItems: 'center', gap: Spacing.sm },
  errorIcon: { fontSize: 28 },
  errorText: { color: Colors.warning, fontSize: FontSize.md, textAlign: 'center' },
  settingsBtn: {
    marginTop: Spacing.sm,
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm, paddingHorizontal: Spacing.lg,
  },
  settingsBtnText: { color: Colors.white, fontWeight: '600' },

  coordBody: { padding: Spacing.md, gap: 2 },
  coordRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  coordLabel: { fontSize: FontSize.md, color: Colors.textSecondary },
  coordValueRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  coordValue: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.textPrimary },
  coordUnit: { fontSize: FontSize.sm, color: Colors.textMuted },
  timestampRow: {
    paddingTop: Spacing.sm, gap: 4,
  },
  tsLabel: { fontSize: FontSize.sm, color: Colors.textMuted },
  tsValue: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: '500' },

  btnRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.lg },
  btn: { flex: 1, borderRadius: Radius.md, padding: Spacing.md, alignItems: 'center' },
  btnPrimary: { backgroundColor: Colors.primary },
  btnPrimaryText: { color: Colors.white, fontWeight: '600', fontSize: FontSize.md },
  btnSecondary: {
    backgroundColor: Colors.surface,
    borderWidth: 1, borderColor: Colors.border,
  },
  btnSecondaryText: { color: Colors.textPrimary, fontWeight: '600', fontSize: FontSize.md },
  btnDisabled: { opacity: 0.4 },

  mapsCard: {
    backgroundColor: Colors.surfaceElevated, borderRadius: Radius.md,
    borderWidth: 1, borderColor: Colors.border,
    padding: Spacing.md, gap: Spacing.xs,
  },
  mapsLabel: { fontSize: FontSize.sm, color: Colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },
  mapsCoords: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.primary },
  mapsHint: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
});
