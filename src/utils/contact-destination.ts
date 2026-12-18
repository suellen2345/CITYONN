import type { BusinessContact } from '@/types';

const LABELS = {
  phone: 'Telefone',
  whatsapp: 'WhatsApp',
  email: 'E-mail',
  website: 'Site',
  social: 'Rede social',
};

function reservedHost(hostname: string) {
  const host = hostname.toLowerCase().replace(/\.$/, '');
  return (
    /(^|\.)(invalid|localhost|test|example)$/.test(host) ||
    /(^|\.)example\.(com|org|net)$/.test(host)
  );
}

export function resolveContact(contact: BusinessContact) {
  if (!contact.public) return;
  const value = contact.value.trim();
  if (!value || /[\r\n]/.test(contact.value)) return;
  let destination: string;
  let demo = contact.demo === true;
  switch (contact.kind) {
    case 'phone':
    case 'whatsapp': {
      if (!/^\+?[\d ().-]+$/.test(value)) return;
      const digits = value.replace(/\D/g, '');
      const international = value.startsWith('+')
        ? digits
        : /^[1-9][0-9][2-9][0-9]{7,8}$/.test(digits)
          ? '55' + digits
          : '';
      if (!/^[1-9]\d{7,14}$/.test(international)) return;
      destination =
        contact.kind === 'phone' ? 'tel:+' + international : 'https://wa.me/' + international;
      break;
    }
    case 'email': {
      if (!/^[a-z\d._+-]+@[a-z\d-]+(?:\.[a-z\d-]+)+$/i.test(value)) return;
      demo ||= reservedHost(value.split('@')[1] ?? '');
      destination = 'mailto:' + value;
      break;
    }
    case 'website':
    case 'social': {
      if (!/^https:\/\//i.test(value) || /[\s\\]/.test(value)) return;
      try {
        const url = new URL(value);
        if (
          url.protocol !== 'https:' ||
          url.username ||
          url.password ||
          !url.hostname.includes('.')
        )
          return;
        demo ||= reservedHost(url.hostname);
        destination = url.href;
      } catch {
        return;
      }
      break;
    }
    default:
      return;
  }
  return { label: LABELS[contact.kind], value, demo, destination: demo ? undefined : destination };
}
