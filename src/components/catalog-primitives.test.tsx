import { fireEvent, render, screen } from '@testing-library/react-native';

import { CatalogAction } from './catalog-action';
import { CatalogPhoto } from './catalog-photo';
import { OfferCard } from './offer-card';
import { SearchField } from './search-field';
import { VisualSelector } from './visual-selector';

it('mantém o rótulo e bloqueia a ação enquanto processa', async () => {
  const onPress = jest.fn();
  const view = await render(<CatalogAction label="Salvar" onPress={onPress} loading />);

  await fireEvent.press(screen.getByRole('button', { name: 'Salvar', busy: true, disabled: true }));
  expect(onPress).not.toHaveBeenCalled();

  await view.rerender(<CatalogAction label="Salvar" onPress={onPress} />);
  await fireEvent.press(screen.getByRole('button', { name: 'Salvar', disabled: false }));
  expect(onPress).toHaveBeenCalledTimes(1);
});

it('exibe fallback sem fonte e recupera a imagem quando a fonte muda após erro', async () => {
  const label = 'Fachada da loja';
  const style = { width: 120, height: 90 };
  const view = await render(<CatalogPhoto accessibilityLabel={label} style={style} />);
  expect(screen.getByRole('image', { name: /imagem indisponível/ })).toBeTruthy();

  await view.rerender(
    <CatalogPhoto
      accessibilityLabel={label}
      style={style}
      source={{ uri: 'https://example.com/a.png' }}
    />,
  );
  await fireEvent(screen.getByRole('image', { name: label }), 'error');
  expect(screen.getByRole('image', { name: /imagem indisponível/ })).toBeTruthy();

  await view.rerender(
    <CatalogPhoto
      accessibilityLabel={label}
      style={style}
      source={{ uri: 'https://example.com/b.png' }}
    />,
  );
  expect(screen.getByRole('image', { name: label })).toBeTruthy();
});

it('anuncia o segmento selecionado e encaminha uma nova seleção', async () => {
  const onSelect = jest.fn();
  await render(
    <VisualSelector
      label="Publicações"
      variant="tabs"
      options={['Ofertas', 'Cupons']}
      selection="Ofertas"
      onSelect={onSelect}
    />,
  );
  expect(screen.getByRole('tab', { name: 'Ofertas', selected: true })).toBeTruthy();
  await fireEvent.press(screen.getByRole('tab', { name: 'Cupons', selected: false }));
  expect(onSelect).toHaveBeenCalledWith('Cupons');
});

it('abre a busca pelo acesso com aparência de campo', async () => {
  const onPress = jest.fn();
  await render(
    <CatalogAction label="Busca global" icon="search" tone="search" onPress={onPress} />,
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Busca global' }));
  expect(onPress).toHaveBeenCalledTimes(1);
});

it('expõe a semântica de busca sem enviar o papel legado incompatível com Android', async () => {
  await render(<SearchField accessibilityLabel="Buscar no mapa" />);

  const input = screen.getByLabelText('Buscar no mapa');
  expect(input).toHaveProp('role', 'searchbox');
  expect(input).not.toHaveProp('accessibilityRole', 'searchbox');
});

it('mantém o título completo e o destino de uma oferta sem mídia ou campos opcionais', async () => {
  const onOpen = jest.fn();
  const title = 'Diagnóstico especializado de equipamentos para pequenos negócios';
  await render(<OfferCard title={title} onOpen={onOpen} />);
  expect(screen.getByText(title, { includeHiddenElements: true })).toBeTruthy();
  expect(screen.getByText('Sob consulta', { includeHiddenElements: true })).toBeTruthy();
  await fireEvent.press(
    screen.getByRole('link', { name: 'Ver promoção: ' + title + '. Sob consulta' }),
  );
  expect(onOpen).toHaveBeenCalledTimes(1);
});

it('distingue o preço anterior do preço da oferta em um único controle acessível', async () => {
  await render(
    <OfferCard
      title="Leite integral"
      advertiserName="Mercado Santa Clara"
      previousPriceInCents={579}
      priceInCents={499}
      discountPercent={13}
      validityLabel="Até domingo"
      onOpen={jest.fn()}
    />,
  );
  expect(
    screen.getByRole('link', {
      name: /Leite integral.*Mercado Santa Clara.*Preço anterior: R\$\s5,79.*Preço da oferta: R\$\s4,99.*13% de desconto.*Até domingo/,
    }),
  ).toBeTruthy();
  expect(screen.queryByText('Até domingo')).toBeNull();
});
