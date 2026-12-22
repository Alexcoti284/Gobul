import type { Locale as AppLocale } from "@/config/site";
import type es from "@/messages/es.json";

// Makes unknown translation keys a type error.
declare module "next-intl" {
  interface AppConfig {
    Locale: AppLocale;
    Messages: typeof es;
  }
}
