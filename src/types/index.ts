export type UserRole = "guest" | "host" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  phone?: string;
  whatsapp?: string; // Host / user WhatsApp number for direct chat
  bio?: string;
  joinedDate: string;
  isSuperhost?: boolean;
  isVerified: boolean;
  listingsCount?: number;
}

export type PropertyCategory =
  | "apartments"
  | "houses"
  | "villas"
  | "luxury_stays"
  | "beachfront"
  | "private_rooms"
  | "serviced"
  | "holiday_homes"
  | "entire_homes"
  | "unique_stays";

export interface PropertyLocation {
  address: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
}

export interface PropertySpecs {
  maxGuests: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
}

export interface Property {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: PropertyCategory;
  propertyType: string; // e.g., "Entire luxury villa", "Architectural loft"
  location: PropertyLocation;
  pricePerNight: number;
  cleaningFee: number;
  serviceFeePercent: number;
  specs: PropertySpecs;
  amenities: string[];
  houseRules: string[];
  images: string[];
  host: User;
  rating: number;
  reviewsCount: number;
  isFeatured?: boolean;
  status: "approved" | "pending" | "rejected";
  createdAt: string;
  blockedDates?: string[]; // YYYY-MM-DD
  availableDates?: string; // e.g., "Nov 25 – 30" or "Available all season"
  hostWhatsApp?: string; // Optional property-specific WhatsApp contact override
}

export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed";
export type PaymentStatus = "paid" | "pending" | "failed" | "refunded";

export type PaymentMethod = "card" | "paypal" | "bank_transfer" | "crypto";

export type CryptoAssetSymbol = "USDT" | "USDC" | "BTC" | "ETH";

export interface CryptoPaymentOption {
  id: string;
  symbol: CryptoAssetSymbol;
  name: string;
  network: string;
  networkLabel: string;
  payCurrency: string;
  enabled: boolean;
}

export interface BookingPaymentProof {
  transactionReference: string;
  payerName?: string;
  receiptUrl?: string;
  note?: string;
  submittedAt: string;
}

export interface BookingGuestCount {
  adults: number;
  children: number;
  infants: number;
}

export interface BookingPricing {
  nightlyRate: number;
  totalNights: number;
  basePrice: number;
  cleaningFee: number;
  serviceFee: number;
  totalPrice: number;
  currency: string;
}

export interface Booking {
  id: string;
  bookingReference: string;
  propertyId: string;
  propertyTitle: string;
  propertyImage: string;
  propertyLocation: string;
  guestId: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  nights: number;
  guests: BookingGuestCount;
  pricing: BookingPricing;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  paymentReference?: string;
  paymentMethod?: PaymentMethod;
  paymentProof?: BookingPaymentProof;
  paymentMetadata?: Record<string, unknown>;
  specialRequests?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  propertyId: string;
  author: {
    name: string;
    avatar: string;
    location: string;
    date: string;
  };
  rating: number;
  metrics: {
    cleanliness: number;
    accuracy: number;
    communication: number;
    location: number;
    checkIn: number;
    value: number;
  };
  comment: string;
}

export interface SearchFilters {
  location?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  rooms?: number;
  category?: PropertyCategory | "all";
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  bathrooms?: number;
  amenities?: string[];
  minRating?: number;
  sortBy?: "recommended" | "price_asc" | "price_desc" | "rating" | "popular";
}

export interface PaystackInitResponse {
  status: boolean;
  message: string;
  data: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

export type MarketProvider = "yahoo" | "fmp" | "twelvedata";

export interface MarketIndexDefinition {
  symbol: string;
  name: string;
  shortName: string;
  region: string;
}

export interface MarketsSettings {
  enabled: boolean;
  provider: MarketProvider;
  showNews: boolean;
  showCalendar: boolean;
  refreshSeconds: number;
  indices: string[];
}

export interface BankTransferSettings {
  enabled: boolean;
  bankName: string;
  accountName: string;
  accountNumber: string;
  sortCode: string;
  swift: string;
  instructions: string;
}


export interface PaymentSettings {
  card: { enabled: boolean; provider: "paystack" };
  paypal: { enabled: boolean };
  bankTransfer: BankTransferSettings;
  crypto: {
    enabled: boolean;
    provider: "nowpayments";
    options: CryptoPaymentOption[];
  };
}

export interface WhatsAppSettings {
  enabled: boolean;
  number: string;
  displayNumber: string;
  greeting: string;
}

export interface AppSettings {
  markets: MarketsSettings;
  payments: PaymentSettings;
  whatsapp: WhatsAppSettings;
}

export interface PublicPaymentConfig {
  methods: PaymentMethod[];
  cardProvider: "paystack" | null;
  bankTransfer: BankTransferSettings | null;
  cryptoOptions: CryptoPaymentOption[];
  cryptoProvider: string | null;
  paypalEnabled: boolean;
}

export interface PublicSiteSettings {
  markets: Pick<MarketsSettings, "enabled" | "provider">;
  payments: PublicPaymentConfig;
  whatsapp: WhatsAppSettings;
}

export interface MarketQuote {
  symbol: string;
  name: string;
  shortName: string;
  region: string;
  value: number;
  change: number;
  changePercent: number;
  previousClose: number;
  open: number;
  dayHigh: number;
  dayLow: number;
  currency: string;
  sparkline: number[];
  marketState: "open" | "closed" | "unknown";
  asOf: string;
  fetchedAt: string;
  source: string;
  delayed: boolean;
}

export interface MarketNewsItem {
  id: string;
  title: string;
  publisher: string;
  link: string;
  publishedAt: string;
  category: string;
}

export interface EconomicEvent {
  id: string;
  title: string;
  country: string;
  currency: string;
  date: string;
  impact: "High" | "Medium" | "Low" | string;
  forecast: string;
  previous: string;
}

export interface MarketSnapshot {
  quotes: MarketQuote[];
  news: MarketNewsItem[];
  calendar: EconomicEvent[];
  fetchedAt: string;
  source: string;
  delayed: boolean;
  errors: string[];
}
