// Serwis do pobierania danych pogodowych z Open-Meteo API
// https://open-meteo.com/

interface WeatherData {
  temperature: number;
  precipitation: number;
  condition: 'sunny' | 'rainy' | 'snowy' | 'cloudy';
  description: string;
}

/**
 * Pobiera współrzędne geograficzne dla miasta/adresu używając Open-Meteo Geocoding API
 */
export async function getLocationCoordinates(location: string): Promise<[number, number] | null> {
  try {
    // Open-Meteo Geocoding API
    const response = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1&language=pl&format=json`
    );
    
    if (!response.ok) {
      console.warn("Geocoding failed, using fallback");
      return null;
    }

    const data = await response.json();
    
    if (data.results && data.results.length > 0) {
      const result = data.results[0];
      return [result.latitude, result.longitude];
    }
    
    return null;
  } catch (error) {
    console.error("Geocoding error:", error);
    return null;
  }
}

/**
 * Pobiera aktualną pogodę dla danej lokalizacji
 */
export async function getWeatherData(city: string, startLocation?: string): Promise<WeatherData | null> {
  try {
    // Najpierw spróbuj geokodować startLocation, jeśli dostępny, w przeciwnym razie użyj miasta
    const locationToGeocode = startLocation || city;
    const coordinates = await getLocationCoordinates(locationToGeocode);
    
    if (!coordinates) {
      console.warn("Could not geocode location, skipping weather data");
      return null;
    }

    const [lat, lng] = coordinates;

    // Open-Meteo Weather API - pobierz aktualną pogodę i prognozę na dziś
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,precipitation,weather_code&hourly=temperature_2m,precipitation,weather_code&forecast_days=1&timezone=auto`
    );

    if (!response.ok) {
      console.warn("Weather API failed");
      return null;
    }

    const data = await response.json();
    
    if (!data.current) {
      return null;
    }

    const currentTemp = data.current.temperature_2m;
    const currentPrecip = data.current.precipitation || 0;
    const weatherCode = data.current.weather_code;

    // Interpretuj kod pogodowy WMO (World Meteorological Organization)
    // 0 = Clear sky, 1-3 = Mainly clear/partly cloudy, 45-48 = Fog
    // 51-67 = Drizzle/Rain, 71-77 = Snow, 80-99 = Rain showers/Thunderstorm
    let condition: 'sunny' | 'rainy' | 'snowy' | 'cloudy' = 'sunny';
    let description = 'słoneczna pogoda';

    if (weatherCode >= 51 && weatherCode <= 67) {
      condition = 'rainy';
      description = 'deszczowa pogoda';
    } else if (weatherCode >= 71 && weatherCode <= 77) {
      condition = 'snowy';
      description = 'śnieg';
    } else if (weatherCode >= 80 && weatherCode <= 99) {
      condition = 'rainy';
      description = 'burza lub ulewa';
    } else if (weatherCode >= 1 && weatherCode <= 3) {
      condition = 'cloudy';
      description = 'pochmurna pogoda';
    } else if (weatherCode >= 45 && weatherCode <= 48) {
      condition = 'cloudy';
      description = 'mgła';
    }

    // Sprawdź też prognozę godzinową na dziś - jeśli będzie padać, oznacz jako deszczowe
    if (data.hourly && data.hourly.weather_code) {
      const hourlyCodes = data.hourly.weather_code.slice(0, 12); // Następne 12 godzin
      const hasRain = hourlyCodes.some((code: number) => code >= 51 && code <= 99);
      if (hasRain && condition === 'sunny') {
        condition = 'rainy';
        description = 'deszczowa pogoda (prognoza)';
      }
    }

    return {
      temperature: Math.round(currentTemp),
      precipitation: currentPrecip,
      condition,
      description,
    };
  } catch (error) {
    console.error("Weather fetch error:", error);
    return null;
  }
}
