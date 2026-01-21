import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-markercluster";
import L from "leaflet";
import { useEffect, useState, useCallback } from "react";
import axios from "axios";

import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";

/* ---------------- FIX MARKER ICON ---------------- */
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

/* ---------------- DISTANCE FUNCTION ---------------- */
function getDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;

  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

/* ---------------- FIT MAP ---------------- */
function FitBounds({ locations }) {
  const map = useMap();

  useEffect(() => {
    if (!locations.length) return;

    const bounds = L.latLngBounds(
      locations.map((l) => [l.latitude, l.longitude]),
    );

    map.fitBounds(bounds, { padding: [60, 60], maxZoom: 16 });
  }, [locations, map]);

  return null;
}

export default function Map() {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  /* ---------------- FETCH FUNCTION ---------------- */
  const fetchLocations = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        "https://location-backend-blush.vercel.app/api/location/last/all",
      );
      setLocations(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLocations();

    const interval = setInterval(fetchLocations, 60000);
    return () => clearInterval(interval);
  }, [fetchLocations]);

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center text-xl">
        Loading map...
      </div>
    );
  }

  const reference = locations[0];

  return (
    <div className="h-screen w-full relative">
      {/* ---------------- DARK MODE TOGGLE ---------------- */}
      <button
        onClick={() => setDarkMode(!darkMode)}
        className="absolute z-[1000] top-4 right-4 bg-white dark:bg-gray-900 text-gray-800 dark:text-white px-4 py-2 rounded-lg shadow-md text-sm font-semibold mr-0"
      >
        {darkMode ? "🌞 Light Mode" : "🌙 Dark Mode"}
      </button>

      {/* ---------------- RELOAD BUTTON ---------------- */}
      <button
        onClick={fetchLocations}
        className="absolute z-[1000] bottom-15 right-7
             bg-white/70 dark:bg-gray-900/70
             text-gray-800 dark:text-white
             p-3 rounded-full shadow-lg
             hover:bg-white/90 dark:hover:bg-gray-900/90
             transition flex items-center justify-center"
        title="Reload Map"
      >
        🔄
      </button>

      <MapContainer
        center={[25.15, 89.765]}
        zoom={14}
        minZoom={3}
        maxZoom={19}
        className="h-full w-full"
        scrollWheelZoom
      >
        {/* ---------------- TILE LAYERS ---------------- */}
        {darkMode ? (
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            subdomains={["a", "b", "c", "d"]}
            attribution="© OpenStreetMap © CARTO"
          />
        ) : (
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            subdomains={["a", "b", "c", "d"]}
            attribution="© OpenStreetMap © CARTO"
            eventHandlers={{
              tileload: (e) => {
                const img = e.tile;
                img.style.filter = "brightness(0.85) contrast(1.2)";
              },
            }}
          />
        )}

        <FitBounds locations={locations} />

        {/* ---------------- POLYLINE ---------------- */}
        {locations.length > 1 && (
          <Polyline
            positions={locations.map((l) => [l.latitude, l.longitude])}
            pathOptions={{
              color: darkMode ? "#38bdf8" : "#1e40af",
              weight: 4,
            }}
          />
        )}

        {/* ---------------- MARKERS ---------------- */}
        <MarkerClusterGroup>
          {locations.map((loc, index) => {
            const distance =
              reference && index !== 0
                ? getDistanceKm(
                    reference.latitude,
                    reference.longitude,
                    loc.latitude,
                    loc.longitude,
                  ).toFixed(2)
                : null;

            return (
              <Marker key={loc._id} position={[loc.latitude, loc.longitude]}>
                <Popup>
                  <div className="min-w-[220px] text-sm space-y-1">
                    <p>
                      <span className="font-semibold">User ID:</span>{" "}
                      {loc.userId}
                    </p>

                    <p>
                      <span className="font-semibold">Coordinates:</span>{" "}
                      {loc.latitude.toFixed(6)}, {loc.longitude.toFixed(6)}
                    </p>

                    {distance && (
                      <p className="text-blue-500 font-semibold">
                        Distance from User 1: {distance} km
                      </p>
                    )}

                    <p className="text-gray-500">
                      {new Date(loc.time).toLocaleString()}
                    </p>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MarkerClusterGroup>
      </MapContainer>
    </div>
  );
}
