import type { Dashboard } from './merchant-commercial';

export const registrationSteps = [
  'Identificação',
  'Atuação',
  'Unidades',
  'Contatos',
  'Imagens',
  'Revisão',
] as const;

export type RegistrationStep = (typeof registrationSteps)[number];

export function isRegistrationStep(value: unknown): value is RegistrationStep {
  return registrationSteps.some((step) => step === value);
}

export function registrationRequirements(dashboard: Dashboard) {
  return [
    {
      label: 'Documento do negócio',
      step: 'Identificação',
      complete: Boolean(dashboard.profile.document_masked),
      message: 'Envie o documento na identificação.',
    },
    {
      label: 'Cidade de atuação',
      step: 'Atuação',
      complete: dashboard.cities.length > 0,
      message: 'Adicione uma cidade de atuação.',
    },
    {
      label: 'Categoria do negócio',
      step: 'Atuação',
      complete: dashboard.classifications.length > 0,
      message: 'Adicione uma categoria.',
    },
    {
      label: 'Contato ou endereço público',
      step: 'Contatos',
      complete:
        dashboard.contacts.some(
          (contact) => contact.is_active && contact.is_public && !contact.location_id,
        ) ||
        dashboard.locations.some(
          (location) =>
            location.is_active &&
            location.is_address_public &&
            location.location_confirmed_at &&
            dashboard.cities.includes(location.city_id),
        ),
      message:
        'Adicione um contato público do perfil ou uma unidade com endereço público confirmado.',
    },
  ] satisfies {
    label: string;
    step: RegistrationStep;
    complete: boolean;
    message: string;
  }[];
}
