# 🏠 Home Assistant – Schritt-für-Schritt von Null

Diese Anleitung bringt dich von „nichts installiert" zu einem laufenden
Home-Assistant-System bei dir zu Hause.

**Empfohlener Weg für dich: Home Assistant als Docker-Container auf dem
Ugreen DH2300 NAS.** Der läuft sowieso 24/7, ist schneller als ein alter
Raspberry Pi und speichert auf einer richtigen Festplatte statt auf einer
SD-Karte (die bei Dauerbetrieb gern kaputtgeht).

> **Ausnahme:** Ist dein alter Raspberry Pi ein **Pi 4 (oder 5)**? Dann ist
> [Weg B](#weg-b-alternative-home-assistant-os-auf-dem-raspberry-pi) einen
> Blick wert – dort bekommst du das „volle" Home Assistant mit Add-on-Store.
> Ein Pi 3 oder älter ist heute zu langsam – nimm das NAS.

---

## Weg A (empfohlen): Docker auf dem Ugreen DH2300

### Schritt 1: Docker auf dem NAS aktivieren

1. Öffne die Weboberfläche deines Ugreen NAS (UGOS Pro) im Browser.
2. Öffne das **App Center** und installiere die App **„Docker"**.
3. Starte die Docker-App einmal, damit sie eingerichtet ist.

### Schritt 2: Ordner für Home Assistant anlegen

1. Öffne auf dem NAS die **Dateiverwaltung**.
2. Lege einen Ordner an, z. B. `docker/homeassistant`.
   Hier speichert Home Assistant später seine komplette Konfiguration –
   dieser Ordner ist das Einzige, was du sichern musst.

### Schritt 3: Home Assistant starten

Es gibt zwei Wege – nimm den, der dir leichter fällt:

**Weg 3a – über die Docker-Oberfläche (ohne Tippen):**

1. Docker-App öffnen → **Images** → nach `homeassistant/home-assistant`
   suchen und das Image mit dem Tag `stable` herunterladen.
2. Aus dem Image einen **Container erstellen** mit diesen Einstellungen:
   - **Netzwerk:** `host` (wichtig, sonst findet HA deine Geräte nicht!)
   - **Ordner verknüpfen:** dein NAS-Ordner `docker/homeassistant`
     → im Container auf `/config`
   - **Umgebungsvariable:** `TZ` = `Europe/Berlin`
   - **Neustart-Richtlinie:** „Immer neu starten"
3. Container starten.

**Weg 3b – über die Kommandozeile (SSH):**

1. Aktiviere SSH in den NAS-Einstellungen und verbinde dich
   (unter Windows z. B. mit PowerShell: `ssh dein-benutzer@nas-ip`).
2. Kopiere die Datei `docker-compose.yml` aus diesem Ordner auf das NAS
   (z. B. nach `docker/homeassistant-setup/`).
3. Führe dort aus:

   ```bash
   docker compose up -d
   ```

### Schritt 4: Home Assistant öffnen und einrichten

1. Warte 1–2 Minuten, dann öffne im Browser:
   **`http://<IP-deines-NAS>:8123`**
   (die IP findest du in der UGOS-Oberfläche, z. B. `http://192.168.1.50:8123`)
2. Der Einrichtungsassistent startet:
   - Benutzerkonto anlegen (Name, Passwort – gut merken!)
   - Standort setzen (wichtig für Sonnenauf-/untergang-Automatisierungen)
   - Home Assistant zeigt dir sofort Geräte, die es im Netzwerk
     gefunden hat (Fernseher, Drucker, smarte Lampen …) – du wirst
     überrascht sein, was da schon alles auftaucht. 😉

**Fertig!** Home Assistant läuft. 🎉

---

## Weg B (Alternative): Home Assistant OS auf dem Raspberry Pi

Nur sinnvoll bei einem **Pi 4 mit mindestens 2 GB RAM** (oder Pi 5).
Vorteil gegenüber Docker: Es gibt einen **Add-on-Store**, mit dem sich
Erweiterungen per Klick installieren lassen.

1. Lade den **Raspberry Pi Imager** auf deinen PC:
   <https://www.raspberrypi.com/software/>
2. SD-Karte (min. 32 GB) einstecken und im Imager wählen:
   *Choose OS → Other specific-purpose OS → Home assistants and home automation
   → Home Assistant*.
3. Karte beschreiben, in den Pi stecken, Netzwerkkabel anschließen, einschalten.
4. Nach ca. 10–20 Minuten (beim ersten Start lädt er einiges nach) im Browser
   öffnen: **`http://homeassistant.local:8123`**
5. Einrichtungsassistent durchklicken – wie in Weg A, Schritt 4.

---

## Und der Synology? (Backup-Tipp)

Du kannst Home Assistant auch auf dem Synology in „Container Manager"
betreiben – gleiche `docker-compose.yml`. Aber ein Gerät reicht.
**Besserer Job für den Synology:** regelmäßige **Backups** des
`homeassistant`-Ordners vom Ugreen NAS dorthin kopieren.

---

## Erste Schritte nach der Installation

1. **App installieren:** „Home Assistant" gibt es für iOS und Android –
   damit hast du dein Zuhause am Handy und der Standort deines Handys
   kann für Automatisierungen genutzt werden („Heizung an, wenn ich
   nach Hause komme").
2. **Geräte verbinden:** *Einstellungen → Geräte & Dienste* – hier tauchen
   gefundene Geräte auf und du verbindest sie mit wenigen Klicks.
3. **Erste Automatisierung:** *Einstellungen → Automatisierungen → Neue
   Automatisierung*. Beispiele zum Reinschnuppern findest du in
   [`beispiele/automations.yaml`](beispiele/automations.yaml) – die kannst
   du im grafischen Editor einfach nachbauen.
4. **Updates:** Neue Version einspielen = in der Docker-App das Image neu
   laden und den Container neu erstellen (bzw. per SSH:
   `docker compose pull && docker compose up -d`). Deine Konfiguration
   bleibt dabei erhalten, weil sie im NAS-Ordner liegt.

---

## Was du später ergänzen kannst

| Wunsch | Lösung |
|---|---|
| Zigbee-Geräte (günstige Sensoren, Lampen, z. B. IKEA/Aqara) | USB-Zigbee-Stick (z. B. „Sonoff ZBDongle-E", ~25 €) ans NAS + Zigbee2MQTT |
| Zugriff von unterwegs ohne Bastelei | Home Assistant Cloud („Nabu Casa", ~7 €/Monat) |
| Sprachsteuerung | Alexa/Google-Anbindung über Nabu Casa |
| Strom sparen | Smarte Zwischenstecker mit Verbrauchsmessung |

## Hilfe & Doku

- Offizielle Doku: <https://www.home-assistant.io/docs/>
- Deutsche Community: <https://community.simon42.com/>
- YouTube-Suche: „Home Assistant Anfänger deutsch"
