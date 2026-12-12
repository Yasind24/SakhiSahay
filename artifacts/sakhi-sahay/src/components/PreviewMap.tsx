import { useText } from "./AccessBar";
import { useRef, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { getMapOscs, type MapResponse } from "@/lib/local-api";
import { markerIcon } from "@/lib/marker";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function PreviewMap() {
  const detailLabel = useText()("details");
  const { data: mapData } = useQuery<MapResponse>({
    queryKey: ["oscs-map", "nearest-home"],
    queryFn: () => getMapOscs(),
  });

  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current) return;

    if (!mapInstance.current) {
      mapInstance.current = L.map(mapRef.current, {
        center: [22.5, 82.0],
        zoom: 4,
        zoomControl: true,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 18,
      }).addTo(mapInstance.current);
    }

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const map = mapInstance.current;
    if (!map || !mapData?.data.length) return;

    // Clear existing markers
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker) map.removeLayer(layer);
    });

    for (const osc of mapData.data) {
      L.marker([osc.lat, osc.lon], { icon: markerIcon })
        .addTo(map)
        .bindPopup(
          `<div style="font-family:sans-serif;min-width:145px;line-height:1.4">
            <div style="font-weight:700;color:#9a3412;margin-bottom:2px">${osc.district}</div>
            <div style="font-size:11px;color:#78350f;margin-bottom:4px">${osc.state}</div>
            <a href="${BASE}/centres/${osc.id}" style="font-size:11px;color:#ea580c;font-weight:600;text-decoration:none">${detailLabel} →</a>
          </div>`,
        );
    }
  }, [mapData, detailLabel]);

  return <div ref={mapRef} className="w-full h-80 sm:h-96 z-10" />;
}
