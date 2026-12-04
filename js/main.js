function ladeanzeigeStarten() {
    const anzeige = document.querySelector(".ladeanzeige");

    if (!anzeige) {
        return;
    }

    if (document.readyState === "complete") {
        anzeige.remove();
        return;
    }

    const feld = anzeige.querySelector(".ladeanzeige__feld");

    // Der Browser nennt keinen Gesamtumfang in Bytes; darum zählen wir sofort geladene Bilder.
    const bilder = [...document.images].filter((bild) => bild.loading !== "lazy");
    let geladeneBilder = 0;
    let seiteGeladen = false;
    let anzeigeSichtbar = false;
    let angezeigterProzentwert = 0;
    let zielProzentwert = 0;
    let letzterSchritt = 0;
    let animationsRahmen = null;
    let einblendTimer;

    function fortschrittAnzeigen() {
        zielProzentwert = bilder.length
            ? Math.min(99, Math.floor((geladeneBilder / bilder.length) * 99))
            : 0;

        animationsStarten();
    }

    function fortschrittAnimieren(zeit) {
        animationsRahmen = null;

        if (zeit - letzterSchritt >= 80 && angezeigterProzentwert < zielProzentwert) {
            const abstand = zielProzentwert - angezeigterProzentwert;
            // Teile grosse Sprünge auf, damit die Zahl sichtbar, aber zügig ansteigt.
            const schritt = Math.max(1, Math.ceil(abstand / 4));
            angezeigterProzentwert = Math.min(zielProzentwert, angezeigterProzentwert + schritt);
            feld.textContent = `${angezeigterProzentwert}%`;
            feld.setAttribute("aria-valuenow", String(angezeigterProzentwert));
            letzterSchritt = zeit;
        }

        if (angezeigterProzentwert < zielProzentwert) {
            animationsRahmen = window.requestAnimationFrame(fortschrittAnimieren);
            return;
        }

        if (seiteGeladen && angezeigterProzentwert === 100) {
            window.setTimeout(() => anzeige.remove(), 150);
        }
    }

    function animationsStarten() {
        if (anzeigeSichtbar && animationsRahmen === null) {
            animationsRahmen = window.requestAnimationFrame(fortschrittAnimieren);
        }
    }

    function ladeanzeigeBeenden() {
        if (seiteGeladen) {
            return;
        }

        seiteGeladen = true;
        window.clearTimeout(einblendTimer);

        if (!anzeigeSichtbar) {
            anzeige.remove();
            return;
        }

        zielProzentwert = 100;
        animationsStarten();
    }

    function bildAbgeschlossen() {
        geladeneBilder += 1;
        fortschrittAnzeigen();
    }

    bilder.forEach((bild) => {
        if (bild.complete) {
            geladeneBilder += 1;
            return;
        }

        bild.addEventListener("load", bildAbgeschlossen, { once: true });
        bild.addEventListener("error", bildAbgeschlossen, { once: true });
    });

    fortschrittAnzeigen();
    einblendTimer = window.setTimeout(() => {
        if (seiteGeladen) {
            return;
        }

        anzeigeSichtbar = true;
        letzterSchritt = window.performance.now();
        anzeige.classList.add("ladeanzeige--sichtbar");
        animationsStarten();
    }, 350);

    window.addEventListener("load", () => {
        document.fonts.ready.then(ladeanzeigeBeenden);
    }, { once: true });
}

ladeanzeigeStarten();

// Safari startet stumme Videos erst, wenn sie sichtbar sind; darum lösen wir den Start dort nochmals aus.
document.querySelectorAll("video[autoplay]").forEach((video) => {
    // Die Eigenschaften sind zusätzlich zum HTML-Attribut gesetzt, bevor play() aufgerufen wird.
    video.muted = true;
    video.defaultMuted = true;
    video.autoplay = true;
    video.playsInline = true;
    video.loop = true;
    video.controls = false;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");

    function videoStarten() {
        if (video.paused) {
            const startVersprechen = video.play();

            // Safari kann Autoplay in den Website-Einstellungen blockieren.
            if (startVersprechen) {
                startVersprechen.catch(() => {});
            }
        }
    }

    // Safari kann den ersten Start versuchen, bevor die Videodaten bereit sind.
    videoStarten();
    video.addEventListener("loadedmetadata", videoStarten, { once: true });
    video.addEventListener("loadeddata", videoStarten, { once: true });
    video.addEventListener("canplay", videoStarten, { once: true });

    if ("IntersectionObserver" in window) {
        const sichtbarkeitBeobachten = new IntersectionObserver((eintraege, beobachter) => {
            eintraege.forEach((eintrag) => {
                if (eintrag.isIntersecting) {
                    videoStarten();
                }
            });
        });

        sichtbarkeitBeobachten.observe(video);
    } else {
        videoStarten();
    }

    // Beim Zurückwechseln in Safari wird ein pausiertes Video erneut gestartet.
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) {
            videoStarten();
        }
    });
});

// Das Titelfeld folgt dem Mauszeiger und zeigt den Titel des Projektlinks.
const titelFeld = document.querySelector(".projekt-raster__titel");
const projektFelder = document.querySelectorAll(".projekt-raster__feld[data-titel]");
const projektRaster = document.querySelector(".projekt-raster");
const projektCursor = document.querySelector(".projekt-raster__cursor");
const hintergrundwahl = document.querySelector(".hintergrundwahl__farbe");

if (hintergrundwahl) {
    // Die Auswahl bleibt beim nächsten Besuch der Startseite erhalten.
    try {
        const gespeicherteFarbe = localStorage.getItem("portfolio-hintergrundfarbe");
        if (gespeicherteFarbe && /^#[0-9a-f]{6}$/i.test(gespeicherteFarbe)) {
            hintergrundwahl.value = gespeicherteFarbe;
            document.documentElement.style.setProperty("--farbe-hintergrund", gespeicherteFarbe);
        }
    } catch (fehler) {
        // Der Farbwähler funktioniert auch, wenn der Browser keinen Speicher zulässt.
    }

    hintergrundwahl.addEventListener("input", () => {
        document.documentElement.style.setProperty("--farbe-hintergrund", hintergrundwahl.value);
        try {
            localStorage.setItem("portfolio-hintergrundfarbe", hintergrundwahl.value);
        } catch (fehler) {
            // Die Farbe gilt mindestens bis zum Verlassen dieser Seite.
        }
    });
}

function titelAnzeigen(feld, x, y) {
    titelFeld.textContent = feld.dataset.titel;
    titelFeld.classList.add("projekt-raster__titel--sichtbar");

    // Das Feld bleibt innerhalb des sichtbaren Browserfensters.
    const abstand = 44;
    const feldMasse = titelFeld.getBoundingClientRect();
    const maxX = window.innerWidth - feldMasse.width - 8;
    const maxY = window.innerHeight - feldMasse.height - 8;
    let links = x + abstand;
    let oben = y + abstand;

    if (links > maxX) {
        links = x - feldMasse.width - abstand;
    }

    if (oben > maxY) {
        oben = y - feldMasse.height - abstand;
    }

    titelFeld.style.left = `${Math.max(8, links)}px`;
    titelFeld.style.top = `${Math.max(8, oben)}px`;
}

function titelVerbergen() {
    titelFeld.classList.remove("projekt-raster__titel--sichtbar");
}

if (titelFeld) {
    projektFelder.forEach((feld) => {
        feld.addEventListener("pointerenter", (ereignis) => {
            if (ereignis.pointerType === "mouse") {
                titelAnzeigen(feld, ereignis.clientX, ereignis.clientY);
            }
        });

        feld.addEventListener("pointermove", (ereignis) => {
            if (ereignis.pointerType === "mouse") {
                titelAnzeigen(feld, ereignis.clientX, ereignis.clientY);
            }
        });

        feld.addEventListener("pointerleave", titelVerbergen);

        // Bei Tastaturbedienung erscheint der Titel neben dem fokussierten Feld.
        feld.addEventListener("focus", () => {
            const position = feld.getBoundingClientRect();
            titelAnzeigen(feld, position.right, position.top);
        });

        feld.addEventListener("blur", titelVerbergen);
    });
}

if (projektRaster && projektCursor) {
    // JavaScript führt den Kreis mit, weil CSS die Mausposition nicht auslesen kann.
    function cursorPositionAktualisieren(ereignis) {
        if (ereignis.pointerType !== "mouse") {
            return;
        }

        projektCursor.style.left = `${ereignis.clientX}px`;
        projektCursor.style.top = `${ereignis.clientY}px`;
    }

    projektRaster.addEventListener("pointerenter", (ereignis) => {
        if (ereignis.pointerType !== "mouse") {
            return;
        }

        cursorPositionAktualisieren(ereignis);
        projektCursor.classList.add("projekt-raster__cursor--sichtbar");
    });

    projektRaster.addEventListener("pointermove", cursorPositionAktualisieren);
    projektRaster.addEventListener("pointerleave", () => {
        projektCursor.classList.remove(
            "projekt-raster__cursor--sichtbar",
            "projekt-raster__cursor--gross"
        );
    });

    projektFelder.forEach((feld) => {
        feld.addEventListener("pointerenter", (ereignis) => {
            if (ereignis.pointerType === "mouse") {
                projektCursor.classList.add("projekt-raster__cursor--gross");
            }
        });

        feld.addEventListener("pointerleave", () => {
            projektCursor.classList.remove("projekt-raster__cursor--gross");
        });
    });
}

const galerieKategorien = document.querySelector(".projektseite__kategorien--galerie");

if (galerieKategorien) {
    const galerieZeilen = document.querySelectorAll(".projektseite__galerie--reihen [data-kategorie]");
    const kategorien = galerieKategorien.querySelectorAll(".projektseite__kategorie[data-kategorie]");

    function kategorieAktivSetzen(schluessel) {
        kategorien.forEach((kategorie) => {
            const istAktiv = kategorie.dataset.kategorie === schluessel;
            kategorie.classList.toggle("projektseite__kategorie--aktiv", istAktiv);

            if (istAktiv) {
                kategorie.setAttribute("aria-current", "true");
            } else {
                kategorie.removeAttribute("aria-current");
            }
        });
    }

    function galerieKategorieAktualisieren() {
        const fenstermitte = window.innerHeight / 2;
        let aktuelleZeile = null;

        galerieZeilen.forEach((zeile) => {
            const position = zeile.getBoundingClientRect();

            if (!aktuelleZeile && position.top <= fenstermitte && position.bottom >= fenstermitte) {
                aktuelleZeile = zeile;
            }
        });

        if (!aktuelleZeile) {
            return;
        }

        kategorieAktivSetzen(aktuelleZeile.dataset.kategorie);
    }

    function sprungkategorieAktivieren() {
        const schluessel = window.location.hash.slice(1);
        const passtZurKategorie = [...kategorien].some((kategorie) => kategorie.dataset.kategorie === schluessel);

        if (passtZurKategorie) {
            kategorieAktivSetzen(schluessel);
        } else {
            galerieKategorieAktualisieren();
        }
    }

    kategorien.forEach((kategorie) => {
        kategorie.addEventListener("click", () => {
            kategorieAktivSetzen(kategorie.dataset.kategorie);
        });
    });

    window.addEventListener("scroll", galerieKategorieAktualisieren, { passive: true });
    window.addEventListener("resize", galerieKategorieAktualisieren);
    window.addEventListener("hashchange", sprungkategorieAktivieren);

    if (window.location.hash) {
        sprungkategorieAktivieren();
    } else {
        galerieKategorieAktualisieren();
    }
}

