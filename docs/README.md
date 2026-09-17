# Documentazione

- **`relazione-tecnica.tex`** — sorgente LaTeX della relazione tecnica (68 pagine,
  15 capitoli): spiega file per file il codice del server e del front end, le
  regole di dominio, i flussi completi, i test, la sicurezza e la distribuzione.
- **`relazione-tecnica.pdf`** — il documento impaginato.

## Ricompilare il PDF

### Con LaTeX (percorso canonico)

```bash
cd docs
pdflatex relazione-tecnica.tex
pdflatex relazione-tecnica.tex   # seconda passata: indice e riferimenti incrociati
```

Servono `listings`, `booktabs`, `xcolor`, `geometry`, `fancyhdr`, `hyperref` e
`babel` con la lingua italiana: su Debian/Ubuntu bastano
`texlive-latex-recommended`, `texlive-fonts-recommended` e
`texlive-lang-italian`.

### Senza LaTeX (ripiego)

Il PDF incluso nel repository è stato prodotto così, perché l'ambiente di
sviluppo non poteva installare né TeX né pacchetti npm o PyPI. Il percorso
converte il `.tex` in HTML e lo stampa con Chromium:

```bash
npm run docs:pdf
```

Richiede Python 3 e Playwright con Chromium. `tools/tex2html.py` copre il
sottoinsieme di LaTeX usato dalla relazione ed elenca a video ogni comando che
non sa tradurre, così nessun contenuto sparisce in silenzio; `tools/html2pdf.mjs`
esegue la stampa in A4 con intestazione e numeri di pagina.

Il PDF prodotto da `pdflatex` è tipograficamente migliore (sillabazione e
giustificazione di TeX): usa quel percorso quando hai una distribuzione TeX a
disposizione.
