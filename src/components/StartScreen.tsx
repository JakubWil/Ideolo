import { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Compass } from "lucide-react";

interface StartScreenProps {
  onStart: (city: string) => void;
}

const StartScreen = ({ onStart }: StartScreenProps) => {
  const [city, setCity] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (city.trim()) onStart(city.trim());
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6">
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex max-w-lg flex-col items-center text-center"
      >
        {/* Logo mark */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200, damping: 20 }}
          className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg"
        >
          <Compass className="h-8 w-8" />
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mb-3 text-sm font-medium uppercase tracking-widest text-primary"
        >
          VibeRoute
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="mb-4 text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl md:text-6xl"
        >
          Spontaniczny
          <br />
          plan na dziś
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mb-10 max-w-sm text-lg text-muted-foreground"
        >
          Nie wiesz, co robić? Powiedz nam, gdzie jesteś, a stworzymy Twój idealny dzień.
        </motion.p>

        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          onSubmit={handleSubmit}
          className="flex w-full max-w-md flex-col gap-4 sm:flex-row"
        >
          <div className="glass relative flex flex-1 items-center rounded-2xl px-4 py-3">
            <MapPin className="mr-3 h-5 w-5 shrink-0 text-muted-foreground" />
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="W jakim mieście jesteś?"
              className="w-full bg-transparent text-base font-medium text-foreground outline-none placeholder:text-muted-foreground/60"
            />
          </div>
          <button
            type="submit"
            disabled={!city.trim()}
            className="rounded-2xl bg-primary px-8 py-3.5 text-base font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-all duration-300 hover:shadow-xl hover:shadow-primary/30 hover:brightness-110 active:scale-[0.97] disabled:opacity-40 disabled:shadow-none"
          >
            Zaczynamy
          </button>
        </motion.form>
      </motion.div>
    </div>
  );
};

export default StartScreen;
