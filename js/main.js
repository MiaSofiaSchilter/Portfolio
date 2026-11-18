// Das Titelfeld folgt dem Mauszeiger und zeigt den Titel des Projektlinks.
const titelFeld = document.querySelector(".projekt-raster__titel");
const projektFelder = document.querySelectorAll(".projekt-raster__feld[data-titel]");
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
    const abstand = 14;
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

