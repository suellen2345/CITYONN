import { fireEvent, render, screen } from '@testing-library/react-native';

import { CatalogAction } from './catalog-action';
import { CatalogPhoto } from './catalog-photo';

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
