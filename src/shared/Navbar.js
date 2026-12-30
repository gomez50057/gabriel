"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import ThemeSwitch from "@/shared/ThemeSwitch";
import PageShare from "@/shared/PageShare";
import styles from "@/styles/shared/Navbar.module.css";
import { NAVBAR_LINKS as LINKS } from "@/config/navigation";

const flattenLinks = (links) =>
  links.flatMap((l) => (l.children ? l.children : [l]));

const getHashId = (href) => {
  if (!href) return null;
  const idx = href.indexOf("#");
  if (idx === -1) return null;
  const id = href.slice(idx + 1);
  return id || null;
};

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  const lastScrollY = useRef(0);

  // Activar link según sección visible (para anclas tipo /#sobremi)
  useEffect(() => {
    const all = flattenLinks(LINKS);
    const ids = all.map((l) => getHashId(l.href)).filter(Boolean);
    const sections = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!sections.length) return;

    const visibleSections = new Map();
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visibleSections.set(entry.target.id, {
              id: entry.target.id,
              ratio: entry.intersectionRatio,
              top: entry.boundingClientRect.top,
            });
          } else {
            visibleSections.delete(entry.target.id);
          }
        });

        const visible = Array.from(visibleSections.values()).sort((a, b) => {
          if (b.ratio !== a.ratio) return b.ratio - a.ratio;
          return Math.abs(a.top) - Math.abs(b.top);
        });

        setActive(visible[0] ? `#${visible[0].id}` : null);
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: [0.1, 0.25, 0.5, 0.75] }
    );

    sections.forEach((s) => obs.observe(s));
    return () => {
      visibleSections.clear();
      obs.disconnect();
    };
  }, []);

  // Ocultar al bajar y mostrar al subir desde cualquier posición de la página.
  useEffect(() => {
    const onScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollDelta = currentScrollY - lastScrollY.current;

      setScrolled(currentScrollY > 8);

      if (currentScrollY <= 8) {
        setHidden(false);
      } else if (scrollDelta > 6) {
        setHidden(true);
      } else if (scrollDelta < -6) {
        setHidden(false);
      }

      lastScrollY.current = currentScrollY;
    };

    lastScrollY.current = window.scrollY;
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Bloquear scroll del body cuando el menú móvil está abierto
  useEffect(() => {
    const prev = document.documentElement.style.overflow;
    if (open) document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [open]);

  // Cerrar con Esc
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isActive = (href) => {
    const id = getHashId(href);
    return id ? active === `#${id}` : false;
  };

  return (
    <>
      <header
        className={`${styles.header} ${styles.glass} ${scrolled ? styles.scrolled : ""
          } ${hidden && !open ? styles.hidden : ""
          }`}
      >
        <div className={styles.inner}>
        <Link href="/" aria-label="Ir al inicio" className={styles.logoLink}>
          <Image src="/img/logo.svg" alt="Gabriel Gómez" width={44} height={44} className={styles.logo} />
        </Link>

        <nav className={styles.navDesktop} aria-label="Principal">
          <ul className={styles.links}>
            {LINKS.map((link) => {
              if (link.children?.length) {
                return (
                  <li key={link.label} className={styles.dropdown}>
                    <button
                      type="button"
                      className={styles.dropdownTrigger}
                      aria-haspopup="true"
                      aria-expanded="false"
                    >
                      <span className={styles.linkInner}>
                        {link.label}
                        <span className={styles.dropdownCaret} />
                      </span>
                    </button>

                    <div className={styles.dropdownMenuDesktop}>
                      {link.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          prefetch={false}
                          className={styles.dropdownLink}
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  </li>
                );
              }

              // Item normal
              const href = link.href;
              const label = link.label;

              return (
                <li key={href}>
                  {href.startsWith("/") ? (
                    <Link href={href} prefetch={false} className={styles.link}>
                      <span
                        className={`${styles.linkInner} ${isActive(href) ? styles.active : ""
                          }`}
                      >
                        {label}
                      </span>
                    </Link>
                  ) : (
                    <a href={href} className={styles.link}>
                      <span
                        className={`${styles.linkInner} ${isActive(href) ? styles.active : ""
                          }`}
                      >
                        {label}
                      </span>
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={styles.right}>
          <div className={styles.redes}>
            <a
              href="https://www.linkedin.com/in/gomez50057/"
              aria-label="LinkedIn"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Image
                src="/img/icons/linkedin.svg"
                alt=""
                width="22"
                height="22"
                className={styles.socialIcon}
              />
            </a>

            <a
              href="https://github.com/gomez50057"
              aria-label="GitHub"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Image
                src="/img/icons/github.svg"
                alt=""
                width="22"
                height="22"
                className={styles.socialIcon}
              />
            </a>
          </div>

          <PageShare />
          <ThemeSwitch className={styles.switch} />

          <button
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            className={`${styles.burger} ${open ? styles.burgerOpen : ""}`}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
        </div>
      </header>

      {/* Overlay móvil */}
      <div
        id="mobile-nav"
        className={`${styles.overlay} ${open ? styles.overlayOpen : ""}`}
        style={{
          backdropFilter: "blur(28px) saturate(115%)",
          WebkitBackdropFilter: "blur(28px) saturate(115%)",
        }}
        onClick={() => setOpen(false)}
        aria-hidden={!open}
        inert={!open}
      >
        <nav
          className={styles.menu}
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.stopPropagation()}
        >
          <ul className={styles.menuList} onClick={() => setOpen(false)}>
            {LINKS.map((link) => {
              if (link.children?.length) {
                return (
                  <li key={link.label}>
                    <span className={styles.menuGroupLabel}>{link.label}</span>
                    <ul className={styles.menuSubList}>
                      {link.children.map((child) => (
                        <li key={child.href}>
                          <Link href={child.href} prefetch={false} className={styles.menuLink}>
                            {child.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </li>
                );
              }

              const href = link.href;
              const label = link.label;

              return (
                <li key={href}>
                  {href.startsWith("/") ? (
                    <Link href={href} prefetch={false} className={styles.menuLink}>
                      {label}
                    </Link>
                  ) : (
                    <a href={href} className={styles.menuLink}>
                      {label}
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </>
  );
}
