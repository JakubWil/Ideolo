import { useEffect, useRef, useCallback } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Place } from "@/data/mockData";

interface LeafletMapProps {
  places: Place[];
  center: [number, number];
  activeId: number | null;
  hoveredPlaceId: number | null;
  onMarkerClick: (id: number) => void;
  /** Opcjonalny krąg zasięgu (promień w km) wyśrodkowany na punkcie startowym */
  rangeCircle?: { center: [number, number]; radiusKm: number };
}

function createNumberedIcon(index: number, isActive: boolean, isHovered: boolean) {
  const size = isActive ? 40 : isHovered ? 36 : 32;
  const bg = isActive ? "hsl(16, 85%, 58%)" : isHovered ? "hsl(16, 85%, 65%)" : "#fff";
  const color = isActive || isHovered ? "#fff" : "hsl(220, 15%, 12%)";
  const shadow = isActive
    ? "0 4px 14px hsla(16,85%,58%,0.4)"
    : isHovered
    ? "0 3px 12px hsla(16,85%,58%,0.3)"
    : "0 2px 8px rgba(0,0,0,0.15)";
  const border = isActive || isHovered ? "none" : "2px solid hsl(40,15%,90%)";

  return L.divIcon({
    className: "",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<div style="
      width:${size}px;height:${size}px;
      border-radius:50%;
      background:${bg};
      color:${color};
      display:flex;align-items:center;justify-content:center;
      font-weight:700;font-size:${isActive ? 16 : 13}px;
      font-family:'DM Sans',system-ui,sans-serif;
      box-shadow:${shadow};
      border:${border};
      transition:all 0.3s ease;
      cursor:pointer;
    ">${index + 1}</div>`,
  });
}

const LeafletMap = ({ places, center, activeId, hoveredPlaceId, onMarkerClick, rangeCircle }: LeafletMapProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const polylineRef = useRef<L.Polyline | null>(null);
  const rangeCircleRef = useRef<L.Circle | null>(null);

  // Initialize map
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom: 13,
      zoomControl: false,
      attributionControl: false,
    });

    L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png").addTo(map);

    mapRef.current = map;

    // Fit bounds to markers
    if (places.length > 0) {
      const bounds = L.latLngBounds(places.map((p) => [p.lat, p.lng] as [number, number]));
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
    }

    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update markers when places or activeId change
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear old markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];
    polylineRef.current?.remove();

    // Add polyline
    const routePositions: [number, number][] = places.map((p) => [p.lat, p.lng]);
    polylineRef.current = L.polyline(routePositions, {
      color: "hsl(16, 85%, 58%)",
      weight: 3,
      opacity: 0.4,
      dashArray: "8 6",
    }).addTo(map);

    // Add markers
    places.forEach((place, i) => {
      const isHovered = hoveredPlaceId === place.id;
      const marker = L.marker([place.lat, place.lng], {
        icon: createNumberedIcon(i, activeId === place.id, isHovered),
      })
        .on("click", () => onMarkerClick(place.id))
        .addTo(map);
      markersRef.current.push(marker);
    });

    // Automatyczne centrowanie mapy - fitBounds dla wszystkich miejsc
    if (places.length > 0) {
      try {
        const bounds = L.latLngBounds(places.map((p) => [p.lat, p.lng] as [number, number]));
        const size = map.getSize();
        if (size.x > 0 && size.y > 0) {
          map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
        }
      } catch (error) {
        // Ignoruj błędy jeśli mapa nie jest jeszcze gotowa
        console.warn("Could not fit bounds:", error);
      }
    }
  }, [places, activeId, hoveredPlaceId, onMarkerClick]);

  // Krąg zasięgu (promień od punktu startowego)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    rangeCircleRef.current?.remove();
    rangeCircleRef.current = null;

    if (rangeCircle && rangeCircle.radiusKm > 0) {
      const radiusMeters = rangeCircle.radiusKm * 1000;
      const circle = L.circle(rangeCircle.center, {
        radius: radiusMeters,
        color: "hsl(16, 85%, 58%)",
        fillColor: "hsl(16, 85%, 58%)",
        fillOpacity: 0.08,
        weight: 2,
      }).addTo(map);
      rangeCircleRef.current = circle;
    }

    return () => {
      rangeCircleRef.current?.remove();
      rangeCircleRef.current = null;
    };
  }, [rangeCircle]);

  // Fly to active marker — skip initial render
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const map = mapRef.current;
    if (!map || activeId === null) return;
    const place = places.find((p) => p.id === activeId);
    if (!place) return;
    try {
      const size = map.getSize();
      if (size.x > 0 && size.y > 0) {
        map.flyTo([place.lat, place.lng], map.getZoom(), { duration: 0.5 });
      }
    } catch {
      // ignore if map not ready
    }
  }, [activeId, places]);

  return <div ref={containerRef} className="h-full w-full rounded-3xl" style={{ zIndex: 0 }} />;
};

export default LeafletMap;
