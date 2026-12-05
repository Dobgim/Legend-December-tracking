// Client-side configuration. Keys are read from VITE_* environment variables
// at build time (set them in Vercel and in your local .env) so they are never
// stored in the Git repository. Database and admin credentials live only on
// the Node.js server and never reach the browser.

export const BRAND = 'Prestige Cargo Logistics';
export const BRAND_UPPER = 'PRESTIGE CARGO LOGISTICS';

export const WEB3FORMS_ACCESS_KEY: string = import.meta.env.VITE_WEB3FORMS_KEY ?? '';
export const GOOGLE_MAPS_KEY: string = import.meta.env.VITE_GOOGLE_MAPS_KEY ?? '';

// Inbox that receives shipment notifications and contact-form messages.
// Web3Forms delivers only to the email its access key was created with, so
// create a key for this address at web3forms.com and set VITE_WEB3FORMS_KEY.
export const ADMIN_EMAIL = 'info@prestigecargologistics.com';
export const SITE_DOMAIN = 'https://prestigecargologistics.com';
// Private admin URL. Set VITE_ADMIN_PATH (e.g. /pcl-operations-xxxx); the login,
// not the path, is what protects the admin area.
const adminPath: string = import.meta.env.VITE_ADMIN_PATH || '/admin';
export const ADMIN_PATH = adminPath.startsWith('/') ? adminPath : `/${adminPath}`;

export const CONTACT = {
  address: '123 Cargo Avenue, Global Port District, New York, NY 10001, USA',
  addressShort: '123 Cargo Avenue, NY 10001',
  phone: '+1 (212) 555-0199',
  phoneHref: 'tel:+12125550199',
  tollFree: '+1 (800) 555-8899',
  email: ADMIN_EMAIL,
  hours: 'Mon – Sat: 8:00 AM – 8:00 PM',
};
