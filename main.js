import { renderWorldMap } from "./world-map.js";

const demoDots = [
  {
    start: { lat: 64.2008, lng: -149.4937 }, // Alaska (Fairbanks)
    end: { lat: 34.0522, lng: -118.2437 }, // Los Angeles
  },
  {
    start: { lat: 64.2008, lng: -149.4937 }, // Alaska (Fairbanks)
    end: { lat: -15.7975, lng: -47.8919 }, // Brasilia
  },
  {
    start: { lat: -15.7975, lng: -47.8919 }, // Brasilia
    end: { lat: 38.7223, lng: -9.1393 }, // Lisbon
  },
  {
    start: { lat: 51.5074, lng: -0.1278 }, // London
    end: { lat: 28.6139, lng: 77.209 }, // New Delhi
  },
  {
    start: { lat: 28.6139, lng: 77.209 }, // New Delhi
    end: { lat: 31.2304, lng: 121.4737 }, // Shanghai
  },
  {
    start: { lat: 28.6139, lng: 77.209 }, // New Delhi
    end: { lat: -1.2921, lng: 36.8219 }, // Nairobi
  },
];

const root = document.getElementById("world-map-root");

if (!root) {
  throw new Error("Could not find #world-map-root");
}

renderWorldMap(root, {
  dots: demoDots,
  lineColor: "#11a5e9",
  theme: "light",
});
