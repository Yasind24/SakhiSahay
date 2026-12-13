import L from "leaflet";
import "leaflet.markercluster";
import "leaflet.markercluster/dist/MarkerCluster.css";

function pin(active: boolean) {
  return L.divIcon({
    className: active ? "centre-pin is-selected" : "centre-pin",
    iconSize: [36, 42],
    iconAnchor: [18, 40],
    popupAnchor: [0, -36],
    html: '<svg aria-hidden="true" viewBox="0 0 36 42"><path d="M18 40C15 37 3 26 3 17a15 15 0 1 1 30 0c0 9-12 20-15 23Z" fill="currentColor" stroke="white" stroke-width="2"/><circle cx="18" cy="17" r="6" fill="white"/></svg>',
  });
}
export const markerIcon = pin(false);
export const selectedIcon = pin(true);

export function centreClusters(label: string) {
  return L.markerClusterGroup({
    showCoverageOnHover: false,
    maxClusterRadius: 48,
    animate: false,
    iconCreateFunction(cluster) {
      const count = cluster.getChildCount();
      const text = document.createElement("span");
      text.textContent = String(count);
      text.setAttribute("aria-label", count + " " + label);
      return L.divIcon({
        className: "centre-cluster",
        iconSize: [38, 38],
        html: text,
      });
    },
  });
}
