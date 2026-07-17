export function getSafetyColor(score: number) {
  if (score >= 80) return "green";
  if (score >= 50) return "yellow";
  return "red";
}

export function formatDistance(distance: number) {
  return `${distance.toFixed(1)} km`;
}

export function formatDuration(duration: number) {
  return `${Math.round(duration)} mins`;
}
export const JAIPUR_LOCATIONS = [
  { name: "Malviya Nagar", lat: 26.8467, lng: 75.8054 },
  { name: "Vaishali Nagar", lat: 26.9115, lng: 75.7446 },
  { name: "Mansarovar", lat: 26.8550, lng: 75.7667 },
  { name: "Jagatpura", lat: 26.8400, lng: 75.8400 },
  { name: "C-Scheme", lat: 26.9124, lng: 75.7873 }
];
import type { Route, Location, SafetyPoint } from "../types";

export function generateDemoSafetyPoints(): SafetyPoint[] {
  return [
    {
      id: "1",
      type: "police",
      name: "Police Station",
      location: {
        lat: 26.9124,
        lng: 75.7873,
        address: "Police Station",
      },
      severity: 10,
    },
    {
      id: "2",
      type: "hospital",
      name: "Hospital",
      location: {
        lat: 26.918,
        lng: 75.795,
        address: "Hospital",
      },
      severity: 20,
    },
    {
      id: "3",
      type: "crime_hotspot",
      name: "Crime Area",
      location: {
        lat: 26.905,
        lng: 75.78,
        address: "Crime Area",
      },
      severity: 80,
    },
  ];
}

export function generateDemoRoutes(
  origin: Location,
  destination: Location,
  isNightMode: boolean
): Route[] {
  return [
    {
      id: "safe-route",
      name: "Safest Route",
      distance: 4.8,
      duration: 12,
      safetyScore: 92,
      safetyFactors: {
        crimeRisk: 15,
        poorLighting: 20,
        accidentRate: 10,
        hazardReports: 1,
        policeStationNearby: true,
        hospitalNearby: true,
        busyRoad: true,
      },
      warnings: [],
      waypoints: [origin, destination],
    },
  ];
}