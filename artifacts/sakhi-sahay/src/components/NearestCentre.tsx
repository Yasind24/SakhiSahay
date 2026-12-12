import { useState } from "react";
import { Link } from "wouter";
import { ExternalLink, Loader2, Navigation } from "lucide-react";
import { closestCentre, googleMapsDirectionsUrl } from "@/lib/geo";
import { getMapOscs } from "@/lib/local-api";

export default function NearestCentre() {
  const [finding, setFinding] = useState(false);
  const [error, setError] = useState("");
  const [nearest, setNearest] = useState<ReturnType<typeof findClosest>>();

  function findClosest(lat: number, lon: number) {
    return closestCentre({ lat, lon }, getMapOscs().data);
  }

  function locate() {
    setNearest(undefined);
    setError("");
    if (!navigator.geolocation) {
      setError("Location is unavailable on this device.");
      return;
    }

    setFinding(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const result = findClosest(coords.latitude, coords.longitude);
        setFinding(false);
        if (result) setNearest(result);
        else setError("No mapped centres are available.");
      },
      (reason) => {
        setFinding(false);
        setError(reason.code === 1 ? "Location access was denied." : "We couldn’t get your location.");
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 300000 },
    );
  }

  return (
    <div className="space-y-3">
      <div role="status" className="text-sm text-rose-800">
        {nearest ? (
          <div className="rounded-xl border border-rose-100 bg-rose-50 p-4 space-y-1">
            <Link href={`/centres/${nearest.id}`} className="font-bold underline">
              {nearest.district}, {nearest.state}
            </Link>
            <p>About {nearest.distanceKm.toFixed(1)} km in a straight line</p>
            <p>{nearest.address}</p>
            <p className="text-xs">Pins can be approximate. Check the address before travelling.</p>
          </div>
        ) : error || (finding ? "Finding the closest mapped centre…" :
          "Your browser compares distances on this device. Only the destination is included in the Google Maps link.")}
      </div>
      <div className="grid sm:grid-cols-2 gap-2 text-sm font-bold text-center">
        <button type="button" onClick={locate} disabled={finding}
          className="inline-flex items-center justify-center gap-2 bg-rose-600 text-white px-3 py-3 rounded-xl hover:bg-rose-700 disabled:opacity-70">
          {finding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Navigation className="w-4 h-4" />}
          {finding ? "Locating…" : "Use my location"}
        </button>
        {nearest ? (
          <a href={googleMapsDirectionsUrl(nearest)} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 border border-rose-200 text-rose-700 px-3 py-3 rounded-xl hover:bg-rose-50">
            Google Maps <ExternalLink className="w-4 h-4" />
          </a>
        ) : (
          <Link href="/centres" className="rounded-xl bg-rose-50 text-rose-800 px-3 py-3 hover:bg-rose-100">
            Browse centres
          </Link>
        )}
      </div>
    </div>
  );
}
