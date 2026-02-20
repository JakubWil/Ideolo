export interface Place {
  id: number;
  name: string;
  description: string;
  tag: 'Kultura' | 'Jedzenie' | 'Natura' | 'Zakupy' | 'Ukryte perełki';
  time: string;
  duration: string;
  lat: number;
  lng: number;
  icon: string;
}

export const tagColors: Record<string, string> = {
  'Kultura': 'tag-culture',
  'Jedzenie': 'tag-food',
  'Natura': 'tag-nature',
  'Zakupy': 'tag-shopping',
  'Ukryte perełki': 'tag-hidden',
};

interface CityData {
  center: [number, number];
  places: Place[];
}

const cityDatabase: Record<string, CityData> = {
  tokyo: {
    center: [35.6762, 139.6503],
    places: [
      { id: 1, name: "Świątynia Senso-ji", description: "Najstarsza świątynia w Tokyo z ikoniczną czerwoną bramą Kaminarimon i tętniącą życiem uliczką Nakamise-dori.", tag: "Kultura", time: "09:00", duration: "1.5h", lat: 35.7148, lng: 139.7967, icon: "Landmark" },
      { id: 2, name: "Tsukiji Outer Market", description: "Raj dla smakoszy — świeże sushi, tamagoyaki i matcha prosto z ulicznych straganów.", tag: "Jedzenie", time: "11:00", duration: "1h", lat: 35.6654, lng: 139.7707, icon: "UtensilsCrossed" },
      { id: 3, name: "Ogród Hama-rikyu", description: "Spokojny ogród nad zatoką Tokyo z herbacianym domkiem na wyspie i widokiem na wieżowce.", tag: "Natura", time: "13:00", duration: "1h", lat: 35.6603, lng: 139.7638, icon: "Trees" },
      { id: 4, name: "Shimokitazawa", description: "Hipsterska dzielnica pełna vintage shopów, niezależnych kawiarni i street artu.", tag: "Ukryte perełki", time: "15:00", duration: "2h", lat: 35.6613, lng: 139.6680, icon: "Sparkles" },
      { id: 5, name: "Shibuya Crossing & Sky", description: "Kultowe skrzyżowanie widziane z tarasu widokowego Shibuya Sky o zachodzie słońca.", tag: "Kultura", time: "17:30", duration: "1.5h", lat: 35.6580, lng: 139.7016, icon: "Eye" },
    ],
  },
  paris: {
    center: [48.8566, 2.3522],
    places: [
      { id: 1, name: "Montmartre", description: "Artystyczna dzielnica z Bazyliką Sacré-Cœur i malowniczymi uliczkami.", tag: "Kultura", time: "09:00", duration: "2h", lat: 48.8867, lng: 2.3431, icon: "Landmark" },
      { id: 2, name: "Le Marais – Lunch", description: "Najlepsza dzielnica na falafel, crêpes i kawę speciality.", tag: "Jedzenie", time: "11:30", duration: "1h", lat: 48.8566, lng: 2.3622, icon: "UtensilsCrossed" },
      { id: 3, name: "Jardin du Luxembourg", description: "Królewski ogród idealny na spacer wśród fontann i posągów.", tag: "Natura", time: "13:00", duration: "1h", lat: 48.8462, lng: 2.3372, icon: "Trees" },
      { id: 4, name: "Canal Saint-Martin", description: "Urokliwy kanał z żelaznymi mostkami, street artem i lokalnymi bistro.", tag: "Ukryte perełki", time: "15:00", duration: "1.5h", lat: 48.8710, lng: 2.3653, icon: "Sparkles" },
      { id: 5, name: "Wieża Eiffla o zachodzie", description: "Ikoniczny widok na Paryż z Trocadéro przy złotym świetle zachodzącego słońca.", tag: "Kultura", time: "17:30", duration: "1.5h", lat: 48.8584, lng: 2.2945, icon: "Eye" },
    ],
  },
  barcelona: {
    center: [41.3874, 2.1686],
    places: [
      { id: 1, name: "Sagrada Família", description: "Gaudíego arcydzieło – bazylika, która wciąż powstaje od ponad 140 lat.", tag: "Kultura", time: "09:00", duration: "2h", lat: 41.4036, lng: 2.1744, icon: "Landmark" },
      { id: 2, name: "La Boqueria", description: "Legendarny targ z owocami morza, jamón ibérico i świeżymi sokami.", tag: "Jedzenie", time: "11:30", duration: "1h", lat: 41.3816, lng: 2.1719, icon: "UtensilsCrossed" },
      { id: 3, name: "Park Güell", description: "Kolorowy park z mozaikami Gaudíego i panoramą na całe miasto.", tag: "Natura", time: "13:30", duration: "1.5h", lat: 41.4145, lng: 2.1527, icon: "Trees" },
      { id: 4, name: "El Born", description: "Klimatyczna dzielnica z galeriami sztuki, boutique'ami i tapas barami.", tag: "Ukryte perełki", time: "15:30", duration: "2h", lat: 41.3851, lng: 2.1830, icon: "Sparkles" },
      { id: 5, name: "Barceloneta Beach", description: "Plaża miejska z widokiem na port i zachód słońca nad Morzem Śródziemnym.", tag: "Natura", time: "18:00", duration: "1.5h", lat: 41.3784, lng: 2.1925, icon: "Eye" },
    ],
  },
  "new york": {
    center: [40.7128, -74.0060],
    places: [
      { id: 1, name: "Central Park", description: "Zielone serce Manhattanu – idealny poranny spacer wśród wieżowców.", tag: "Natura", time: "09:00", duration: "1.5h", lat: 40.7829, lng: -73.9654, icon: "Trees" },
      { id: 2, name: "Chelsea Market", description: "Foodhall w starej fabryce – lobster rolls, ramen i artisan bakeries.", tag: "Jedzenie", time: "11:00", duration: "1h", lat: 40.7424, lng: -74.0061, icon: "UtensilsCrossed" },
      { id: 3, name: "The High Line", description: "Park na starym torowisku kolejowym z widokami na Hudson River.", tag: "Ukryte perełki", time: "12:30", duration: "1h", lat: 40.7480, lng: -74.0048, icon: "Sparkles" },
      { id: 4, name: "MoMA", description: "Jedno z najważniejszych muzeów sztuki współczesnej na świecie.", tag: "Kultura", time: "14:00", duration: "2h", lat: 40.7614, lng: -73.9776, icon: "Landmark" },
      { id: 5, name: "Brooklyn Bridge o zachodzie", description: "Spacer mostem z widokiem na skyline Manhattanu w złotym świetle.", tag: "Kultura", time: "17:00", duration: "1h", lat: 40.7061, lng: -73.9969, icon: "Eye" },
    ],
  },
  londyn: {
    center: [51.5074, -0.1278],
    places: [
      { id: 1, name: "Tower of London", description: "Tysiącletnia twierdza z koronami królewskimi i krukami strzegącymi wieży.", tag: "Kultura", time: "09:00", duration: "2h", lat: 51.5081, lng: -0.0759, icon: "Landmark" },
      { id: 2, name: "Borough Market", description: "Najstarszy targ spożywczy w Londynie – street food z całego świata.", tag: "Jedzenie", time: "11:30", duration: "1h", lat: 51.5055, lng: -0.0910, icon: "UtensilsCrossed" },
      { id: 3, name: "Hyde Park", description: "Królewki park z Serpentine Lake i Speaker's Corner.", tag: "Natura", time: "13:00", duration: "1h", lat: 51.5073, lng: -0.1657, icon: "Trees" },
      { id: 4, name: "Shoreditch", description: "Kreatywna dzielnica ze street artem Banksy'ego i niezależnymi kawiarniami.", tag: "Ukryte perełki", time: "15:00", duration: "2h", lat: 51.5246, lng: -0.0780, icon: "Sparkles" },
      { id: 5, name: "Sky Garden", description: "Darmowy taras widokowy na szczycie wieżowca z panoramą całego Londynu.", tag: "Kultura", time: "17:30", duration: "1h", lat: 51.5113, lng: -0.0836, icon: "Eye" },
    ],
  },
  teneryfa: {
    center: [28.2916, -16.6291],
    places: [
      { id: 1, name: "Teide National Park", description: "Najwyższy szczyt Hiszpanii – wulkaniczny krajobraz jak z innej planety.", tag: "Natura", time: "09:00", duration: "3h", lat: 28.2723, lng: -16.6422, icon: "Trees" },
      { id: 2, name: "La Laguna – Stare Miasto", description: "Kolonialne miasteczko UNESCO pełne kolorowych kamieniczek i bodeg.", tag: "Kultura", time: "12:30", duration: "1.5h", lat: 28.4853, lng: -16.3154, icon: "Landmark" },
      { id: 3, name: "Mercado de Nuestra Señora de África", description: "Lokalny targ z tropikalnymi owocami, serami i mojos.", tag: "Jedzenie", time: "14:30", duration: "1h", lat: 28.4665, lng: -16.2524, icon: "UtensilsCrossed" },
      { id: 4, name: "Anaga Rural Park", description: "Pradawny las laurowy we mgle – szlaki z widokiem na ocean.", tag: "Ukryte perełki", time: "16:00", duration: "2h", lat: 28.5439, lng: -16.1728, icon: "Sparkles" },
      { id: 5, name: "Playa de las Teresitas", description: "Złocista plaża z saharyjskim piaskiem i widokiem na góry Anaga.", tag: "Natura", time: "18:30", duration: "1.5h", lat: 28.5084, lng: -16.1872, icon: "Eye" },
    ],
  },
  rzym: {
    center: [41.9028, 12.4964],
    places: [
      { id: 1, name: "Koloseum", description: "Ikona starożytnego Rzymu – amfiteatr na 50 tysięcy widzów.", tag: "Kultura", time: "09:00", duration: "2h", lat: 41.8902, lng: 12.4922, icon: "Landmark" },
      { id: 2, name: "Trastevere", description: "Najbardziej klimatyczna dzielnica Rzymu – trattorie, wino i street art.", tag: "Jedzenie", time: "11:30", duration: "1.5h", lat: 41.8795, lng: 12.4700, icon: "UtensilsCrossed" },
      { id: 3, name: "Villa Borghese", description: "Elegancki park z galerią sztuki, łódkami na jeziorze i widokiem na miasto.", tag: "Natura", time: "13:30", duration: "1h", lat: 41.9142, lng: 12.4921, icon: "Trees" },
      { id: 4, name: "Testaccio", description: "Lokalna dzielnica z najlepszą cacio e pepe i starym targiem.", tag: "Ukryte perełki", time: "15:00", duration: "1.5h", lat: 41.8761, lng: 12.4765, icon: "Sparkles" },
      { id: 5, name: "Fontanna di Trevi o zmierzchu", description: "Barokowe arcydzieło oświetlone złotym światłem wieczoru.", tag: "Kultura", time: "17:30", duration: "1h", lat: 41.9009, lng: 12.4833, icon: "Eye" },
    ],
  },
  kraków: {
    center: [50.0647, 19.9450],
    places: [
      { id: 1, name: "Wawel", description: "Królewski zamek i katedra z widokiem na Wisłę.", tag: "Kultura", time: "09:00", duration: "2h", lat: 50.0540, lng: 19.9354, icon: "Landmark" },
      { id: 2, name: "Plac Nowy – Kazimierz", description: "Zapiekanki, ramen i kawa speciality w sercu żydowskiej dzielnicy.", tag: "Jedzenie", time: "11:30", duration: "1h", lat: 50.0512, lng: 19.9461, icon: "UtensilsCrossed" },
      { id: 3, name: "Planty", description: "Zielony pierścień parków wokół Starego Miasta idealny na spacer.", tag: "Natura", time: "13:00", duration: "1h", lat: 50.0614, lng: 19.9372, icon: "Trees" },
      { id: 4, name: "Podgórze", description: "Artystyczna dzielnica z muralami, Cricoteką i widokiem z kopca Krakusa.", tag: "Ukryte perełki", time: "14:30", duration: "2h", lat: 50.0443, lng: 19.9520, icon: "Sparkles" },
      { id: 5, name: "Sukiennice o zachodzie", description: "Renesansowe sukiennice na Rynku Głównym w złotym świetle zachodu.", tag: "Kultura", time: "17:00", duration: "1h", lat: 50.0619, lng: 19.9373, icon: "Eye" },
    ],
  },
};

// Generate fallback places for unknown cities
function generateFallbackPlaces(city: string, center: [number, number]): Place[] {
  const offset = 0.01;
  return [
    { id: 1, name: `Centrum ${city}`, description: `Historyczne centrum miasta ${city} z najważniejszymi zabytkami.`, tag: "Kultura", time: "09:00", duration: "2h", lat: center[0] + offset, lng: center[1] + offset, icon: "Landmark" },
    { id: 2, name: `Targ Miejski`, description: `Lokalny targ z regionalnymi przysmakami i street foodem w ${city}.`, tag: "Jedzenie", time: "11:30", duration: "1h", lat: center[0] - offset, lng: center[1] + offset * 0.5, icon: "UtensilsCrossed" },
    { id: 3, name: `Park Miejski`, description: `Największy park w ${city} – idealne miejsce na odpoczynek.`, tag: "Natura", time: "13:00", duration: "1h", lat: center[0] + offset * 0.5, lng: center[1] - offset, icon: "Trees" },
    { id: 4, name: `Dzielnica Artystyczna`, description: `Ukryte perełki ${city} – street art, galerie i kawiarnie.`, tag: "Ukryte perełki", time: "15:00", duration: "2h", lat: center[0] - offset * 0.5, lng: center[1] - offset * 0.5, icon: "Sparkles" },
    { id: 5, name: `Punkt Widokowy`, description: `Najlepszy widok na panoramę ${city} o zachodzie słońca.`, tag: "Kultura", time: "17:30", duration: "1.5h", lat: center[0] + offset * 1.5, lng: center[1], icon: "Eye" },
  ];
}

export function getCityData(city: string): { center: [number, number]; places: Place[] } {
  const key = city.toLowerCase().trim();
  if (cityDatabase[key]) {
    return cityDatabase[key];
  }
  // Default center (Europe) for unknown cities
  const defaultCenter: [number, number] = [48.2082, 16.3738]; // Vienna as fallback
  return {
    center: defaultCenter,
    places: generateFallbackPlaces(city, defaultCenter),
  };
}
