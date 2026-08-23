# HarvestNet Platform

**AI-powered, interoperable Agri-Intelligence platform & Digital Public Infrastructure (DPI) reference implementation for climate-resilient farming.**

Built for the *Build with AI: Code for Communities* hackathon — Problem Statement: **AI-Driven Farmer Advisory** (inspired by BRICS AgriN).

---

## 🌟 What it does

HarvestNet turns satellite remote sensing, soil chemistry, and hyperlocal meteorological data into farmer guidance through a pure deterministic agronomic rules engine with complete audit traceability — packaged with a live regional outbreak signal and disease vision diagnostics.

- **Regenerative Crop Recommendations (N1 / M3)**: Pure deterministic rules engine evaluating NDVI canopy stress, soil pH, organic carbon %, and rainfall regimes.
- **Disease Diagnostics & KVK Escalation (N3 / M5)**: Leaf disease identification with confidence-gated human escalation to nearest agricultural extension officers.
- **Mode A DIY Soil Testing (M15 / M16)**: Home observation rule bands (jar test texture, pH strip color, soil darkness, percolation).
- **Regional Outbreak Aggregator (N2 / M6)**: Geohash spatial-temporal clustering detecting pest & disease epidemics across districts.
- **Farmer Identity & Consent (L0 / M11 / M12)**: Purpose-scoped data privacy flags & consent management.
- **Land Plot GeoJSON Mapping (L1 / M13 / M14)**: Polygonal field parcels with automatic centroid remote-sensing telemetry.
- **Modern Next.js 16 Web & Mobile Dashboard**: Green-themed responsive UI matching farmer usability standards.

---

## 🚀 Quick Start (Zero Setup Required)

Everything is pre-configured with default environment variables. Simply clone and run:

```bash
# 1. Clone the repository
git clone https://github.com/TarunScript/HarvestNet-Platform.git
cd HarvestNet-Platform

# 2. Install all monorepo dependencies
npm install --legacy-peer-deps

# 3. Start the entire platform (All 9 backend microservices + Next.js frontend)
npm run dev
```

The Web Application will be live at:
👉 **[http://localhost:3010](http://localhost:3010)**

DPI API Gateway is accessible at:
👉 **`http://localhost:3000`** (Swagger docs & endpoints)

---

## 🧪 Running Unit Tests

```bash
npm test
```
*Runs all 39 unit tests across rules engine, geometry, outbreak aggregation, soil test rules, and vision services.*

---

## 🏛️ Service Mesh Architecture

```
                                    ┌──────────────────────┐
                                    │ Next.js 16 Web (3010)│
                                    └──────────┬───────────┘
                                               │
                                               ▼
                                    ┌──────────────────────┐
                                    │  DPI Gateway (3000)  │
                                    └──────────┬───────────┘
               ┌───────────────────────────────┼───────────────────────────────┐
               ▼                               ▼                               ▼
     ┌──────────────────┐            ┌──────────────────┐            ┌──────────────────┐
     │  advisory-api    │            │    vision-api    │            │  soil-test-api   │
     │      (3002)      │            │      (3003)      │            │      (3008)      │
     └─────────┬────────┘            └──────────────────┘            └─────────┬────────┘
               │                                                               │
               ├───────────────────────────────┬───────────────────────────────┘
               ▼                               ▼
     ┌──────────────────┐            ┌──────────────────┐
     │  data-aggregator │            │   rules-engine   │
     │      (3001)      │            │      (3006)      │
     └──────────────────┘            └──────────────────┘
```

| Layer | Service | Port | Purpose |
|---|---|---|---|
| L0 | `identity-api` | 3004 | Farmer registration, hashing, and consent |
| L1 | `land-plot-api` | 3005 | GeoJSON parcel boundaries & area calculations |
| L2a | `rules-engine` | 3006 | Pure deterministic agronomic decision rules (N1) |
| L2b | `advisory-api` | 3002 | Narrative explanation & recommendations |
| L3 | `data-aggregator` | 3001 | ISRIC SoilGrids, Open-Meteo, Sentinel-2 cache |
| L4 | `dpi-gateway` | 3000 | Public DPI API gateway & Swagger docs |
| N2 | `outbreak-aggregator` | 3007 | Spatial clustering & regional outbreak alerts |
| N3 | `vision-api` | 3003 | Gemini Vision diagnosis + KVK human escalation |
| M15 | `soil-test-api` | 3008 | DIY soil testing module consuming rules engine |
| UI | `apps/web` | 3010 | Next.js 16 responsive green-themed frontend |

---

## 📜 License
MIT License.
