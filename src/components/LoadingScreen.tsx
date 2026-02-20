import { motion } from "framer-motion";
import { Compass } from "lucide-react";

interface LoadingScreenProps {
  city: string;
}

const LoadingScreen = ({ city }: LoadingScreenProps) => {
  const tips = [
    "Szukamy najlepszych miejsc...",
    "Planujemy idealną trasę...",
    "Dobieramy vibe na dziś...",
  ];

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center text-center"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          className="mb-8 flex h-20 w-20 items-center justify-center rounded-3xl bg-primary text-primary-foreground shadow-xl shadow-primary/30"
        >
          <Compass className="h-10 w-10" />
        </motion.div>

        <h2 className="mb-2 text-2xl font-bold text-foreground">
          Tworzymy Twój dzień
        </h2>
        <p className="mb-8 text-muted-foreground">w {city}</p>

        {/* Animated dots */}
        <div className="mb-8 flex gap-2">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="h-2.5 w-2.5 rounded-full bg-primary"
              animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
              transition={{
                duration: 1.2,
                repeat: Infinity,
                delay: i * 0.2,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>

        {/* Rotating tips */}
        <div className="h-6 overflow-hidden">
          {tips.map((tip, i) => (
            <motion.p
              key={tip}
              className="text-sm text-muted-foreground"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: [0, 1, 1, 0], y: [20, 0, 0, -20] }}
              transition={{
                duration: 2.4,
                delay: i * 2.4,
                repeat: Infinity,
                repeatDelay: (tips.length - 1) * 2.4,
                times: [0, 0.1, 0.9, 1],
              }}
              style={{ position: i > 0 ? "absolute" : "relative" }}
            >
              {tip}
            </motion.p>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default LoadingScreen;
