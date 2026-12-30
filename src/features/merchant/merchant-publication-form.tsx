import { useRouter } from 'expo-router';
import {
  StackActions,
  useNavigation,
  usePreventRemove,
  type NavigationAction,
} from 'expo-router/react-navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { Modal, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CatalogAction } from '@/components/catalog-action';
import { CatalogEmpty } from '@/components/catalog-screen';
import { SectionTitle } from '@/components/section-title';
import { PublicationLine } from '@/features/publications/publication-ui';
import { tokens } from '@/theme';

import { kindLabels, type ContentKind } from './merchant-content';
import { PublicationPhoto } from './merchant-publication-ui';

export function PublicationSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <SectionTitle title={title} compact />
      {children}
    </View>
  );
}

export function PublicationDialog({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  return (
    <Modal visible animationType="none" onRequestClose={close}>
      <SafeAreaView style={styles.screen}>
        <ScrollView contentContainerStyle={styles.dialog} keyboardShouldPersistTaps="handled">
          <SectionTitle title={title} />
          {children}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

export function usePublicationChanges(fields: unknown[], busy: boolean) {
  const snapshot = JSON.stringify(fields);
  const [saved, setSaved] = useState(snapshot);
  const [pending, setPending] = useState<NavigationAction>();
  const navigation = useNavigation();
  const dirty = saved !== snapshot;
  usePreventRemove(busy || dirty, ({ data }) => {
    if (!busy) setPending(data.action);
  });

  useEffect(() => {
    if (!dirty || Platform.OS !== 'web') return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  return {
    dirty,
    markSaved: () => setSaved(snapshot),
    warning: pending && (
      <PublicationDialog title="Sair sem salvar?" close={() => setPending(undefined)}>
        <CatalogEmpty message="As alterações feitas desde o último salvamento serão perdidas." />
        <CatalogAction label="Continuar editando" onPress={() => setPending(undefined)} />
        <CatalogAction
          label="Sair sem salvar"
          tone="secondary"
          onPress={() => {
            setPending(undefined);
            navigation.dispatch(pending);
          }}
        />
      </PublicationDialog>
    ),
  };
}

export function PublicationsBack() {
  const router = useRouter();
  const navigation = useNavigation();

  function goToPublications() {
    const state = navigation.getState();
    const previous = state?.routes
      .slice(0, state.index)
      .findLastIndex(({ params }) => !!params && 'secao' in params && params.secao === 'conteudos');
    if (state && previous !== undefined && previous >= 0) {
      navigation.dispatch(StackActions.pop(state.index - previous));
    } else {
      router.replace({ pathname: '/anunciante/[secao]', params: { secao: 'conteudos' } });
    }
  }

  return <CatalogAction label="Voltar às publicações" tone="text" onPress={goToPublications} />;
}

export function PublicationPreview({
  kind,
  title,
  text,
  price,
  period,
  location,
  code,
  conditions,
  media,
  close,
  publish,
  needsSave,
}: {
  kind: ContentKind;
  title: string;
  text: string;
  price?: string;
  period?: string;
  location?: string;
  code?: string;
  conditions?: string;
  media?: string | null;
  close: () => void;
  publish?: () => void;
  needsSave?: boolean;
}) {
  return (
    <PublicationDialog title="Prévia da publicação" close={close}>
      <View style={styles.preview}>
        <PublicationPhoto kind={kind} media={media} large />
        <Text style={styles.muted}>{kindLabels[kind]}</Text>
        <Text style={styles.title}>{title.trim() || 'Nome da publicação'}</Text>
        {!!price && <Text style={styles.price}>{price}</Text>}
        {!!text.trim() && <Text style={styles.muted}>{text.trim()}</Text>}
        <PublicationLine label="Quando" value={period} />
        <PublicationLine label="Onde" value={location} />
        <PublicationLine label="Código" value={code} />
        <PublicationLine label="Condições" value={conditions} />
      </View>
      {needsSave && <CatalogEmpty message="Salve o rascunho para publicar esta versão." />}
      {publish && (
        <>
          <Text style={styles.muted}>
            Ao confirmar, a publicação poderá aparecer para os moradores da cidade.
          </Text>
          <CatalogAction label="Publicar" onPress={publish} />
        </>
      )}
      <CatalogAction label="Fechar prévia" tone="secondary" onPress={close} />
    </PublicationDialog>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.colors.background },
  dialog: {
    width: '100%',
    maxWidth: tokens.sizes.contentWidth,
    alignSelf: 'center',
    padding: tokens.spacing.lg,
    gap: tokens.spacing.md,
  },
  section: {
    gap: tokens.spacing.md,
    paddingTop: tokens.spacing.md,
    borderTopWidth: 1,
    borderColor: tokens.colors.border,
  },
  preview: {
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radii.card,
    padding: tokens.spacing.cardPadding,
    gap: tokens.spacing.sm,
  },
  muted: { ...tokens.typography.body, color: tokens.colors.textSecondary },
  title: { ...tokens.typography.heading, color: tokens.colors.textPrimary },
  price: { ...tokens.typography.price, color: tokens.colors.accentText },
});
