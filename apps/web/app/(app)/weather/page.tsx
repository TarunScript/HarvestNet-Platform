"use client";

import { useWeather } from "@/hooks/useWeather";
import { useLanguage } from "@/hooks/useLanguage";
import PageShell from "@/app/components/common/PageShell";
import { CloudSun, Droplets, Wind, CloudRain, RefreshCw, Sparkles } from "lucide-react";

export default function WeatherPage() {
  const { current, forecast, locationName, loading, refetch } = useWeather();
  const { t, formatTemperature } = useLanguage();

  return (
    <PageShell
      title={t("nav_weather")}
      subtitle={`Live conditions for your registered fields in ${locationName}.`}
      action={
        <button
          type="button"
          className="app-btn-secondary"
          onClick={refetch}
          disabled={loading}
          title={t("refresh")}
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          <span>{loading ? t("syncing") : t("refresh")}</span>
        </button>
      }
    >
      <div className="weather-human-layout">
        {/* 1. Open Primary Weather Hero (No box/card) */}
        <section className="weather-hero-open">
          <div className="weather-hero-main-row">
            <div className="weather-hero-data">
              <div className="weather-hero-temp-row">
                <span className="weather-temp-num">{formatTemperature(current.temp)}</span>
                <span className="weather-cond-badge">{current.condition}</span>
              </div>
              <p className="weather-hero-feels">
                Precipitation {current.rainfall} mm · Wind speed {current.wind} km/h
              </p>
            </div>

            <div className="weather-hero-visual">
              <CloudSun size={48} strokeWidth={1.5} className="weather-hero-icon-svg" />
            </div>
          </div>

          {/* Inline Telemetry Metrics */}
          <div className="weather-inline-metrics">
            <div className="weather-metric-item">
              <Droplets size={16} className="metric-icon" />
              <span className="metric-name">{t("weather_humidity")}</span>
              <strong className="metric-val">{current.humidity}%</strong>
            </div>
            <div className="weather-metric-divider" />
            <div className="weather-metric-item">
              <Wind size={16} className="metric-icon" />
              <span className="metric-name">{t("weather_wind")}</span>
              <strong className="metric-val">{current.wind} km/h</strong>
            </div>
            <div className="weather-metric-divider" />
            <div className="weather-metric-item">
              <CloudRain size={16} className="metric-icon" />
              <span className="metric-name">{t("weather_rainfall")}</span>
              <strong className="metric-val">{current.rainfall} mm</strong>
            </div>
          </div>
        </section>

        {/* 2. Soft Agricultural Advisory Strip */}
        <section className="weather-advisory-strip">
          <div className="advisory-strip-header">
            <Sparkles size={15} className="advisory-sparkle-icon" />
            <span className="advisory-strip-title">{t("weather_advisory")}</span>
          </div>
          <p className="advisory-strip-text">
            Soil moisture and evapotranspiration favor normal irrigation cycles. Low wind speed is safe for scheduled foliar spray applications.
          </p>
        </section>

        {/* 3. 7-Day Forecast as a Clean List (No card) */}
        <section className="weather-forecast-section">
          <h2 className="app-section-title">7-Day Meteorological Outlook</h2>

          <div className="weather-forecast-list">
            {forecast.map((day, i) => (
              <div key={i} className="forecast-flat-row">
                <span className="forecast-day">{day.day}</span>
                <span className="forecast-icon">{day.icon}</span>
                <span className="forecast-rain">
                  {day.precip > 0 ? `${day.precip} mm rain` : "No rain"}
                </span>
                <div className="forecast-temps">
                  <span className="temp-max">{day.high}°</span>
                  <span className="temp-min">{day.low}°</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PageShell>
  );
}
