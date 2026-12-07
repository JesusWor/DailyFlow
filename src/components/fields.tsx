import DateTimePicker from '@react-native-community/datetimepicker';
import type { ReactNode } from 'react';
import { StyleSheet, TextInput, type TextInputProps, View } from 'react-native';
import { useLanguage } from '@/i18n';
import { useTheme } from '@/theme';
import { AppText, Row } from './ui';

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.field}>
      <AppText variant="small" muted>
        {label}
      </AppText>
      {children}
    </View>
  );
}

export function TextField({ label, ...props }: TextInputProps & { label: string }) {
  const theme = useTheme();
  return (
    <Field label={label}>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={theme.muted}
        style={[styles.input, { color: theme.text, backgroundColor: theme.track }]}
        {...props}
      />
    </Field>
  );
}

interface PickerProps {
  label: string;
  mode: 'date' | 'time';
  value: Date;
  minimumDate?: Date;
  onChange: (value: Date) => void;
}

export function PickerRow({ label, mode, value, minimumDate, onChange }: PickerProps) {
  const theme = useTheme();
  const language = useLanguage();
  return (
    <Row style={styles.between}>
      <AppText>{label}</AppText>
      <DateTimePicker
        accessibilityLabel={label}
        mode={mode}
        display="compact"
        value={value}
        minimumDate={minimumDate}
        locale={language}
        themeVariant={theme.dark ? 'dark' : 'light'}
        accentColor={theme.primary}
        onValueChange={(_, date) => onChange(date)}
      />
    </Row>
  );
}

const styles = StyleSheet.create({
  field: { gap: 8 },
  input: {
    minHeight: 48,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  between: { justifyContent: 'space-between', minHeight: 40 },
});
