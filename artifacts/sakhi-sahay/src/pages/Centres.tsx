import { useText } from "@/components/AccessBar";
import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { Link, useLocation } from "wouter";
import { Search, MapPin, User, ArrowLeft, X, ChevronUp, Map as MapIcon, List, ChevronRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import CentreMap from "@/components/CentreMap";
import type L from "leaflet";

import { getDistricts, getOscs, getStates, getMapOscs, matchesSearch, type OscWithCoords, type OscsResponse, type StatesResponse, type MapResponse } from "@/lib/local-api";
import { distanceInKm, type Coordinates, googleMapsDirectionsUrl } from "@/lib/geo";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function Centres() {
  const t = useText();

  const [, navigate] = useLocation();
  const params = new URLSearchParams(
    typeof window !== "undefined" ? window.location.search : ""
  );

  const viewParam = params.get("view");
  const stateParam = params.get("state") || "";

  const [search, setSearch] = useState(params.get("q") || "");
  const [state, setState] = useState(stateParam);
  const [district, setDistrict] = useState(params.get("district") || "");
  const [page, setPage] = useState(1);
  const [debouncedSearch, setDebouncedSearch] = useState(search);

  const [activeTab, setActiveTab] = useState<"explorer" | "states">(
    viewParam === "states" ? "states" : "explorer"
  );
  const [mobileView, setMobileView] = useState<"list" | "map">(
    viewParam === "map" ? "map" : "list"
  );
  
  const [offline, setOffline] = useState(!navigator.onLine);
  useEffect(() => {
    function sync() {
      setOffline(!navigator.onLine);
      if (!navigator.onLine) setMobileView("list");
    }
    sync();
    window.addEventListener("offline", sync);
    window.addEventListener("online", sync);
    return () => {
      window.removeEventListener("offline", sync);
      window.removeEventListener("online", sync);
    };
  }, []);

  const [selectedOsc, setSelectedOsc] = useState<OscWithCoords | null>(null);

  const [area, setArea] = useState<L.LatLngBounds | null>(null);
  const [origin, setOrigin] = useState<Coordinates | null>(null);
  const [full, setFull] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const touchY = useRef(0);
  useEffect(() => { setExpanded(false); }, [selectedOsc]);
  useEffect(() => { setPage(1); }, [area]);
  useEffect(() => {
    if (offline) {
      setFull(false);
      setArea(null);
      setSelectedOsc(null);
    }
  }, [offline]);
  const listScrollRef = useRef<HTMLDivElement>(null);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
    setArea(null);
    setSelectedOsc(null);
  }, [debouncedSearch, state, district]);

  // Reset scroll of list when page changes
  useEffect(() => {
    if (listScrollRef.current) {
      listScrollRef.current.scrollTop = 0;
    }
  }, [page, debouncedSearch, state, district, area]);

  const queryParams = new URLSearchParams();
  if (debouncedSearch) queryParams.set("q", debouncedSearch);
  if (state) queryParams.set("state", state);
  if (district) queryParams.set("district", district);
  queryParams.set("page", String(page));
  queryParams.set("limit", "15");

  // Fetch paginated centers
  const { data: directoryData, isLoading: isLoadingList } = useQuery<OscsResponse>({
    queryKey: ["oscs", queryParams.toString()],
    queryFn: () => getOscs({ q: debouncedSearch, state, district, page, limit: 15 }),
  });

  // Fetch states and counts
  const { data: statesData } = useQuery<StatesResponse>({
    queryKey: ["states"],
    queryFn: getStates,
  });

  // Fetch districts for selected state
  const { data: districtsData } = useQuery({
    queryKey: ["districts", state],
    queryFn: () => getDistricts(state),
    enabled: !!state,
  });

  // Fetch all coordinates for map based on selected state
  const { data: mapData, isLoading: isLoadingMap } = useQuery<MapResponse>({
    queryKey: ["oscs-map-explore", state],
    queryFn: () => getMapOscs(state),
  });

  // Filter map data locally by search & district
  const filteredMapOscs = useMemo(() => {
    if (!mapData?.data) return [];
    let items = mapData.data;
    if (district) {
      items = items.filter(osc => osc.district.toLowerCase() === district.toLowerCase());
    }
    if (debouncedSearch) {
      items = items.filter(osc => matchesSearch(osc, debouncedSearch));
    }
    return area ? items.filter(o => area.contains([o.lat, o.lon])) : items;
  }, [mapData, district, debouncedSearch, area]);

  const listData = area ? {
    data: filteredMapOscs.slice((page - 1) * 15, page * 15),
    total: filteredMapOscs.length,
    totalPages: Math.ceil(filteredMapOscs.length / 15),
  } : directoryData;
  function distance(osc: OscWithCoords) {
    if (!origin || osc.lat === null || osc.lon === null) return null;
    return <span className="text-xs font-semibold text-rose-800">{t("distance")} · {distanceInKm(origin, {lat:osc.lat,lon:osc.lon}).toFixed(1)} km</span>;
  }

  const clearFilters = useCallback(() => {
    setArea(null);
    setSearch("");
    setState("");
    setDistrict("");
    setSelectedOsc(null);
  }, []);

  const selectStateFromGrid = (stateName: string) => {
    clearFilters();
    setMobileView("list");
    setState(stateName);
    setDistrict("");
    setActiveTab("explorer");
  };

  const hasFilters = search || state || district || !!area;

  return (
    <div className="directory bg-[#fdf8f6] flex flex-col h-[calc(100dvh-var(--header))] overflow-hidden">


      {/* Explorer Subheader */}
      {!full && <div className="border-b border-rose-100 bg-white px-4 sm:px-6 lg:px-8 py-2 sm:py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2 shadow-sm shrink-0 z-10">
        <div className="flex items-center justify-between w-full sm:w-auto">
          <div className="flex items-center gap-3">
            <Link href={`${BASE}/`} aria-label={t("goBack")} className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-rose-100 text-rose-600 hover:bg-rose-50 transition-all shrink-0">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="page-heading text-lg sm:text-2xl font-bold text-rose-950 leading-tight">{t("directory")}</h1>
              <p className="text-rose-700 text-xs mt-1 font-medium">
                {activeTab === "states"
                  ? `${statesData?.states.length || 0} · ${t("byState")}`
                  : `${listData?.total ?? 0} ${t("listed")} · ${filteredMapOscs.length} ${t("mapped")}`
                }
              </p>
            </div>
          </div>
          {!offline && activeTab === "explorer" && (
            <button
              onClick={() => { setSelectedOsc(null); setMobileView(v => v === "list" ? "map" : "list"); }}
              className="lg:hidden ml-2 bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold px-3 py-2.5 rounded-xl flex items-center gap-2"
            >
              {mobileView === "list" ? <MapIcon size={17} className="shrink-0" /> : <List size={17} className="shrink-0" />}
              {mobileView === "list" ? t("showMap") : t("showList")}
            </button>
          )}
        </div>

        {/* Tab Toggle */}
        <div className="bg-rose-50 p-0.5 rounded-xl flex items-center border border-rose-100/50 w-full sm:w-auto justify-center">
          <button
            aria-pressed={activeTab === "explorer"} onClick={() => { setActiveTab("explorer"); setSelectedOsc(null); }}
            className={`flex-1 sm:flex-initial text-center px-4 py-2 rounded-lg text-sm font-bold transition-all ${
              activeTab === "explorer"
                ? "bg-white text-rose-700 shadow-sm"
                : "text-rose-600 hover:text-rose-800"
            }`}
          >
            {t("explore")}
          </button>
          <button
            aria-pressed={activeTab === "states"} onClick={() => {setArea(null); setSelectedOsc(null); setActiveTab("states");}}
            className={`flex-1 sm:flex-initial text-center px-4 py-2 rounded-lg text-sm font-bold transition-all ${
              activeTab === "states"
                ? "bg-white text-rose-700 shadow-sm"
                : "text-rose-600 hover:text-rose-800"
            }`}
          >
            {t("byState")}
          </button>
        </div>
      </div>}

      {/* Content Container */}
      <div className="flex-1 overflow-hidden relative">
        {activeTab === "states" ? (
          /* ==================== BY STATE VIEW ==================== */
          <div className="w-full h-full overflow-y-auto bg-[#fdf8f6] py-6 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
                {statesData?.states.map((s) => (
                  <button
                    key={s.state}
                    onClick={() => selectStateFromGrid(s.state)}
                    className="bg-white text-left rounded-2xl p-5 border border-rose-100 shadow-sm hover:shadow-md hover:border-rose-300 transition-all flex items-center justify-between group cursor-pointer"
                  >
                    <div>
                      <div className="font-semibold text-rose-900 group-hover:text-rose-700 transition-colors">{s.state}</div>
                      <div className="flex items-center gap-1 mt-1 text-xs text-rose-700 font-medium">
                        <MapPin className="w-3.5 h-3.5 text-rose-700" />
                        {s.count} {s.count === 1 && t("centres") === "centres" ? "centre" : t("centres")}
                      </div>
                    </div>
                    <div className="bg-rose-50 text-rose-700 font-bold text-sm w-9 h-9 rounded-xl flex items-center justify-center group-hover:bg-rose-100 transition-colors shrink-0">
                      {s.count}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* ==================== SPLIT EXPLORER VIEW ==================== */
          <div className={full ? "flex flex-col h-full" : "flex flex-col lg:grid lg:grid-cols-[45%_55%] xl:grid-cols-[40%_60%] lg:grid-rows-[auto_1fr] h-full"}>
              {/* Internal Filters Block */}
              {!full && <div className="p-2 lg:p-4 border-b border-rose-100 space-y-2 bg-white shrink-0">
                {/* Text Search input */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-rose-700" />
                  <input
                    type="search"
                    aria-label={t("search")}
                    placeholder={t("placeholder")}
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-rose-200 rounded-xl text-base focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100 bg-[hsl(350,100%,99%)] transition-all"
                  />
                </div>

                {/* Dropdowns */}
                <div className="grid grid-cols-2 gap-2">
                  <select
                    aria-label={t("state")}
                    value={state}
                    onChange={e => { setState(e.target.value); setDistrict(""); setSelectedOsc(null); }}
                    className={`border border-rose-200 rounded-xl px-2.5 py-2 text-sm text-rose-950 focus:outline-none focus:border-rose-500 bg-[hsl(350,100%,99%)] cursor-pointer ${
                      state ? "col-span-1" : "col-span-2"
                    }`}
                  >
                    <option value="">{t("states")}</option>
                    {statesData?.states.map(s => (
                      <option key={s.state} value={s.state}>{s.state}</option>
                    ))}
                  </select>

                  {state && (
                    <select
                      aria-label={t("district")}
                      value={district}
                      onChange={e => { setDistrict(e.target.value); setSelectedOsc(null); }}
                      className="col-span-1 border border-rose-200 rounded-xl px-2.5 py-2 text-sm text-rose-950 focus:outline-none focus:border-rose-500 bg-[hsl(350,100%,99%)] cursor-pointer"
                    >
                      <option value="">{t("districts")}</option>
                      {districtsData?.districts.map((d) => (
                        <option key={d.district} value={d.district}>{d.district}</option>
                      ))}
                    </select>
                  )}

                  {hasFilters && (
                    <button
                      onClick={clearFilters}
                      className="col-span-2 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-rose-600 border border-rose-200 rounded-xl hover:bg-rose-50 transition-colors w-full"
                    >
                      <X className="w-3.5 h-3.5" />
                      {t("reset")}
                    </button>
                  )}
                </div>
              </div>}
            <div className={full ? "hidden" : "min-h-0 flex-1 flex-col lg:col-start-1 lg:row-start-2 " + (mobileView === "map" ? "hidden lg:flex" : "flex")}>
              {/* Scrollable list of cards */}
              <div ref={listScrollRef} className="flex-1 overflow-y-auto p-4 pb-8 lg:pb-4 bg-[hsl(350,100%,99%)] space-y-3">
                {isLoadingList ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="bg-white rounded-2xl p-4 border border-rose-100 animate-pulse h-28" />
                  ))
                ) : listData?.data.length === 0 ? (
                  <div className="text-center py-14 text-rose-700">
                    <Search className="w-10 h-10 mx-auto mb-3 opacity-40" />
                    <p className="font-semibold text-sm">{t("noMatch")}</p>
                    <p className="text-xs mt-1">{t("retry")}</p>
                  </div>
                ) : (
                  <>
                    <div className="space-y-3">
                      {listData?.data.map((osc) => (
                        <button
                          key={osc.id}
                          onClick={() => {
                            if (offline || osc.lat === null || osc.lon === null) {
                              navigate(`/centres/${osc.id}`);
                              return;
                            }
                            setSelectedOsc(osc);
                            setMobileView("map");
                          }}
                          className="w-full text-left bg-white rounded-2xl p-4 border border-rose-100 shadow-sm hover:shadow-md hover:border-rose-300 transition-all group block relative"
                        >
                          <div className="flex items-start justify-between gap-2 mb-1.5">
                            <span className="inline-block text-xs font-bold bg-rose-50 text-rose-700 px-2 py-0.5 rounded-full">
                              {osc.state}
                            </span>
                            {distance(osc)}
                            <span className="text-xs text-stone-500 font-mono">#{osc.id}</span>
                          </div>

                          <h3 className="font-bold text-rose-950 text-base leading-tight mb-2 group-hover:text-rose-600 transition-colors flex items-center justify-between">
                            <span>{osc.district}</span>
                            <ChevronRight className="w-4 h-4 text-rose-600 group-hover:text-rose-600 shrink-0 transition-transform group-hover:translate-x-0.5" />
                          </h3>

                          {osc.name && (
                            <p className="text-sm text-stone-700 mb-1.5 flex items-center gap-1.5">
                              <User size={14} />
                              <span className="truncate">{osc.name}</span>
                            </p>
                          )}

                          {osc.address && (
                            <p className="text-sm text-stone-600 line-clamp-2 flex items-start gap-1.5">
                              <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-rose-600" />
                              <span className="leading-snug">{osc.address}</span>
                            </p>
                          )}
                        </button>
                      ))}
                    </div>

                    {/* Pagination */}
                    {listData && listData.totalPages > 1 && (
                      <div className="flex items-center justify-center gap-1.5 pt-4 pb-2 flex-wrap">
                        <button
                          onClick={() => setPage(p => Math.max(1, p - 1))}
                          disabled={page === 1}
                          className="px-2.5 py-1.5 rounded-lg border border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >
                          {t("prev")}
                        </button>
                        {Array.from({ length: Math.min(5, listData.totalPages) }, (_, i) => {
                          const p = page <= 3 ? i + 1 : page + i - 2;
                          if (p < 1 || p > listData.totalPages) return null;
                          return (
                            <button
                              key={p}
                              aria-current={p === page ? "page" : undefined}
                              onClick={() => setPage(p)}
                              className={`w-8 h-8 rounded-lg text-xs font-bold transition-colors ${
                                p === page
                                  ? "bg-rose-600 text-white"
                                  : "border border-rose-200 text-rose-700 hover:bg-rose-50"
                              }`}
                            >
                              {p}
                            </button>
                          );
                        })}
                        <button
                          onClick={() => setPage(p => Math.min(listData.totalPages, p + 1))}
                          disabled={page === listData.totalPages}
                          className="px-2.5 py-1.5 rounded-lg border border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >
                          {t("next")}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            <div className={"min-h-0 flex-1 flex-col lg:col-start-2 lg:row-span-2 lg:row-start-1 " + (full || mobileView === "map" ? "flex" : "hidden lg:flex")}>
              {offline ? <p className="p-6 text-rose-900">{t("offlineMap")}</p> :
                <CentreMap items={filteredMapOscs} selected={selectedOsc} select={setSelectedOsc}
                  area={area} setArea={setArea} setOrigin={setOrigin} full={full}
                  toggleFull={() => setFull(v => !v)} loading={isLoadingMap}/>}
              {selectedOsc && !offline && (
                <section aria-live="polite" className="bg-white border-t border-rose-100 p-3 lg:p-4 space-y-2 overflow-auto max-h-[60%] shrink-0 text-rose-950">
                  <div className="flex gap-2 items-center touch-pan-x"
                    onTouchStart={e => {touchY.current = e.touches[0].clientY;}}
                    onTouchEnd={e => {
                      const dy = e.changedTouches[0].clientY - touchY.current;
                      if (dy < -32) setExpanded(true);
                      if (dy > 32) expanded ? setExpanded(false) : setSelectedOsc(null);
                    }}>
                    <button className="flex flex-1 items-center gap-3 text-left min-w-0" aria-expanded={expanded} aria-label={t(expanded ? "collapseCard" : "expandCard")} onClick={()=>setExpanded(v=>!v)}>
                      <ChevronUp className={expanded ? "rotate-180" : ""}/>
                      <span className="min-w-0"><strong className="block">{selectedOsc.district} · {selectedOsc.state}</strong>{distance(selectedOsc)}</span>
                    </button>
                    <button aria-label={t("closeDetails")} onClick={()=>setSelectedOsc(null)} className="rounded-full p-3 bg-rose-50"><X size={18}/></button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm font-bold text-center">
                    <Link href={`${BASE}/centres/${selectedOsc.id}`} className="p-3 rounded-xl border border-rose-200">{t("details")}</Link>
                    {selectedOsc.lat !== null && selectedOsc.lon !== null && <a href={googleMapsDirectionsUrl({lat:selectedOsc.lat,lon:selectedOsc.lon})} target="_blank" rel="noopener noreferrer" className="p-3 rounded-xl bg-[#702341] text-white">{t("directions")}</a>}
                  </div>
                  <p className="text-xs text-rose-800">{t("approximate")}</p>
                  <p className={expanded ? "text-sm" : "text-sm line-clamp-2"}>{selectedOsc.address}</p>
                  {expanded && <div className="text-sm break-words">
                    {selectedOsc.name && <p>{t("admin")} · {selectedOsc.name}</p>}
                    {selectedOsc.email && <a className="underline" href={"mailto:"+selectedOsc.email}>{selectedOsc.email}</a>}
                  </div>}
                </section>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
