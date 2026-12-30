import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { CatalogAction } from '@/components/catalog-action';
import { tokens } from '@/theme';

import { formatCampaignTime } from './merchant-campaign';
import { MerchantField } from './merchant-fields';
import { PublicationDialog } from './merchant-publication-form';

const twoDigits = (value: number) => String(value).padStart(2, '0');

export function PublicationDateField({
  label,
  value,
  onChange,
  editable,
  timezone,
  error,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  editable: boolean;
  timezone?: string;
  error?: string;
}) {
  const [picking, setPicking] = useState(false);
  return (
    <View style={styles.group}>
      <MerchantField
        label={label}
        required
        error={error}
        value={value}
        onChangeText={onChange}
        placeholder="DD/MM/AAAA HH:MM"
        editable={editable}
        maxLength={16}
      />
      {editable && timezone && (
        <CatalogAction
          label={'Escolher data e horário de ' + label.toLowerCase()}
          icon="calendar"
          tone="row"
          onPress={() => setPicking(true)}
        />
      )}
      {picking && timezone && (
        <DatePicker
          label={label}
          value={value}
          timezone={timezone}
          close={() => setPicking(false)}
          apply={(next) => {
            onChange(next);
            setPicking(false);
          }}
        />
      )}
    </View>
  );
}

function DatePicker({
  label,
  value,
  timezone,
  close,
  apply,
}: {
  label: string;
  value: string;
  timezone: string;
  close: () => void;
  apply: (value: string) => void;
}) {
  const validShape = /^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/.test(value);
  const current = validShape ? value : formatCampaignTime(new Date().toISOString(), timezone);
  const [day, month, year, hour, minute] = current.split(/[\/ :]/).map(Number);
  const [page, setPage] = useState(new Date(Date.UTC(year, month - 1, 1)));
  const [selected, setSelected] = useState(day);
  const [hours, setHours] = useState(twoDigits(hour));
  const [minutes, setMinutes] = useState(twoDigits(minute));
  const pageYear = page.getUTCFullYear();
  const pageMonth = page.getUTCMonth();
  const days = new Date(Date.UTC(pageYear, pageMonth + 1, 0)).getUTCDate();
  const complete =
    selected >= 1 &&
    selected <= days &&
    /^\d{1,2}$/.test(hours) &&
    Number(hours) < 24 &&
    /^\d{1,2}$/.test(minutes) &&
    Number(minutes) < 60;

  function move(offset: number) {
    setPage(new Date(Date.UTC(pageYear, pageMonth + offset, 1)));
    setSelected(0);
  }

  return (
    <PublicationDialog title={'Escolher ' + label.toLowerCase()} close={close}>
      <Text style={styles.month}>
        {page.toLocaleDateString('pt-BR', {
          month: 'long',
          year: 'numeric',
          timeZone: 'UTC',
        })}
      </Text>
      <View style={styles.row}>
        <CatalogAction label="Mês anterior" tone="neutral" onPress={() => move(-1)} />
        <CatalogAction label="Próximo mês" tone="neutral" onPress={() => move(1)} />
      </View>
      <View style={styles.grid}>
        {Array.from({ length: days }, (_, index) => index + 1).map((number) => (
          <CatalogAction
            key={number}
            label={String(number)}
            accessibilityLabel={'Dia ' + number}
            style={styles.day}
            tone={number === selected ? 'brand' : 'neutral'}
            accessibilityState={{ selected: number === selected }}
            onPress={() => setSelected(number)}
          />
        ))}
      </View>
      <View style={styles.row}>
        <View style={styles.time}>
          <MerchantField
            label="Hora (0 a 23)"
            value={hours}
            onChangeText={setHours}
            keyboardType="number-pad"
            maxLength={2}
          />
          <View style={styles.row}>
            <CatalogAction
              label="−"
              accessibilityLabel="Diminuir hora"
              tone="neutral"
              onPress={() => setHours(twoDigits(((Number(hours) || 0) + 24 - 1) % 24))}
            />
            <CatalogAction
              label="+"
              accessibilityLabel="Aumentar hora"
              tone="neutral"
              onPress={() => setHours(twoDigits(((Number(hours) || 0) + 1) % 24))}
            />
          </View>
        </View>
        <View style={styles.time}>
          <MerchantField
            label="Minutos (0 a 59)"
            value={minutes}
            onChangeText={setMinutes}
            keyboardType="number-pad"
            maxLength={2}
          />
          <View style={styles.row}>
            <CatalogAction
              label="−"
              accessibilityLabel="Diminuir minuto"
              tone="neutral"
              onPress={() => setMinutes(twoDigits(((Number(minutes) || 0) + 60 - 1) % 60))}
            />
            <CatalogAction
              label="+"
              accessibilityLabel="Aumentar minuto"
              tone="neutral"
              onPress={() => setMinutes(twoDigits(((Number(minutes) || 0) + 1) % 60))}
            />
          </View>
        </View>
      </View>
      <CatalogAction
        label="Usar data e horário"
        disabled={!complete}
        onPress={() =>
          apply(
            twoDigits(selected) +
              '/' +
              twoDigits(pageMonth + 1) +
              '/' +
              pageYear +
              ' ' +
              twoDigits(Number(hours)) +
              ':' +
              twoDigits(Number(minutes)),
          )
        }
      />
      <CatalogAction label="Cancelar" tone="text" onPress={close} />
    </PublicationDialog>
  );
}

const styles = StyleSheet.create({
  group: { gap: tokens.spacing.sm },
  month: {
    ...tokens.typography.section,
    color: tokens.colors.textPrimary,
    textTransform: 'capitalize',
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.xs },
  day: { width: tokens.sizes.touchTarget, paddingHorizontal: 0 },
  time: { flex: 1, minWidth: tokens.sizes.offerTile, gap: tokens.spacing.sm },
});
