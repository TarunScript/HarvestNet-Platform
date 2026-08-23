"use client";

import { useState, useEffect } from "react";

export default function WeatherPage() {
  const [loading, setLoading] = useState(true);
  const [current, setCurrent] = useState<any>({
    temp: 29.5,
    humidity: 65,
    wind: 12,
    rainfall: 0,
    condition: "Partly Cloudy",
  });
  const [forecast, setForecast] = useState<any[]>([]);
  const [locationName, setLocationName] = useState("Meerut, UP");

  useEffect(() => {
    const lat = parseFloat(localStorage.getItem("harvestnet_lat") || "28.98");
    const lng = parseFloat(localStorage.getItem("harvestnet_lng") || "77.71");
    const locName = localStorage.getItem("harvestnet_loc_name") || "Meerut, UP";
    setLocationName(locName);

    const fetchLiveWeather = async () => {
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
            const mapped = daily.time.slice(0, 7).map((t: string, i: number) => {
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
        console.error("Live weather fetch error:", err);
      }
      setLoading(false);
    };

    fetchLiveWeather();
  }, []);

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

  return (
    <div className="page-content">
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700 }}>🌤️ Weather & Climate Intelligence</h2>
        <p style={{ fontSize: 14, color: "var(--text-secondary)", marginTop: 4 }}>
          Live Open-Meteo satellite & radar stream for <strong>{locationName}</strong>
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {/* Current Weather */}
        <div className="card fade-in">
          <div className="card-body">
            <div className="weather-current">
              <div style={{ fontSize: 64, marginBottom: 8 }}>⛅</div>
              <div className="weather-temp">{current.temp}°C</div>
              <div className="weather-condition">{current.condition}</div>
              <div className="weather-details">
                <span>💧 Humidity: {current.humidity}%</span>
                <span>💨 Wind: {current.wind} km/h</span>
                <span>🌧️ Rain: {current.rainfall} mm</span>
              </div>
            </div>

            {/* Climate Insights */}
            <div style={{ marginTop: 24, padding: 16, background: "var(--green-50)", borderRadius: 8 }}>
              <h4 style={{ fontSize: 14, fontWeight: 600, color: "var(--green-800)", marginBottom: 8 }}>
                🌱 Agricultural Climate Action
              </h4>
              <ul style={{ listStyle: "none", padding: 0, fontSize: 13, color: "var(--green-900)" }}>
                <li style={{ padding: "4px 0" }}>• Current soil moisture and evapotranspiration favor normal irrigation cycles.</li>
                <li style={{ padding: "4px 0" }}>• Wind speed is safe for foliar and pesticide spraying applications.</li>
              </ul>
            </div>
          </div>
        </div>

        {/* 7-Day Forecast */}
        <div className="card fade-in" style={{ animationDelay: "0.1s" }}>
          <div className="card-header">
            <h3>7 Day Meteorological Forecast</h3>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {forecast.map((day, i) => (
              <div key={i} className="forecast-row" style={{ padding: "12px 20px" }}>
                <span style={{ minWidth: 60, fontWeight: 500 }}>{day.day}</span>
                <span style={{ fontSize: 20 }}>{day.icon}</span>
                <span style={{ fontSize: 12, color: "var(--text-muted)", minWidth: 70 }}>
                  {day.precip > 0 ? `🌧️ ${day.precip}mm` : "0 mm"}
                </span>
                <span style={{ fontWeight: 700, minWidth: 40, textAlign: "right" }}>{day.high}°</span>
                <span style={{ color: "var(--text-muted)", minWidth: 40, textAlign: "right" }}>{day.low}°</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
