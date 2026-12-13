import { useEffect, useRef, useState } from "react";
import { Crosshair, Loader2, Maximize2, Minimize2, X } from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { centreClusters, markerIcon, selectedIcon } from "@/lib/marker";
import { closestCentre, type Coordinates } from "@/lib/geo";
import type { MapResponse, OscWithCoords } from "@/lib/local-api";
import { useText } from "./AccessBar";

type Props = {
  items: MapResponse["data"];
  selected: OscWithCoords | null;
  select: (osc: OscWithCoords | null) => void;
  area: L.LatLngBounds | null;
  setArea: (bounds: L.LatLngBounds | null) => void;
  setOrigin: (origin: Coordinates) => void;
  full: boolean;
  toggleFull: () => void;
  loading: boolean;
};

export default function CentreMap({
  items,
  selected,
  select,
  area,
  setArea,
  setOrigin,
  full,
  toggleFull,
  loading,
}: Props) {
  const t = useText();
  const label = t("centres");
  const container = useRef<HTMLDivElement>(null);
  const instance = useRef<L.Map | null>(null);
  const needsFit = useRef(true);
  const clusters = useRef<L.MarkerClusterGroup | null>(null);
  const markers = useRef(new Map<number, L.Marker>());
  const [moved, setMoved] = useState(false);
  const [status, setStatus] = useState<
    "finding" | "unsupported" | "denied" | "unavailable" | null
  >(null);
  const request = useRef(0);

  useEffect(() => {
    const map = L.map(container.current!, { zoomAnimation: false }).setView(
      [22.5, 82],
      5,
    );
    instance.current = map;
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 18,
    }).addTo(map);
    map.on("dragend zoomend", () => setMoved(true));
    return () => {
      map.remove();
      instance.current = null;
    };
  }, []);

  useEffect(() => {
    const map = instance.current!;
    const group = centreClusters(label).addTo(map);
    clusters.current = group;
    const byId = markers.current;
    for (const item of items) {
      const marker = L.marker([item.lat, item.lon], {
        icon: markerIcon,
        title: item.district + ", " + item.state,
      }).on("click", () => select(item));
      byId.set(item.id, marker);
    }
    group.addLayers(Array.from(byId.values()));
    return () => {
      clusters.current = null;
      group.remove();
      byId.clear();
    };
  }, [items, label, select]);

  useEffect(() => {
    const map = instance.current!;
    needsFit.current = !area && items.length > 0;
    function resize() {
      if (!map.getContainer().clientWidth) return;
      map.invalidateSize({ animate: false });
      if (needsFit.current) {
        map.fitBounds(
          items.map((o) => [o.lat, o.lon] as L.LatLngTuple),
          {
            padding: [42, 48],
            maxZoom: 12,
            animate: false,
          },
        );
        needsFit.current = false;
      }
    }
    resize();
    setMoved(false);
    const observer = new ResizeObserver(resize);
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [items, area]);

  useEffect(() => {
    setStatus(null);
    return () => {
      request.current++;
    };
  }, [items, selected]);

  useEffect(() => {
    if (!selected) return;
    const map = instance.current!;
    const marker = markers.current.get(selected.id);
    if (!marker) return;
    map.invalidateSize({ animate: false });
    needsFit.current = false;
    marker.setIcon(selectedIcon).setZIndexOffset(1000);
    // List and location selections can still be inside a cluster at street level.
    const point = marker.getLatLng();
    map.setView(point, Math.max(13, map.getZoom()), { animate: false });
    const group = clusters.current;
    if (group && !map.hasLayer(marker)) {
      map.setView(point, Math.max(16, map.getZoom()), { animate: false });
      const parent = group.getVisibleParent(marker);
      if (parent instanceof L.MarkerCluster) parent.spiderfy();
    }
    setMoved(false);
    return () => {
      marker.setIcon(markerIcon).setZIndexOffset(0);
    };
  }, [selected, items, label]);

  function locate() {
    if (!navigator.geolocation) return setStatus("unsupported");
    const id = ++request.current;
    setStatus("finding");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (id !== request.current) return;
        const origin = { lat: coords.latitude, lon: coords.longitude };
        const nearest = closestCentre(origin, items);
        setStatus(null);
        setOrigin(origin);
        if (nearest) select(nearest);
      },
      (error) => {
        if (id === request.current)
          setStatus(error.code === 1 ? "denied" : "unavailable");
      },
      { timeout: 12000, maximumAge: 300000, enableHighAccuracy: true },
    );
  }

  return (
    <div className="relative flex-1 min-h-0 isolate">
      <div
        ref={container}
        aria-label={t("map")}
        className="h-full w-full z-0"
      />
      <div className="absolute top-3 right-3 flex flex-col items-end gap-2">
        <button
          className="map-action"
          aria-label={full ? t("exitMap") : t("fullscreen")}
          onClick={toggleFull}
        >
          {full ? <Minimize2 size={19} /> : <Maximize2 size={19} />}
        </button>
        {!!items.length && !selected && (
          <button
            className="map-action"
            disabled={status === "finding"}
            aria-label={t("useLocation")}
            title={t("privacy")}
            onClick={locate}
          >
            {status === "finding" ? (
              <Loader2 className="animate-spin" size={18} />
            ) : (
              <Crosshair size={19} />
            )}
            <span className="hidden sm:inline">{t("useLocation")}</span>
          </button>
        )}
      </div>
      {!selected && (
        <div className="absolute bottom-6 inset-x-3 flex flex-wrap justify-center gap-2 pointer-events-none [&>*]:pointer-events-auto">
          {loading ? (
            <Loader2 className="animate-spin" />
          ) : status || !items.length ? (
            <div role="status" className="map-action">
              {status ? t(status) : t("noPins")}
              {status && (
                <button
                  aria-label={t("goBack")}
                  onClick={() => {
                    request.current++;
                    setStatus(null);
                  }}
                >
                  <X size={18} />
                </button>
              )}
            </div>
          ) : null}
          {moved && (
            <button
              className="map-action"
              onClick={() => setArea(instance.current!.getBounds())}
            >
              {t("searchArea")}
            </button>
          )}
          {area && (
            <button className="map-action" onClick={() => setArea(null)}>
              {t("allResults")}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
