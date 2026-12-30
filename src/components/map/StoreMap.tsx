"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import type { Coordinates, StoreBranch } from "@/lib/types";
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM } from "@/data/branches";

interface StoreMapProps {
  branches: StoreBranch[];
  userLocation?: Coordinates | null;
  userLabel?: string;
  highlightedBranchId?: string | null;
  heightClassName?: string;
  singleBranchZoom?: number;
}

function createStoreIcon(isHighlighted: boolean, isClosed: boolean) {
  const bg = isClosed
    ? "#e11d48"
    : isHighlighted
      ? "#059669"
      : "#0f172a";
  const ring = isHighlighted ? "0 0 0 4px rgba(16,185,129,0.35)" : "0 2px 6px rgba(15,23,42,0.35)";

  return L.divIcon({
    className: "freshmart-store-marker",
    html: `<div style="width:28px;height:28px;border-radius:9999px;background:${bg};border:2px solid #ffffff;box-shadow:${ring};display:flex;align-items:center;justify-content:center;color:#ffffff;font-size:12px;font-weight:700;">F</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
}

function createUserIcon() {
  return L.divIcon({
    className: "freshmart-user-marker",
    html: `<div style="width:18px;height:18px;border-radius:9999px;background:#2563eb;border:3px solid #ffffff;box-shadow:0 0 0 5px rgba(37,99,235,0.28);"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    popupAnchor: [0, -10],
  });
}

export function StoreMap({
  branches,
  userLocation = null,
  userLabel = "Your selected location",
  highlightedBranchId = null,
  heightClassName = "h-[380px]",
  singleBranchZoom = 13,
}: StoreMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [DEFAULT_MAP_CENTER.lat, DEFAULT_MAP_CENTER.lng],
      zoom: DEFAULT_MAP_ZOOM,
      scrollWheelZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  // Re-draw markers, radius circles, and bounds whenever props change
  useEffect(() => {
    const map = mapRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();
    const boundsPoints: L.LatLngTuple[] = [];

    for (const branch of branches) {
      const isHighlighted = branch.id === highlightedBranchId;
      const isClosed = branch.status === "temporarily_closed";
      const pos: L.LatLngTuple = [
        branch.coordinates.lat,
        branch.coordinates.lng,
      ];

      // Delivery radius circle (km -> meters)
      L.circle(pos, {
        radius: branch.deliveryRadiusKm * 1000,
        color: isHighlighted ? "#059669" : isClosed ? "#e11d48" : "#64748b",
        weight: isHighlighted ? 2.5 : 1,
        opacity: isHighlighted ? 0.9 : 0.45,
        fillColor: isHighlighted ? "#10b981" : isClosed ? "#fda4af" : "#94a3b8",
        fillOpacity: isHighlighted ? 0.18 : 0.06,
      }).addTo(layerGroup);

      // Branch marker + popup
      const marker = L.marker(pos, {
        icon: createStoreIcon(isHighlighted, isClosed),
        title: branch.name,
      }).addTo(layerGroup);

      marker.bindPopup(
        `<div style="min-width:190px;font-family:system-ui,sans-serif;">
          <strong style="font-size:13px;color:#0f172a;">${branch.name}</strong>
          <p style="margin:4px 0 0;font-size:12px;color:#475569;">Radius: <strong>${branch.deliveryRadiusKm} km</strong></p>
          <p style="margin:2px 0 6px;font-size:11px;color:#64748b;">${branch.openingHours.weekdays}</p>
          <a href="/stores/${branch.slug}" style="font-size:12px;font-weight:600;color:#059669;text-decoration:none;">View store details →</a>
        </div>`
      );

      boundsPoints.push(pos);
    }

    if (userLocation) {
      const userPos: L.LatLngTuple = [userLocation.lat, userLocation.lng];
      const userMarker = L.marker(userPos, {
        icon: createUserIcon(),
        title: userLabel,
      }).addTo(layerGroup);

      userMarker.bindPopup(
        `<div style="min-width:170px;font-family:system-ui,sans-serif;">
          <strong style="font-size:12px;color:#1d4ed8;">Your Location</strong>
          <p style="margin:3px 0 0;font-size:11px;color:#475569;">${userLabel}</p>
        </div>`
      );

      // If we have a highlighted branch, fit cleanly to both user & that branch
      const highlighted = branches.find((b) => b.id === highlightedBranchId);
      if (highlighted) {
        map.fitBounds(
          [
            userPos,
            [highlighted.coordinates.lat, highlighted.coordinates.lng],
          ],
          { padding: [60, 60], maxZoom: 14 }
        );
        return;
      }

      boundsPoints.push(userPos);
    }

    if (branches.length === 1 && !userLocation) {
      const only = branches[0];
      map.setView([only.coordinates.lat, only.coordinates.lng], singleBranchZoom);
    } else if (boundsPoints.length > 0) {
      map.fitBounds(boundsPoints, { padding: [36, 36], maxZoom: 13 });
    }
  }, [branches, userLocation, userLabel, highlightedBranchId, singleBranchZoom]);

  return (
    <div className="relative z-0 isolate overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-sm">
      <div
        ref={containerRef}
        className={`w-full ${heightClassName}`}
        aria-label="Interactive map of FreshMart store locations and delivery radii"
      />
      <div className="flex flex-wrap items-center gap-4 border-t border-slate-200 bg-white px-4 py-2 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-900" />
          FreshMart branch
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
          Eligible / nearest branch &amp; radius
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
          Selected address
        </span>
      </div>
    </div>
  );
}
