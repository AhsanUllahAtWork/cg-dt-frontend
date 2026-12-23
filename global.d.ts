import type { Locale } from "@/config/locales";
import type messages from "@/messages/en.json";

declare module "next-intl" {
  interface AppConfig {
    Locale: Locale;
    Messages: typeof messages;
  }
}

declare global {
  interface Window {
    /** Navigation API; optional because older browsers lack it. */
    readonly navigation?: { readonly canGoBack: boolean };
  }
}
