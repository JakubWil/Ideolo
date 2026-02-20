import { motion } from "framer-motion";
import { Place } from "@/data/mockData";

interface MockMapProps {
  places: Place[];
  activeId: number | null;
  onMarkerClick: (id: number) => void;
}

const MockMap = ({ places, activeId, onMarkerClick }: MockMapProps) => {
  // Normalize coordinates to viewport percentages
  const lats = places.map((p) => p.lat);
  const lngs = places.map((p) => p.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const padLat = (maxLat - minLat) * 0.2 || 0.01;
  const padLng = (maxLng - minLng) * 0.2 || 0.01;

  const toX = (lng: number) =>
    ((lng - minLng + padLng) / (maxLng - minLng + 2 * padLng)) * 80 + 10;
  const toY = (lat: number) =>
    (1 - (lat - minLat + padLat) / (maxLat - minLat + 2 * padLat)) * 80 + 10;

  return (
    <div className="relative h-full w-full overflow-hidden rounded-3xl bg-gradient-to-br from-accent/10 via-primary/5 to-accent/5">
      {/* Grid pattern */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.06]">
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>

      {/* Route line */}
      <svg className="absolute inset-0 h-full w-full">
        <motion.polyline
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.5, delay: 0.5, ease: "easeInOut" }}
          points={places.map((p) => `${toX(p.lng)}%,${toY(p.lat)}%`).join(" ")}
          fill="none"
          stroke="hsl(var(--primary))"
          strokeWidth="2"
          strokeDasharray="6 4"
          opacity="0.4"
          strokeLinecap="round"
        />
      </svg>

      {/* Markers */}
      {places.map((place, i) => {
        const isActive = activeId === place.id;
        return (
          <motion.button
            key={place.id}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.8 + i * 0.15, type: "spring", stiffness: 300, damping: 20 }}
            onClick={() => onMarkerClick(place.id)}
            className="group absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${toX(place.lng)}%`, top: `${toY(place.lat)}%` }}
          >
            {/* Pulse ring */}
            {isActive && (
              <motion.div
                className="absolute inset-0 rounded-full bg-primary/20"
                animate={{ scale: [1, 2.5], opacity: [0.5, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                style={{ margin: "-4px" }}
              />
            )}
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold shadow-lg transition-all duration-300 ${
                isActive
                  ? "scale-125 bg-primary text-primary-foreground shadow-primary/40"
                  : "bg-card text-foreground shadow-foreground/10 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground"
              }`}
            >
              {i + 1}
            </div>
            {/* Label */}
            {isActive && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-strong absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold text-foreground"
              >
                {place.name}
              </motion.div>
            )}
          </motion.button>
        );
      })}

      {/* Map label */}
      <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-xl bg-card/80 px-3 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur-sm">
        <div className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-accent" />
        Tokyo, Japonia
      </div>
    </div>
  );
};

export default MockMap;
