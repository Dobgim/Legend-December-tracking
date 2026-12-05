/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_WEB3FORMS_KEY?: string;
  readonly VITE_GOOGLE_MAPS_KEY?: string;
  readonly VITE_ADMIN_PATH?: string;
}

interface Window {
  Tawk_API?: { hideWidget?: () => void; showWidget?: () => void };
}
