# PATA-Studio

Læringsmateriale om CTS og Niagara 4.

- **CTS-intro: er CTS noget for dig?** er forsiden og er åben for alle.
- **Læring i Niagara og CTS** ligger i `laering/` og er krypteret (AES-256-GCM). Den åbnes i browseren med en adgangskode.
- **Niagara Guides** ligger i `niagara-guides/`. Den er krypteret på samme måde og åbnes med den samme kode.

Filerne her er bygget. Ret dem ikke. Kilden og byggescriptet ligger ikke i dette repo.

Fejl og forslag: PATA@kemp-lauritzen.dk og pata-studio.threaten290@passinbox.com

## Læg siden på GitHub første gang

Kør kommandoerne i denne mappe.

1. Gem filerne i git:

   ```bash
   git add -A && git commit -m "PATA-Studio: første udgave"
   ```

2. Opret repoet på GitHub, og send filerne op:

   ```bash
   gh repo create PATA-Studio --public --source . --remote origin --push
   ```

3. Slå GitHub Pages til (kilde: grenen `main`, mappen `/`):

   ```bash
   gh api -X POST repos/{owner}/PATA-Studio/pages -f "source[branch]=main" -f "source[path]=/"
   ```

   Eller i browseren: Settings > Pages > Build and deployment > Deploy from a branch > `main` og `/ (root)`.

4. Vent 1-2 minutter. Siden ligger på `https://<brugernavn>.github.io/PATA-Studio/`.

Hedder repoet noget andet end `PATA-Studio`, så ret `REPO` i byggescriptet, og byg igen. Ellers virker 404-siden ikke.

## Opdatér siden

1. Byg siden igen med byggescriptet.
2. Send ændringerne op:

   ```bash
   git add -A && git commit -m "PATA-Studio: opdateret" && git push
   ```

## Om adgangskoden

- Brug mindst 10 tegn, gerne 4 almindelige ord.
- Repoet er offentligt. Alle kan hente den krypterede fil og prøve at gætte koden. En lang kode gør det i praksis umuligt.
- Ny kode: byg igen med den nye kode. Alle skal så logge ind igen.
- Gamle udgaver af `laering/index.html` ligger stadig i git-historikken. De kan åbnes med den gamle kode.
