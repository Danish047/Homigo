import { createContext, useContext, useEffect, useState } from "react";

const KEY = "hs_location";
export const CITIES = [
  { name: "New Delhi", lat: 28.6315, lng: 77.2167 },
  { name: "Mumbai", lat: 19.076, lng: 72.8777 },
  { name: "Bengaluru", lat: 12.9716, lng: 77.5946 },
  { name: "Hyderabad", lat: 17.385, lng: 78.4867 },
  { name: "Chennai", lat: 13.0827, lng: 80.2707 },
  { name: "Kolkata", lat: 22.5726, lng: 88.3639 },
  { name: "Pune", lat: 18.5204, lng: 73.8567 },
  { name: "Lucknow", lat: 26.8467, lng: 80.9462 },
  { name: "Bhopal", lat: 23.2599, lng: 77.4126 },
];

function stored() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

function load() {
  return stored() || CITIES[0];
}

/** Name the GPS point after the nearest listed city (within ~60 km), else "Current location". */
function nameFor(lat, lng) {
  let best = null;
  for (const c of CITIES) {
    const d = Math.hypot(c.lat - lat, (c.lng - lng) * Math.cos((lat * Math.PI) / 180)) * 111;
    if (!best || d < best.d) best = { name: c.name, d };
  }
  return best && best.d < 60 ? `Near ${best.name}` : "Current location";
}

const LocationContext = createContext(null);

export function LocationProvider({ children }) {
  const [location, setLoc] = useState(load);
  const setLocation = (loc) => {
    setLoc(loc);
    try {
      localStorage.setItem(KEY, JSON.stringify(loc));
    } catch {
      /* ignore */
    }
  };
  const detect = () =>
    new Promise((resolve, reject) => {
      if (!navigator.geolocation) return reject(new Error("Location not supported"));
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = +pos.coords.latitude.toFixed(6);
          const lng = +pos.coords.longitude.toFixed(6);
          const loc = { name: nameFor(lat, lng), lat, lng, auto: true };
          setLocation(loc);
          resolve(loc);
        },
        () => reject(new Error("Location permission denied")),
        { timeout: 10000 }
      );
    });
  // Known issue 1: pick the location automatically on the first visit (GPS if the browser allows it).
  useEffect(() => {
    if (stored()) return;
    detect().catch(() => {
      /* permission denied / unsupported: keep the default city, the user can change it */
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <LocationContext.Provider value={{ location, setLocation, detect }}>{children}</LocationContext.Provider>;
}

export const useLocation2 = () => useContext(LocationContext);
