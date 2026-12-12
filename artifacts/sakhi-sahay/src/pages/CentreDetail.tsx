import ReportCentre from "@/components/ReportCentre";
import { useText } from "@/components/AccessBar";
import { Link } from "wouter";
import { ArrowLeft, MapPin, Mail, Phone, User, Heart, ExternalLink, Copy, Check } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { getOscById, type OscWithCoords } from "@/lib/local-api";
import { googleMapsDirectionsUrl, googleMapsSearchUrl } from "@/lib/geo";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface Props {
  params: { id: string };
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  return (
    <button onClick={copy} className="p-1.5 rounded-lg text-rose-400 hover:text-rose-700 hover:bg-rose-50 transition-colors">
      {copied ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
}

export default function CentreDetail({ params }: Props) {
  const t = useText();
  const { data: osc, isLoading, error } = useQuery<OscWithCoords>({
    queryKey: ["osc", params.id],
    queryFn: () => {
      const osc = getOscById(Number(params.id));
      if (!osc) throw new Error("Not found");
      return osc;
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[hsl(350,100%,98%)] flex items-center justify-center">
        <div className="text-rose-400 animate-pulse">Loading...</div>
      </div>
    );
  }

  if (error || !osc) {
    return (
      <div className="min-h-screen bg-[hsl(350,100%,98%)] flex flex-col items-center justify-center gap-4">
        <div className="text-rose-800 font-semibold">Centre not found</div>
        <Link href={`${BASE}/centres`} className="text-rose-600 hover:underline text-sm">← Back to search</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[hsl(350,100%,98%)]">
      {/* Navbar */}
      <nav className="sticky top-11 z-50 bg-white/95 backdrop-blur border-b border-rose-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-14">
          <Link href={`${BASE}/`} className="flex items-center gap-2 font-bold text-rose-700 text-lg">
            <Heart className="w-5 h-5 text-rose-600 fill-rose-600" />
            SakhiSahay
          </Link>
          <a href="tel:181" className="flex items-center gap-1.5 bg-rose-600 text-white text-sm font-bold px-4 py-2 rounded-full hover:bg-rose-700 transition-colors shadow-sm">
            <Phone className="w-3.5 h-3.5" />
            181
          </a>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href={`${BASE}/centres`} className="inline-flex items-center gap-1.5 text-rose-600 hover:text-rose-800 text-sm mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          {t("Back to Search", "खोज पर लौटें", "शोधावर परत जा")}
        </Link>

        {/* Header Card */}
        <div className="bg-gradient-to-br from-rose-600 to-red-500 rounded-2xl p-6 text-white mb-6 shadow-lg">
          <div className="flex items-start justify-between">
            <div>
              <span className="inline-block text-xs font-semibold bg-white/20 backdrop-blur px-3 py-1 rounded-full mb-3">
                {osc.state}
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold mb-1">
                {osc.district} District
              </h1>
              <p className="text-rose-100 text-sm">One Stop Centre (Sakhi Kendra) #{osc.id}</p>
            </div>
            <MapPin className="w-8 h-8 text-white/40 shrink-0 mt-1" />
          </div>
        </div>

        {/* Details */}
        <div className="bg-white rounded-2xl border border-rose-100 shadow-sm divide-y divide-rose-50 mb-6">
          {osc.name && (
            <div className="p-5 flex items-start gap-4">
              <div className="w-9 h-9 bg-rose-100 rounded-xl flex items-center justify-center shrink-0">
                <User className="w-4 h-4 text-rose-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-rose-400 uppercase tracking-wide mb-1">{t("Centre Administrator", "केंद्र प्रशासक", "केंद्र प्रशासक")}</div>
                <div className="text-rose-900 font-semibold">{osc.name}</div>
              </div>
            </div>
          )}

          {osc.address && (
            <div className="p-5 flex items-start gap-4">
              <div className="w-9 h-9 bg-rose-100 rounded-xl flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4 text-rose-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-rose-400 uppercase tracking-wide mb-1">{t("Address", "पता", "पत्ता")}</div>
                <div className="text-rose-900 leading-relaxed text-sm">{osc.address}</div>
                {osc.lat === null || osc.lon === null ? (
                  <p className="mt-2 text-sm text-rose-800">
                    {t("Location unconfirmed. Check the address before travelling.", "स्थान की पुष्टि नहीं हुई है। जाने से पहले पता जाँचें।", "स्थानाची खात्री झालेली नाही. जाण्यापूर्वी पत्ता तपासा.")}
                  </p>
                ) : (
                  <a
                  href={googleMapsDirectionsUrl({ lat: osc.lat, lon: osc.lon })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 mt-2 text-xs text-rose-500 hover:text-rose-700 transition-colors"
                >
                  <ExternalLink className="w-3 h-3" />
                  {t("Open Google Maps directions", "Google Maps में रास्ता देखें", "Google Maps मध्ये मार्ग पाहा")}
                  </a>
                )}
                {osc.lat !== null && osc.lon !== null && (
                  <a
                    href={googleMapsSearchUrl({ lat: osc.lat, lon: osc.lon })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 mt-2 ml-4 text-xs text-rose-500 hover:text-rose-700 transition-colors"
                  >
                    <MapPin className="w-3 h-3" />
                    {t("View pin", "स्थान देखें", "स्थान पाहा")}
                  </a>
                )}
              </div>
            </div>
          )}

          {osc.email && (
            <div className="p-5 flex items-start gap-4">
              <div className="w-9 h-9 bg-rose-100 rounded-xl flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4 text-rose-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-rose-400 uppercase tracking-wide mb-1">Email</div>
                <div className="flex items-center gap-2">
                  <a href={`mailto:${osc.email.toLowerCase()}`} className="text-rose-700 hover:text-rose-900 text-sm truncate transition-colors">
                    {osc.email.toLowerCase()}
                  </a>
                  <CopyButton text={osc.email.toLowerCase()} />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Helplines */}
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 mb-6">
          <h2 className="font-bold text-rose-800 mb-4 flex items-center gap-2">
            <Phone className="w-4 h-4" />
            {t("Emergency Helplines", "आपातकालीन हेल्पलाइन", "आपत्कालीन हेल्पलाइन")}
          </h2>
          <div className="grid grid-cols-3 gap-3">
            {[
              { num: "181", label: "Women Helpline" },
              { num: "112", label: "Emergency" },
              { num: "1091", label: "Women Safety" },
            ].map(h => (
              <a
                key={h.num}
                href={`tel:${h.num}`}
                className="bg-white rounded-xl p-3 text-center border border-rose-100 hover:border-rose-300 hover:shadow-md transition-all group"
              >
                <div className="text-xl font-black text-rose-700 group-hover:text-rose-800">{h.num}</div>
                <div className="text-xs text-rose-500 mt-0.5">{h.label}</div>
              </a>
            ))}
          </div>
        </div>

        <ReportCentre key={osc.id} id={osc.id} />
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href={`${BASE}/centres?state=${encodeURIComponent(osc.state)}`}
            className="flex-1 text-center bg-rose-600 text-white font-semibold py-3 rounded-xl hover:bg-rose-700 transition-colors text-sm"
          >
            More centres in {osc.state}
          </Link>
          <Link
            href={`${BASE}/centres`}
            className="flex-1 text-center bg-white text-rose-700 font-semibold py-3 rounded-xl border border-rose-200 hover:bg-rose-50 transition-colors text-sm"
          >
            {t("Search All Centres", "सभी केंद्र खोजें", "सर्व केंद्रे शोधा")}
          </Link>
        </div>
      </div>
    </div>
  );
}
