import { useText } from "@/components/AccessBar";
import { useState } from "react";
import { Link } from "wouter";
import {
  ExternalLink,
  Loader2,
  Navigation,
  Search,
  LockKeyhole,
} from "lucide-react";
import { closestCentre, googleMapsDirectionsUrl } from "@/lib/geo";

export default function NearestCentre({
  hero = false,
}: { hero?: boolean } = {}) {
  const t = useText();
  const [finding, setFinding] = useState(false);
  const [error, setError] = useState<
    "unsupported" | "noPins" | "denied" | "unavailable" | null
  >(null);
  const [nearest, setNearest] =
    useState<Awaited<ReturnType<typeof findClosest>>>();

  async function findClosest(lat: number, lon: number) {
    const { getMapOscs } = await import("@/lib/local-api");
    return closestCentre({ lat, lon }, getMapOscs().data);
  }

  function locate() {
    setNearest(undefined);
    setError(null);
    if (!navigator.geolocation) {
      setError("unsupported");
      return;
    }

    setFinding(true);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const result = await findClosest(
          coords.latitude,
          coords.longitude,
        ).catch(() => undefined);
        setFinding(false);
        if (result) setNearest(result);
        else setError("noPins");
      },
      (reason) => {
        setFinding(false);
        setError(reason.code === 1 ? "denied" : "unavailable");
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 300000 },
    );
  }

  return (
    <div className={hero ? "hero-finder" : "space-y-3"}>
      <div role="status" className="text-sm text-rose-800">
        {nearest ? (
          <div className="rounded-xl border border-rose-100 bg-rose-50 p-4 space-y-1">
            <Link
              href={`/centres/${nearest.id}`}
              className="font-bold underline"
            >
              {nearest.district}, {nearest.state}
            </Link>
            <p>
              {t("distance")} · {nearest.distanceKm.toFixed(1)} km
            </p>
            <p>{nearest.address}</p>
            <p className="text-xs">{t("approximate")}</p>
          </div>
        ) : error ? (
          t(error)
        ) : finding ? (
          t("finding")
        ) : (
          <span className="inline-flex items-start gap-2">
            <LockKeyhole className="mt-0.5 shrink-0" size={14} />
            {t("privacy")}
          </span>
        )}
      </div>
      <div
        className={
          hero
            ? "hero-actions"
            : "grid sm:grid-cols-2 gap-2 text-sm font-bold text-center"
        }
      >
        {hero && (
          <Link className="primary-action" href="/centres">
            <Search size={19} />
            {t("searchDirectory")}
          </Link>
        )}
        <button
          type="button"
          onClick={locate}
          disabled={finding}
          className="inline-flex items-center justify-center gap-2 bg-rose-600 text-white px-3 py-3 rounded-xl hover:bg-rose-700 disabled:opacity-70"
        >
          {finding ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Navigation className="w-4 h-4" />
          )}
          {finding ? t("locating") : t("useLocation")}
        </button>
        {nearest ? (
          <a
            href={googleMapsDirectionsUrl(nearest)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 border border-rose-200 text-rose-700 px-3 py-3 rounded-xl hover:bg-rose-50"
          >
            Google Maps <ExternalLink className="w-4 h-4" />
          </a>
        ) : (
          !hero && (
            <Link
              href="/centres"
              className="rounded-xl bg-rose-50 text-rose-800 px-3 py-3 hover:bg-rose-100"
            >
              {t("browse")}
            </Link>
          )
        )}
      </div>
    </div>
  );
}
