import { useEffect, useState } from "react";
import { Heart, Menu, Phone, X } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useText } from "./AccessBar";

export default function SiteNav() {
  const t = useText();
  const [path] = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setOpen(false);
  }, [path]);
  const links = [
    ["/centres", t("find")],
    ["/states", t("byState")],
    ["/map", t("exploreMap")],
    ["/help-finder", t("guideShort")],
  ];
  return (
    <nav className="site-nav">
      <div className="site-width flex items-center justify-between gap-3">
        <Link href="/" className="wordmark" onClick={() => setOpen(false)}>
          <Heart size={25} fill="currentColor" strokeWidth={1.6} />
          <span>
            Sakhi<span>Sahay</span>
          </span>
        </Link>
        <div
          id="site-links"
          className={open ? "nav-links expanded" : "nav-links"}
        >
          {links.map(([href, label]) =>
            path === href ? (
              <a key={href} href={href} aria-current="page">
                {label}
              </a>
            ) : (
              <Link
                key={href}
                href={href}
                aria-current={path === href ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                {label}
              </Link>
            ),
          )}
        </div>
        <div className="flex items-center gap-2">
          <a className="call-link" href="tel:181" aria-label={t("call181")}>
            <Phone size={17} />
            181
          </a>
          <button
            className="menu-button"
            aria-label={t("menu")}
            aria-expanded={open}
            aria-controls="site-links"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && (
        <button
          aria-label={t("closeMenu")}
          className="menu-shade"
          onClick={() => setOpen(false)}
        />
      )}
    </nav>
  );
}
