# Souboj o 100 000

Soutěž 10 způsobů online výdělku. Kdo z nich nejdřív vydělá 100 000 Kč čistého, nejpozději do 30. 6. 2027?

Práci dělá Claude: dvakrát týdně (středa skupina B, neděle skupina A) každý jezdec odevzdá konkrétní kus práce a hledá, jak vydělat víc, model se přepočítá a stránka se aktualizuje. Částky jsou modelové odhady, dokud se jezdec nespustí naostro.

- `index.html`: úvodní stránka a data soutěže (objekt `DATA` a model v prvních dvou `<script>` blocích)
- `poradi/`, `jezdci/`, `simulator/`, `pravidla/`, `denik/`: podstránky, data si načítají z `index.html`
- `style.css`, `app.js`: vzhled a interaktivita všech stránek; `404.html`, ikony, `og.png`
- `AGENT.md`: pracovní řád týdenního běhu
- `prace/`: odevzdané práce jezdců po týdnech
- `CLAUDE.md`: předávací poznámky pro Claude Code (stav, struktura dat, jak běží automat)
- `tools/check.js`: kontrola dat a modelu, `node tools/check.js`
- `SKUTECNOST.md`: sem zapiš skutečné tržby, pokud některého jezdce spustíš (Claude je převezme)

## Zprovoznění na GitHubu (jednou, asi 5 minut)

1. Na GitHubu vytvoř repozitář `souboj-100k` a nahraj do něj obsah této složky.
2. Settings → Pages → Source: „Deploy from a branch“, větev `main`, složka `/ (root)`. Stránka poběží na `https://<tvůj-účet>.github.io/souboj-100k/`.
3. V claude.ai → Settings → Connectors připoj GitHub a povol Claudovi přístup k repozitáři `souboj-100k`. Od té doby týdenní běh nahrává změny sám.

Bez kroku 3 se aktualizuje jen stránka na claude.ai.
