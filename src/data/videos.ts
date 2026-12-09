import { Property } from "@/types";

export interface PropertyVideo {
  id: string;
  /** Property id this video belongs to. Use "all" for a general/brand video. */
  propertyId: string;
  title: string;
  description?: string;
  /** Path under /public, e.g. "/videos/my-property-tour.mp4" */
  src: string;
  /** Optional poster image shown before play (path under /public or remote URL) */
  thumbnail?: string;
  featured?: boolean;
}

/**
 * Local property videos.
 *
 * How to manage videos (no CMS/backend required):
 * 1. Drop your .mp4 (or .webm) file into /public/videos/
 * 2. Add an entry below pointing `src` to "/videos/<filename>.mp4"
 * 3. Set `propertyId` to a property id from src/lib/mock-data.ts, or "all"
 * 4. To remove a video, delete its entry and (optionally) delete the file
 */
export const PROPERTY_VIDEOS: PropertyVideo[] = [
  {
    id: "v-1",
    propertyId: "all",
    title: "Brooksfield Property Walkthrough",
    description: "A closer look at one of our featured properties.",
    src: "/videos/7437332356079601767.MP4",
    featured: true,
  },
  {
    id: "v-2",
    propertyId: "all",
    title: "Interior & Living Spaces",
    description: "Experience the finish, space, and atmosphere.",
    src: "/videos/851550892869528307.MP4",
  },
  {
    id: "v-3",
    propertyId: "all",
    title: "Property Tour",
    description: "Walk through the property and see the details up close.",
    src: "/videos/940900344348564372.MP4",
  },
  {
    id: "v-4",
    propertyId: "all",
    title: "Residence Showcase",
    description: "A showcase of comfort, style, and setting.",
    src: "/videos/1414533718015341752.MP4",
  },
  {
    id: "v-5",
    propertyId: "all",
    title: "Property Highlights",
    description: "Key spaces and highlights from this property.",
    src: "/videos/1568690814949448360.MP4",
  },
  {
    id: "v-6",
    propertyId: "all",
    title: "Brooksfield Apartments Tour",
    description: "Discover the look and feel of an Brooksfield property.",
    src: "/videos/5064955769298382718.MP4",
  },
];

export function getVideosForProperty(property: Pick<Property, "id"> | string): PropertyVideo[] {
  const propertyId = typeof property === "string" ? property : property.id;
  return PROPERTY_VIDEOS.filter((v) => v.propertyId === propertyId || v.propertyId === "all");
}

export function getFeaturedVideos(limit = 3): PropertyVideo[] {
  const featured = PROPERTY_VIDEOS.filter((v) => v.featured);
  const rest = PROPERTY_VIDEOS.filter((v) => !v.featured);
  return [...featured, ...rest].slice(0, limit);
}
