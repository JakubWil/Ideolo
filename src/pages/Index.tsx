import { useState, useCallback, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import StartScreen from "@/components/StartScreen";
import VibeCheck from "@/components/VibeCheck";
import LoadingScreen from "@/components/LoadingScreen";
import ResultScreen from "@/components/ResultScreen";
import DevSettings from "@/components/DevSettings";
import { generatePlaces } from "@/lib/aiService";
import { Place } from "@/data/mockData";

type Screen = "start" | "vibe" | "loading" | "result";

interface GeneratedData {
  center: [number, number];
  places: Place[];
  startCoords: [number, number] | null;
  rangeKm: number;
}

const Index = () => {
  const [screen, setScreen] = useState<Screen>("start");
  const [city, setCity] = useState("");
  const [generatedData, setGeneratedData] = useState<GeneratedData | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleStart = useCallback((c: string) => {
    setCity(c);
    setScreen("vibe");
  }, []);

  const handleVibeComplete = useCallback(
    async (prefs: {
      startLocation: string;
      group: string;
      energy: string;
      time: string;
      rangeKm: number;
      hasCar: boolean;
      avoid?: string;
    }) => {
      if (isGenerating) return; // prevent double calls
      setIsGenerating(true);
      setScreen("loading");

      try {
        const data = await generatePlaces(city, prefs);
        setGeneratedData(data);
        setScreen("result");
      } catch (err: any) {
        console.error("AI generation failed:", err);
        toast.error(err.message || "Nie udało się wygenerować planu. Spróbuj ponownie.");
        setScreen("vibe");
      } finally {
        setIsGenerating(false);
      }
    },
    [city, isGenerating]
  );

  const handleReset = useCallback(() => {
    setScreen("start");
    setCity("");
    setGeneratedData(null);
    setIsGenerating(false);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <DevSettings />
      <AnimatePresence mode="wait">
        {screen === "start" && (
          <motion.div key="start" exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
            <StartScreen onStart={handleStart} />
          </motion.div>
        )}
        {screen === "vibe" && (
          <motion.div key="vibe" exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
            <VibeCheck city={city} onComplete={handleVibeComplete} onBack={() => setScreen("start")} isGenerating={isGenerating} />
          </motion.div>
        )}
        {screen === "loading" && (
          <motion.div key="loading" exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <LoadingScreen city={city} />
          </motion.div>
        )}
        {screen === "result" && generatedData && (
          <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            <ResultScreen city={city} data={generatedData} onBack={handleReset} isGenerating={isGenerating} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Index;
