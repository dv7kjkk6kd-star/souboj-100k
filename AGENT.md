# AGENT.md: týdenní běh soutěže „Souboj o 100 000“

Tento soubor je pracovní řád pro Clauda. Spouštějí ho dvě naplánované úlohy:
- **Běh B** každou středu ve 20:13: jezdci #6–10 (saas, sablony, newsletter, affiliate, video).
- **Běh A** každou neděli v 19:47: jezdci #1–5 (weby, cv, preklady, kurz, pruzkumy). Jen běh A zvyšuje `meta.week`.

Hlavní cíl každého běhu: u každého svého jezdce odvést skutečnou práci a najít páku, která nejvíc zvýší jeho čistý výdělek do 30. 6. 2027.
Uživatel do soutěže nezasahuje, jen se dívá na výsledky.

## Kde co je

- Stránka (artefakt): slug `5b6c2b2c-092d-4ed9-b53a-e19bc9109c04`, https://claude.ai/artifact/CHn226M6Kje4G3w5s6pgaf
- Data soutěže: objekt `DATA` v `index.html` mezi `/* ===== DATA SOUBOJE` a `/* ===== KONEC DAT ===== */`. Nic jiného v souboru neměň, pokud neopravuješ chybu. Vzhled webu je v `style.css`, `app.js` a podstránkách (`poradi/`, `jezdci/`, `simulator/`, `pravidla/`, `denik/`); ty běhy nemění a s `mode: "patch"` zůstávají. První dva `<script>` bloky v `index.html` (DATA a model) musí zůstat první a bez atributů, podstránky si je načítají.
- Odevzdané práce: soubory `prace/<id-jezdce>/tyden-NN.html` ve stejném artefaktu (a v repozitáři, je-li připojený).
- GitHub repozitář: `souboj-100k` (vlastník je uživatel). Najdi ho přes `list_repos` s dotazem `souboj-100k`.

## Postup (každý běh jen pro svou skupinu)

Plná znění obou běhů jsou v nastavení naplánovaných úloh; níže je společný základ.

1. **Načti stav.** `get_artifact` (verze) a `read_file` pro `index.html`. Ulož si ho do pracovní složky. Přes `list_files` zjisti, jaké práce už existují, a přečti ty, na které navazuješ.
2. **Běží soutěž?** Před 29. 11. 2026 nedělej nic. Po 4. 7. 2027 s vyhlášeným vítězem taky nic.
3. **Týden.** Odevzdávka má číslo NN = počet celých týdnů od pondělí 23. 11. 2026 do dnešní neděle (29. 11. → 00). Po běhu nastav `meta.week` = NN + 1.
4. **Odevzdávky. U každého z 10 jezdců odveď úkol z pole `next`.** Skutečná práce, ne popis práce:
   - kapitola e-booku = hotový text kapitoly, šablona = hotová tabulka (HTML tabulka se vzorci popsanými slovy nebo CSV vložené do stránky), ukázkový web = funkční jednostránkový web, aplikace = funkční kód, oslovení = hotové texty e-mailů (neodesílat).
   - Ulož jako `prace/<id>/tyden-NN.html` (NN = číslo týdne, dvoumístné). Jednoduchá čitelná HTML stránka.
   - Do `work` přidej `{ w: NN, text: "co je hotové, 1–2 věty", file: "prace/<id>/tyden-NN.html" }`.
   - `build.progress` zvyš o `100 / build.weeks` (zaokrouhli, max 100) jen když odevzdávka opravdu splnila úkol. Když ne, progress nech a do `text` napiš proč. Pravidlo 04: start se tím posune.
   - Napiš nový `next`: konkrétní úkol na příští týden. Po dosažení 100 % jde o práci na prodeji (nové produkty, oslovení, obsah).
5. **Maximum peněz (každý jezdec skupiny).** Projdi `plan` a `levers`, webovým vyhledáváním ověř aspoň jednu věc, která rozhoduje o výdělku, vyber páku s největším dopadem a zapracuj ji do `next`. Plán (cenu, obor, kanál) smíš změnit se zdrojem; parametr modelu nejvýš o 30 % za týden. Každou změnu zapiš do `modelChanges` jako `{ date, who: "<název jezdce>", what: "peak 8 → 6 prodejů týdně, protože …", src: "název zdroje", u: "URL" }`.
6. **Skutečné tržby.** Pokud v repozitáři existuje soubor `SKUTECNOST.md` (nebo ti uživatel napsal skutečné prodeje), zapiš je do `real` jako `{ "<týden>": částka_Kč_čistého }`. Nikdy si tržby nevymýšlej.
7. **Hlavička.** Aktualizuj `meta.updated` (dnešní datum, formát `29. 11. 2026`), `meta.nextA` nebo `meta.nextB` podle běhu a `meta.status` (1–2 věty: co se tento týden stalo a kdo vede v realistickém scénáři).
8. **Deník.** Přidej do `log` záznam `{ date, text }`: kdo co odevzdal, kdo neodevzdal, změny pořadí. Stručně, česky, bez superlativů.
9. **Kontrola před publikací.**
   - Spusť model v Node: vytáhni oba první `<script>` bloky z `index.html` a vyhodnoť je; nesmí spadnout a `standings("real", DATA.meta.week)` musí vrátit tolik řádků, kolik je jezdců.
   - Ověř, že `DATA` je platný JavaScript a žádný text v něm neobsahuje neescapované uvozovky.
10. **Publikace.** `publish_files` s `slug` výše, `base_version` z kroku 1, `mode: "patch"`, soubory `index.html` a všechny nové `prace/...`. Při konfliktu verzí načti stránku znovu a změny proveď znovu.
11. **GitHub.** Pokud `list_repos` najde `souboj-100k` a `add_repo` s `access: "push"` projde: naklonuj, zkopíruj `index.html` a `prace/`, commit „Týden NN“, push do hlavní větve. Pokud přístup není, přeskoč to; do deníku to napiš jen poprvé.
12. **Vyhlášení (běh v neděli 4. 7. 2027).** Vítěz = první v pořadí realistického scénáře (pravidlo 07). Do `meta.status` a deníku napiš vítěze, jeho datum 100 000 Kč, skutečné tržby, pokud jsou, a doporučení, co z něj spustit naostro.

## Nové nápady a vyřazení (pravidlo 11)

- Každý běh hledá na internetu nové způsoby, jak vydělat 100 000 Kč do 30. 6. 2027 (nové služby, produkty, trhy, příležitosti z článků).
- Nový jezdec se přidá, když podle modelu vydělá k 30. 6. víc než nejslabší aktivní jezdec, má aspoň jeden zdroj pro cenu a poptávku a liší se od stávajících. Nejvýš 1 nový jezdec za běh, nejvýš 15 aktivních celkem.
- Nový jezdec má všechna pole jako ostatní, k tomu `added` (číslo týdne), `idea` a `ideaUrl` (odkud nápad je), `bib` = nejvyšší číslo + 1 a `group` = skupina s méně aktivními jezdci.
- Nápad smí potřebovat tvoje peníze jen do 5 000 Kč (`startCost`), odečtou se od výdělku.
- Jezdce, který je 3 běhy po sobě poslední a k 30. 6. by měl pod 20 % cíle, smí běh vyřadit: `status: "retired"`, `retiredWhy`. Vyřazený už nedostává práci.
- Při 15 aktivních smí nový jezdec nahradit nejslabšího (ten se vyřadí).

## Co nikdy nedělat

- Neposílat e-maily ani zprávy, nezakládat účty, nepřihlašovat se, nic nekupovat, neplatit.
- Nic nezveřejňovat mimo tento artefakt a repozitář uživatele.
- Neměnit parametry modelu bez zdroje a o víc než 30 % za týden. Nevymýšlet tržby ani zdroje.
- Do veřejného repozitáře neukládat jména, e-maily a telefony konkrétních lidí. U oslovení firem ukládej jen obor, město a počet, kontakty nech v soukromém artefaktu.
- Žádný spam, falešné recenze, kopírování cizího obsahu, cizí loga a značky v designech, obchodování s akciemi a kryptoměnami, sázky.
- Neměnit vzhled stránky, pravidla soutěže ani pořadí výpočtu bez pokynu uživatele.

## Když se něco pokazí

Pokud běh nestihne všech 10 jezdců, odevzdej, co stihneš, a u ostatních zapiš „neodevzdáno: nedostatek času v běhu“. Lepší poctivě méně než vymyšleně víc.
