import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Battery, Footprints, Zap, Clock, ArrowLeft, MapPin, Car
} from "lucide-react";

const RANGE_OPTIONS = [1, 5, 10, 25, 50, 100] as const; // km

function getRangeHint(km: number): string {
  if (km <= 5) return "Spokojny spacer po okolicy";
  if (km <= 25) return "Krótka wycieczka (rower/autobus)";
  return "Całodniowa wyprawa (auto/pociąg)";
}

interface VibeCheckProps {
  city: string;
  onComplete: (preferences: {
    startLocation: string;
    group: string;
    energy: string;
    time: string;
    rangeKm: number;
    hasCar: boolean;
    avoid?: string;
  }) => void;
  onBack: () => void;
  isGenerating?: boolean;
}

const groupSuggestions = [
  "Para",
  "Z małymi dziećmi",
  "Grupa seniorów",
  "Mieszany wiek 15-90 lat",
  "Solo",
];

const energyOptions = [
  { id: "chill", label: "Chill", icon: Battery, desc: "Spokojnie i na luzie" },
  { id: "aktywne", label: "Aktywne zwiedzanie", icon: Footprints, desc: "Złoty środek" },
  { id: "maraton", label: "Maraton", icon: Zap, desc: "Pełna moc!" },
];

const timeOptions = [
  { id: "short", label: "2-3 godziny", desc: "Szybki wypad" },
  { id: "half", label: "Pół dnia", desc: "Solidna dawka" },
  { id: "full", label: "Cały dzień", desc: "Maksimum przygód" },
];

const VibeCheck = ({ city, onComplete, onBack, isGenerating = false }: VibeCheckProps) => {
  const [step, setStep] = useState(0);
  const [startLocation, setStartLocation] = useState("");
  const [group, setGroup] = useState("");
  const [energy, setEnergy] = useState("");
  const [time, setTime] = useState("");
  const [rangeKm, setRangeKm] = useState(10);
  const [hasCar, setHasCar] = useState(false);
  const [avoid, setAvoid] = useState("");

  const canProceed =
    (step === 0 && startLocation.trim().length > 0) ||
    (step === 1 && group.trim().length > 0) ||
    (step === 2 && energy && time) ||
    (step === 3); // Krok 3 (unikanie) jest opcjonalny

  const handleNext = () => {
    if (isGenerating) return;
    if (step < 3) {
      setStep(step + 1);
    } else {
      onComplete({
        startLocation,
        group,
        energy,
        time,
        rangeKm,
        hasCar,
        avoid: avoid.trim() || undefined,
      });
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
    else onBack();
  };

  const stepTitles = [
    "Gdzie zaczynasz?",
    "Z kim podróżujesz?",
    "Twój vibe i czas?",
    "Czego unikać?",
  ];

  const containerVariants = {
    enter: { opacity: 0, x: 40 },
    center: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -40 },
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-lg">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <button
            onClick={handleBack}
            className="mb-6 flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Wróć
          </button>

          <p className="mb-1 text-sm font-medium text-primary">
            {city} · Krok {step + 1} z 4
          </p>

          {/* Progress bar */}
          <div className="mt-3 flex gap-2">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-1 flex-1 overflow-hidden rounded-full bg-muted"
              >
                <motion.div
                  className="h-full rounded-full bg-primary"
                  initial={{ width: "0%" }}
                  animate={{ width: i <= step ? "100%" : "0%" }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                />
              </div>
            ))}
          </div>
        </motion.div>

        {/* Step content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            variants={containerVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <h2 className="mb-6 text-3xl font-bold text-foreground">
              {stepTitles[step]}
            </h2>

            {/* Krok 0: Start Location */}
            {step === 0 && (
              <div className="space-y-4">
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    value={startLocation}
                    onChange={(e) => setStartLocation(e.target.value)}
                    placeholder="np. Hotel Bristol, ul. Królewska 1, Kraków"
                    className="w-full rounded-2xl border border-border bg-background px-12 py-4 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all duration-300"
                    autoFocus
                  />
                </div>
                <p className="text-sm text-muted-foreground">
                  Podaj konkretny adres, hotel lub miejsce startowe. To będzie punkt wyjścia Twojej trasy.
                </p>
              </div>
            )}

            {/* Krok 1: Grupa (pole tekstowe z sugestiami) */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="relative">
                  <input
                    type="text"
                    value={group}
                    onChange={(e) => setGroup(e.target.value)}
                    placeholder="np. Para, Z małymi dziećmi, Grupa seniorów..."
                    className="w-full rounded-2xl border border-border bg-background px-4 py-4 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all duration-300"
                    autoFocus
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  {groupSuggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => setGroup(suggestion)}
                      className={`rounded-full border px-4 py-2 text-sm transition-all duration-300 ${
                        group === suggestion
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-background text-muted-foreground hover:border-primary/50"
                      }`}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
                <p className="text-sm text-muted-foreground">
                  Opisz swoją grupę. Możesz wpisać cokolwiek, np. "grupa seniorów 90 lat" lub "mieszany wiek 15-90 lat".
                </p>
              </div>
            )}

            {/* Krok 2: Energia + Czas + Zasięg + Transport */}
            {step === 2 && (
              <div className="space-y-6">
                {/* Zasięg */}
                <div>
                  <h3 className="mb-3 text-sm font-semibold text-muted-foreground">Jak daleko chcesz się dziś zapuścić?</h3>
                  <div className="flex flex-wrap gap-2">
                    {RANGE_OPTIONS.map((km) => (
                      <button
                        key={km}
                        onClick={() => setRangeKm(km)}
                        className={`rounded-xl border px-4 py-2.5 text-sm font-medium transition-all duration-300 ${
                          rangeKm === km
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border bg-background text-muted-foreground hover:border-primary/50"
                        }`}
                      >
                        {km} km
                      </button>
                    ))}
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{getRangeHint(rangeKm)}</p>
                </div>

                {/* Transport */}
                <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-border bg-background p-4 transition-all duration-300 hover:border-primary/50">
                  <input
                    type="checkbox"
                    checked={hasCar}
                    onChange={(e) => setHasCar(e.target.checked)}
                    className="h-5 w-5 rounded border-border text-primary focus:ring-primary"
                  />
                  <Car className="h-5 w-5 text-muted-foreground" />
                  <span className="text-sm font-medium text-foreground">Mam do dyspozycji samochód / motocykl</span>
                </label>

                {/* Energia */}
                <div>
                  <h3 className="mb-3 text-sm font-semibold text-muted-foreground">Poziom energii</h3>
                  <div className="flex flex-col gap-3">
                    {energyOptions.map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => setEnergy(opt.id)}
                        className={`vibe-tile flex items-center gap-4 text-left transition-all duration-300 ${
                          energy === opt.id ? "vibe-tile-selected" : ""
                        }`}
                      >
                        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-colors duration-300 ${
                          energy === opt.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                        }`}>
                          <opt.icon className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-base font-semibold text-foreground">{opt.label}</p>
                          <p className="text-sm text-muted-foreground">{opt.desc}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Czas */}
                <div>
                  <h3 className="mb-3 text-sm font-semibold text-muted-foreground">Czas trwania</h3>
                  <div className="flex flex-col gap-3">
                    {timeOptions.map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => setTime(opt.id)}
                        className={`vibe-tile flex items-center gap-4 text-left transition-all duration-300 ${
                          time === opt.id ? "vibe-tile-selected" : ""
                        }`}
                      >
                        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-colors duration-300 ${
                          time === opt.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                        }`}>
                          <Clock className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-base font-semibold text-foreground">{opt.label}</p>
                          <p className="text-sm text-muted-foreground">{opt.desc}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Krok 3: Unikaj (opcjonalne) */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="relative">
                  <textarea
                    value={avoid}
                    onChange={(e) => setAvoid(e.target.value)}
                    placeholder="np. muzea, strome podejścia, miejsca gdzie już byłem, tłumy..."
                    className="w-full rounded-2xl border border-border bg-background px-4 py-4 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all duration-300 resize-none"
                    rows={4}
                    autoFocus
                  />
                </div>
                <p className="text-sm text-muted-foreground">
                  Opcjonalnie: Czego chcesz unikać? Możesz wpisać zarówno typy miejsc (np. "muzea"), jak i konkretne lokalizacje (np. "kościół w Santa Cruz, bo już tam byłem").
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Action button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: canProceed ? 1 : 0.5, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-8"
        >
          <button
            onClick={handleNext}
            disabled={!canProceed || isGenerating}
            className="w-full rounded-2xl bg-primary px-8 py-4 text-base font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-all duration-300 hover:shadow-xl hover:shadow-primary/30 hover:brightness-110 active:scale-[0.98] disabled:opacity-40 disabled:shadow-none"
          >
            {step === 3 ? (isGenerating ? "Generowanie planu przez AI..." : "Generuj mój dzień ✨") : "Dalej"}
          </button>
          {step === 3 && !isGenerating && (
            <p className="mt-3 text-center text-xs text-muted-foreground">
              Pobieram aktualną pogodę i wydarzenia lokalne...
            </p>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default VibeCheck;
