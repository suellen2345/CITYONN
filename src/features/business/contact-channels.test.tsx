import { fireEvent, render, screen } from '@testing-library/react-native';
import { openURL } from 'expo-linking';

import { ContactChannels } from './contact-channels';

jest.mock('expo-linking', () => ({ openURL: jest.fn() }));

it('descreve contatos fictícios sem ação externa e trata falha de abertura real simulada', async () => {
  jest.mocked(openURL).mockRejectedValueOnce(new Error('sem aplicativo'));
  await render(
    <ContactChannels
      contacts={[
        {
          businessId: 'demo',
          kind: 'website',
          value: 'https://demo.example.invalid',
          public: true,
        },
        { businessId: 'demo', kind: 'phone', value: '+55 35 3333-3333', public: true },
      ]}
    />,
  );
  expect(screen.getByText('Site · Demonstração')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Abrir Site' })).toBeNull();
  expect(openURL).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: 'Abrir Telefone' }));
  expect(openURL).toHaveBeenCalledWith('tel:+553533333333');
  expect(await screen.findByText(/Não foi possível abrir este canal/)).toBeTruthy();
});
