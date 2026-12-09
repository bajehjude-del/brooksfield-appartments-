import { Property, Booking, Review, User, SearchFilters, BookingStatus, PaymentStatus } from "@/types";
import { INITIAL_PROPERTIES, INITIAL_BOOKINGS, INITIAL_REVIEWS, DEMO_USERS } from "./mock-data";
import { createClient } from "@supabase/supabase-js";

// Supabase client instance (if env vars provided)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

// Global in-memory / singleton store for development & offline resilience
interface DatabaseState {
  properties: Property[];
  bookings: Booking[];
  reviews: Review[];
  users: Record<string, User>;
  favorites: Record<string, string[]>; // userId -> propertyId[]
}

// In Next.js server environment, store on global to preserve state across hot-reloads and API calls
const globalForDb = globalThis as unknown as {
  _brooksfieldDb?: DatabaseState;
};

function getStore(): DatabaseState {
  if (!globalForDb._brooksfieldDb) {
    globalForDb._brooksfieldDb = {
      properties: JSON.parse(JSON.stringify(INITIAL_PROPERTIES)),
      bookings: JSON.parse(JSON.stringify(INITIAL_BOOKINGS)),
      reviews: JSON.parse(JSON.stringify(INITIAL_REVIEWS)),
      users: JSON.parse(JSON.stringify(DEMO_USERS)),
      favorites: {
        usr_guest_01: ["prop_01", "prop_03", "prop_06"],
      },
    };
  }
  return globalForDb._brooksfieldDb;
}

export const db = {
  // PROPERTIES
  async getProperties(filters?: SearchFilters): Promise<Property[]> {
    const store = getStore();
    let results = [...store.properties];

    if (!filters) return results;

    if (filters.location && filters.location.trim() !== "") {
      const q = filters.location.toLowerCase();
      results = results.filter(
        (p) =>
          p.location.city.toLowerCase().includes(q) ||
          p.location.country.toLowerCase().includes(q) ||
          p.title.toLowerCase().includes(q) ||
          p.location.address.toLowerCase().includes(q)
      );
    }

    if (filters.category && filters.category !== "all") {
      results = results.filter((p) => p.category === filters.category);
    }

    if (filters.minPrice !== undefined) {
      results = results.filter((p) => p.pricePerNight >= filters.minPrice!);
    }

    if (filters.maxPrice !== undefined) {
      results = results.filter((p) => p.pricePerNight <= filters.maxPrice!);
    }

    if (filters.guests && filters.guests > 0) {
      results = results.filter((p) => p.specs.maxGuests >= filters.guests!);
    }

    if (filters.bedrooms && filters.bedrooms > 0) {
      results = results.filter((p) => p.specs.bedrooms >= filters.bedrooms!);
    }

    if (filters.bathrooms && filters.bathrooms > 0) {
      results = results.filter((p) => p.specs.bathrooms >= filters.bathrooms!);
    }

    if (filters.minRating && filters.minRating > 0) {
      results = results.filter((p) => p.rating >= filters.minRating!);
    }

    if (filters.amenities && filters.amenities.length > 0) {
      results = results.filter((p) =>
        filters.amenities!.every((amenity) => p.amenities.includes(amenity))
      );
    }

    // Availability filter if dates given
    if (filters.checkIn && filters.checkOut) {
      results = results.filter((p) =>
        this.isPropertyAvailableSync(p.id, filters.checkIn!, filters.checkOut!)
      );
    }

    // Sort
    if (filters.sortBy) {
      switch (filters.sortBy) {
        case "price_asc":
          results.sort((a, b) => a.pricePerNight - b.pricePerNight);
          break;
        case "price_desc":
          results.sort((a, b) => b.pricePerNight - a.pricePerNight);
          break;
        case "rating":
          results.sort((a, b) => b.rating - a.rating);
          break;
        case "popular":
          results.sort((a, b) => b.reviewsCount - a.reviewsCount);
          break;
        default:
          break;
      }
    }

    return results;
  },

  async getPropertyById(id: string): Promise<Property | null> {
    const store = getStore();
    const prop = store.properties.find((p) => p.id === id || p.slug === id);
    return prop || null;
  },

  async createProperty(property: Omit<Property, "id" | "createdAt" | "rating" | "reviewsCount" | "status">): Promise<Property> {
    const store = getStore();
    const newProperty: Property = {
      ...property,
      id: `prop_${Date.now()}`,
      rating: 5.0,
      reviewsCount: 0,
      status: "approved", // auto-approve host creations for immediate usability
      createdAt: new Date().toISOString(),
      blockedDates: property.blockedDates || [],
    };
    store.properties.unshift(newProperty);
    return newProperty;
  },

  async updateProperty(id: string, updates: Partial<Property>): Promise<Property | null> {
    const store = getStore();
    const index = store.properties.findIndex((p) => p.id === id);
    if (index === -1) return null;
    store.properties[index] = { ...store.properties[index], ...updates };
    return store.properties[index];
  },

  async updatePropertyStatus(id: string, status: "approved" | "pending" | "rejected"): Promise<Property | null> {
    return this.updateProperty(id, { status });
  },

  // AVAILABILITY & DOUBLE-BOOKING CHECK
  isPropertyAvailableSync(propertyId: string, checkIn: string, checkOut: string): boolean {
    const store = getStore();
    const prop = store.properties.find((p) => p.id === propertyId);
    if (!prop) return false;

    const requestedStart = new Date(checkIn).getTime();
    const requestedEnd = new Date(checkOut).getTime();

    if (requestedEnd <= requestedStart) return false;

    // Check host-blocked dates
    if (prop.blockedDates) {
      for (const blocked of prop.blockedDates) {
        const bTime = new Date(blocked).getTime();
        if (bTime >= requestedStart && bTime < requestedEnd) {
          return false;
        }
      }
    }

    // Check existing active bookings (pending or confirmed)
    const conflictingBookings = store.bookings.filter((b) => {
      if (b.propertyId !== propertyId) return false;
      if (b.status === "cancelled") return false;

      const existingStart = new Date(b.checkIn).getTime();
      const existingEnd = new Date(b.checkOut).getTime();

      // Check date range overlap: startA < endB && endA > startB
      return requestedStart < existingEnd && requestedEnd > existingStart;
    });

    return conflictingBookings.length === 0;
  },

  async checkAvailability(propertyId: string, checkIn: string, checkOut: string): Promise<boolean> {
    return this.isPropertyAvailableSync(propertyId, checkIn, checkOut);
  },

  // BOOKINGS
  async createBooking(bookingData: Omit<Booking, "id" | "bookingReference" | "createdAt">): Promise<{ booking?: Booking; error?: string }> {
    const isAvailable = this.isPropertyAvailableSync(
      bookingData.propertyId,
      bookingData.checkIn,
      bookingData.checkOut
    );

    if (!isAvailable) {
      return { error: "These dates are no longer available for this residence. Please choose another date range." };
    }

    const store = getStore();
    const referenceNumber = Math.floor(100000 + Math.random() * 900000);
    const newBooking: Booking = {
      ...bookingData,
      id: `bkg_${Date.now()}`,
      bookingReference: `AUR-${referenceNumber}`,
      createdAt: new Date().toISOString(),
    };

    store.bookings.unshift(newBooking);
    return { booking: newBooking };
  },

  async getBookingById(id: string): Promise<Booking | null> {
    const store = getStore();
    return store.bookings.find((b) => b.id === id || b.bookingReference === id) || null;
  },

  async updateBookingPayment(id: string, updates: Partial<Booking>): Promise<Booking | null> {
    const store = getStore();
    const index = store.bookings.findIndex((b) => b.id === id || b.bookingReference === id);
    if (index === -1) return null;
    store.bookings[index] = { ...store.bookings[index], ...updates };
    return store.bookings[index];
  },

  async updateBookingStatus(
    id: string,
    status: BookingStatus,
    paymentStatus?: PaymentStatus,
    paymentReference?: string
  ): Promise<Booking | null> {
    const store = getStore();
    const index = store.bookings.findIndex((b) => b.id === id || b.bookingReference === id);
    if (index === -1) return null;

    const booking = store.bookings[index];
    store.bookings[index] = {
      ...booking,
      status,
      paymentStatus: paymentStatus || booking.paymentStatus,
      paymentReference: paymentReference || booking.paymentReference,
    };

    return store.bookings[index];
  },

  async getBookingsByUser(userId: string): Promise<Booking[]> {
    const store = getStore();
    return store.bookings.filter((b) => b.guestId === userId);
  },

  async getBookingsByHost(hostId: string): Promise<Booking[]> {
    const store = getStore();
    const hostProperties = store.properties.filter((p) => p.host.id === hostId);
    const propertyIds = new Set(hostProperties.map((p) => p.id));
    return store.bookings.filter((b) => propertyIds.has(b.propertyId));
  },

  async getAllBookings(): Promise<Booking[]> {
    const store = getStore();
    return [...store.bookings];
  },

  // REVIEWS
  async getReviews(propertyId: string): Promise<Review[]> {
    const store = getStore();
    return store.reviews.filter((r) => r.propertyId === propertyId);
  },

  async addReview(reviewData: Omit<Review, "id">): Promise<Review> {
    const store = getStore();
    const newReview: Review = {
      ...reviewData,
      id: `rev_${Date.now()}`,
    };
    store.reviews.unshift(newReview);

    // Update property rating & count
    const prop = store.properties.find((p) => p.id === reviewData.propertyId);
    if (prop) {
      const allPropReviews = store.reviews.filter((r) => r.propertyId === prop.id);
      const avg = allPropReviews.reduce((acc, curr) => acc + curr.rating, 0) / allPropReviews.length;
      prop.rating = Math.round(avg * 100) / 100;
      prop.reviewsCount = allPropReviews.length;
    }

    return newReview;
  },

  // FAVORITES
  async getFavorites(userId: string): Promise<Property[]> {
    const store = getStore();
    const favIds = store.favorites[userId] || [];
    return store.properties.filter((p) => favIds.includes(p.id));
  },

  async toggleFavorite(userId: string, propertyId: string): Promise<boolean> {
    const store = getStore();
    if (!store.favorites[userId]) {
      store.favorites[userId] = [];
    }
    const list = store.favorites[userId];
    const exists = list.includes(propertyId);
    if (exists) {
      store.favorites[userId] = list.filter((id) => id !== propertyId);
      return false; // removed
    } else {
      list.push(propertyId);
      return true; // added
    }
  },

  // USERS & PROFILES
  async getUser(roleOrId: string): Promise<User | null> {
    const store = getStore();
    if (store.users[roleOrId]) return store.users[roleOrId];
    const found = Object.values(store.users).find((u) => u.id === roleOrId);
    return found || null;
  },

  async updateUser(userId: string, updates: Partial<User>): Promise<User | null> {
    const store = getStore();
    for (const key of Object.keys(store.users)) {
      if (store.users[key].id === userId) {
        store.users[key] = { ...store.users[key], ...updates };
        return store.users[key];
      }
    }
    return null;
  },

  async getAllUsers(): Promise<User[]> {
    const store = getStore();
    return Object.values(store.users);
  },

  // ADMIN ANALYTICS
  async getAdminStats() {
    const store = getStore();
    const totalBookings = store.bookings.length;
    const confirmedBookings = store.bookings.filter((b) => b.status === "confirmed" || b.status === "completed");
    const grossVolume = confirmedBookings.reduce((sum, b) => sum + b.pricing.totalPrice, 0);
    const platformRevenue = confirmedBookings.reduce((sum, b) => sum + b.pricing.serviceFee, 0);
    const activeProperties = store.properties.filter((p) => p.status === "approved").length;
    const pendingProperties = store.properties.filter((p) => p.status === "pending").length;

    return {
      grossVolume,
      platformRevenue,
      totalBookings,
      activeProperties,
      pendingProperties,
      totalUsers: Object.keys(store.users).length,
    };
  },
};
