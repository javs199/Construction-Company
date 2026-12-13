import { CONTACT } from '@/config/contact';

export const waHref = (text) => `${CONTACT.whatsappBase}?text=${encodeURIComponent(text)}`;
