document.addEventListener("DOMContentLoaded", () => {

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const toggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");
  if (toggle && navLinks) {
    toggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Kamerablitz beim Klick auf den roten Auslöser
  const boothBtn = document.querySelector(".booth-btn");
  const boothScreen = document.querySelector(".booth-screen");
  if (boothBtn && boothScreen) {
    const flash = document.createElement("div");
    flash.className = "flash-overlay";
    document.body.appendChild(flash);
    let resetTimer;
    boothBtn.addEventListener("click", () => {
      flash.classList.remove("on");
      void flash.offsetWidth; // Animation neu starten
      flash.classList.add("on");
      boothScreen.textContent = "KLICK!";
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => { boothScreen.textContent = "SMILE!"; }, 900);
    });
  }

  // Paket-Buttons füllen das Formular vor
  document.querySelectorAll("[data-paket]").forEach(btn => {
    btn.addEventListener("click", () => {
      const select = document.getElementById("paket");
      if (select) select.value = btn.dataset.paket;
    });
  });

  // Wunschdatum: frühestens morgen
  const datum = document.getElementById("datum");
  if (datum) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    datum.min = tomorrow.toISOString().split("T")[0];
  }

  // Verfügbarkeitskalender: grün = frei, orange = ausgebucht (Demo-Daten)
  initAvailabilityCalendar();
});

function initAvailabilityCalendar() {
  const datum = document.getElementById("datum");
  const grid = document.getElementById("calGrid");
  const monthLabel = document.getElementById("calMonthLabel");
  const prevBtn = document.getElementById("calPrev");
  const nextBtn = document.getElementById("calNext");
  if (!datum || !grid || !monthLabel || !prevBtn || !nextBtn) return;

  // Belegte Termine werden aus data/belegte-termine.json geladen (von Hand pflegbar,
  // kein Code nötig). Bis die Datei geladen ist, zeigt der Kalender noch keine Tage an.
  let bookedDates = new Set();

  const monthNames = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const minMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  let viewYear = today.getFullYear();
  let viewMonth = today.getMonth();
  let selectedIso = null;

  function toIso(y, m, d) {
    return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  }

  function render() {
    monthLabel.textContent = `${monthNames[viewMonth]} ${viewYear}`;
    prevBtn.disabled = viewYear === minMonth.getFullYear() && viewMonth === minMonth.getMonth();

    grid.innerHTML = "";
    const firstDay = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    // Montag = 0 ... Sonntag = 6
    const leadingBlanks = (firstDay.getDay() + 6) % 7;

    for (let i = 0; i < leadingBlanks; i++) {
      const blank = document.createElement("span");
      blank.className = "cal-day cal-empty";
      grid.appendChild(blank);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const iso = toIso(viewYear, viewMonth, d);
      const cellDate = new Date(viewYear, viewMonth, d);
      const isPast = cellDate < today;
      const isBooked = bookedDates.has(iso);

      const cell = document.createElement("button");
      cell.type = "button";
      cell.textContent = String(d);
      cell.className = "cal-day " + (isPast ? "cal-past" : isBooked ? "cal-booked" : "cal-free");
      if (iso === selectedIso) cell.classList.add("cal-selected");

      if (!isPast && !isBooked) {
        cell.title = "Frei – Datum auswählen";
        cell.addEventListener("click", () => {
          datum.value = iso;
          selectedIso = iso;
          render();
        });
      } else {
        cell.disabled = true;
        cell.title = isPast ? "Liegt in der Vergangenheit" : "Bereits ausgebucht";
      }

      grid.appendChild(cell);
    }
  }

  prevBtn.addEventListener("click", () => {
    viewMonth--;
    if (viewMonth < 0) { viewMonth = 11; viewYear--; }
    render();
  });
  nextBtn.addEventListener("click", () => {
    viewMonth++;
    if (viewMonth > 11) { viewMonth = 0; viewYear++; }
    render();
  });

  // Manuelle Eingabe/Auswahl im nativen Datumsfeld hält den Kalender synchron
  datum.addEventListener("change", () => {
    if (!datum.value) return;
    const [y, m] = datum.value.split("-").map(Number);
    viewYear = y;
    viewMonth = m - 1;
    selectedIso = datum.value;
    render();
  });

  fetch("data/belegte-termine.json")
    .then(res => res.json())
    .then(data => {
      bookedDates = new Set(data.belegteTermine || []);
      render();
    })
    .catch(() => {
      console.warn("Belegte Termine konnten nicht geladen werden – Kalender zeigt alle Tage als frei.");
      render();
    });
}

document.addEventListener("DOMContentLoaded", () => {
  // Formular-Handling: Versand über Formspree (AJAX, ohne Seiten-Weiterleitung)
  const form = document.getElementById("anfrage-form");
  const status = document.getElementById("form-status");
  if (form && status) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      status.classList.remove("error");

      let valid = true;
      form.querySelectorAll("[required]").forEach(field => {
        const ok = field.checkValidity();
        field.classList.toggle("invalid", !ok);
        if (!ok) valid = false;
      });

      if (!valid) {
        status.textContent = "Bitte fülle alle Pflichtfelder korrekt aus.";
        status.classList.add("error");
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalLabel = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = "Wird gesendet…";
      status.textContent = "";

      try {
        const response = await fetch(form.action, {
          method: "POST",
          body: new FormData(form),
          headers: { "Accept": "application/json" }
        });

        if (response.ok) {
          status.textContent = "Danke für deine Anfrage! Wir melden uns innerhalb von 24 Stunden. 🎉";
          form.reset();
        } else {
          let msg = "Da ist etwas schiefgelaufen. Bitte versuch es erneut oder schreib uns an info@service-ln.de.";
          try {
            const data = await response.json();
            if (data && Array.isArray(data.errors) && data.errors.length) {
              msg = data.errors.map(x => x.message).join(" ");
            }
          } catch (_) { /* keine JSON-Fehlerdetails */ }
          status.textContent = msg;
          status.classList.add("error");
        }
      } catch (_) {
        status.textContent = "Verbindung fehlgeschlagen. Bitte prüfe deine Internetverbindung oder schreib uns an info@service-ln.de.";
        status.classList.add("error");
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
      }
    });

    form.querySelectorAll("[required]").forEach(field => {
      field.addEventListener("input", () => field.classList.remove("invalid"));
    });
  }
});
