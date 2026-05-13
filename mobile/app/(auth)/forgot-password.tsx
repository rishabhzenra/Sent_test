import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Colors, Spacing, FontSize } from '../../constants/theme';

// Password reset is not applicable in OTP-based auth.
// This screen is kept as a placeholder to avoid broken navigation links.
export default function ForgotPasswordScreen() {
  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.back} onPress={() => router.back()}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>
      <Text style={styles.title}>Forgot Password?</Text>
      <Text style={styles.subtitle}>
        Use your registered mobile number to log in via OTP — no password needed.
      </Text>
      <TouchableOpacity style={styles.button} onPress={() => router.replace('/(auth)/login')}>
        <Text style={styles.buttonText}>Go to Login</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, padding: Spacing.xl, justifyContent: 'center' },
  back: { position: 'absolute', top: Spacing.xxl * 1.5, left: Spacing.xl },
  backText: { color: Colors.primary, fontSize: FontSize.md },
  title: { fontSize: FontSize.xxxl, fontWeight: '700', color: Colors.textPrimary, marginBottom: Spacing.sm },
  subtitle: { fontSize: FontSize.md, color: Colors.textSecondary, marginBottom: Spacing.xl, lineHeight: 22 },
  button: { backgroundColor: Colors.primary, borderRadius: 12, padding: Spacing.md, alignItems: 'center' },
  buttonText: { color: Colors.white, fontSize: FontSize.md, fontWeight: '600' },
});
