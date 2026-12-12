import { useText } from "@/components/AccessBar";
import { useState } from "react";
import { Link } from "wouter";
import { ExternalLink, Loader2, Navigation } from "lucide-react";
import { closestCentre, googleMapsDirectionsUrl } from "@/lib/geo";

export default function NearestCentre() {
  const t = useText();
  const [finding, setFinding] = useState(false);
  const [error, setError] = useState("");
  const [nearest, setNearest] =
    useState<Awaited<ReturnType<typeof findClosest>>>();

  async function findClosest(lat: number, lon: number) {
    const { getMapOscs } = await import("@/lib/local-api");
    return closestCentre({ lat, lon }, getMapOscs().data);
  }

  function locate() {
    setNearest(undefined);
    setError("");
    if (!navigator.geolocation) {
      setError(
        t(
          "Location is unavailable on this device.",
          "इस डिवाइस पर लोकेशन उपलब्ध नहीं है।",
          "या उपकरणावर स्थान उपलब्ध नाही.",
        ),
      );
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
        else
          setError(
            t(
              "No mapped centres are available.",
              "कोई केंद्र नहीं मिला।",
              "केंद्र सापडले नाही.",
            ),
          );
      },
      (reason) => {
        setFinding(false);
        setError(
          reason.code === 1
            ? t(
                "Location access was denied.",
                "लोकेशन की अनुमति नहीं मिली।",
                "स्थान वापरण्याची परवानगी मिळाली नाही.",
              )
            : t(
                "We couldn’t get your location.",
                "आपकी लोकेशन नहीं मिली।",
                "तुमचे स्थान मिळाले नाही.",
              ),
        );
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 300000 },
    );
  }

  return (
    <div className="space-y-3">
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
              {t("Straight-line distance", "सीधी दूरी", "सरळ अंतर")} ·{" "}
              {nearest.distanceKm.toFixed(1)} km
            </p>
            <p>{nearest.address}</p>
            <p className="text-xs">
              {t(
                "Pins can be approximate. Check the address before travelling.",
                "नक्शे पर स्थान अनुमानित हो सकता है। जाने से पहले पता जाँचें।",
                "नकाशावरील स्थान अंदाजे असू शकते. जाण्यापूर्वी पत्ता तपासा.",
              )}
            </p>
          </div>
        ) : (
          error ||
          (finding
            ? t(
                "Finding the closest mapped centre…",
                "नज़दीकी केंद्र खोज रहे हैं…",
                "जवळचे केंद्र शोधत आहोत…",
              )
            : t(
                "Your browser compares distances on this device. Only the destination is included in the Google Maps link.",
                "दूरी की गणना इसी डिवाइस पर होती है। Google Maps के लिंक में सिर्फ़ केंद्र का स्थान होता है।",
                "याच उपकरणावर अंतर मोजले जाते. Google Maps च्या लिंकमध्ये फक्त केंद्राचे स्थान असते.",
              ))
        )}
      </div>
      <div className="grid sm:grid-cols-2 gap-2 text-sm font-bold text-center">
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
          {finding
            ? t("Locating…", "खोज रहे हैं…", "शोधत आहोत…")
            : t("Use my location", "मेरी लोकेशन लें", "माझे स्थान वापरा")}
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
          <Link
            href="/centres"
            className="rounded-xl bg-rose-50 text-rose-800 px-3 py-3 hover:bg-rose-100"
          >
            {t("Browse centres", "केंद्र देखें", "केंद्रे पाहा")}
          </Link>
        )}
      </div>
    </div>
  );
}
