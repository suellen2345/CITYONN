import { openURL } from 'expo-linking';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { CatalogAction } from '@/components/catalog-action';
import { CatalogEmpty } from '@/components/catalog-screen';
import { SectionTitle } from '@/components/section-title';
import { tokens } from '@/theme';
import type { BusinessContact } from '@/types';
import { resolveContact } from '@/utils/contact-destination';

export function ContactChannels({ contacts }: { contacts: readonly BusinessContact[] }) {
  const [error, setError] = useState(false);
  const [pending, setPending] = useState<string>();
  const channels = [
    ...new Map(
      contacts.flatMap((contact) => {
        const channel = resolveContact(contact);
        return channel ? [[contact.kind + ':' + channel.value, channel] as const] : [];
      }),
    ).entries(),
  ];
  return (
    <View style={styles.group}>
      <SectionTitle title="Canais de contato" compact />
      {channels.length ? (
        channels.map(([key, channel]) => (
          <View key={key} style={styles.channel}>
            <Text style={styles.text}>
              {channel.label}
              {channel.demo ? ' · Demonstração' : ''}
            </Text>
            <Text style={styles.copy}>{channel.value}</Text>
            {!!channel.destination && (
              <CatalogAction
                label={'Abrir ' + channel.label}
                tone="text"
                style={styles.inline}
                loading={pending === key}
                disabled={!!pending}
                onPress={async () => {
                  if (!channel.destination) return;
                  setError(false);
                  setPending(key);
                  try {
                    await openURL(channel.destination);
                  } catch {
                    setError(true);
                  } finally {
                    setPending(undefined);
                  }
                }}
              />
            )}
          </View>
        ))
      ) : (
        <CatalogEmpty message="Nenhum canal de contato público disponível." />
      )}
      {channels.some(([, channel]) => channel.demo) && (
        <Text style={styles.copy}>
          Os contatos de demonstração são fictícios e não abrem aplicativos externos.
        </Text>
      )}
      {error && (
        <CatalogEmpty message="Não foi possível abrir este canal. Você pode tentar novamente." />
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  group: { gap: tokens.spacing.sm },
  channel: {
    gap: tokens.spacing.xs,
    padding: tokens.spacing.md,
    backgroundColor: tokens.colors.card,
    borderRadius: tokens.radii.card,
  },
  text: { ...tokens.typography.emphasis, color: tokens.colors.textPrimary },
  copy: { ...tokens.typography.secondary, color: tokens.colors.textSecondary },
  inline: { alignSelf: 'flex-start', paddingHorizontal: 0 },
});
