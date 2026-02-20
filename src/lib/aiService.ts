import { Place } from "@/data/mockData";
import { getWeatherData, getLocationCoordinates } from "./weatherService";

const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";

interface Preferences {
  startLocation: string;
  group: string;
  energy: string;
  time: string;
  rangeKm: number;
  hasCar: boolean;
  avoid?: string;
}

const categoryToTag: Record<string, Place["tag"]> = {
  kultura: "Kultura",
  jedzenie: "Jedzenie",
  natura: "Natura",
  zakupy: "Zakupy",
  "ukryte perełki": "Ukryte perełki",
  historia: "Kultura", // Historia mapuje na Kulturę
  imprezy: "Kultura", // Imprezy mapuje na Kulturę (można zmienić w przyszłości)
};

const categoryToIcon: Record<string, string> = {
  kultura: "Landmark",
  jedzenie: "UtensilsCrossed",
  natura: "Trees",
  zakupy: "ShoppingBag",
  "ukryte perełki": "Sparkles",
  historia: "Landmark",
  imprezy: "Sparkles",
};

function getApiKey(): string {
  return localStorage.getItem("viberoute_api_key") || "";
}

export function hasApiKey(): boolean {
  return !!getApiKey();
}

function buildPrompt(city: string, prefs: Preferences, weatherData: { condition: string; description: string; temperature: number } | null): string {
  const energyMap: Record<string, string> = {
    chill: "niski (spokojny spacer, dużo odpoczynku)",
    aktywne: "średni (aktywne zwiedzanie, umiarkowane tempo)",
    maraton: "wysoki (intensywny dzień, dużo chodzenia)",
  };

  const timeMap: Record<string, string> = {
    short: "2-3 godziny",
    half: "pół dnia (4-6 godzin)",
    full: "cały dzień (8-10 godzin)",
  };

  // Pobierz aktualną datę dla kontekstu wydarzeń
  const now = new Date();
  const currentDate = now.toLocaleDateString('pl-PL', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric',
    weekday: 'long'
  });

  let prompt = `Jesteś lokalnym ekspertem od podróży i zaplanuj idealny dzień w mieście: ${city}.

AKTUALNY KONTEKST:
- Data: ${currentDate}
- Sprawdź swoją wiedzę o bieżących wydarzeniach, świętach, karnawałach i festiwalach dla lokalizacji ${city} w obecnym czasie.
- Jeśli dzieje się coś ważnego (koncerty, festiwale, święta lokalne, targi), uwzględnij to w planie jako atrakcję specjalną lub dostosuj godziny/trasy.

PUNKT STARTOWY I ZASIĘG (RYGORYSTYCZNE):
- Miejsce startowe: "${prefs.startLocation}"
- Użytkownik określił maksymalny zasięg wyprawy na ${prefs.rangeKm} km od punktu startowego (${prefs.startLocation}).
- INSTRUKCJA: Nie proponuj absolutnie niczego poza promieniem ${prefs.rangeKm} km od tego punktu. Wszystkie miejsca muszą mieścić się w tym zasięgu (odległość w linii prostej lub sensowna trasa do ${prefs.rangeKm} km).
- Trasa powinna zaczynać się w pobliżu tego miejsca i logicznie się rozwijać.
- Pierwsze miejsce powinno być możliwie blisko punktu startowego "${prefs.startLocation}".

TRANSPORT:
- Informacja o transporcie: ${prefs.hasCar ? "Użytkownik posiada własny transport (samochód/motocykl). Wybieraj miejsca z dostępem do parkingu lub dogodnym dojazdem autem." : "Użytkownik polega na transporcie publicznym lub nogach. Upewnij się, że miejsca są skomunikowane (autobus, tramwaj, metro) lub blisko siebie (spacer). Nie proponuj miejsc wymagających własnego auta."}

GRUPA PODRÓŻNICZA (ANALIZUJ DOKŁADNIE):
- Opis grupy: "${prefs.group}"
- Analizuj dokładnie ten opis i dostosuj plan odpowiednio:
  * Jeśli grupa zawiera "dzieci", "maluchy", "rodzina" → wybieraj miejsca bezpieczne i ciekawe dla dzieci, z przestrzenią do zabawy, parki, interaktywne muzea.
  * Jeśli grupa zawiera "senior", "90 lat", "starszy" → dobieraj atrakcje o zerowym stopniu trudności fizycznej, unikaj stromych podejść, długich spacerów, miejsc wymagających długiego stania.
  * Jeśli grupa zawiera "mieszany wiek" → równoważ różne potrzeby, uwzględnij miejsca dla różnych grup wiekowych.
  * Jeśli grupa zawiera "solo", "sam/a" → możesz zaproponować miejsca bardziej intymne, kawiarnie, galerie.

PARAMETRY PODRÓŻY:
- Poziom energii: ${energyMap[prefs.energy] || prefs.energy}
- Czas: ${timeMap[prefs.time] || prefs.time}`;

  // Dodaj automatyczne dane pogodowe
  if (weatherData) {
    prompt += `\n\nPOGODA (AUTOMATYCZNIE POBRANA):`;
    prompt += `\n- Obecna pogoda w ${city}: ${weatherData.description}`;
    prompt += `\n- Temperatura: ${weatherData.temperature}°C`;
    
    if (weatherData.condition === 'rainy') {
      prompt += `\n- WAŻNE: Ze względu na deszcz/burzę, preferuj miejsca pod dachem (muzea, kawiarnie, galerie, kryte targi, centra handlowe).`;
      prompt += `\n- Unikaj miejsc na świeżym powietrzu bez zadaszenia.`;
    } else if (weatherData.condition === 'snowy') {
      prompt += `\n- WAŻNE: Ze względu na śnieg, preferuj miejsca pod dachem i bezpieczne trasy.`;
    } else if (weatherData.condition === 'sunny' && weatherData.temperature > 25) {
      prompt += `\n- WAŻNE: Ze względu na upał (${weatherData.temperature}°C), unikaj pełnego słońca w południe (12:00-15:00).`;
      prompt += `\n- Zaplanuj miejsca w cieniu lub klimatyzowane w godzinach największego upału.`;
    }
  }

  // Dodaj informacje o unikaniu miejsc
  if (prefs.avoid && prefs.avoid.trim()) {
    prompt += `\n\nRYGORYSTYCZNE WYMAGANIA - UNIKAJ TYCH MIEJSC/STYLU:`;
    prompt += `\n"${prefs.avoid}"`;
    prompt += `\nNIE uwzględniaj miejsc, które pasują do powyższego opisu. Jeśli użytkownik wymienił konkretne miejsca (np. "kościół w Santa Cruz"), absolutnie ich nie uwzględniaj.`;
  }

  prompt += `\n\nZwróć WYŁĄCZNIE poprawny JSON (bez markdown, bez komentarzy) — tablicę obiektów o strukturze:
[
  {
    "name": "Nazwa miejsca",
    "description": "Krótki opis, max 2 zdania po polsku.",
    "category": "jedna z: kultura, jedzenie, natura, zakupy, ukryte perełki, historia, imprezy",
    "duration": "np. 1.5h",
    "time": "sugerowana godzina, np. 14:00",
    "lat": 50.0647,
    "lng": 19.9450
  }
]

WYMAGANIA TECHNICZNE:
- Dobierz liczbę miejsc do czasu (2-3h = 2-3 miejsca, pół dnia = 3-4, cały dzień = 5-7).
- Współrzędne muszą być PRAWDZIWE i dokładne dla danego miejsca.
- Kategorie muszą pasować DOKŁADNIE do jednej z: kultura, jedzenie, natura, zakupy, ukryte perełki, historia, imprezy.
- Zaplanuj logiczną trasę — miejsca powinny być w rozsądnej kolejności geograficznej, zaczynając od punktu startowego.
- Godziny startowe muszą być realistyczne i uwzględniać czas przejścia między miejscami.
- Opisy po polsku, max 2 zdania.
- Jeśli znalazłeś aktualne wydarzenie lokalne (festiwal, koncert, święto), możesz je uwzględnić jako jedno z miejsc z kategorią "imprezy" lub "kultura".`;

  return prompt;
}

export async function generatePlaces(
  city: string,
  prefs: Preferences
): Promise<{ center: [number, number]; places: Place[]; startCoords: [number, number] | null; rangeKm: number }> {
  // Pobierz współrzędne punktu startowego (do wizualizacji zasięgu na mapie)
  const startCoords = await getLocationCoordinates(prefs.startLocation || city);

  // Pobierz automatycznie dane pogodowe przed generowaniem planu
  console.log("🌤️ Pobieram aktualną pogodę dla", city);
  const weatherData = await getWeatherData(city, prefs.startLocation);
  
  if (weatherData) {
    console.log("✅ Pogoda pobrana:", weatherData.description, weatherData.temperature + "°C");
  } else {
    console.log("⚠️ Nie udało się pobrać pogody, kontynuuję bez danych pogodowych");
  }

  const prompt = buildPrompt(city, prefs, weatherData);

  const apiKey = localStorage.getItem('viberoute_api_key'); 
  if (!apiKey) {
    throw new Error("Brak klucza API. Wpisz go w ustawieniach.");
  }
  // Usuwamy białe znaki na wypadek, gdyby użytkownik wkleił klucz ze spacją
  const cleanApiKey = apiKey.trim();
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${cleanApiKey}`;

  // Logujemy ukryty URL do debugowania
  console.log("🚀 Uderzam do URL:", url.replace(cleanApiKey, "UKRYTY_KLUCZ"));

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json"
      }
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("🚨 Szczegóły błędu z Google:", errorText);
    throw new Error(`Błąd API (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) {
    throw new Error("Brak odpowiedzi z modelu AI.");
  }

  // Funkcja czyszcząca markdown z odpowiedzi AI
  function cleanJsonText(rawText: string): string {
    let cleaned = rawText.trim();
    
    // Usuń markdown code blocks (```json ... ``` lub ``` ... ```)
    cleaned = cleaned.replace(/^```(?:json)?\s*\n?/gm, '');
    cleaned = cleaned.replace(/\n?```\s*$/gm, '');
    
    // Usuń markdown inline code (`...`)
    cleaned = cleaned.replace(/^`|`$/g, '');
    
    // Usuń ewentualne komentarze na początku/końcu
    cleaned = cleaned.replace(/^\/\*[\s\S]*?\*\//, '');
    cleaned = cleaned.replace(/\/\/.*$/gm, '');
    
    return cleaned.trim();
  }

  let parsed: any[];
  try {
    const cleanedText = cleanJsonText(text);
    parsed = JSON.parse(cleanedText);
  } catch (parseError) {
    console.error("Failed to parse AI response:", text);
    console.error("Parse error:", parseError);
    throw new Error("AI miało czkawkę, spróbuj wygenerować jeszcze raz");
  }

  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error("Model zwrócił pustą listę miejsc.");
  }

  const places: Place[] = parsed.map((item, i) => {
    const cat = (item.category || "kultura").toLowerCase().trim();
    // Mapuj "historia" na "kultura" i "imprezy" na "kultura" (lub można dodać nowe kategorie w przyszłości)
    const mappedCat = cat === "historia" ? "kultura" : cat === "imprezy" ? "kultura" : cat;
    return {
      id: i + 1,
      name: item.name || `Miejsce ${i + 1}`,
      description: item.description || "",
      tag: categoryToTag[mappedCat] || "Kultura",
      time: item.time || "09:00",
      duration: item.duration || "1h",
      lat: Number(item.lat) || 0,
      lng: Number(item.lng) || 0,
      icon: categoryToIcon[mappedCat] || "Landmark",
    };
  });

  // Calculate center from places
  const avgLat = places.reduce((s, p) => s + p.lat, 0) / places.length;
  const avgLng = places.reduce((s, p) => s + p.lng, 0) / places.length;

  return {
    center: [avgLat, avgLng],
    places,
    startCoords,
    rangeKm: prefs.rangeKm,
  };
}
