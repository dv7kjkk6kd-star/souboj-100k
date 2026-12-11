# Souboj o 100 000: předávací poznámky pro Claude Code

Repozitář: `dv7kjkk6kd-star/souboj-100k` (veřejný, GitHub Pages: https://dv7kjkk6kd-star.github.io/souboj-100k/)

Piš s uživatelem česky. Uživatel chce, aby soutěž běžela sama a na nic se ho to neptalo. Do práce nezasahuje, jen se dívá na výsledky.

## O co jde

Soutěž až 15 způsobů online výdělku: který nejdřív vydělá 100 000 Kč čistého, nejpozději do 30. 6. 2027 (začátek prázdnin). Každý způsob je „jezdec“. Claude za každého jezdce každý týden odvede skutečnou práci (texty, šablony, weby, kód, scénáře), hledá, jak vydělat co nejvíc, a přidává nové nápady. Částky jsou modelový odhad. Skutečné peníze přijdou, až uživatel jezdce spustí na svých účtech; skutečné tržby se pak zapisují do `SKUTECNOST.md`.

Vítěz se vyhlásí v neděli 4. 7. 2027: první v realistickém scénáři, při shodě ten, kdo potřebuje méně času uživatele.

## Soubory

| Soubor | Co v něm je |
|---|---|
| `index.html` | Úvodní stránka a data. Hned za `<body>` jsou dva `<script>` bez atributů: objekt `DATA` (mezi `/* ===== DATA SOUBOJE` a `/* ===== KONEC DAT ===== */`) a model (čisté funkce `simulate`, `standings`). Musí zůstat první a bez atributů (čte je check.js i podstránky). |
| `poradi/`, `jezdci/`, `simulator/`, `pravidla/`, `denik/` | Podstránky (každé téma zvlášť). Model si načtou `fetch` z `../index.html`. |
| `style.css`, `app.js` | Vzhled a interaktivita všech stránek (design podle skillu web-z-inspirace, 12/2026). Stránky se vybírají přes `body[data-page]`. Při změně zvyš `?v=` v odkazech. |
| `404.html`, `icon.svg`, `favicon.png`, `apple-touch-icon.png`, `og.png` | Chybová stránka, ikony, náhled pro sdílení. |
| `prace/<id>/tyden-NN.html` | Odevzdané práce jezdců (NN = číslo týdne, dvoumístné). Mohou tam být i videa a další soubory. |
| `tools/check.js` | Kontrola: `node tools/check.js` vyhodnotí data a model a vypíše pořadí. Spusť po každé změně `DATA`. |
| `AGENT.md` | Pracovní řád týdenních běhů (pravidla, co se nesmí). |
| `SKUTECNOST.md` | Sem uživatel zapisuje skutečné tržby. |
| `README.md` | Návod pro GitHub Pages. |

### Struktura jezdce v `DATA.contestants`

`id`, `short`, `bib` (startovní číslo), `group` ("A" neděle / "B" středa), `name`, `tag`, `plan` {zakaznik, nabidka, kanal, prvni, ekonomika}, `levers` (max 3 páky k vyššímu výdělku), `claude`, `you`, `youOnce`, `youWeek` (hodiny uživatele týdně), `autonomy` (%), `build` {weeks, progress}, `setup`, `sale` {unit, price, fee, fix, peak, ramp}, `rec` (předplatné, nebo null), `costWeek`, volitelně `startCost` (max 5 000 Kč), `why`, `risks`, `next` (úkol na příští běh), `sources`, `work` [{w, text, file}], `real` {"týden": Kč}. Noví jezdci mají `added`, `idea`, `ideaUrl`; vyřazení `status: "retired"` a `retiredWhy`.

`DATA.meta`: `start` 2026-11-23 (týden 0), `deadline` 2027-06-30, `target` 100000, `week` (zvyšuje jen běh A), `updated`, `nextA`, `nextB`, `status`, `maxContestants` 15. Dále `DATA.log` (deník) a `DATA.modelChanges` (každá změna parametru se zdrojem).

### Model

Týdenní čistý výdělek = prodeje × (cena × (1 − poplatek) − pevný poplatek) + předplatitelé × měsíční cena × 12/52 × (1 − poplatek) − náklady. Prodeje rostou lineárně od spuštění po `peak` za `ramp` týdnů. Spuštění = zbývající výroba (`build`) + `setup` + zpoždění scénáře. Scénáře: opatrný (0,5×, +2 týdny), realistický (1×), optimistický (1,6×). Skutečné tržby v `real` přebíjejí model.

## Kde stránka žije a jak běží automat

- **Stránka na claude.ai (artefakt):** slug `5b6c2b2c-092d-4ed9-b53a-e19bc9109c04`, https://claude.ai/artifact/CHn226M6Kje4G3w5s6pgaf. Poslední verze: `1796978737-20d1` (nový web podle skillu web-z-inspirace + data běhu B z 9. 12. 2026, publikováno 11. 12. 2026). Tato složka je její kopie. Písma z Fontshare artefakt blokuje (CSP), proto se v něm zobrazí náhradní písma; na GitHub Pages se načtou.
- **Naplánované úlohy (běží v cloudu bez ptaní, automatické schvalování, po běhu přijde zpráva):**
  - `trig_0175ubFeXefngi9Nos7VYubK` **Běh B**, středa 20:13 (Europe/Berlin): jezdci se `group: "B"`.
  - `trig_01FXr9HpWsyxaMwvp2mzhR1n` **Běh A**, neděle 19:47: jezdci se `group: "A"`, zvyšuje `meta.week`, 4. 7. 2027 vyhlásí vítěze. První běh A je v neděli 29. 11. 2026.
  - Oba běhy čtou a publikují artefakt přes nástroje claude-artifacts a mají v promptu krok, který při připojeném GitHubu pushne `index.html` a `prace/` do repozitáře `souboj-100k`.
- **GitHub zatím není propojený.** Uživatel nemá v claude.ai připojený GitHub, takže běhy zatím aktualizují jen artefakt.

## Když tu pracuješ ručně

1. Než něco změníš, zjisti, jestli mezitím neproběhl běh A nebo B. Pokud je GitHub propojený, udělej `git pull`. Jinak nejnovější stav je v artefaktu (pokud máš nástroje claude-artifacts: `list_files` a `read_file` s `paths`).
2. Měň jen objekt `DATA` (a soubory v `prace/`), pokud uživatel výslovně nechce změnu vzhledu nebo pravidel.
3. Po změně spusť `node tools/check.js` a stránku si otevři v prohlížeči.
4. Publikuj tam, kde stránka žije: commit a push na GitHub (GitHub Pages), a pokud máš nástroje claude-artifacts, také `publish_files` na slug výše s `base_version` = poslední verze a `mode: "patch"`. Při konfliktu verzí načti znovu a změny zopakuj, nepřepisuj práci běhů.
5. Neměň naplánované úlohy bez pokynu uživatele.

## Pravidla soutěže (zkráceně, celé v `AGENT.md` a na stránce)

- Jen legální metody. Žádný spam, falešné recenze, kopírování cizího obsahu, cizí loga a značky, obchodování s akciemi a kryptoměnami, sázky.
- Claude nikdy neposílá e-maily ani zprávy, nezakládá účty, nepřihlašuje se, nic nekupuje a neplatí. Texty oslovení jen připraví.
- Parametr modelu se mění jen se zdrojem a nejvýš o 30 % za týden. Tržby ani zdroje se nevymýšlejí.
- Do repozitáře nepatří jména, e-maily a telefony konkrétních lidí (u firem jen obor, město, počet).
- Nový jezdec: nejvýš 1 za běh, nejvýš 15 aktivních, musí podle modelu vydělat víc než nejslabší aktivní a mít zdroj ceny a poptávky. Jezdce, který je 3 běhy po sobě poslední a k 30. 6. by měl pod 20 % cíle, lze vyřadit.

## Stav při předání (28. 11. 2026)

14 jezdců. Skupina A (neděle): #1 Webová dílna, #2 CV na klíč, #3 E-shopy do Německa, #4 Kurz Excel + AI, #5 Průzkumy trhu, #11 AI workshopy, #14 UGC videa (přidal běh B 25. 11.). Skupina B (středa): #6 Hlídač paušálu, #7 Šablony pro OSVČ, #8 Investiční přehled, #9 Srovnávací web, #10 Kanál o autech, #12 Clipping, #13 TikTok pro komunitu.

Realistický scénář: vede Webová dílna (100 000 Kč 9. 6. 2027, jediná stihne do prázdnin), 2. AI workshopy (98 tis. k 30. 6.), 3. Průzkumy trhu (83 tis.). Běh B odevzdal práci za všech 7 jezdců skupiny B; skupina A ještě nic neodevzdala (první běh 29. 11.). Skutečně vyděláno: 0 Kč.

Jezdci #11–13 jsou nápady uživatele (naučit lidi AI, clipping, TikTok pro komunitu); nápad „YouTube kanál“ pokrývá #10.

## Otevřené úkoly pro uživatele

- Repozitář a GitHub Pages jsou založené (29. 11. 2026). Zbývá připojit GitHub v claude.ai (Settings → Connectors), aby běhy A/B pushovaly samy.
- Až některého jezdce spustí naostro, zapsat tržby do `SKUTECNOST.md`.
