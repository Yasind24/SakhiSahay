import { useText } from "@/components/AccessBar";
import { Link } from "wouter";
import { lazy, Suspense, useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Map,
  Phone,
  Users,
  Landmark,
} from "lucide-react";
import illustration from "@/support.webp";
import { topics, type NeedId } from "@/lib/help-topics";
import { type OscStatsResponse } from "@/lib/local-api";
import NearestCentre from "@/components/NearestCentre";
const PreviewMap = lazy(() => import("@/components/PreviewMap"));

export default function Home({ onTopic }: { onTopic: (id: NeedId) => void }) {
  const t = useText();
  const preview = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const { data: stats } = useQuery<OscStatsResponse>({
    queryKey: ["osc-stats"],
    queryFn: async () => (await import("@/lib/local-api")).getOscStats(),
    enabled: visible,
  });

  useEffect(() => {
    if (!preview.current || !window.IntersectionObserver) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setVisible(true);
        observer.disconnect();
      }
    });
    observer.observe(preview.current);
    return () => observer.disconnect();
  }, []);

  return (
    <main className="home">
      <section className="welcome">
        <div className="site-width welcome-inner">
          <img
            className="welcome-art"
            src={illustration}
            alt=""
            width="1250"
            height="833"
            fetchPriority="high"
          />
          <div className="welcome-copy">
            <a href="tel:181" className="hotline-note">
              <Phone size={15} />
              181 {t("free")}
            </a>
            <h1>
              {t("brand")}
              <span>{t("nearYou")}</span>
            </h1>
            <p>{t("intro")}</p>
            <NearestCentre hero />
          </div>
        </div>
      </section>

      <section className="site-width support-section">
        <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
          <h2>{t("helpHeading")}</h2>
          <Link href="/help-finder" className="action-text">
            {t("openGuide")}
            <ArrowRight size={18} />
          </Link>
        </div>
        <div className="topic-grid">
          {topics.map(({ id, icon: Icon }) => (
            <Link
              key={id}
              href="/help-finder"
              className="topic"
              onClick={() => onTopic(id)}
            >
              <span className="topic-icon">
                <Icon size={23} strokeWidth={1.8} />
              </span>
              <span>{t(id)}</span>
              <ArrowUpRight className="topic-arrow" size={17} />
            </Link>
          ))}
        </div>
      </section>

      <section className="site-width map-intro">
        <div>
          <h2>{t("directory")}</h2>
          <div className="my-6 grid gap-3">
            {[
              { value: stats?.totalOscs, label: t("centres"), icon: MapPin },
              { value: stats?.totalStates, label: t("states"), icon: Landmark },
              {
                value: stats?.totalDistricts,
                label: t("districts"),
                icon: Users,
              },
            ].map(({ value, label, icon: Icon }) => (
              <div
                key={label}
                className="flex gap-3 items-center text-stone-700"
              >
                <Icon size={18} className="text-rose-700" />
                <strong>{value ?? "—"}</strong>
                {label}
              </div>
            ))}
          </div>
          <p className="text-sm leading-relaxed text-stone-600 mb-5">
            {t("approximate")}
          </p>
          <div className="flex items-center gap-5 flex-wrap">
            <Link href="/map" className="primary-action">
              <Map size={19} />
              {t("fullscreen")}
            </Link>
            <Link href="/states" className="action-text">
              {t("byState")}
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
        <div
          ref={preview}
          className="relative rounded-2xl overflow-hidden bg-rose-50 h-80 sm:h-96"
        >
          {visible && (
            <Suspense fallback={null}>
              <PreviewMap />
            </Suspense>
          )}
        </div>
      </section>

      <footer className="bg-[#40172d] text-white py-10">
        <div className="site-width flex justify-between flex-wrap gap-6">
          <div>
            <strong className="text-xl">SakhiSahay</strong>
            <p lang="en" className="mt-2 text-sm text-rose-100 max-w-lg">
              An independent directory using data from India’s Ministry of Women
              and Child Development.
            </p>
          </div>
          <div className="flex flex-wrap gap-5 items-center text-sm font-semibold">
            <a href="tel:181" className="action-text">
              <Phone size={16} />
              {t("call181")}
            </a>
            <a href="tel:112">{t("call").replace("{number}", "112")}</a>
            <a href="tel:1091">{t("call").replace("{number}", "1091")}</a>
          </div>
        </div>
      </footer>
    </main>
  );
}
