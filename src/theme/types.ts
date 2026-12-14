/**
 * Estrutura dos design tokens. Os VALORES ainda não foram definidos (pendência de design).
 * Ao definir a identidade visual, preencha `tokens.ts` e, se necessário, refine estes tipos
 * (ex.: trocar Record<string, string> por chaves nomeadas).
 */
export type ColorTokens = Record<string, string>;

export type TypographyTokens = {
  fontFamily: Record<string, string>;
  fontSize: Record<string, number>;
  lineHeight: Record<string, number>;
  fontWeight: Record<string, '400' | '500' | '600' | '700' | '800'>;
};

export type SpacingTokens = Record<string, number>;
export type RadiusTokens = Record<string, number>;
export type ShadowTokens = Record<string, object>;

export type ThemeTokens = {
  colors: ColorTokens;
  typography: TypographyTokens;
  spacing: SpacingTokens;
  radii: RadiusTokens;
  shadows: ShadowTokens;
};
