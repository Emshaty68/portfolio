/// <reference types="vite/client" />

interface ImportMetaEnv {
    /** Public site origin, e.g. https://example.com. Used for canonical and Open Graph URLs. */
    readonly VITE_SITE_URL?: string;
    /** EmailJS public key. */
    readonly VITE_EMAIL_USER_ID?: string;
    readonly VITE_EMAIL_SERVICE_ID?: string;
    readonly VITE_EMAIL_TEMPLATE_ID?: string;
    /** Address shown in the contact section. */
    readonly VITE_RECIPIENT_EMAIL?: string;
    /** "1" in QA builds only: adds the /__qa test routes and the ?tier= override. Never set in production. */
    readonly VITE_QA_ROUTES?: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}
