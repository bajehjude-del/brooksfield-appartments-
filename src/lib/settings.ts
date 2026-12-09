import fs from "fs";
import path from "path";
import {
  AppSettings,
  CryptoPaymentOption,
  PublicPaymentConfig,
  PublicSiteSettings,
} from "@/types";

const SETTINGS_FILE =
  process.env.BROOKSFIELD_SETTINGS_FILE || path.join(process.cwd(), ".data", "brooksfield-settings.json");

export const DEFAULT_CRYPTO_OPTIONS: CryptoPaymentOption[] = [
  {
    id: "usdt-trc20",
    symbol: "USDT",
    name: "Tether",
    network: "TRC20",
    networkLabel: "Tron (TRC20)",
    payCurrency: "usdttrc20",
    enabled: true,
  },
  {
    id: "usdt-erc20",
    symbol: "USDT",
    name: "Tether",
    network: "ERC20",
    networkLabel: "Ethereum (ERC20)",
    payCurrency: "usdterc20",
    enabled: true,
  },
  {
    id: "usdt-bep20",
    symbol: "USDT",
    name: "Tether",
    network: "BEP20",
    networkLabel: "BNB Smart Chain (BEP20)",
    payCurrency: "usdtbsc",
    enabled: false,
  },
  {
    id: "usdc-erc20",
    symbol: "USDC",
    name: "USD Coin",
    network: "ERC20",
    networkLabel: "Ethereum (ERC20)",
    payCurrency: "usdc",
    enabled: true,
  },
  {
    id: "btc",
    symbol: "BTC",
    name: "Bitcoin",
    network: "Bitcoin",
    networkLabel: "Bitcoin network",
    payCurrency: "btc",
    enabled: true,
  },
  {
    id: "eth",
    symbol: "ETH",
    name: "Ethereum",
    network: "ERC20",
    networkLabel: "Ethereum (ERC20)",
    payCurrency: "eth",
    enabled: true,
  },
];

export const DEFAULT_WHATSAPP_GREETING =
  "Hello Brooksfield Apartments, I would like to speak with your team.";

function sanitizeNumber(value?: string | null): string {
  return (value || "").replace(/\D/g, "");
}

function buildDefaults(): AppSettings {
  const envNumber = sanitizeNumber(process.env.NEXT_PUBLIC_WHATSAPP_SUPPORT_NUMBER);
  const envDisplay = process.env.NEXT_PUBLIC_WHATSAPP_SUPPORT_DISPLAY || "";

  return {
    markets: {
      enabled: true,
      provider: "yahoo",
      showNews: true,
      showCalendar: true,
      refreshSeconds: 60,
      indices: ["^GSPC", "^IXIC", "^DJI", "^RUT", "^FTSE", "^GDAXI", "^FCHI", "^STOXX50E", "^N225", "^HSI", "000001.SS", "^NSEI", "^BSESN", "^AXJO", "^KS11", "^BVSP", "AAPL", "MSFT", "NVDA", "AMZN", "GOOGL", "TSLA", "META"],
    },
    payments: {
      card: { enabled: true, provider: "paystack" },
      paypal: { enabled: true },
      bankTransfer: {
        enabled: true,
        bankName: "",
        accountName: "",
        accountNumber: "",
        sortCode: "",
        swift: "",
        instructions:
          "Contact us on WhatsApp for our bank transfer details and to confirm availability.",
      },
      crypto: {
        enabled: true,
        provider: "nowpayments",
        options: DEFAULT_CRYPTO_OPTIONS.map((option) => ({ ...option })),
      },
    },
    whatsapp: {
      enabled: true,
      number: envNumber,
      displayNumber: envDisplay,
      greeting: DEFAULT_WHATSAPP_GREETING,
    },
  };
}

interface SettingsState {
  settings?: AppSettings;
}

const globalForSettings = globalThis as unknown as {
  _brooksfieldSettings?: SettingsState;
};

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function deepMerge<T>(base: T, patch: unknown): T {
  if (Array.isArray(base) || Array.isArray(patch)) {
    return (patch === undefined ? base : patch) as T;
  }
  if (!isPlainObject(base) || !isPlainObject(patch)) {
    return (patch === undefined ? base : patch) as T;
  }
  const result: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(patch)) {
    result[key] = deepMerge((base as Record<string, unknown>)[key], value);
  }
  return result as T;
}

function readFromDisk(): AppSettings | null {
  try {
    if (!fs.existsSync(/* turbopackIgnore: true */ SETTINGS_FILE)) return null;
    const raw = fs.readFileSync(/* turbopackIgnore: true */ SETTINGS_FILE, "utf8");
    if (!raw.trim()) return null;
    return JSON.parse(raw) as AppSettings;
  } catch {
    return null;
  }
}

function writeToDisk(settings: AppSettings): void {
  try {
    fs.mkdirSync(path.dirname(SETTINGS_FILE), { recursive: true });
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2), "utf8");
  } catch (error) {
    console.error("Unable to persist Brooksfield settings:", error);
  }
}

export function getSettings(): AppSettings {
  const state = (globalForSettings._brooksfieldSettings ||= {});
  if (!state.settings) {
    const defaults = buildDefaults();
    const persisted = readFromDisk();
    state.settings = persisted ? deepMerge(defaults, persisted) : defaults;
  }
  return state.settings;
}

export function updateSettings(patch: Partial<AppSettings>): AppSettings {
  const state = (globalForSettings._brooksfieldSettings ||= {});
  const current = getSettings();
  const next = deepMerge(current, patch);
  state.settings = next;
  writeToDisk(next);
  return next;
}

export function isPaystackConfigured(): boolean {
  const key = process.env.PAYSTACK_SECRET_KEY || "";
  return Boolean(key) && !key.startsWith("sk_test_brooksfield_demo");
}

export function isPayPalConfigured(): boolean {
  return Boolean(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET);
}

export function isNowPaymentsConfigured(): boolean {
  return Boolean(process.env.NOWPAYMENTS_API_KEY);
}

export function isBankTransferConfigured(settings = getSettings()): boolean {
  const bank = settings.payments.bankTransfer;
  return Boolean(
    bank.enabled && bank.bankName && bank.accountName && bank.accountNumber
  );
}


export function getPublicPaymentConfig(settings = getSettings()): PublicPaymentConfig {
  const methods: PublicPaymentConfig["methods"] = [];
  const payments = settings.payments;

  // Showcase mode: display accepted methods based on admin toggles (no gateway required).
  if (payments.bankTransfer.enabled) methods.push("bank_transfer");
  if (payments.paypal.enabled) methods.push("paypal");
  if (payments.crypto.enabled) methods.push("crypto");

  const cryptoOptions = payments.crypto.options.filter((option) => option.enabled);

  return {
    methods,
    cardProvider: null,
    bankTransfer: payments.bankTransfer.enabled ? { ...payments.bankTransfer } : null,
    cryptoOptions: payments.crypto.enabled ? cryptoOptions : [],
    cryptoProvider: payments.crypto.enabled ? payments.crypto.provider : null,
    paypalEnabled: payments.paypal.enabled,
  };
}

export function getPublicSiteSettings(): PublicSiteSettings {
  const settings = getSettings();
  return {
    markets: {
      enabled: settings.markets.enabled,
      provider: settings.markets.provider,
    },
    payments: getPublicPaymentConfig(settings),
    whatsapp: {
      enabled: settings.whatsapp.enabled,
      number: settings.whatsapp.number,
      displayNumber: settings.whatsapp.displayNumber,
      greeting: settings.whatsapp.greeting,
    },
  };
}

export function getAdminSettingsPayload() {
  const settings = getSettings();
  return {
    settings,
    credentials: {
      paystack: isPaystackConfigured(),
      paypal: isPayPalConfigured(),
      nowpayments: isNowPaymentsConfigured(),
      fmp: Boolean(process.env.FMP_API_KEY),
      twelvedata: Boolean(process.env.TWELVEDATA_API_KEY),
    },
    availability: getPublicPaymentConfig(settings),
  };
}
