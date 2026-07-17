import {
  generateDemoRoutes,
  generateDemoSafetyPoints,
} from "../utils/safetyScoring";
import L from "leaflet";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete (L.Icon.Default.prototype as any)._getIconUrl;

L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});
import SafetyMap from "../components/SafetyMap.tsx";
import { useState } from 'react';
import type { Location, Route, SafetyPoint } from "../types";
import { MOCK_HAZARDS } from '../lib/mock-data';
import { AlertTriangle } from 'lucide-react';
import LocationSearch from "../components/LocationSearch";
import RouteCard from "../components/RouteCard";
import SOSButton from "../components/SOSButton";
import TripSharing from "../components/TripSharing";
import { SettingsPanel } from "../components/SettingsPanel.tsx";
export default function MapView() {const [origin] = useState<Location | null>({
  lat: 26.9124,
  lng: 75.7873,
  address: "Jaipur Railway Station",
});

const [destination] = useState<Location | null>({
  lat: 26.9239,
  lng: 75.8267,
  address: "MI Road",
});

const [routes, setRoutes] = useState<Route[]>([]);

const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);

const [safetyPoints] = useState<SafetyPoint[]>(
  generateDemoSafetyPoints()
);

const [currentLocation] = useState<Location | null>({
  lat: 26.9124,
  lng: 75.7873,
  address: "Current Location",
});
const [from, setFrom] = useState("");

const [to, setTo] = useState("");
const handleFindRoute = () => {
  if (!origin || !destination) return;

  const generatedRoutes = generateDemoRoutes(
    origin,
    destination,
    false
  );

  setRoutes(generatedRoutes);
  setSelectedRoute(generatedRoutes[0]);
};
  

  return (
    <div className="h-[calc(100vh-8rem)] md:h-[calc(100vh-4rem)] flex flex-col md:flex-row gap-4 relative">
      {/* Floating Search / Panel */}
     <div className="absolute top-4 left-4 z-20 w-80 space-y-3">

  <LocationSearch
  label="From"
  placeholder="Enter starting point"
  value={from}
  onChange={setFrom}
  isNightMode={false}
/>

<LocationSearch
  label="To"
  placeholder="Enter destination"
  value={to}
  onChange={setTo}
  isNightMode={false}
/>
<button
  onClick={handleFindRoute}
  className="w-full rounded-lg bg-blue-600 py-2 text-white hover:bg-blue-700"
>
  Find Safe Route
</button>

  

  <div className="bg-slate-900/95 backdrop-blur border border-slate-800 rounded-xl p-4 shadow-xl hidden md:block">

    <h3 className="font-semibold text-slate-200 mb-3 flex items-center gap-2">
      <AlertTriangle className="w-4 h-4 text-amber-500" />
      Nearby Hazards
    </h3>

    <div className="space-y-3">
      {safetyPoints.map(h => (
        <div key={h.id} className="flex justify-between items-center text-sm p-2 hover:bg-slate-800 rounded-lg cursor-pointer">

          <div className="flex items-center gap-2">
            <div
  className={`w-2 h-2 rounded-full ${
    (h.severity ?? 0) >= 60
      ? "bg-red-500"
      : (h.severity ?? 0) >= 30
      ? "bg-orange-500"
      : "bg-green-500"
  }`}
/>

            <span className="text-slate-300">
              {h.type}
            </span>
          </div>

          <span className="text-slate-500 text-xs">
            {h.name}
          </span>

        </div>
      ))}
    </div>

  </div>
  {routes.map((route, index) => (
  <RouteCard
    key={route.id}
    route={route}
    rank={index + 1}
    isSelected={selectedRoute?.id === route.id}
    onSelect={() => setSelectedRoute(route)}
    isNightMode={false}
  />
))}

</div>
          
            

      {/* Map Actions */}
      <div className="absolute bottom-4 right-4 z-10 flex flex-col gap-2">
        <SOSButton />

  <TripSharing />

  {/*<SettingsPanel
  isOpen={true}
  onClose={() => {}}
  isNightMode={false}
/>*/}

</div>

      {/* Map Placeholder */}
      <div className="flex-1 h-[500px] rounded-2xl overflow-hidden border border-slate-700">
  <SafetyMap
  origin={origin}
  destination={destination}
  routes={routes}
  selectedRoute={selectedRoute}
  safetyPoints={safetyPoints}
  isNightMode={false}
  currentLocation={currentLocation}
  onRouteSelect={setSelectedRoute}
/>
</div>
       
      </div>
    
  );
}
