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
export type PaymentStatus = "paid" | "pending" | "refunded";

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
