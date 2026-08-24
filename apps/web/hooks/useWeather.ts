"use client";

import { useState, useEffect, useCallback } from "react";
import { useLocation } from "@/hooks/useLocation";

export interface CurrentWeather {
  temp: number;
  humidity: number;
  wind: number;
  windDirection: number; // in degrees 0-360
  rainfall: number;
  cloudCover: number; // percentage 0-100
  condition: string;
  isDay: boolean;
  weatherCode: number;
}

export interface ForecastDay {
  day: string;
  icon: string;
  high: number;
  low: number;
  precip: number;
}

export function useWeather(fieldLat?: number, fieldLng?: number) {
  const { lat: defaultLat, lng: defaultLng, locationName } = useLocation();
  const lat = typeof fieldLat === "number" && !isNaN(fieldLat) ? fieldLat : defaultLat;
  const lng = typeof fieldLng === "number" && !isNaN(fieldLng) ? fieldLng : defaultLng;

  const [loading, setLoading] = useState(true);
  const [current, setCurrent] = useState<CurrentWeather>({
    temp: 28,
    humidity: 65,
    wind: 12,
    windDirection: 240,
    rainfall: 0,
    cloudCover: 40,
    condition: "Partly Cloudy",
    isDay: true,
    weatherCode: 2,
  });
  const [forecast, setForecast] = useState<ForecastDay[]>([]);

  function getWeatherDesc(code: number): string {
    if (!code) return "Clear Sky";
    if (code <= 3) return "Partly Cloudy";
    if (code <= 48) return "Foggy";
    if (code <= 67) return "Rainy";
    if (code <= 82) return "Showers";
    return "Thunderstorm";
  }

  function getWeatherIcon(code: number): string {
    if (!code) return "☀️";
    if (code <= 3) return "⛅";
    if (code <= 48) return "🌫️";
    if (code <= 67) return "🌧️";
    if (code <= 82) return "🌦️";
    return "⛈️";
  }

  const fetchLiveWeather = useCallback(async () => {
    setLoading(true);
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,wind_direction_10m,weather_code,cloud_cover,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const cur = data.current;
        setCurrent({
          temp: cur?.temperature_2m ?? 28,
          humidity: cur?.relative_humidity_2m ?? 65,
          wind: cur?.wind_speed_10m ?? 12,
          windDirection: cur?.wind_direction_10m ?? 240,
          rainfall: cur?.precipitation ?? 0,
          cloudCover: cur?.cloud_cover ?? 40,
          condition: getWeatherDesc(cur?.weather_code),
          isDay: cur?.is_day !== undefined ? cur.is_day === 1 : (new Date().getHours() >= 6 && new Date().getHours() < 19),
          weatherCode: cur?.weather_code ?? 1,
        });

        const daily = data.daily;
        if (daily && daily.time) {
          const mapped: ForecastDay[] = daily.time.slice(0, 7).map((t: string, i: number) => {
            const d = new Date(t);
            const dayName = i === 0 ? "Today" : d.toLocaleDateString("en-US", { weekday: "short" });
            return {
              day: dayName,
              icon: getWeatherIcon(daily.weather_code[i]),
              high: Math.round(daily.temperature_2m_max[i]),
              low: Math.round(daily.temperature_2m_min[i]),
              precip: daily.precipitation_sum[i],
            };
          });
          setForecast(mapped);
        }
      }
    } catch (err) {
      console.warn("[useWeather] Fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [lat, lng]);

  useEffect(() => {
    fetchLiveWeather();
  }, [fetchLiveWeather]);

  return {
    current,
    forecast,
    locationName,
    loading,
    refetch: fetchLiveWeather,
  };
}
