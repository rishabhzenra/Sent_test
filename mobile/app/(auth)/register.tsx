import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, Alert, ActivityIndicator,
  ScrollView,
} from 'react-native';
import { Link, router } from 'expo-router';
import { registerUser } from '../../services/auth.service';
import LogoMark from '../../components/LogoMark';
import { Colors, Spacing, FontSize, FontWeight, Radius, LetterSpacing } from '../../constants/theme';

export default function RegisterScreen() {
  const [name,    setName]    = useState('');
  const [phone,   setPhone]   = useState('');
  const [pass,    setPass]    = useState('');
  const [confirm, setConfirm] = useState('');
  const [focus,   setFocus]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name.trim() || !phone.trim() || !pass || !confirm) {
      Alert.alert('Incomplete', 'Please fill in all fields.'); return;
    }
    if (!/^\d{10}$/.test(phone.trim())) {
      Alert.alert('Invalid Number', 'Enter a valid 10-digit mobile number.'); return;
    }
    if (pass.length < 6) {
      Alert.alert('Weak Password', 'Password must be at least 6 characters.'); return;
    }
    if (pass !== confirm) {
      Alert.alert('Mismatch', 'Passwords do not match.'); return;
    }
    setLoading(true);
    try {
      await registerUser(phone.trim(), pass, name.trim());
      router.push({ pathname: '/(auth)/otp', params: { phone: phone.trim(), flow: 'register' } });
    } catch (err: any) {
      Alert.alert('Registration Failed', err.message);
    } finally {
      setLoading(false);
    }
  };

  const Field = ({
    id, label, value, onChange, placeholder, secure, keyboard, maxLen,
  }: {
    id: string; label: string; value: string; onChange: (v: string) => void;
    placeholder: string; secure?: boolean; keyboard?: any; maxLen?: number;
  }) => (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, focus === id && styles.inputFocused]}
        placeholder={placeholder}
        placeholderTextColor={Colors.textDisabled}
        value={value}
        onChangeText={onChange}
        secureTextEntry={secure}
        keyboardType={keyboard}
        maxLength={maxLen}
        autoCapitalize={id === 'name' ? 'words' : 'none'}
        onFocus={() => setFocus(id)}
        onBlur={() => setFocus('')}
      />
    </View>
  );

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        <View style={styles.logoSection}>
          <LogoMark size="md" orientation="horizontal" />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Create Account</Text>
          <Text style={styles.cardSubtitle}>Register to activate Sentinel protection</Text>

          <Field id="name" label="FULL NAME"
            value={name} onChange={setName} placeholder="Your full name" />

          {/* Phone with prefix */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>MOBILE NUMBER</Text>
            <View style={[styles.phoneRow, focus === 'phone' && styles.inputFocused]}>
              <View style={styles.prefix}>
                <Text style={styles.prefixText}>+91</Text>
                <View style={styles.divider} />
              </View>
              <TextInput
                style={styles.phoneInput}
                placeholder="0000 000 000"
                placeholderTextColor={Colors.textDisabled}
                value={phone}
                onChangeText={(v) => setPhone(v.replace(/\D/g, ''))}
                keyboardType="phone-pad"
                maxLength={10}
                onFocus={() => setFocus('phone')}
                onBlur={() => setFocus('')}
              />
            </View>
          </View>

          <Field id="pass" label="PASSWORD"
            value={pass} onChange={setPass}
            placeholder="Min. 6 characters" secure />

          <Field id="confirm" label="CONFIRM PASSWORD"
            value={confirm} onChange={setConfirm}
            placeholder="Re-enter password" secure />

          <TouchableOpacity
            style={[styles.btn, loading && styles.btnDisabled]}
            onPress={handleRegister} disabled={loading} activeOpacity={0.85}
          >
            {loading
              ? <ActivityIndicator color={Colors.white} size="small" />
              : <Text style={styles.btnText}>SEND OTP</Text>}
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already registered?  </Text>
          <Link href="/(auth)/login" style={styles.footerLink}>Sign In</Link>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root:   { flex: 1, backgroundColor: Colors.background },
  scroll: { flexGrow: 1, padding: Spacing.lg, paddingVertical: Spacing.xl },

  logoSection: { alignItems: 'flex-start', marginBottom: Spacing.xl },

  card: {
    backgroundColor: Colors.surface, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.border, padding: Spacing.lg,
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

  fieldGroup: { marginBottom: Spacing.md },
  label: {
    fontSize: FontSize.xs, fontWeight: FontWeight.semibold,
    color: Colors.textMuted, letterSpacing: LetterSpacing.caps,
    marginBottom: Spacing.xs,
  },
  input: {
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.md, paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md, color: Colors.textPrimary,
    fontSize: FontSize.md, fontWeight: FontWeight.medium,
  },
  inputFocused: { borderColor: Colors.primary },

  phoneRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.md, overflow: 'hidden',
  },
  prefix: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md },
  prefixText: { fontSize: FontSize.md, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  divider: { width: 1, height: 20, backgroundColor: Colors.border, marginLeft: Spacing.md },
  phoneInput: {
    flex: 1, paddingVertical: Spacing.md, paddingHorizontal: Spacing.md,
    color: Colors.textPrimary, fontSize: FontSize.md, fontWeight: FontWeight.medium,
    letterSpacing: LetterSpacing.wide,
  },

  btn: {
    backgroundColor: Colors.primary, borderRadius: Radius.md,
    paddingVertical: Spacing.md, alignItems: 'center', minHeight: 52,
    marginTop: Spacing.sm,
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
