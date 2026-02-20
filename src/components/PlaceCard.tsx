import { motion } from "framer-motion";
import { Landmark, UtensilsCrossed, Trees, ShoppingBag, Sparkles, Eye, Clock } from "lucide-react";
import { Place, tagColors } from "@/data/mockData";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Landmark,
  UtensilsCrossed,
  Trees,
  ShoppingBag,
  Sparkles,
  Eye,
};

interface PlaceCardProps {
  place: Place;
  index: number;
  isActive: boolean;
  onClick: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

const PlaceCard = ({ place, index, isActive, onClick, onMouseEnter, onMouseLeave }: PlaceCardProps) => {
  const Icon = iconMap[place.icon] || Landmark;
  const tagClass = tagColors[place.tag] || "tag-culture";

  return (
    <motion.button
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4 }}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`glass-strong w-full rounded-2xl p-5 text-left transition-all duration-300 ${
        isActive
          ? "ring-2 ring-primary shadow-xl shadow-primary/10 scale-[1.02]"
          : "hover:-translate-y-1 hover:shadow-lg"
      }`}
    >
      <div className="flex gap-4">
        {/* Timeline indicator / ikona kategorii */}
        <div className="flex flex-col items-center">
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors duration-300 ${
            isActive ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
          }`}>
            <Icon className="h-5 w-5" />
          </div>
          {index < 4 && (
            <div className="mt-2 h-full w-px bg-border" />
          )}
        </div>

        {/* Treść */}
        <div className="flex-1 pb-2">
          <div className="mb-2 flex items-center gap-2">
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${tagClass}`}>
              {place.tag}
            </span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              {place.time} · {place.duration}
            </span>
          </div>
          <h3 className="mb-1 text-base font-bold text-foreground">{place.name}</h3>
          <p className="text-sm leading-relaxed text-muted-foreground">{place.description}</p>
        </div>
      </div>
    </motion.button>
  );
};

export default PlaceCard;
