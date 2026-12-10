# Portofoliu Ciprian Mihon

Site-ul personal, în română și engleză, construit cu **FastAPI + Jinja2** pe modelul **MVC**.

## Structura (MVC)

```
app/
  models/          M: modelele de conținut (Pydantic) și mesajul de contact
  repositories/    M: citește conținutul din content/*.toml și îl validează
  services/        M: trimiterea mesajelor (log sau SMTP), limită de mesaje, URL-uri versionate
  views/           V: șabloanele Jinja2 (base.html, home.html, partials/, drawings/, errors/)
  controllers/     C: pages.py (paginile RO/EN), contact.py (formularul), seo.py (sitemap, robots)
  static/          CSS, JS (module ES), fonturi self-hosted, imagini, iconițele tehnologiilor
  main.py          creează aplicația și leagă totul
  static_export.py generează site-ul ca fișiere simple (pentru GitHub Pages)
content/
  ro.toml, en.toml textele paginii, câte un fișier pe limbă
  site.toml        date care nu depind de limbă: telefon, CUI, e-mail, tehnologiile din bandă
tests/             teste automate (pagini, formular, SEO, securitate)
tools/             scripturile care au generat norii, conturul portocaliu al portretului
```

Textele se schimbă doar în `content/*.toml`, fără să atingi codul.

## Pornire locală (Windows)

Cel mai simplu: dublu-click pe **porneste.bat**. La prima pornire creează mediul Python și instalează pachetele (1–2 minute), apoi deschide site-ul în browser. Data viitoare pornește imediat.

Sau manual, din PowerShell:

```powershell
cd portofoliu-web
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements-dev.txt
.venv\Scripts\python -m uvicorn app.main:app --reload
```

Deschide http://localhost:8000. Adresa deschide varianta în engleză (`/en/`), limba prestabilită; româna e la `/ro/` și la butonul RO. Limba prestabilită și ordinea butoanelor se schimbă în `app/models/content.py`.

### Din Visual Studio Code

1. File > Open Folder și alege folderul proiectului (cel în care sunt `app`, `content` și `porneste.bat`).
2. Terminal > New Terminal (Ctrl+`) și rulează:

   ```powershell
   .venv\Scripts\python -m uvicorn app.main:app --reload
   ```

3. Deschide http://localhost:8000. Serverul se oprește cu Ctrl+C în terminal.

Pornire cu **F5** (cu depanare): proiectul are `.vscode/launch.json`; ai nevoie de extensia **Python** (Microsoft). F5 pornește site-ul și îl deschide în browser, Shift+F5 îl oprește.

Folderul `.venv` trebuie să existe deja (îl creează `porneste.bat` la prima pornire). Când salvezi un fișier `.py`, serverul repornește singur; pentru CSS, JS, șabloane și texte ajunge un refresh în browser.

Teste: `.venv\Scripts\python -m pytest`

## Ce mai trebuie completat

1. **Recomandări**: în `content/ro.toml` și `content/en.toml`, la `[testimonials]`. Secțiunea apare automat când există cel puțin una.
2. **Mesajele din formular**: copiază `.env.example` în `.env` și completează datele SMTP (vezi mai jos). Local, mesajele apar doar în consolă.
3. **Domeniul**: `SITE_URL` și `ALLOWED_HOSTS` în `.env`, ca linkurile din sitemap și previzualizările pe rețele să fie corecte.

## Efectele

- **Lumina pe contur**: când cursorul se apropie de portret, conturul capului se aprinde portocaliu, cu puncte. Imaginea `portret-contur.webp` e dezvăluită în CSS printr-o mască circulară care urmărește cursorul (`static/js/modules/portrait-light.js`). Pe telefon efectul e oprit.
- **Răsăritul**: banda dintre primul ecran și textul cu ceasul. Sub banda de tehnologii se vede întâi o lumină slabă. Când locul în care se așază soarele ajunge în ecran, soarele și norii coboară de sub banda de tehnologii până pe linia orizontului, în circa 2 secunde, apoi marginile norilor se aprind. Când banda iese din ecran, scena se stinge și se reia data viitoare (`static/js/modules/horizon.js`, clasele `.horizon` din CSS).
- **Cursorul**: pe calculator, în locul săgeții apar un soare mic și o lună care îl urmărește. Cât miști mouse-ul, luna rămâne în urmă și se alungește; când te oprești, se rotește încet în jurul soarelui. Peste linkuri și butoane soarele se deschide într-un inel. În câmpurile de text rămâne cursorul normal, iar pe telefon nu apare (`static/js/modules/cursor.js`; mărimile și vitezele sunt constantele de la începutul fișierului).
- **Schimbarea limbii**: butoanele EN / RO te lasă în același loc din pagină, în cealaltă limbă (`static/js/modules/language-switch.js`).
- Cine are „reduce motion” activat în sistem vede totul static, fără animații și cu cursorul normal.

## Publicare pe GitHub Pages (gratuit, versiunea statică)

Site-ul poate fi publicat ca fișiere simple, generate din aceleași șabloane și texte:

```powershell
.venv\Scripts\python -m app.static_export
```

Rezultatul ajunge în `dist/`. Paginile generate folosesc linkuri relative, deci merg la orice adresă. Formularul de contact are nevoie de server, așa că lipsește din versiunea statică; rămân butoanele de WhatsApp, telefon și e-mail.

Pe GitHub, generarea și publicarea se fac automat la fiecare push (`.github/workflows/pages.yml`):

1. Urci proiectul într-un repository public.
2. Pe GitHub: Settings > Pages > Build and deployment > Source: **GitHub Actions**.
3. La următorul push (sau din fila Actions, „Run workflow”) site-ul apare la `https://UTILIZATOR.github.io/REPOSITORY/`.

## Publicare pe un server

Ai nevoie de un server mic (VPS cu Docker) și de domeniu. Caddy face automat certificatul HTTPS.

```bash
cp .env.example .env          # completează SITE_URL, ALLOWED_HOSTS, SMTP
# în deploy/Caddyfile pune domeniul tău în loc de exemplu.ro
docker compose up -d --build
```

Fără Docker: `uvicorn app.main:app --host 0.0.0.0 --port 8000 --proxy-headers` în spatele unui reverse proxy cu HTTPS.

## Tehnologii

- Python 3.11+, FastAPI, Jinja2, Pydantic, Uvicorn
- CSS modern fără framework: cascade layers, container queries, `:has()`, `color-mix()`, animații legate de scroll, view transitions între limbi
- JavaScript ca module ES mici, fără framework și fără build
- Fonturi self-hosted (Manrope, Instrument Serif, licență OFL), imagini WebP
- Securitate: CSP strict, formular cu protecție anti-spam (câmp ascuns, timp minim, limită pe IP), verificare de origine
- SEO: hreflang RO/EN, sitemap, date structurate, imagini Open Graph pe limbă

Logo-urile tehnologiilor vin din Simple Icons (CC0).
