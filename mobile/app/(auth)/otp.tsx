import { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, Alert, ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { verifyOTP } from '../../services/auth.service';
import { useAuthStore } from '../../store/auth.store';
import LogoMark from '../../components/LogoMark';
import { Colors, Spacing, FontSize, FontWeight, Radius, LetterSpacing } from '../../constants/theme';

const OTP_LENGTH = 6;
const STATIC_HINT = '123456';

export default function OTPScreen() {
  const { phone, flow } = useLocalSearchParams<{ phone: string; flow: 'register' | 'login' }>();
  const setUser = useAuthStore((s) => s.setUser);

  const [otp,      setOtp]      = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [loading,  setLoading]  = useState(false);
  const [timer,    setTimer]    = useState(30);
  const [attempts, setAttempts] = useState(0);
  const [locked,   setLocked]   = useState(false);
  const [lockSec,  setLockSec]  = useState(0);
  const refs = useRef<(TextInput | null)[]>([]);

  useEffect(() => {
    if (timer <= 0) return;
    const id = setTimeout(() => setTimer(t => t - 1), 1000);
    return () => clearTimeout(id);
  }, [timer]);

  useEffect(() => {
    if (!locked || lockSec <= 0) return;
    const id = setTimeout(() => {
      setLockSec(s => {
        if (s <= 1) { setLocked(false); setAttempts(0); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => clearTimeout(id);
  }, [locked, lockSec]);

  const handleChange = (val: string, i: number) => {
    if (!/^\d*$/.test(val)) return;
    const next = [...otp];
    next[i] = val.slice(-1);
    setOtp(next);
    if (val && i < OTP_LENGTH - 1) refs.current[i + 1]?.focus();
  };

  const handleKey = (e: any, i: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[i] && i > 0) {
      refs.current[i - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    if (locked) return;
    const code = otp.join('');
    if (code.length < OTP_LENGTH) { Alert.alert('Incomplete', 'Enter the 6-digit OTP.'); return; }
    setLoading(true);
    try {
      const user = await verifyOTP(phone!, code);
      setUser(user);
      router.replace('/(tabs)');
    } catch (err: any) {
      const next = attempts + 1;
      setAttempts(next);
      if (next >= 3) { setLocked(true); setLockSec(60); }
      else Alert.alert('Incorrect OTP', `${3 - next} attempt${3 - next !== 1 ? 's' : ''} remaining.`);
      setOtp(Array(OTP_LENGTH).fill(''));
      refs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const maskedPhone = phone
    ? `+91  ${phone.slice(0, 2)}${'•'.repeat(6)}${phone.slice(-2)}`
    : '';

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={styles.inner}>

        {/* Back */}
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={20} color={Colors.textSecondary} />
        </TouchableOpacity>

        {/* Logo */}
        <LogoMark size="sm" orientation="horizontal" />

        {/* Header */}
        <View style={styles.headerSection}>
          <Text style={styles.title}>Verify OTP</Text>
          <Text style={styles.subtitle}>
            6-digit code sent to{' '}
            <Text style={styles.phoneHighlight}>{maskedPhone}</Text>
          </Text>
        </View>

        {/* Demo badge */}
        <View style={styles.demoBadge}>
          <View style={styles.demoDot} />
          <Text style={styles.demoText}>DEMO MODE  ·  OTP is {STATIC_HINT}</Text>
        </View>

        {/* OTP boxes */}
        <View style={styles.otpRow}>
          {Array(OTP_LENGTH).fill(null).map((_, i) => (
            <TextInput
              key={i}
              ref={r => { refs.current[i] = r; }}
              style={[
                styles.box,
                otp[i]   ? styles.boxFilled  : null,
                locked   ? styles.boxLocked  : null,
              ]}
              value={otp[i]}
              onChangeText={v => handleChange(v, i)}
              onKeyPress={e => handleKey(e, i)}
              keyboardType="numeric"
              maxLength={1}
              editable={!locked && !loading}
              textAlign="center"
              selectionColor={Colors.primary}
            />
          ))}
        </View>

        {locked && (
          <Text style={styles.lockMsg}>Too many attempts — retry in {lockSec}s</Text>
        )}

        {/* Verify button */}
        <TouchableOpacity
          style={[styles.btn, (loading || locked) && styles.btnDisabled]}
          onPress={handleVerify}
          disabled={loading || locked}
          activeOpacity={0.85}
        >
          {loading
            ? <ActivityIndicator color={Colors.white} size="small" />
            : <Text style={styles.btnText}>VERIFY & CONTINUE</Text>}
        </TouchableOpacity>

        {/* Resend */}
        <View style={styles.resendRow}>
          {timer > 0 ? (
            <Text style={styles.timerText}>Resend OTP in {timer}s</Text>
          ) : (
            <TouchableOpacity onPress={() => {
              setTimer(30);
              setOtp(Array(OTP_LENGTH).fill(''));
              setAttempts(0);
            }}>
              <Text style={styles.resendText}>Resend OTP</Text>
            </TouchableOpacity>
          )}
        </View>

      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root:  { flex: 1, backgroundColor: Colors.background },
  inner: { flex: 1, padding: Spacing.lg, paddingTop: Spacing.xl },

  backBtn: {
    width: 40, height: 40, borderRadius: Radius.md,
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: Spacing.xl,
  },

  headerSection: { marginTop: Spacing.xl, marginBottom: Spacing.lg },
  title: {
    fontSize: FontSize.xxxl, fontWeight: FontWeight.bold,
    color: Colors.textPrimary, marginBottom: Spacing.xs,
  },
  subtitle:       { fontSize: FontSize.md, color: Colors.textSecondary, lineHeight: 22 },
  phoneHighlight: { color: Colors.textPrimary, fontWeight: FontWeight.semibold },

  demoBadge: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.primaryMuted, borderRadius: Radius.sm,
    borderWidth: 1, borderColor: Colors.primarySubtle,
    paddingVertical: Spacing.xs + 2, paddingHorizontal: Spacing.md,
    alignSelf: 'flex-start', marginBottom: Spacing.xl,
  },
  demoDot:  { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.primary },
  demoText: {
    fontSize: FontSize.xs, color: Colors.primary,
    fontWeight: FontWeight.semibold, letterSpacing: LetterSpacing.caps,
  },

  otpRow: {
    flexDirection: 'row', gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  box: {
    flex: 1, height: 56, borderRadius: Radius.md,
    borderWidth: 1.5, borderColor: Colors.border,
    backgroundColor: Colors.surface,
    color: Colors.textPrimary,
    fontSize: FontSize.xl, fontWeight: FontWeight.bold,
  },
  boxFilled: { borderColor: Colors.primary, backgroundColor: Colors.primaryMuted },
  boxLocked: { borderColor: Colors.danger, opacity: 0.5 },

  lockMsg: {
    color: Colors.danger, fontSize: FontSize.sm,
    textAlign: 'center', marginVertical: Spacing.sm,
  },

  btn: {
    backgroundColor: Colors.primary, borderRadius: Radius.md,
    paddingVertical: Spacing.md, alignItems: 'center',
    minHeight: 52, marginTop: Spacing.lg,
  },
  btnDisabled: { opacity: 0.5 },
  btnText: {
    color: Colors.white, fontSize: FontSize.sm,
    fontWeight: FontWeight.bold, letterSpacing: LetterSpacing.caps,
  },

  resendRow: { alignItems: 'center', marginTop: Spacing.lg },
  timerText: { color: Colors.textMuted, fontSize: FontSize.sm },
  resendText: {
    color: Colors.primary, fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
});
