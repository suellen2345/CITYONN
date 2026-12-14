const colors = {
  background: '#0A0A0A',
  surface: '#1A1A1A',
  text: '#FFFFFF',
  textMuted: '#C4C4C4',
  brand: '#E10600',
  brandHighlight: '#FF2A1F',
  coupon: '#FFC400',
  lowestPrice: '#22C55E',
  comparison: '#2563EB',
  ratingStar: '#FFD166',
  events: '#4C1D95',
  eventsHighlight: '#6D28D9',
};

export const tokens = {
  colors,
  gradients: {
    brand: `linear-gradient(135deg, ${colors.brand}, ${colors.brandHighlight})`,
    media: `linear-gradient(135deg, ${colors.surface}, ${colors.background})`,
    events: `linear-gradient(135deg, ${colors.events}, ${colors.eventsHighlight})`,
    brandFade: `linear-gradient(180deg, ${colors.background}, ${colors.brand}, ${colors.background})`,
  },
  typography: {
    caption: { fontSize: 12, fontWeight: '500' },
    body: { fontSize: 16, fontWeight: '400' },
    emphasis: { fontSize: 16, fontWeight: '700' },
    heading: { fontSize: 22, fontWeight: '700' },
    display: { fontSize: 46, fontWeight: '800' },
  },
  spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 },
  radii: { card: 16, pill: 999 },
  sizes: {
    touchTarget: 44,
    bottomBar: 60,
    contentWidth: 540,
    brandMark: 34,
    brandMarkLarge: 76,
    offerTile: 88,
  },
} as const;
