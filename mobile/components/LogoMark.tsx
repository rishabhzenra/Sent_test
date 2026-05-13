import { View, Text, StyleSheet } from 'react-native';
import { Colors, FontSize, FontWeight, LetterSpacing, Radius, Spacing } from '../constants/theme';

interface LogoMarkProps {
  size?: 'sm' | 'md' | 'lg';
  orientation?: 'horizontal' | 'vertical';
}

const config = {
  sm: { markSize: 28, markFont: 14, wordFont: FontSize.md,  gap: Spacing.sm  },
  md: { markSize: 40, markFont: 20, wordFont: FontSize.xl,  gap: Spacing.md  },
  lg: { markSize: 56, markFont: 28, wordFont: FontSize.xxl, gap: Spacing.md  },
};

export default function LogoMark({ size = 'md', orientation = 'horizontal' }: LogoMarkProps) {
  const c = config[size];
  const isHorizontal = orientation === 'horizontal';

  return (
    <View style={[styles.root, isHorizontal ? styles.horizontal : styles.vertical]}>
      {/* Geometric mark */}
      <View style={[
        styles.mark,
        {
          width: c.markSize,
          height: c.markSize,
          borderRadius: c.markSize * 0.22,
        },
      ]}>
        <Text style={[styles.markLetter, { fontSize: c.markFont }]}>S</Text>
      </View>

      {/* Wordmark */}
      <Text style={[
        styles.wordmark,
        { fontSize: c.wordFont },
        isHorizontal ? { marginLeft: Spacing.sm } : { marginTop: Spacing.xs },
      ]}>
        <Text style={styles.wordWhite}>SENTI</Text>
        <Text style={styles.wordBlue}>NEL</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center' },
  horizontal: { flexDirection: 'row' },
  vertical: { flexDirection: 'column' },
  mark: {
    backgroundColor: Colors.primarySubtle,
    borderWidth: 1,
    borderColor: Colors.primary + '60',
    justifyContent: 'center',
    alignItems: 'center',
  },
  markLetter: {
    color: Colors.primary,
    fontWeight: FontWeight.black,
    letterSpacing: -0.5,
  },
  wordmark: {
    fontWeight: FontWeight.black,
    letterSpacing: LetterSpacing.widest,
  },
  wordWhite: { color: Colors.textPrimary },
  wordBlue:  { color: Colors.primary },
});
