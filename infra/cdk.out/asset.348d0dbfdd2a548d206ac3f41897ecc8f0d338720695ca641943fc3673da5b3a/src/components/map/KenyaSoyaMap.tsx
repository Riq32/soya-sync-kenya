"use client";

import React, { useEffect, useRef } from "react";
import Map, {
  Layer,
  MapRef,
  Marker,
  NavigationControl,
  Popup,
  Source,
} from "react-map-gl/maplibre";
import {
  Building2,
  CheckCircle2,
  MapPin,
  Sprout,
  Tractor,
  Users,
} from "lucide-react";
import { AgriResourcePoint } from "@/types/soyasync";
import { cn } from "@/lib/utils";

interface KenyaSoyaMapProps {
  resources: AgriResourcePoint[];
  selectedResource: AgriResourcePoint | null;
  onSelectResource: (resource: AgriResourcePoint | null) => void;
  flyToTarget: { lng: number; lat: number; zoom: number } | null;
}

const LIGHT_BASEMAP_STYLE = {
  version: 8 as const,
  sources: {
    "carto-positron": {
      type: "raster" as const,
      tiles: [
        "https://a.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png",
        "https://b.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png",
        "https://c.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png",
      ],
      tileSize: 256,
      attribution: "&copy; OpenStreetMap &copy; CARTO",
    },
  },
  layers: [
    {
      id: "carto-positron-layer",
      type: "raster" as const,
      source: "carto-positron",
      minzoom: 0,
      maxzoom: 19,
    },
  ],
};

export function getResourceBadgeMeta(type: AgriResourcePoint["type"]) {
  switch (type) {
    case "AGRO_DEALER":
      return {
        label: "Certified Agro-Dealer",
        pinBg: "bg-forest text-harvest border-white",
        pillBg: "bg-forest text-harvest",
        Icon: Sprout,
      };
    case "STORAGE_HUB":
      return {
        label: "Hermetic Storage Hub",
        pinBg: "bg-agri text-white border-white",
        pillBg: "bg-sage text-forest",
        Icon: Building2,
      };
    case "SHARED_EQUIPMENT":
      return {
        label: "Shared Equipment",
        pinBg: "bg-harvest text-forest border-forest",
        pillBg: "bg-harvest/25 text-forest",
        Icon: Tractor,
      };
    case "FARMER_CLUSTER":
      return {
        label: "Farmer Cluster",
        pinBg: "bg-forest-light text-white border-harvest",
        pillBg: "bg-sage-light text-forest",
        Icon: Users,
      };
  }
}

export function KenyaSoyaMap({
  resources,
  selectedResource,
  onSelectResource,
  flyToTarget,
}: KenyaSoyaMapProps) {
  const mapRef = useRef<MapRef | null>(null);

  useEffect(() => {
    if (!flyToTarget || !mapRef.current) return;
    mapRef.current.flyTo({
      center: [flyToTarget.lng, flyToTarget.lat],
      zoom: flyToTarget.zoom,
      duration: 950,
    });
  }, [flyToTarget]);

  return (
    <div className="relative h-115 w-full overflow-hidden rounded-2xl border border-forest/15 bg-sage-light shadow-card sm:h-140">
      <Map
        ref={mapRef}
        mapStyle={LIGHT_BASEMAP_STYLE}
        initialViewState={{
          longitude: 34.48,
          latitude: 0.28,
          zoom: 8.6,
        }}
        onClick={() => onSelectResource(null)}
      >
        <NavigationControl position="top-right" />

        <Source
          id="kenya-counties"
          type="geojson"
          data="/geo/kenya_counties.geojson"
        >
          <Layer
            id="county-fill"
            type="fill"
            paint={{
              "fill-color": "#4F9D69",
              "fill-opacity": 0.08,
            }}
          />
          <Layer
            id="county-outline"
            type="line"
            paint={{
              "line-color": "#123D2B",
              "line-width": 1.4,
              "line-opacity": 0.45,
            }}
          />
        </Source>

        {resources.map((item) => {
          const { pinBg, Icon } = getResourceBadgeMeta(item.type);
          const isSelected = selectedResource?.id === item.id;
          return (
            <Marker
              key={item.id}
              longitude={item.lng}
              latitude={item.lat}
              anchor="bottom"
              onClick={(e) => {
                e.originalEvent.stopPropagation();
                onSelectResource(item);
              }}
            >
              <button
                type="button"
                aria-label={item.name}
                className={cn(
                  "group flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 shadow-elevated transition-transform duration-200 hover:scale-110",
                  pinBg,
                  isSelected && "scale-125 ring-4 ring-agri/40"
                )}
              >
                <Icon className="h-4 w-4" />
              </button>
            </Marker>
          );
        })}

        {selectedResource && (
          <Popup
            longitude={selectedResource.lng}
            latitude={selectedResource.lat}
            anchor="top"
            offset={10}
            closeOnClick={false}
            onClose={() => onSelectResource(null)}
            maxWidth="300px"
          >
            <div className="p-1 font-sans text-charcoal">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded bg-sage px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-forest">
                  {selectedResource.county} County
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-agri-dark">
                  <CheckCircle2 className="h-3 w-3" />
                  Active
                </span>
              </div>
              <h3 className="mt-1.5 text-sm font-extrabold text-forest">
                {selectedResource.name}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-charcoal/80">
                {selectedResource.summary}
              </p>
              <p className="mt-2 rounded-lg bg-cream px-2.5 py-1.5 font-mono text-[11px] font-bold text-forest">
                {selectedResource.priceOrCapacity}
              </p>
            </div>
          </Popup>
        )}
      </Map>

      <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap gap-1.5 rounded-xl border border-forest/15 bg-white/95 px-3 py-2 text-[11px] font-bold text-forest shadow-card backdrop-blur-xs">
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5 text-agri" />
          Western Kenya Soya Belt (PostGIS Live)
        </span>
      </div>
    </div>
  );
}