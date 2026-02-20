import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Share2, ChevronUp, ChevronDown } from "lucide-react";
import { Place } from "@/data/mockData";
import PlaceCard from "./PlaceCard";
import LeafletMap from "./LeafletMap";

interface ResultScreenProps {
  city: string;
  data: { center: [number, number]; places: Place[]; startCoords?: [number, number] | null; rangeKm?: number };
  onBack: () => void;
  isGenerating?: boolean;
}

// Skeleton loader component
const PlaceCardSkeleton = () => (
  <div className="glass-strong w-full rounded-2xl p-5">
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        <div className="h-10 w-10 shrink-0 animate-pulse rounded-xl bg-gray-200" />
        <div className="mt-2 h-full w-px bg-border" />
      </div>
      <div className="flex-1 pb-2">
        <div className="mb-2 flex items-center gap-2">
          <div className="h-5 w-20 animate-pulse rounded-full bg-gray-200" />
          <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
        </div>
        <div className="mb-1 h-5 w-3/4 animate-pulse rounded bg-gray-200" />
        <div className="h-4 w-full animate-pulse rounded bg-gray-200" />
        <div className="mt-1 h-4 w-2/3 animate-pulse rounded bg-gray-200" />
      </div>
    </div>
  </div>
);

const ResultScreen = ({ city, data, onBack, isGenerating = false }: ResultScreenProps) => {
  const { center, places, startCoords, rangeKm } = data;
  const [activeId, setActiveId] = useState<number | null>(places[0]?.id ?? null);
  const [hoveredPlaceId, setHoveredPlaceId] = useState<number | null>(null);
  const [sheetOpen, setSheetOpen] = useState(true);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex h-screen flex-col overflow-hidden bg-background"
    >
      {/* Top bar */}
      <div className="glass-strong relative z-20 flex items-center justify-between px-4 py-3 sm:px-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Nowy plan</span>
        </button>
        <div className="text-center">
          <p className="text-xs font-medium text-primary">VibeRoute</p>
          <p className="text-sm font-bold text-foreground">Twój dzień w {city}</p>
        </div>
        <button className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
          <Share2 className="h-4 w-4" />
        </button>
      </div>

      {/* Desktop split view */}
      <div className="hidden flex-1 overflow-hidden md:flex">
        <div className="relative w-[60%] p-3">
          <LeafletMap places={places} center={center} activeId={activeId} hoveredPlaceId={hoveredPlaceId} onMarkerClick={setActiveId} rangeCircle={startCoords && rangeKm != null ? { center: startCoords, radiusKm: rangeKm } : undefined} />
        </div>
        <div className="w-[40%] overflow-y-auto border-l border-border p-6">
          <h3 className="mb-1 text-lg font-bold text-foreground">Twoja trasa</h3>
          <p className="mb-6 text-sm text-muted-foreground">
            {isGenerating ? "Szukam najlepszych miejsc na mapie... ✨" : `${places.length} miejsc · cały dzień`}
          </p>
          {isGenerating ? (
            <div className="flex flex-col gap-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <PlaceCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {places.map((place, i) => (
                <PlaceCard 
                  key={place.id} 
                  place={place} 
                  index={i} 
                  isActive={activeId === place.id} 
                  onClick={() => setActiveId(place.id)}
                  onMouseEnter={() => setHoveredPlaceId(place.id)}
                  onMouseLeave={() => setHoveredPlaceId(null)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile: full map + bottom sheet */}
      <div className="relative flex flex-1 flex-col overflow-hidden md:hidden">
        <div className="absolute inset-0 p-2">
          <LeafletMap places={places} center={center} activeId={activeId} hoveredPlaceId={hoveredPlaceId} onMarkerClick={(id) => { setActiveId(id); setSheetOpen(true); }} rangeCircle={startCoords && rangeKm != null ? { center: startCoords, radiusKm: rangeKm } : undefined} />
        </div>
        <AnimatePresence>
          <motion.div
            className="glass-strong absolute bottom-0 left-0 right-0 z-10 rounded-t-3xl"
            animate={{ height: sheetOpen ? "55%" : "80px" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            <button onClick={() => setSheetOpen(!sheetOpen)} className="flex w-full flex-col items-center pb-2 pt-3">
              <div className="mb-2 h-1 w-10 rounded-full bg-muted-foreground/30" />
              <div className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                {sheetOpen ? <><ChevronDown className="h-3 w-3" /> Zwiń</> : <><ChevronUp className="h-3 w-3" /> {places.length} miejsc</>}
              </div>
            </button>
            {sheetOpen && (
              <div className="flex flex-col gap-3 overflow-y-auto px-4 pb-8" style={{ maxHeight: "calc(100% - 50px)" }}>
                {isGenerating ? (
                  <>
                    {[1, 2, 3, 4, 5].map((i) => (
                      <PlaceCardSkeleton key={i} />
                    ))}
                    <p className="mt-4 text-center text-sm text-muted-foreground">
                      Szukam najlepszych miejsc na mapie... ✨
                    </p>
                  </>
                ) : (
                  places.map((place, i) => (
                    <PlaceCard 
                      key={place.id} 
                      place={place} 
                      index={i} 
                      isActive={activeId === place.id} 
                      onClick={() => setActiveId(place.id)}
                      onMouseEnter={() => setHoveredPlaceId(place.id)}
                      onMouseLeave={() => setHoveredPlaceId(null)}
                    />
                  ))
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default ResultScreen;
