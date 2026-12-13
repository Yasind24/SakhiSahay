import { useText } from "./AccessBar";
import { useRef, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { getMapOscs, type MapResponse } from "@/lib/local-api";
import { markerIcon, centreClusters } from "@/lib/marker";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function PreviewMap() {
  const detailLabel = useText()("details");
  const label = useText()("centres");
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

    const group = centreClusters(label).addTo(map);
    group.addLayers(mapData.data.map(osc => {
      const link = document.createElement("a");
      link.href = BASE + "/centres/" + osc.id;
      link.textContent = [osc.district, osc.state, detailLabel + " →"].join(" · ");
      return L.marker([osc.lat, osc.lon], {
        icon: markerIcon,
        title: osc.district + ", " + osc.state,
      }).bindPopup(link);
    }));
    return () => { group.remove(); };
  }, [mapData, detailLabel, label]);

  return <div ref={mapRef} className="w-full h-80 sm:h-96 z-10" />;
}
