import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, spacing } from '../theme';

// Henüz yapılmamış özellikler için geçici kart.
export function Placeholder({ text }: { text: string }) {
  return (
    <View style={styles.card}>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    padding: spacing.lg,
  },
  text: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
  },
});
