"use client";

import React, { useEffect, useRef } from "react";
import { Property } from "@/types";
import type { Map as LeafletMap, Marker } from "leaflet";
import "leaflet/dist/leaflet.css";

interface PropertyMapProps {
  properties: Property[];
  selectedPropertyId?: string | null;
  onSelectProperty?: (id: string) => void;
  center?: [number, number];
  zoom?: number;
}

export function PropertyMap({
  properties,
  selectedPropertyId,
  onSelectProperty,
  center = [30.0, 15.0],
  zoom = 2,
}: PropertyMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<LeafletMap | null>(null);
  const markersRef = useRef<Record<string, Marker>>({});
  const configRef = useRef({ center, zoom, onSelectProperty });

  useEffect(() => {
    configRef.current = { center, zoom, onSelectProperty };
  }, [center, zoom, onSelectProperty]);

  useEffect(() => {
    async function initMap() {
      if (typeof window === "undefined" || !mapContainerRef.current) return;

      const L = (await import("leaflet")).default;

      // Clean up previous map instance if re-initializing
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      // Compute dynamic center if properties available
      let mapCenter = configRef.current.center;
      let mapZoom = configRef.current.zoom;

      if (properties.length === 1) {
        mapCenter = [properties[0].location.lat, properties[0].location.lng];
        mapZoom = 13;
      } else if (properties.length > 1) {
        const avgLat = properties.reduce((sum, p) => sum + p.location.lat, 0) / properties.length;
        const avgLng = properties.reduce((sum, p) => sum + p.location.lng, 0) / properties.length;
        mapCenter = [avgLat, avgLng];
        mapZoom = properties.length > 5 ? 3 : 5;
      }

      const map = L.map(mapContainerRef.current, {
        center: mapCenter,
        zoom: mapZoom,
        zoomControl: false,
        attributionControl: false,
        scrollWheelZoom: true,
      });

      L.control.zoom({ position: "bottomright" }).addTo(map);

      // CartoDB Positron elegant architectural map tiles
      L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
        {
          maxZoom: 19,
          subdomains: "abcd",
        }
      ).addTo(map);

      mapInstanceRef.current = map;
      markersRef.current = {};

      // Place property price pins
      properties.forEach((prop) => {
        const isSelected = prop.id === selectedPropertyId;

        const pinIcon = L.divIcon({
          className: "custom-leaflet-div-icon",
          html: `<div class="custom-price-pin ${isSelected ? "active" : ""}">$${prop.pricePerNight}</div>`,
          iconSize: [60, 28],
          iconAnchor: [30, 14],
        });

        const marker = L.marker([prop.location.lat, prop.location.lng], { icon: pinIcon }).addTo(map);

        const popupContent = `
          <div style="width: 220px; font-family: -apple-system, sans-serif; border-radius: 14px; overflow: hidden; background: white;">
            <img src="${prop.images[0]}" style="width: 100%; height: 110px; object-fit: cover;" alt="${prop.title}" />
            <div style="padding: 10px 12px;">
              <div style="font-size: 11px; font-weight: 700; color: #222222; margin-bottom: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                ${prop.title}
              </div>
              <div style="font-size: 10px; color: #717171; margin-bottom: 6px;">
                ${prop.location.city}, ${prop.location.country}
              </div>
              <div style="display: flex; align-items: baseline; justify-content: space-between;">
                <span style="font-size: 13px; font-weight: 700; color: #222222;">$${prop.pricePerNight} <span style="font-size: 10px; font-weight: normal; color: #717171;">/ night</span></span>
                <span style="font-size: 10px; font-weight: 600; color: #222222;">★ ${prop.rating.toFixed(1)}</span>
              </div>
            </div>
          </div>
        `;

        marker.bindPopup(popupContent, {
          closeButton: false,
          offset: [0, -14],
        });

        marker.on("click", () => {
          configRef.current.onSelectProperty?.(prop.id);
        });

        markersRef.current[prop.id] = marker;
      });
    }

    initMap();

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [properties, selectedPropertyId]);

  return (
    <div className="relative w-full h-full min-h-[400px] rounded-3xl overflow-hidden border border-[#EBEBEB] shadow-xs">
      <div ref={mapContainerRef} className="w-full h-full" />
    </div>
  );
}
