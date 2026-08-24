"use client";

import { useState, useEffect, useCallback } from "react";
import { useLocation } from "@/hooks/useLocation";

export interface CurrentWeather {
  temp: number;
  humidity: number;
  wind: number;
  rainfall: number;
  condition: string;
}

export interface ForecastDay {
  day: string;
  icon: string;
  high: number;
  low: number;
  precip: number;
}

export function useWeather() {
  const { lat, lng, locationName } = useLocation();
  const [loading, setLoading] = useState(true);
  const [current, setCurrent] = useState<CurrentWeather>({
    temp: 29.5,
    humidity: 65,
    wind: 12,
    rainfall: 0,
    condition: "Partly Cloudy",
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
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setCurrent({
          temp: data.current?.temperature_2m ?? 28,
          humidity: data.current?.relative_humidity_2m ?? 65,
          wind: data.current?.wind_speed_10m ?? 12,
          rainfall: data.current?.precipitation ?? 0,
          condition: getWeatherDesc(data.current?.weather_code),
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
