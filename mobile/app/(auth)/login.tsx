import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, Alert, ActivityIndicator,
  ScrollView,
} from 'react-native';
import { Link, router } from 'expo-router';
import { checkPhoneExists } from '../../services/auth.service';
import LogoMark from '../../components/LogoMark';
import { Colors, Spacing, FontSize, FontWeight, Radius, LetterSpacing } from '../../constants/theme';

export default function LoginScreen() {
  const [phone, setPhone]     = useState('');
  const [focused, setFocused] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    const trimPhone = phone.trim();
    if (!trimPhone || !/^\d{10}$/.test(trimPhone)) {
      Alert.alert('Invalid Number', 'Enter a valid 10-digit mobile number.');
      return;
    }
    setLoading(true);
    try {
      await checkPhoneExists(trimPhone);
      router.push({ pathname: '/(auth)/otp', params: { phone: trimPhone, flow: 'login' } });
    } catch (err: any) {
      Alert.alert('Not Found', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        {/* Logo */}
        <View style={styles.logoSection}>
          <LogoMark size="lg" orientation="vertical" />
          <Text style={styles.tagline}>Personal Safety Platform</Text>
        </View>

        {/* Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Sign In</Text>
          <Text style={styles.cardSubtitle}>Enter your registered mobile number</Text>

          <Text style={styles.label}>MOBILE NUMBER</Text>
          <View style={[styles.inputWrapper, focused && styles.inputWrapperFocused]}>
            <View style={styles.prefix}>
              <Text style={styles.prefixText}>+91</Text>
              <View style={styles.prefixDivider} />
            </View>
            <TextInput
              style={styles.input}
              placeholder="0000 000 000"
              placeholderTextColor={Colors.textDisabled}
              value={phone}
              onChangeText={(v) => setPhone(v.replace(/\D/g, ''))}
              keyboardType="phone-pad"
              maxLength={10}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
            />
          </View>

          <TouchableOpacity
            style={[styles.btn, loading && styles.btnDisabled]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading
              ? <ActivityIndicator color={Colors.white} size="small" />
              : <Text style={styles.btnText}>SEND OTP</Text>}
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>New to Sentinel?  </Text>
          <Link href="/(auth)/register" style={styles.footerLink}>Create Account</Link>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root:   { flex: 1, backgroundColor: Colors.background },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: Spacing.lg, paddingVertical: Spacing.xxl },

  logoSection: { alignItems: 'center', marginBottom: Spacing.xxl },
  tagline: {
    fontSize: FontSize.sm, color: Colors.textMuted,
    letterSpacing: LetterSpacing.caps, textTransform: 'uppercase',
    marginTop: Spacing.md,
  },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  cardTitle: {
    fontSize: FontSize.xxl, fontWeight: FontWeight.bold,
    color: Colors.textPrimary, marginBottom: Spacing.xs,
  },
  cardSubtitle: {
    fontSize: FontSize.md, color: Colors.textSecondary,
    marginBottom: Spacing.lg,
  },

  label: {
    fontSize: FontSize.xs, fontWeight: FontWeight.semibold,
    color: Colors.textMuted, letterSpacing: LetterSpacing.caps,
    marginBottom: Spacing.xs,
  },

  inputWrapper: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.md, marginBottom: Spacing.lg,
    overflow: 'hidden',
  },
  inputWrapperFocused: { borderColor: Colors.primary },
  prefix: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md },
  prefixText: { fontSize: FontSize.md, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  prefixDivider: { width: 1, height: 20, backgroundColor: Colors.border, marginLeft: Spacing.md },
  input: {
    flex: 1, paddingVertical: Spacing.md, paddingHorizontal: Spacing.md,
    color: Colors.textPrimary, fontSize: FontSize.lg, fontWeight: FontWeight.medium,
    letterSpacing: LetterSpacing.wide,
  },

  btn: {
    backgroundColor: Colors.primary, borderRadius: Radius.md,
    paddingVertical: Spacing.md, alignItems: 'center',
    minHeight: 52,
  },
  btnDisabled: { opacity: 0.5 },
  btnText: {
    color: Colors.white, fontSize: FontSize.sm,
    fontWeight: FontWeight.bold, letterSpacing: LetterSpacing.caps,
  },

  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  footerText: { color: Colors.textMuted, fontSize: FontSize.sm },
  footerLink: { color: Colors.primary, fontSize: FontSize.sm, fontWeight: FontWeight.semibold },
});
