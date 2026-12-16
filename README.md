# Ekonomi AI – mobil-first PWA

En mobilanpassad webbapp (PWA) för iPhone och Android. Den innehåller transaktioner, månadssammanställning, budgetar, sparmål, skulder och export/import av backup.

## Snabbaste sättet att få den på mobilen
För att installera som ikon på hemskärmen behöver appen publiceras via HTTPS. Ett lätt alternativ är GitHub Pages, kostnadsfritt för ett publikt repo.

### Publicera via GitHub (mobilvänlig guide)
1. Skapa/logga in på https://github.com via mobilens webbläsare eller GitHub-appen.
2. Skapa ett nytt repository, exempelvis `ekonomi-ai-mobil`. Om du vill använda GitHub Pages gratis måste repo och publicering följa GitHubs kostnadsfria Pages-villkor; publicera inte privata ekonomidata i repo.
3. Lägg upp filerna `index.html`, `app.js`, `manifest.json`, `icon.svg` från ZIP-filen i repositoryts rot.
4. I repository: Settings → Pages → under Build and deployment välj `Deploy from a branch`, branch `main`, folder `/ (root)`, spara.
5. När GitHub Pages visar din URL, öppna den i Safari på iPhone.
6. Safari: Dela → Lägg till på hemskärmen → Lägg till.

## Viktig dataskyddsnotis
Appen lagrar data i webbläsarens localStorage på enheten. Data synkas inte automatiskt mellan mobil och dator och kan försvinna om webbplatsdata rensas. Exportera backup regelbundet. Denna prototyp är inte lämplig att publicera som öppen bankapp eller dela enheten med andra.

Bankkoppling till Handelsbanken/Tink, serverbaserad synk, AI-analys och skatt är inte aktiverat. BankID-koder och banklösenord ska aldrig anges i appen.
