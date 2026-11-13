import { Pressable, StyleSheet, View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { T } from './ui';

/** A selectable row (radio-style) with a title and optional helper text. */
export function ChoiceRow({
  title,
  hint,
  selected,
  onPress,
}: {
  title: string;
  hint?: string;
  selected: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.row,
        { backgroundColor: selected ? theme.primarySoft : theme.card, borderColor: selected ? theme.primary : theme.border },
      ]}>
      <View style={styles.text}>
        <T kind="bodyBold" color={selected ? 'primary' : 'text'}>
          {title}
        </T>
        {hint ? (
          <T kind="small" color="textSecondary">
            {hint}
          </T>
        ) : null}
      </View>
    </Pressable>
  );
}

/** Compact pills laid out in a wrapping row, one selected at a time. */
export function ChoiceChips<V extends string | number>({
  options,
  value,
  onChange,
  format = String,
}: {
  options: readonly V[];
  value: V;
  onChange: (value: V) => void;
  format?: (value: V) => string;
}) {
  const theme = useTheme();
  return (
    <View accessibilityRole="radiogroup" style={styles.chips}>
      {options.map((option) => {
        const selected = option === value;
        return (
          <Pressable
            key={String(option)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => onChange(option)}
            style={[
              styles.chip,
              {
                backgroundColor: selected ? theme.primary : theme.card,
                borderColor: selected ? theme.primary : theme.border,
              },
            ]}>
            <T kind="bodyBold" color={selected ? 'onPrimary' : 'text'}>
              {format(option)}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { borderWidth: 1.5, borderRadius: Radius.md, padding: Spacing.three },
  text: { gap: Spacing.half },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  chip: {
    minWidth: 56,
    minHeight: 44,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.pill,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
