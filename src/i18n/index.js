import { createI18n } from "vue-i18n"

// Import locale messages
import en from "./locales/en.json"
import es from "./locales/es.json"
import fr from "./locales/fr.json"
import de from "./locales/de.json"
import zh from "./locales/zh.json"
import ja from "./locales/ja.json"
import pt from "./locales/pt.json"
import it from "./locales/it.json"
import ru from "./locales/ru.json"
import ar from "./locales/ar.json"
import hi from "./locales/hi.json"

// Detect user's preferred language
const getDefaultLocale = () => {
  // Check localStorage first
  const saved = localStorage.getItem("preferred-language")
  if (saved) return saved

  // Check browser language
  const browserLang = navigator.language.split("-")[0]
  const supportedLocales = ["en", "es", "fr", "de", "zh", "ja", "pt", "it", "ru", "ar", "hi"]

  return supportedLocales.includes(browserLang) ? browserLang : "en"
}

// Detect user's region for currency and date formatting
const getRegionSettings = () => {
  const locale = navigator.language
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone

  // Map regions to currencies
  const regionCurrencyMap = {
    US: "USD",
    CA: "CAD",
    GB: "GBP",
    EU: "EUR",
    JP: "JPY",
    CN: "CNY",
    IN: "INR",
    AU: "AUD",
    BR: "BRL",
    MX: "MXN",
    RU: "RUB",
    KR: "KRW",
    SG: "SGD",
    HK: "HKD",
    AE: "AED",
    SA: "SAR",
  }

  // Detect region from timezone or locale
  let region = "US" // default
  if (timezone.includes("Europe")) region = "EU"
  else if (timezone.includes("Asia/Tokyo")) region = "JP"
  else if (timezone.includes("Asia/Shanghai")) region = "CN"
  else if (timezone.includes("Asia/Kolkata")) region = "IN"
  else if (timezone.includes("Australia")) region = "AU"
  else if (timezone.includes("America/Sao_Paulo")) region = "BR"
  else if (locale.includes("en-GB")) region = "GB"
  else if (locale.includes("en-CA")) region = "CA"

  return {
    region,
    currency: regionCurrencyMap[region] || "USD",
    timezone,
    locale,
  }
}

const messages = {
  en,
  es,
  fr,
  de,
  zh,
  ja,
  pt,
  it,
  ru,
  ar,
  hi,
}

const i18n = createI18n({
  legacy: false,
  locale: getDefaultLocale(),
  fallbackLocale: "en",
  messages,
  globalInjection: true,
})

// Store region settings globally
const regionSettings = getRegionSettings()
window.regionSettings = regionSettings

export default i18n
export { getDefaultLocale, getRegionSettings, regionSettings }
