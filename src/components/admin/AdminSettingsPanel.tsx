"use client";

import React, { useEffect, useState } from "react";
import {
  AppSettings,
  BankTransferSettings,
  MarketsSettings,
  PublicPaymentConfig,
  WhatsAppSettings,
} from "@/types";
import { useSiteSettings } from "@/lib/site-settings-context";
import { isValidWhatsAppNumber, sanitizeWhatsAppNumber } from "@/lib/whatsapp";
import {
  AlertCircle,
  Bitcoin,
  CheckCircle2,
  CreditCard,
  Globe2,
  Landmark,
  Loader2,
  Save,
  TrendingUp,
  Wallet,
} from "lucide-react";

interface AdminSettingsPayload {
  settings: AppSettings;
  credentials: {
    paystack: boolean;
    paypal: boolean;
    nowpayments: boolean;
    fmp: boolean;
    twelvedata: boolean;
  };
  availability: PublicPaymentConfig;
}

const AVAILABLE_INDICES = [
  { symbol: "^GSPC", label: "S&P 500", region: "United States" },
  { symbol: "^IXIC", label: "Nasdaq Composite", region: "United States" },
  { symbol: "^DJI", label: "Dow Jones", region: "United States" },
  { symbol: "^FTSE", label: "FTSE 100", region: "United Kingdom" },
  { symbol: "^NSEI", label: "Nifty 50", region: "India" },
  { symbol: "^N225", label: "Nikkei 225", region: "Japan" },
  { symbol: "^GDAXI", label: "DAX", region: "Germany" },
  { symbol: "^HSI", label: "Hang Seng", region: "Hong Kong" },
];

function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <div className="min-w-0">
        <p className="text-xs font-semibold text-[#222222]">{label}</p>
        {description && <p className="mt-0.5 text-[10px] leading-relaxed text-[#717171]">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? "bg-emerald-600" : "bg-[#DDDDDD]"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-5" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  hint?: string;
}) {
  return (
    <div>
      <label className="mb-1 block text-[11px] font-medium text-[#717171]">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-[#EBEBEB] px-3.5 py-2.5 text-xs focus:border-[#222222] focus:outline-none"
      />
      {hint && <p className="mt-1 text-[10px] text-[#B0B0B0]">{hint}</p>}
    </div>
  );
}

function CredentialBadge({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
        ok ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${ok ? "bg-emerald-600" : "bg-amber-500"}`} />
      {label}
    </span>
  );
}

export function AdminSettingsPanel() {
  const { refresh } = useSiteSettings();
  const [payload, setPayload] = useState<AdminSettingsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch("/api/admin/settings", { cache: "no-store" });
        const data = await response.json();
        if (!data.success) throw new Error(data.error || "Unable to load settings");
        setPayload(data.data as AdminSettingsPayload);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Unable to load settings");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  const settings = payload?.settings;
  const credentials = payload?.credentials;
  const availability = payload?.availability;

  const patchMarkets = (patch: Partial<MarketsSettings>) => {
    setPayload((prev) =>
      prev ? { ...prev, settings: { ...prev.settings, markets: { ...prev.settings.markets, ...patch } } } : prev
    );
  };

  const patchWhatsApp = (patch: Partial<WhatsAppSettings>) => {
    setPayload((prev) =>
      prev
        ? { ...prev, settings: { ...prev.settings, whatsapp: { ...prev.settings.whatsapp, ...patch } } }
        : prev
    );
  };

  const patchBank = (patch: Partial<BankTransferSettings>) => {
    setPayload((prev) =>
      prev
        ? {
            ...prev,
            settings: {
              ...prev.settings,
              payments: {
                ...prev.settings.payments,
                bankTransfer: { ...prev.settings.payments.bankTransfer, ...patch },
              },
            },
          }
        : prev
    );
  };

  const patchCardEnabled = (enabled: boolean) => {
    setPayload((prev) =>
      prev
        ? {
            ...prev,
            settings: {
              ...prev.settings,
              payments: { ...prev.settings.payments, card: { ...prev.settings.payments.card, enabled } },
            },
          }
        : prev
    );
  };

  const patchPayPalEnabled = (enabled: boolean) => {
    setPayload((prev) =>
      prev
        ? {
            ...prev,
            settings: {
              ...prev.settings,
              payments: { ...prev.settings.payments, paypal: { enabled } },
            },
          }
        : prev
    );
  };

  const patchCryptoEnabled = (enabled: boolean) => {
    setPayload((prev) =>
      prev
        ? {
            ...prev,
            settings: {
              ...prev.settings,
              payments: {
                ...prev.settings.payments,
                crypto: { ...prev.settings.payments.crypto, enabled },
              },
            },
          }
        : prev
    );
  };

  const toggleCryptoOption = (optionId: string, enabled: boolean) => {
    setPayload((prev) =>
      prev
        ? {
            ...prev,
            settings: {
              ...prev.settings,
              payments: {
                ...prev.settings.payments,
                crypto: {
                  ...prev.settings.payments.crypto,
                  options: prev.settings.payments.crypto.options.map((option) =>
                    option.id === optionId ? { ...option, enabled } : option
                  ),
                },
              },
            },
          }
        : prev
    );
  };

  const toggleIndex = (symbol: string) => {
    if (!settings) return;
    const next = settings.markets.indices.includes(symbol)
      ? settings.markets.indices.filter((item) => item !== symbol)
      : [...settings.markets.indices, symbol];
    patchMarkets({ indices: next });
  };

  const save = async () => {
    if (!settings) return;
    setSaving(true);
    setError(null);
    setSavedMessage(null);
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.error || "Unable to save settings");
      setPayload(data.data as AdminSettingsPayload);
      setSavedMessage("Settings saved. Public pages will pick up the new configuration immediately.");
      await refresh();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-3xl border border-[#EBEBEB] bg-white p-12 text-xs text-[#717171]">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading platform settings…
      </div>
    );
  }

  if (!settings || !credentials || !availability) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-xs text-rose-700">
        {error || "Settings are unavailable."}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-[#222222]">Platform Settings</h3>
          <p className="text-xs text-[#717171]">
            Configure market data, payment methods, bank details and WhatsApp support.
          </p>
        </div>
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#222222] px-5 py-2.5 text-xs font-semibold text-white shadow-md transition-all hover:bg-black disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          {saving ? "Saving…" : "Save settings"}
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}
      {savedMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {savedMessage}
        </div>
      )}

      {/* MARKETS */}
      <section className="rounded-3xl border border-[#EBEBEB] bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-[#FF385C]" />
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[#222222]">
            Public market overview
          </h4>
        </div>
        <div className="divide-y divide-[#F7F7F7]">
          <Toggle
            checked={settings.markets.enabled}
            onChange={(enabled) => patchMarkets({ enabled })}
            label="Enable public Markets page"
            description="Shows delayed index snapshots, economic calendar and market news. Clearly labelled as delayed, not financial advice."
          />
          <Toggle
            checked={settings.markets.showNews}
            onChange={(showNews) => patchMarkets({ showNews })}
            label="Show market news"
          />
          <Toggle
            checked={settings.markets.showCalendar}
            onChange={(showCalendar) => patchMarkets({ showCalendar })}
            label="Show economic calendar"
          />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-[#717171]">
              Preferred market data source
            </label>
            <select
              value={settings.markets.provider}
              onChange={(event) =>
                patchMarkets({ provider: event.target.value as MarketsSettings["provider"] })
              }
              className="w-full rounded-xl border border-[#EBEBEB] px-3.5 py-2.5 text-xs focus:border-[#222222] focus:outline-none"
            >
              <option value="yahoo">Yahoo Finance (default, delayed)</option>
              <option value="fmp">Financial Modeling Prep (if key set)</option>
              <option value="twelvedata">Twelve Data (if key set)</option>
            </select>
            <p className="mt-1 text-[10px] text-[#B0B0B0]">
              Yahoo is used automatically when the selected provider has no credentials.
            </p>
          </div>
          <Field
            label="Auto-refresh interval (seconds)"
            type="number"
            value={String(settings.markets.refreshSeconds)}
            onChange={(value) => patchMarkets({ refreshSeconds: Math.max(30, Number(value) || 60) })}
            hint="Minimum 30 seconds. Data is cached server-side."
          />
        </div>

        <div className="mt-4">
          <p className="mb-2 text-[11px] font-medium text-[#717171]">Indices shown</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {AVAILABLE_INDICES.map((index) => {
              const active = settings.markets.indices.includes(index.symbol);
              return (
                <button
                  key={index.symbol}
                  type="button"
                  onClick={() => toggleIndex(index.symbol)}
                  className={`rounded-xl border px-3 py-2 text-left text-xs transition-all ${
                    active
                      ? "border-[#222222] bg-[#F7F7F7]"
                      : "border-[#EBEBEB] bg-white hover:bg-[#F7F7F7]"
                  }`}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#222222]">{index.label}</span>
                    <span
                      className={`h-2 w-2 rounded-full ${active ? "bg-emerald-600" : "bg-[#DDDDDD]"}`}
                    />
                  </span>
                  <span className="mt-0.5 block text-[10px] text-[#717171]">
                    {index.symbol} · {index.region}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* PAYMENTS */}
      <section className="rounded-3xl border border-[#EBEBEB] bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center gap-2">
          <CreditCard className="h-4 w-4 text-[#FF385C]" />
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[#222222]">
            Payment methods
          </h4>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {availability.methods.length === 0 ? (
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-semibold text-amber-700">
              No methods currently available to guests
            </span>
          ) : (
            availability.methods.map((method) => (
              <span
                key={method}
                className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold uppercase text-emerald-700"
              >
                {method.replace("_", " ")}
              </span>
            ))
          )}
        </div>

        <div className="space-y-3">
          <div className="rounded-2xl border border-[#EBEBEB] p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-[#222222]" />
                <div>
                  <p className="text-xs font-semibold text-[#222222]">Card payments (Paystack)</p>
                  <p className="text-[10px] text-[#717171]">Hosted secure checkout.</p>
                </div>
              </div>
              <CredentialBadge
                ok={credentials.paystack}
                label={credentials.paystack ? "Credentials detected" : "Set PAYSTACK_SECRET_KEY"}
              />
            </div>
            <Toggle
              checked={settings.payments.card.enabled}
              onChange={patchCardEnabled}
              label="Enable card payments"
            />
          </div>

          <div className="rounded-2xl border border-[#EBEBEB] p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-[#222222]" />
                <div>
                  <p className="text-xs font-semibold text-[#222222]">PayPal</p>
                  <p className="text-[10px] text-[#717171]">Buyer approves, server captures and verifies.</p>
                </div>
              </div>
              <CredentialBadge
                ok={credentials.paypal}
                label={credentials.paypal ? "Credentials detected" : "Set PayPal env vars"}
              />
            </div>
            <Toggle
              checked={settings.payments.paypal.enabled}
              onChange={patchPayPalEnabled}
              label="Enable PayPal"
            />
          </div>

          <div className="rounded-2xl border border-[#EBEBEB] p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Landmark className="h-4 w-4 text-[#222222]" />
                <div>
                  <p className="text-xs font-semibold text-[#222222]">Bank transfer</p>
                  <p className="text-[10px] text-[#717171]">
                    Manual transfer with unique booking reference and proof verification.
                  </p>
                </div>
              </div>
              <CredentialBadge
                ok={availability.methods.includes("bank_transfer")}
                label={availability.methods.includes("bank_transfer") ? "Available" : "Add bank details"}
              />
            </div>
            <Toggle
              checked={settings.payments.bankTransfer.enabled}
              onChange={(enabled) => patchBank({ enabled })}
              label="Enable bank transfer"
            />
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field
                label="Bank name"
                value={settings.payments.bankTransfer.bankName}
                onChange={(bankName) => patchBank({ bankName })}
                placeholder="e.g. Standard Chartered"
              />
              <Field
                label="Account name"
                value={settings.payments.bankTransfer.accountName}
                onChange={(accountName) => patchBank({ accountName })}
                placeholder="Brooksfield Apartments Ltd"
              />
              <Field
                label="Account number"
                value={settings.payments.bankTransfer.accountNumber}
                onChange={(accountNumber) => patchBank({ accountNumber })}
                placeholder="0123456789"
              />
              <Field
                label="Sort code / routing number"
                value={settings.payments.bankTransfer.sortCode}
                onChange={(sortCode) => patchBank({ sortCode })}
                placeholder="Optional"
              />
              <Field
                label="SWIFT / BIC"
                value={settings.payments.bankTransfer.swift}
                onChange={(swift) => patchBank({ swift })}
                placeholder="Optional"
              />
              <Field
                label="Instructions for guests"
                value={settings.payments.bankTransfer.instructions}
                onChange={(instructions) => patchBank({ instructions })}
                placeholder="Use your booking reference as narration"
              />


            </div>
          </div>

          <div className="rounded-2xl border border-[#EBEBEB] p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Bitcoin className="h-4 w-4 text-[#222222]" />
                <div>
                  <p className="text-xs font-semibold text-[#222222]">Cryptocurrency (NOWPayments)</p>
                  <p className="text-[10px] text-[#717171]">Status is verified server-side before confirming.</p>
                </div>
              </div>
              <CredentialBadge
                ok={credentials.nowpayments}
                label={credentials.nowpayments ? "Credentials detected" : "Set NOWPAYMENTS_API_KEY"}
              />
            </div>
            <Toggle
              checked={settings.payments.crypto.enabled}
              onChange={patchCryptoEnabled}
              label="Enable cryptocurrency payments"
            />
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {settings.payments.crypto.options.map((option) => (
                <label
                  key={option.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#EBEBEB] px-3 py-2 text-xs"
                >
                  <span>
                    <span className="block font-semibold text-[#222222]">
                      {option.symbol} · {option.network}
                    </span>
                    <span className="block text-[10px] text-[#717171]">{option.networkLabel}</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={option.enabled}
                    onChange={(event) => toggleCryptoOption(option.id, event.target.checked)}
                    className="h-4 w-4 accent-[#FF385C]"
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* WHATSAPP */}
      <section className="rounded-3xl border border-[#EBEBEB] bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center gap-2">
          <Globe2 className="h-4 w-4 text-[#FF385C]" />
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[#222222]">
            WhatsApp support
          </h4>
        </div>
        <Toggle
          checked={settings.whatsapp.enabled}
          onChange={(enabled) => patchWhatsApp({ enabled })}
          label="Enable public WhatsApp buttons"
          description="Floating button and property inquiry CTA. Use international format without symbols."
        />
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field
            label="WhatsApp number (digits only)"
            value={settings.whatsapp.number}
            onChange={(value) => patchWhatsApp({ number: sanitizeWhatsAppNumber(value) })}
            placeholder="15551234567"
            hint="Include country code. Example: 15551234567"
          />
          <Field
            label="Display number"
            value={settings.whatsapp.displayNumber}
            onChange={(displayNumber) => patchWhatsApp({ displayNumber })}
            placeholder="+1 (555) 123-4567"
          />
          <div className="sm:col-span-2">
            <Field
              label="Default greeting message"
              value={settings.whatsapp.greeting}
              onChange={(greeting) => patchWhatsApp({ greeting })}
              placeholder="Hello Brooksfield Apartments…"
            />
          </div>
        </div>
        {settings.whatsapp.number && !isValidWhatsAppNumber(settings.whatsapp.number) && (
          <p className="mt-2 text-[10px] font-medium text-rose-600">
            The WhatsApp number must contain 10–15 digits including the country code.
          </p>
        )}
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#222222] px-5 py-2.5 text-xs font-semibold text-white shadow-md transition-all hover:bg-black disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          {saving ? "Saving…" : "Save settings"}
        </button>
      </div>
    </div>
  );
}
