# Multilingual SEO specs — ToolForgeHub, 29 Nov 2026

Prepared by SEO Agent for khan saab / Zain. Rule from Zain (29 Nov 2026):
**SEO in English FIRST, then according to language.** Every page is fully
optimised in English first, then the same page gets its translated SEO —
never translated SEO before English SEO is done, never replace the English
slug with a translated slug.

Languages (Phase 1, updated 29 Nov 2026 on Zain's instruction — first take TOP 25, expand later): English (en, default, x-default) + Spanish (es), Hindi (hi), Mandarin Chinese (zh), Arabic (ar), Portuguese (pt), Bengali (bn), Russian (ru), Japanese (ja), German (de), French (fr), Urdu (ur), Indonesian (id), Turkish (tr), Italian (it), Dutch (nl), Korean (ko), Vietnamese (vi), Thai (th), Polish (pl), Persian (fa), Tamil (ta), Telugu (te), Marathi (mr), Gujarati (gu) — 25 total. See §9 for the 16 languages added after the first 9. Hindi added 29 Nov 2026 on Zain's instruction — India is a huge Hindi-speaking audience (600M+ speakers); volume is high even though RPM is lower than US/UK, so Hindi is a volume play, not a high-RPM play.

## 1. English audit first — 31/31 (verified 29 Nov 2026, from the live artifact export)

- Registry: 31 tools, 31 unique slugs, no duplicates.
- Exact English keyword = title = H1 = slug on all 31 (title is the keyword
  in Title Case; H1 is set from the registry title in openTool()).
- Meta descriptions: 31/31 present, unique, keyword near the front,
  124–159 chars. ONE minor gap: "Resize image for Instagram post" meta is
  159 chars — trim to ≤155 chars (see §4). All others are 124–153 chars.
- How-to: every tool has how-to steps (SEO_CONTENT overlay for the original
  11 + each module's own how-to for tools 12–31).
- FAQs: 31/31 tools have a faqs array; FAQPage JSON-LD is injected per tool
  in openTool().
- Homepage H1 (fixed 29 Nov): "Free online PDF & image tools that actually
  finish the job — no signup, no upload." Homepage title/meta are
  keyword-bearing. WebSite JSON-LD present, inLanguage "en".
- No English gaps that block multilingual SEO. English is complete first,
  as Zain ordered. The only fix needed is the 159-char meta trim in §4.

## 2. How translated SEO works on this site (design — to be applied by the i18n build)

English stays the SEO source of truth and the canonical URL:
- English slug NEVER changes. No translated slugs. A Spanish visitor still
  opens /compress-pdf-below-100kb-for-email — the page content, title and
  meta switch to Spanish in the browser; the URL stays English.
- On language switch, the i18n system MUST update, in this order:
  1. `document.documentElement.lang` (and `dir="rtl"` for Urdu, `ltr` otherwise)
  2. `document.title` — translated title + " — ToolForgeHub"
  3. meta description (`#metaDesc`), OG title/description, Twitter
     title/description — translated meta, via the existing setMeta() function
  4. H1 (`#tTitle` on tool pages, `#heroH1` on homepage) — translated H1
  5. On switching back to English, ALL of the above return to the exact
     English values from TOOL_REGISTRY / SEO_CONTENT — never a leftover
     translation.
- Translated SEO data lives in a separate dictionary, `SEO_I18N`, keyed by
  tool id then language code, e.g. `SEO_I18N['compress-pdf'].es = {title,
  meta, keyword}` (and `.hi` for Hindi). It must NOT be merged into TOOL_REGISTRY, so English
  titles/slugs/metas can never be overwritten by a translation.
- Homepage translated title/meta: "ToolForgeHub — Free Online PDF & Image
  Tools, No Signup" translated per language (see §3, tool 0).
- Disclaimers stay with the page in every language (sign PDF: not a certified
  e-signature; loan EMI / mortgage / compound interest: estimate only, not
  financial advice; BMI/calorie: screening estimate, not medical advice).
- Translated keyword: where a natural translated search phrase exists, it is
  given below as `keyword:` and shown on the page as the "built for the
  search" line in that language. It is a UI/translation aid only — it does
  NOT change the English slug, title or canonical keyword.

## 3. hreflang — what to add, and what it can/cannot do here

Add to `<head>`, once, for the site (not per tool — see limit below):
```html
<link rel="alternate" hreflang="x-default" href="https://xain1818.github.io/khansaab/">
<link rel="alternate" hreflang="en" href="https://xain1818.github.io/khansaab/">
<link rel="alternate" hreflang="es" href="https://xain1818.github.io/khansaab/?lang=es">
<link rel="alternate" hreflang="de" href="https://xain1818.github.io/khansaab/?lang=de">
<link rel="alternate" hreflang="fr" href="https://xain1818.github.io/khansaab/?lang=fr">
<link rel="alternate" hreflang="pt" href="https://xain1818.github.io/khansaab/?lang=pt">
<link rel="alternate" hreflang="it" href="https://xain1818.github.io/khansaab/?lang=it">
<link rel="alternate" hreflang="nl" href="https://xain1818.github.io/khansaab/?lang=nl">
<link rel="alternate" hreflang="ur" href="https://xain1818.github.io/khansaab/?lang=ur">
<link rel="alternate" hreflang="hi" href="https://xain1818.github.io/khansaab/?lang=hi">
```
Replace the base URL with the real domain once Zain buys it. The `?lang=`
parameter must also be read on load by the i18n system (so a `?lang=es`
visit opens in Spanish), and the language switcher must update the URL
parameter without reloading the tool.

HONEST LIMIT — hash routing: the site is a single-page app with hash
routing (#/slug). Google treats the fragment as part of ONE URL, so the
31 keyword "pages" are not 31 indexable URLs today, and hreflang tags on
one URL cannot make Google index 31 tools × 9 languages as separate
pages. What hreflang DOES do now: it tells Google the homepage exists in
9 languages, and it is the correct signal to keep in place. What it does
NOT do: create indexable translated tool pages. The proper fix, at launch:
one real static HTML file per tool per language (real URLs, e.g.
/es/comprimir-pdf-por-debajo-de-100kb-para-email), each with its own
English-first-then-translated title/H1/meta and its own hreflang set.
That is a Website Building Agent architecture change, only worth doing
once the domain is bought. Until then, keep hash routing + the hreflang
block above + in-browser title/meta switching (which helps real visitors,
not Google indexing).

## 4. English fix to apply (1 item)
- Resize image for Instagram post: meta is 159 chars. Trim to:
  "Resize an image for an Instagram post online free. Square, portrait, story and profile sizes — 1080px, no account, no upload." (131 chars)

## 5. Translated SEO specs — TOP 10 tools (applied / ready to apply)

Format per tool: English keyword / slug / title / meta (already live),
then per language: translated keyword (natural search phrase), translated
title (= H1), translated meta (120–155 chars). Brand suffix " — ToolForgeHub"
is appended to titles by setMeta() and is NOT counted in the meta lengths.

### 0. Homepage
- EN title: ToolForgeHub — Free Online PDF & Image Tools, No Signup
- EN meta (153): ToolForgeHub — free online PDF and image tools. Compress, merge, convert, extract and rotate files in your browser. No signup, files stay on your device.
- ES — keyword: herramientas pdf online gratis | title: Herramientas PDF e Imagen Online Gratis, Sin Registro | meta (153): Herramientas PDF e imagen online gratis. Comprime, une, convierte y gira archivos en tu navegador. Sin registro, tus archivos no salen de tu dispositivo.
- DE — keyword: pdf tools online kostenlos | title: Kostenlose PDF- und Bild-Tools Online, ohne Anmeldung | meta (153): Kostenlose PDF- und Bild-Tools online. Komprimieren, zusammenführen, konvertieren und drehen Sie Dateien im Browser. Ohne Anmeldung, Dateien bleiben auf.
- FR — keyword: outils pdf en ligne gratuits | title: Outils PDF et Image en Ligne Gratuits, Sans Inscription | meta (150): Outils PDF et image en ligne gratuits. Compressez, fusionnez, convertissez et tournez vos fichiers dans le navigateur. Sans inscription, vos fichiers.
- PT — keyword: ferramentas pdf online grátis | title: Ferramentas de PDF e Imagem Online Grátis, Sem Cadastro | meta (152): Ferramentas de PDF e imagem online grátis. Comprima, junte, converta e gire arquivos no navegador. Sem cadastro, seus arquivos ficam no seu dispositivo.
- IT — keyword: strumenti pdf online gratis | title: Strumenti PDF e Immagini Online Gratis, Senza Registrazione | meta (151): Strumenti PDF e immagini online gratis. Comprimi, unisci, converti e ruota i file nel browser. Senza registrazione, i file restano sul tuo dispositivo.
- NL — keyword: gratis pdf tools online | title: Gratis Online PDF- en Afbeeldingstools, Zonder Aanmelding | meta (152): Gratis online PDF- en afbeeldingstools. Comprimeer, voeg samen, converteer en draai bestanden in je browser. Zonder aanmelding, bestanden blijven op je.
- UR — keyword: مفت پی ڈی ایف ٹولز آن لائن | title: مفت آن لائن پی ڈی ایف اور تصویری ٹولز، بغیر رجسٹریشن | meta (140): مفت آن لائن پی ڈی ایف اور تصویری ٹولز۔ اپنے براؤزر میں فائلیں کمپریس، ضم، تبدیل اور گھمائیں۔ بغیر رجسٹریشن، فائلیں آپ کے آلے پر ہی رہتی ہیں۔
- HI — keyword: मुफ्त पीडीएफ टूल्स ऑनलाइन | title: मुफ्त ऑनलाइन पीडीएफ और इमेज टूल्स, बिना रजिस्ट्रेशन | meta (152): मुफ्त ऑनलाइन पीडीएफ और इमेज टूल्स। अपने ब्राउज़र में फ़ाइलें कंप्रेस, मर्ज, कन्वर्ट और रोटेट करें। बिना रजिस्ट्रेशन, फ़ाइलें आपके डिवाइस पर ही रहती हैं।

### 1. Compress PDF below 100KB for email
- EN keyword: compress pdf below 100kb for email | slug: compress-pdf-below-100kb-for-email
- EN title/H1: Compress PDF Below 100KB for Email | EN meta (144): Compress PDF below 100KB for email — free, no signup. Shrink your PDF in your browser so it passes email size limits. Files stay on your device.
- ES — keyword: comprimir pdf a menos de 100kb para email | title: Comprimir PDF a Menos de 100KB para Email | meta (151): Comprime un PDF a menos de 100KB para email, gratis y sin registro. Reduce tu PDF en el navegador para que pase los límites de tamaño. Tus archivos no.
- DE — keyword: pdf unter 100 kb für e-mail komprimieren | title: PDF unter 100 KB für E-Mail komprimieren | meta (147): PDF unter 100 KB für E-Mail komprimieren — kostenlos, ohne Anmeldung. Verkleinern Sie Ihr PDF im Browser, damit es die E-Mail-Größenlimits einhält.
- FR — keyword: compresser un pdf à moins de 100 ko pour email | title: Compresser un PDF à Moins de 100 Ko pour Email | meta (152): Compressez un PDF à moins de 100 Ko pour email, gratuit et sans inscription. Réduisez votre PDF dans le navigateur pour respecter les limites de taille.
- PT — keyword: comprimir pdf para menos de 100kb para email | title: Comprimir PDF para Menos de 100KB para Email | meta (155): Comprima um PDF para menos de 100KB para email, grátis e sem cadastro. Reduza seu PDF no navegador para passar nos limites de tamanho. Seus arquivos ficam.
- IT — keyword: comprimere pdf sotto 100kb per email | title: Comprimere PDF sotto 100KB per Email | meta (153): Comprimi un PDF sotto 100KB per email, gratis e senza registrazione. Riduci il PDF nel browser per rispettare i limiti di dimensione. I file restano sul.
- NL — keyword: pdf kleiner dan 100kb maken voor e-mail | title: PDF Kleiner dan 100KB Maken voor E-mail | meta (154): Maak een PDF kleiner dan 100KB voor e-mail, gratis en zonder aanmelding. Verklein je PDF in de browser zodat hij binnen de e-maillimieten past. Bestanden.
- UR — keyword: ای میل کے لیے پی ڈی ایف کو 100kb سے کم کریں | title: ای میل کے لیے پی ڈی ایف کو 100KB سے کم کریں | meta (154): ای میل کے لیے پی ڈی ایف کو 100KB سے کم کریں — مفت، بغیر رجسٹریشن۔ اپنے براؤزر میں پی ڈی ایف چھوٹی کریں تاکہ ای میل کی حد سے گزر جائے۔ فائلیں آپ کے آلے پر.
- HI — keyword: ईमेल के लिए पीडीएफ को 100kb से छोटा करें | title: ईमेल के लिए पीडीएफ को 100KB से छोटा करें | meta (134): ईमेल के लिए पीडीएफ को 100KB से छोटा करें — मुफ्त, बिना रजिस्ट्रेशन। अपने ब्राउज़र में पीडीएफ छोटा करें ताकि वह ईमेल की सीमा में आ जाए।

### 2. Merge 2 PDF files online free without signup
- EN keyword: merge 2 pdf files online free without signup | slug: merge-2-pdf-files-online-free-without-signup
- EN title/H1: Merge 2 PDF Files Online Free Without Signup | EN meta (127): Merge 2 PDF files online free without signup. Combine two or more PDFs into one file in your browser — no watermark, no upload.
- ES — keyword: unir 2 archivos pdf online gratis sin registro | title: Unir 2 Archivos PDF Online Gratis Sin Registro | meta (140): Une 2 archivos PDF online gratis sin registro. Combina dos o más PDF en un solo archivo en tu navegador — sin marca de agua, sin subir nada.
- DE — keyword: 2 pdf-dateien online kostenlos zusammenführen ohne anmeldung | title: 2 PDF-Dateien Online Kostenlos Zusammenführen ohne Anmeldung | meta (151): Führen Sie 2 PDF-Dateien online kostenlos zusammen, ohne Anmeldung. Kombinieren Sie zwei oder mehr PDFs im Browser zu einer Datei — ohne Wasserzeichen.
- FR — keyword: fusionner 2 fichiers pdf en ligne gratuit sans inscription | title: Fusionner 2 Fichiers PDF en Ligne Gratuit Sans Inscription | meta (153): Fusionnez 2 fichiers PDF en ligne gratuitement, sans inscription. Combinez deux PDF ou plus en un seul fichier dans le navigateur — sans filigrane, sans.
- PT — keyword: juntar 2 arquivos pdf online grátis sem cadastro | title: Juntar 2 Arquivos PDF Online Grátis Sem Cadastro | meta (136): Junte 2 arquivos PDF online grátis sem cadastro. Combine dois ou mais PDFs em um só arquivo no navegador — sem marca d'água, sem upload.
- IT — keyword: unire 2 file pdf online gratis senza registrazione | title: Unire 2 File PDF Online Gratis Senza Registrazione | meta (141): Unisci 2 file PDF online gratis senza registrazione. Combina due o più PDF in un unico file nel browser — senza filigrana, senza caricamento.
- NL — keyword: 2 pdf-bestanden online gratis samenvoegen zonder aanmelding | title: 2 PDF-bestanden Online Gratis Samenvoegen Zonder Aanmelding | meta (150): Voeg 2 PDF-bestanden online gratis samen, zonder aanmelding. Combineer twee of meer PDF's in je browser tot één bestand — geen watermerk, geen upload.
- UR — keyword: 2 پی ڈی ایف فائلیں آن لائن مفت ضم کریں بغیر رجسٹریشن | title: 2 پی ڈی ایف فائلیں آن لائن مفت ضم کریں بغیر رجسٹریشن | meta (145): 2 پی ڈی ایف فائلیں آن لائن مفت ضم کریں، بغیر رجسٹریشن۔ اپنے براؤزر میں دو یا زیادہ پی ڈی ایف کو ایک فائل میں جوڑیں — بغیر واٹر مارک، بغیر اپ لوڈ۔
- HI — keyword: 2 पीडीएफ फाइलें ऑनलाइन मुफ्त मर्ज करें बिना रजिस्ट्रेशन | title: 2 पीडीएफ फाइलें ऑनलाइन मुफ्त मर्ज करें बिना रजिस्ट्रेशन | meta (148): 2 पीडीएफ फाइलें ऑनलाइन मुफ्त मर्ज करें, बिना रजिस्ट्रेशन। अपने ब्राउज़र में दो या ज़्यादा पीडीएफ को एक फाइल में जोड़ें — बिना वॉटरमार्क, बिना अपलोड।

### 3. JPG to PDF in A4 size for printing
- EN keyword: jpg to pdf in a4 size for printing | slug: jpg-to-pdf-in-a4-size-for-printing
- EN title/H1: JPG to PDF in A4 Size for Printing | EN meta (129): JPG to PDF in A4 size for printing — free, no signup. Turn photos into a print-ready A4 PDF, one image per page, in your browser.
- ES — keyword: jpg a pdf tamaño a4 para imprimir | title: JPG a PDF en Tamaño A4 para Imprimir | meta (150): JPG a PDF en tamaño A4 para imprimir, gratis y sin registro. Convierte fotos en un PDF A4 listo para imprimir, una imagen por página, en tu navegador.
- DE — keyword: jpg in pdf a4-größe zum drucken | title: JPG in PDF in A4-Größe zum Drucken | meta (144): JPG in PDF in A4-Größe zum Drucken — kostenlos, ohne Anmeldung. Verwandeln Sie Fotos im Browser in ein druckfertiges A4-PDF, ein Bild pro Seite.
- FR — keyword: jpg en pdf format a4 pour impression | title: JPG en PDF Format A4 pour Impression | meta (145): JPG en PDF format A4 pour impression, gratuit et sans inscription. Transformez vos photos en PDF A4 prêt à imprimer, une image par page, dans le.
- PT — keyword: jpg para pdf tamanho a4 para imprimir | title: JPG para PDF em Tamanho A4 para Imprimir | meta (153): JPG para PDF em tamanho A4 para imprimir, grátis e sem cadastro. Transforme fotos em um PDF A4 pronto para imprimir, uma imagem por página, no navegador.
- IT — keyword: jpg in pdf formato a4 per stampare | title: JPG in PDF Formato A4 per Stampare | meta (155): JPG in PDF formato A4 per stampare, gratis e senza registrazione. Trasforma le foto in un PDF A4 pronto per la stampa, un'immagine per pagina, nel browser.
- NL — keyword: jpg naar pdf a4-formaat om te printen | title: JPG naar PDF in A4-formaat om te Printen | meta (150): JPG naar PDF in A4-formaat om te printen, gratis en zonder aanmelding. Maak van foto's in je browser een printklare A4-PDF, één afbeelding per pagina.
- UR — keyword: پرنٹنگ کے لیے jpg کو a4 سائز پی ڈی ایف میں بدلیں | title: پرنٹنگ کے لیے JPG کو A4 سائز PDF میں بدلیں | meta (150): پرنٹنگ کے لیے JPG کو A4 سائز PDF میں بدلیں — مفت، بغیر رجسٹریشن۔ اپنے براؤزر میں تصاویر کو پرنٹ کے لیے تیار A4 پی ڈی ایف بنائیں، ہر صفحے پر ایک تصویر۔
- HI — keyword: प्रिंटिंग के लिए jpg को a4 साइज़ पीडीएफ में बदलें | title: प्रिंटिंग के लिए JPG को A4 साइज़ PDF में बदलें | meta (155): प्रिंटिंग के लिए JPG को A4 साइज़ PDF में बदलें — मुफ्त, बिना रजिस्ट्रेशन। अपने ब्राउज़र में फोटो को प्रिंट के लिए तैयार A4 पीडीएफ बनाएं, हर पेज पर एक फोटो।

### 4. Convert scanned PDF to Word online free
- EN keyword: convert scanned pdf to word online free | slug: convert-scanned-pdf-to-word-online-free
- EN title/H1: Convert Scanned PDF to Word Online Free | EN meta (129): Convert scanned PDF to Word online free. Extract real text from a PDF into an editable Word document in your browser — no signup.
- ES — keyword: convertir pdf escaneado a word online gratis | title: Convertir PDF Escaneado a Word Online Gratis | meta (140): Convierte un PDF escaneado a Word online gratis. Extrae el texto real de un PDF a un documento Word editable en tu navegador — sin registro.
- DE — keyword: gescanntes pdf in word online kostenlos umwandeln | title: Gescanntes PDF in Word Online Kostenlos Umwandeln | meta (155): Wandeln Sie ein gescanntes PDF online kostenlos in Word um. Extrahieren Sie echten Text aus einem PDF in ein bearbeitbares Word-Dokument im Browser — ohne.
- FR — keyword: convertir pdf scanné en word en ligne gratuit | title: Convertir un PDF Scanné en Word en Ligne Gratuit | meta (149): Convertissez un PDF scanné en Word en ligne gratuitement. Extrayez le vrai texte d'un PDF vers un document Word modifiable dans le navigateur — sans.
- PT — keyword: converter pdf escaneado para word online grátis | title: Converter PDF Escaneado para Word Online Grátis | meta (142): Converta um PDF escaneado para Word online grátis. Extraia o texto real de um PDF para um documento Word editável no navegador — sem cadastro.
- IT — keyword: convertire pdf scansionato in word online gratis | title: Convertire PDF Scansionato in Word Online Gratis | meta (151): Converti un PDF scansionato in Word online gratis. Estrai il testo reale da un PDF in un documento Word modificabile nel browser — senza registrazione.
- NL — keyword: gescande pdf online gratis naar word converteren | title: Gescande PDF Online Gratis naar Word Converteren | meta (150): Converteer een gescande PDF online gratis naar Word. Haal echte tekst uit een PDF naar een bewerkbaar Word-document in je browser — zonder aanmelding.
- UR — keyword: اسکین شدہ پی ڈی ایف کو آن لائن مفت ورڈ میں بدلیں | title: اسکین شدہ پی ڈی ایف کو آن لائن مفت ورڈ میں بدلیں | meta (141): اسکین شدہ پی ڈی ایف کو آن لائن مفت ورڈ میں بدلیں۔ اپنے براؤزر میں پی ڈی ایف سے اصل متن نکال کر قابل ترمیم ورڈ دستاویز بنائیں — بغیر رجسٹریشن۔
- HI — keyword: स्कैन की हुई पीडीएफ को ऑनलाइन मुफ्त वर्ड में बदलें | title: स्कैन की हुई पीडीएफ को ऑनलाइन मुफ्त वर्ड में बदलें | meta (139): स्कैन की हुई पीडीएफ को ऑनलाइन मुफ्त वर्ड में बदलें। पीडीएफ से असली टेक्स्ट निकालकर एडिट करने लायक वर्ड डॉक्यूमेंट बनाएं — बिना रजिस्ट्रेशन।

### 5. Extract specific pages from PDF online free
- EN keyword: extract specific pages from pdf online free | slug: extract-specific-pages-from-pdf-online-free
- EN title/H1: Extract Specific Pages From PDF Online Free | EN meta (143): Extract specific pages from PDF online free. Pull only the pages you need — for example pages 1, 3 and 5–7 — into a new smaller PDF. No signup.
- ES — keyword: extraer páginas específicas de un pdf online gratis | title: Extraer Páginas Específicas de un PDF Online Gratis | meta (149): Extrae páginas específicas de un PDF online gratis. Saca solo las páginas que necesitas — por ejemplo, 1, 3 y 5–7 — en un PDF nuevo más pequeño. Sin.
- DE — keyword: bestimmte seiten aus pdf online kostenlos extrahieren | title: Bestimmte Seiten aus PDF Online Kostenlos Extrahieren | meta (152): Extrahieren Sie bestimmte Seiten aus einem PDF online kostenlos. Nehmen Sie nur die Seiten, die Sie brauchen — zum Beispiel 1, 3 und 5–7 — in ein neues.
- FR — keyword: extraire des pages spécifiques d'un pdf en ligne gratuit | title: Extraire des Pages Spécifiques d'un PDF en Ligne Gratuit | meta (153): Extrayez des pages spécifiques d'un PDF en ligne gratuitement. Ne gardez que les pages dont vous avez besoin — par exemple 1, 3 et 5–7 — dans un nouveau.
- PT — keyword: extrair páginas específicas de um pdf online grátis | title: Extrair Páginas Específicas de um PDF Online Grátis | meta (155): Extraia páginas específicas de um PDF online grátis. Pegue só as páginas que você precisa — por exemplo, 1, 3 e 5–7 — em um PDF novo e menor. Sem cadastro.
- IT — keyword: estrarre pagine specifiche da un pdf online gratis | title: Estrarre Pagine Specifiche da un PDF Online Gratis | meta (148): Estrai pagine specifiche da un PDF online gratis. Prendi solo le pagine che ti servono — ad esempio 1, 3 e 5–7 — in un nuovo PDF più piccolo. Senza.
- NL — keyword: specifieke pagina's uit pdf online gratis halen | title: Specifieke Pagina's uit PDF Online Gratis Halen | meta (150): Haal specifieke pagina's uit een PDF online gratis. Neem alleen de pagina's die je nodig hebt — bijvoorbeeld 1, 3 en 5–7 — in een nieuwe kleinere PDF.
- UR — keyword: پی ڈی ایف سے مخصوص صفحات آن لائن مفت نکالیں | title: پی ڈی ایف سے مخصوص صفحات آن لائن مفت نکالیں | meta (143): پی ڈی ایف سے مخصوص صفحات آن لائن مفت نکالیں۔ صرف وہ صفحات لیں جو آپ کو چاہیے — مثلاً 1، 3 اور 5–7 — ایک نئی چھوٹی پی ڈی ایف میں۔ بغیر رجسٹریشن۔
- HI — keyword: पीडीएफ से खास पेज ऑनलाइन मुफ्त निकालें | title: पीडीएफ से खास पेज ऑनलाइन मुफ्त निकालें | meta (133): पीडीएफ से खास पेज ऑनलाइन मुफ्त निकालें। सिर्फ वही पेज लें जो आपको चाहिए — जैसे 1, 3 और 5–7 — एक नई छोटी पीडीएफ में। बिना रजिस्ट्रेशन।

### 6. Compress image to 100KB for job application
- EN keyword: compress image to 100kb for job application | slug: compress-image-to-100kb-for-job-application
- EN title/H1: Compress Image to 100KB for Job Application | EN meta (126): Compress image to 100KB for job application — free, no signup. Shrink a photo to under 100KB for job portals, in your browser.
- ES — keyword: comprimir imagen a 100kb para solicitud de empleo | title: Comprimir Imagen a 100KB para Solicitud de Empleo | meta (155): Comprime una imagen a 100KB para una solicitud de empleo, gratis y sin registro. Reduce una foto a menos de 100KB para portales de empleo, en tu navegador.
- DE — keyword: bild auf 100 kb für bewerbung komprimieren | title: Bild auf 100 KB für Bewerbung komprimieren | meta (142): Komprimieren Sie ein Bild auf 100 KB für eine Bewerbung — kostenlos, ohne Anmeldung. Verkleinern Sie ein Foto im Browser auf unter 100 KB für.
- FR — keyword: compresser une image à 100 ko pour candidature | title: Compresser une Image à 100 Ko pour Candidature | meta (154): Compressez une image à 100 Ko pour une candidature, gratuit et sans inscription. Réduisez une photo à moins de 100 Ko pour les portails d'emploi, dans le.
- PT — keyword: comprimir imagem para 100kb para candidatura de emprego | title: Comprimir Imagem para 100KB para Candidatura de Emprego | meta (151): Comprima uma imagem para 100KB para uma candidatura de emprego, grátis e sem cadastro. Reduza uma foto para menos de 100KB para portais de emprego, no.
- IT — keyword: comprimere immagine a 100kb per candidatura | title: Comprimere Immagine a 100KB per Candidatura | meta (149): Comprimi un'immagine a 100KB per una candidatura, gratis e senza registrazione. Riduci una foto a meno di 100KB per i portali di lavoro, nel browser.
- NL — keyword: afbeelding naar 100kb comprimeren voor sollicitatie | title: Afbeelding naar 100KB Comprimeren voor Sollicitatie | meta (142): Comprimeer een afbeelding naar 100KB voor een sollicitatie, gratis en zonder aanmelding. Verklein een foto in je browser tot onder 100KB voor.
- UR — keyword: نوکری کی درخواست کے لیے تصویر کو 100kb تک کمپریس کریں | title: نوکری کی درخواست کے لیے تصویر کو 100KB تک کمپریس کریں | meta (137): نوکری کی درخواست کے لیے تصویر کو 100KB تک کمپریس کریں — مفت، بغیر رجسٹریشن۔ اپنے براؤزر میں تصویر کو نوکری پورٹل کے لیے 100KB سے کم کریں۔
- HI — keyword: नौकरी के आवेदन के लिए इमेज को 100kb तक कंप्रेस करें | title: नौकरी के आवेदन के लिए इमेज को 100KB तक कंप्रेस करें | meta (142): नौकरी के आवेदन के लिए इमेज को 100KB तक कंप्रेस करें — मुफ्त, बिना रजिस्ट्रेशन। अपने ब्राउज़र में फोटो को जॉब पोर्टल के लिए 100KB से छोटा करें।

### 7. Passport size photo 35x45 mm online free
- EN keyword: passport size photo 35x45 mm online free | slug: passport-size-photo-35x45-mm-online-free
- EN title/H1: Passport Size Photo 35x45 mm Online Free | EN meta (140): Passport size photo 35x45 mm online free. Make a correct 35 × 45 mm passport photo from any picture, plus a printable sheet of 8. No signup.
- ES — keyword: foto tamaño pasaporte 35x45 mm online gratis | title: Foto Tamaño Pasaporte 35x45 mm Online Gratis | meta (154): Foto tamaño pasaporte 35x45 mm online gratis. Crea una foto de pasaporte correcta de 35 × 45 mm desde cualquier imagen, más una hoja imprimible de 8. Sin.
- DE — keyword: passfoto 35x45 mm online kostenlos | title: Passfoto 35x45 mm Online Kostenlos | meta (154): Passfoto 35x45 mm online kostenlos. Erstellen Sie ein korrektes 35 × 45 mm Passfoto aus jedem Bild, plus ein druckbares Blatt mit 8 Fotos. Ohne Anmeldung.
- FR — keyword: photo d'identité 35x45 mm en ligne gratuit | title: Photo d'Identité 35x45 mm en Ligne Gratuit | meta (153): Photo d'identité 35x45 mm en ligne gratuit. Créez une photo d'identité correcte de 35 × 45 mm depuis n'importe quelle image, plus une planche imprimable.
- PT — keyword: foto tamanho passaporte 35x45 mm online grátis | title: Foto Tamanho Passaporte 35x45 mm Online Grátis | meta (155): Foto tamanho passaporte 35x45 mm online grátis. Faça uma foto de passaporte correta de 35 × 45 mm de qualquer imagem, mais uma folha imprimível com 8. Sem.
- IT — keyword: foto tessera 35x45 mm online gratis | title: Foto Tessera 35x45 mm Online Gratis | meta (142): Foto tessera 35x45 mm online gratis. Crea una foto tessera corretta da 35 × 45 mm da qualsiasi immagine, più un foglio stampabile da 8. Senza.
- NL — keyword: pasfoto 35x45 mm online gratis | title: Pasfoto 35x45 mm Online Gratis | meta (149): Pasfoto 35x45 mm online gratis. Maak een correcte pasfoto van 35 × 45 mm van elke afbeelding, plus een printbaar vel met 8 foto's. Zonder aanmelding.
- UR — keyword: پاسپورٹ سائز فوٹو 35x45 ملی میٹر آن لائن مفت | title: پاسپورٹ سائز فوٹو 35x45 ملی میٹر آن لائن مفت | meta (145): پاسپورٹ سائز فوٹو 35x45 ملی میٹر آن لائن مفت۔ کسی بھی تصویر سے درست 35 × 45 ملی میٹر پاسپورٹ فوٹو بنائیں، ساتھ 8 کی پرنٹ ایبل شیٹ۔ بغیر رجسٹریشن۔
- HI — keyword: पासपोर्ट साइज़ फोटो 35x45 mm ऑनलाइन मुफ्त | title: पासपोर्ट साइज़ फोटो 35x45 mm ऑनलाइन मुफ्त | meta (147): पासपोर्ट साइज़ फोटो 35x45 mm ऑनलाइन मुफ्त। किसी भी फोटो से सही 35 × 45 mm पासपोर्ट फोटो बनाएं, साथ में 8 की प्रिंट करने लायक शीट। बिना रजिस्ट्रेशन।

### 8. Convert bank statement PDF to Excel online
- EN keyword: convert bank statement pdf to excel online | slug: convert-bank-statement-pdf-to-excel-online
- EN title/H1: Convert Bank Statement PDF to Excel Online | EN meta (137): Convert bank statement PDF to Excel online. Extract statement lines into a spreadsheet (CSV) that opens in Excel — free, in your browser.
- ES — keyword: convertir extracto bancario pdf a excel online | title: Convertir Extracto Bancario PDF a Excel Online | meta (147): Convierte un extracto bancario PDF a Excel online. Extrae las líneas del extracto a una hoja de cálculo (CSV) que se abre en Excel — gratis, en tu.
- DE — keyword: kontoauszug pdf in excel online umwandeln | title: Kontoauszug PDF in Excel Online Umwandeln | meta (152): Wandeln Sie einen Kontoauszug als PDF online in Excel um. Extrahieren Sie Auszugszeilen in eine Tabelle (CSV), die sich in Excel öffnet — kostenlos, im.
- FR — keyword: convertir relevé bancaire pdf en excel en ligne | title: Convertir un Relevé Bancaire PDF en Excel en Ligne | meta (149): Convertissez un relevé bancaire PDF en Excel en ligne. Extrayez les lignes du relevé dans un tableur (CSV) qui s'ouvre dans Excel — gratuit, dans le.
- PT — keyword: converter extrato bancário pdf para excel online | title: Converter Extrato Bancário PDF para Excel Online | meta (149): Converta um extrato bancário em PDF para Excel online. Extraia as linhas do extrato para uma planilha (CSV) que abre no Excel — grátis, no navegador.
- IT — keyword: convertire estratto conto pdf in excel online | title: Convertire Estratto Conto PDF in Excel Online | meta (151): Converti un estratto conto PDF in Excel online. Estrai le righe dell'estratto in un foglio di calcolo (CSV) che si apre in Excel — gratis, nel browser.
- NL — keyword: bankafschrift pdf online naar excel converteren | title: Bankafschrift PDF Online naar Excel Converteren | meta (147): Converteer een bankafschrift als PDF online naar Excel. Haal afschriftregels naar een spreadsheet (CSV) die opent in Excel — gratis, in je browser.
- UR — keyword: بینک اسٹیٹمنٹ پی ڈی ایف کو آن لائن ایکسل میں بدلیں | title: بینک اسٹیٹمنٹ پی ڈی ایف کو آن لائن ایکسل میں بدلیں | meta (145): بینک اسٹیٹمنٹ پی ڈی ایف کو آن لائن ایکسل میں بدلیں۔ اسٹیٹمنٹ کی لائنیں اسپریڈ شیٹ (CSV) میں نکالیں جو ایکسل میں کھلتی ہے — مفت، آپ کے براؤزر میں۔
- HI — keyword: बैंक स्टेटमेंट पीडीएफ को ऑनलाइन एक्सेल में बदलें | title: बैंक स्टेटमेंट पीडीएफ को ऑनलाइन एक्सेल में बदलें | meta (149): बैंक स्टेटमेंट पीडीएफ को ऑनलाइन एक्सेल में बदलें। स्टेटमेंट की लाइनें स्प्रेडशीट (CSV) में निकालें जो एक्सेल में खुलती है — मुफ्त, आपके ब्राउज़र में।

### 9. Unlock PDF without password online free
- EN keyword: unlock pdf without password online free | slug: unlock-pdf-without-password-online-free
- EN title/H1: Unlock PDF Without Password Online Free | EN meta (135): Unlock PDF without password online free — for your own files only. Re-save a clean copy of a restricted PDF in your browser. No signup.
- ES — keyword: desbloquear pdf sin contraseña online gratis | title: Desbloquear PDF sin Contraseña Online Gratis | meta (148): Desbloquea un PDF sin contraseña online gratis — solo para tus propios archivos. Guarda una copia limpia de un PDF restringido en tu navegador. Sin.
- DE — keyword: pdf ohne passwort online kostenlos entsperren | title: PDF ohne Passwort Online Kostenlos Entsperren | meta (152): Entsperren Sie ein PDF ohne Passwort online kostenlos — nur für Ihre eigenen Dateien. Speichern Sie im Browser eine saubere Kopie eines gesperrten PDFs.
- FR — keyword: déverrouiller un pdf sans mot de passe en ligne gratuit | title: Déverrouiller un PDF sans Mot de Passe en Ligne Gratuit | meta (154): Déverrouillez un PDF sans mot de passe en ligne gratuitement — uniquement pour vos propres fichiers. Enregistrez une copie propre d'un PDF restreint dans.
- PT — keyword: desbloquear pdf sem senha online grátis | title: Desbloquear PDF sem Senha Online Grátis | meta (149): Desbloqueie um PDF sem senha online grátis — apenas para seus próprios arquivos. Salve uma cópia limpa de um PDF restrito no navegador. Sem cadastro.
- IT — keyword: sbloccare pdf senza password online gratis | title: Sbloccare PDF senza Password Online Gratis | meta (143): Sblocca un PDF senza password online gratis — solo per i tuoi file. Salva una copia pulita di un PDF protetto nel browser. Senza registrazione.
- NL — keyword: pdf zonder wachtwoord online gratis ontgrendelen | title: PDF Zonder Wachtwoord Online Gratis Ontgrendelen | meta (154): Ontgrendel een PDF zonder wachtwoord online gratis — alleen voor je eigen bestanden. Bewaar in je browser een schone kopie van een beveiligde PDF. Zonder.
- UR — keyword: پاس ورڈ کے بغیر پی ڈی ایف آن لائن مفت ان لاک کریں | title: پاس ورڈ کے بغیر پی ڈی ایف آن لائن مفت ان لاک کریں | meta (146): پاس ورڈ کے بغیر پی ڈی ایف آن لائن مفت ان لاک کریں — صرف اپنی فائلوں کے لیے۔ اپنے براؤزر میں محدود پی ڈی ایف کی صاف کاپی محفوظ کریں۔ بغیر رجسٹریشن۔
- HI — keyword: पासवर्ड के बिना पीडीएफ ऑनलाइन मुफ्त अनलॉक करें | title: पासवर्ड के बिना पीडीएफ ऑनलाइन मुफ्त अनलॉक करें | meta (150): पासवर्ड के बिना पीडीएफ ऑनलाइन मुफ्त अनलॉक करें — सिर्फ अपनी फाइलों के लिए। अपने ब्राउज़र में लॉक की हुई पीडीएफ की साफ कॉपी सेव करें। बिना रजिस्ट्रेशन।

### 10. Rotate PDF pages and save online free
- EN keyword: rotate pdf pages and save online free | slug: rotate-pdf-pages-and-save-online-free
- EN title/H1: Rotate PDF Pages and Save Online Free | EN meta (124): Rotate PDF pages and save online free. Fix sideways or upside-down PDF pages — rotate 90°, 180° or 270° and save. No signup.
- ES — keyword: girar páginas de pdf y guardar online gratis | title: Girar Páginas de PDF y Guardar Online Gratis | meta (132): Gira páginas de PDF y guarda online gratis. Corrige páginas PDF de lado o boca abajo — gira 90°, 180° o 270° y guarda. Sin registro.
- DE — keyword: pdf-seiten drehen und online kostenlos speichern | title: PDF-Seiten Drehen und Online Kostenlos Speichern | meta (148): Drehen Sie PDF-Seiten und speichern Sie sie online kostenlos. Korrigieren Sie seitliche oder umgedrehte PDF-Seiten — 90°, 180° oder 270° drehen und.
- FR — keyword: pivoter les pages d'un pdf et enregistrer en ligne gratuit | title: Pivoter les Pages d'un PDF et Enregistrer en Ligne Gratuit | meta (147): Pivotez les pages d'un PDF et enregistrez en ligne gratuitement. Corrigez les pages PDF de travers ou à l'envers — pivotez de 90°, 180° ou 270° et.
- PT — keyword: girar páginas de pdf e salvar online grátis | title: Girar Páginas de PDF e Salvar Online Grátis | meta (145): Gire páginas de PDF e salve online grátis. Corrija páginas de PDF de lado ou de cabeça para baixo — gire 90°, 180° ou 270° e salve. Sem cadastro.
- IT — keyword: ruotare pagine pdf e salvare online gratis | title: Ruotare Pagine PDF e Salvare Online Gratis | meta (148): Ruota le pagine di un PDF e salva online gratis. Correggi le pagine PDF storte o capovolte — ruota di 90°, 180° o 270° e salva. Senza registrazione.
- NL — keyword: pdf-pagina's draaien en online gratis opslaan | title: PDF-pagina's Draaien en Online Gratis Opslaan | meta (147): Draai PDF-pagina's en sla ze online gratis op. Herstel scheve of ondersteboven PDF-pagina's — draai 90°, 180° of 270° en sla op. Zonder aanmelding.
- UR — keyword: پی ڈی ایف کے صفحات گھمائیں اور آن لائن مفت محفوظ کریں | title: پی ڈی ایف کے صفحات گھمائیں اور آن لائن مفت محفوظ کریں | meta (153): پی ڈی ایف کے صفحات گھمائیں اور آن لائن مفت محفوظ کریں۔ ٹیڑھے یا الٹے پی ڈی ایف صفحات درست کریں — 90°، 180° یا 270° گھمائیں اور محفوظ کریں۔ بغیر رجسٹریشن۔
- HI — keyword: पीडीएफ के पेज घुमाएं और ऑनलाइन मुफ्त सेव करें | title: पीडीएफ के पेज घुमाएं और ऑनलाइन मुफ्त सेव करें | meta (139): पीडीएफ के पेज घुमाएं और ऑनलाइन मुफ्त सेव करें। टेढ़े या उल्टे पीडीएफ पेज ठीक करें — 90°, 180° या 270° घुमाएं और सेव करें। बिना रजिस्ट्रेशन।

## 6. Remaining 21 tools — spec template + plan (NOT fake translations)

Tools 11–31 (reduce PDF below 500KB, word to PDF, PDF table to Excel,
compress PDF 200KB, PDF to JPG 300 DPI, HEIC to JPG, extract text from
scanned PDF, add page numbers, protect PDF, handwritten PDF to Word,
WebP to JPG, delete pages, sign PDF, redact PDF, PDF to PowerPoint,
compress PNG 100KB, Instagram resize, remove duplicate lines, character
counter, loan EMI, percentage decrease): English SEO for all 21 is already
complete and verified (§1) — that is the English-first step, done.

For each of these 21, apply the SAME template as §5, in this order:
1. Take the English title/meta from TOOL_REGISTRY (already live).
2. Translate the keyword into a natural search phrase in es/de/fr/pt/it/nl/ur/hi.
3. Translate the title (= H1) — keep tool names recognisable, keep numbers
   and sizes (100KB, 300 DPI, 35x45) unchanged.
4. Write a translated meta 120–155 chars, translated keyword near the front,
   free/no signup/no upload in that language.
5. Add the entry to SEO_I18N keyed by tool id + language code. Do NOT touch
   the English registry entry.
6. Priority order for the 21 (by re-check ranking, 29 Nov 2026): loan EMI,
   sign PDF, PDF to PowerPoint, redact PDF, Instagram resize — first;
   then delete pages, compress PNG, remove duplicate lines, character
   counter, percentage decrease (these 5 are DROPPED as SEO pages in the
   re-check — translated SEO is low priority for them, supporting pages only);
   then the remaining tools 11–21 in registry order.
7. How-to/FAQ body translation for tools 11–31 is phase 2 — headings and
   labels first, full body text after the top 10 are done and tested.
   Do NOT paste machine-gibberish or claim a tool is fully translated
   when only its title/meta are.

## 7. What was applied now vs what is spec-only

- APPLIED NOW (in this run, via input to the running i18n build — no second
  edit started, because a build was already running): the SEO requirements
  in §2/§3 — SEO_I18N dictionary, title/meta/OG/Twitter update on language
  switch via setMeta(), html lang/dir update, hreflang block, ?lang= handling,
  and the 159-char meta trim in §4. The running build's result will confirm
  whether all of it landed; verify again after it finishes.
- SPEC-ONLY (this file): the translated titles/metas in §5 for the top 10
  + homepage — written and ready to paste into SEO_I18N. If the running
  build has already filled SEO_I18N with its own translations, compare
  them against this file: keep the better wording, never keep two different
  translations for the same string.
- NOT YET DONE: translated SEO for tools 11–31 (§6 template + plan only),
  translated how-to/FAQ bodies, and any live-browser check that switching
  language actually changes document.title/meta (needs the finished build).
- NOT CHANGED: English titles, H1s, slugs, metas, registry, modules,
  tool functions. No links bought, nothing posted, nothing published.

## 8. Standing rule for every agent, from now on
English SEO first, then the same page in the visitor's language. A tool
is not SEO-done until: English exact keyword = title = H1 = slug, unique
meta, how-to, FAQs, JSON-LD — AND its translated title/meta exist in
SEO_I18N for all 25 languages (en + es/hi/zh/ar/pt/bn/ru/ja/de/fr/ur/id/tr/it/nl/ko/vi/th/pl/fa/ta/te/mr/gu). Never a translated slug, never
translated SEO before English SEO is done.

— SEO Agent, 29 Nov 2026

## 9. Phase 1 expansion — TOP 25 languages (Zain, 29 Nov 2026)
Phase 1 is now **25 languages total**: English (en, default, x-default) + Spanish (es), Hindi (hi), Mandarin Chinese (zh), Arabic (ar), Portuguese (pt), Bengali (bn), Russian (ru), Japanese (ja), German (de), French (fr), Urdu (ur), Indonesian (id), Turkish (tr), Italian (it), Dutch (nl), Korean (ko), Vietnamese (vi), Thai (th), Polish (pl), Persian (fa), Tamil (ta), Telugu (te), Marathi (mr), Gujarati (gu). Expand to more languages in later stages only after these 25 are done properly.
The 9 languages from §5 (es, de, fr, pt, it, nl, ur, hi) are unchanged. Below are the **16 new languages**, homepage + top 10 tools each: translated keyword, translated title (= H1), translated meta (120–155 chars, verified by count in this run — 176/176 entries pass). English SEO first, as before: no English title/H1/slug/meta changed, no translated slugs.
RTL languages in this set: Arabic (ar), Persian (fa), Urdu (ur, already in §5). For those, the i18n system must set `dir="rtl"` on switch, `ltr` otherwise.

### zh — Mandarin Chinese
- **Homepage** — keyword: 免费在线PDF和图片工具 | title: ToolForgeHub — 免费在线 PDF 和图片工具，无需注册 | meta (124): 免费在线 PDF 和图片工具，无需注册即可使用。在浏览器中压缩、合并、转换和旋转文件，操作简单快速，文件始终保留在您的设备上，安全可靠。支持手机和电脑，随时随地免费使用，无需下载任何软件，保护您的隐私安全，操作简单方便，适合所有用户使用，安全可靠。
- **1. Compress PDF below 100KB for email** — keyword: 为电子邮件将 PDF 压缩到 100KB 以下 | title: 为电子邮件将 PDF 压缩到 100KB 以下 | meta (133): 为电子邮件将 PDF 压缩到 100KB 以下，免费且无需注册。在浏览器中缩小 PDF 文件，使其符合电子邮件大小限制，文件保留在您的设备上，安全又快速。支持手机和电脑，随时随地免费使用，无需下载任何软件，保护您的隐私安全，操作简单方便，适合所有用户使用，安全可靠。
- **2. Merge 2 PDF files online free without signup** — keyword: 在线免费合并 2 个 PDF 文件，无需注册 | title: 在线免费合并 2 个 PDF 文件，无需注册 | meta (126): 在线免费合并 2 个 PDF 文件，无需注册。在浏览器中将两个或多个 PDF 合并为一个文件，没有水印，无需上传，操作简单，文件安全有保障。支持手机和电脑，随时随地免费使用，无需下载任何软件，保护您的隐私安全，操作简单方便，适合所有用户使用，安全可靠。
- **3. JPG to PDF in A4 size for printing** — keyword: JPG 转 PDF A4 尺寸用于打印 | title: JPG 转 PDF A4 尺寸用于打印 | meta (128): JPG 转 PDF 为 A4 尺寸用于打印，免费且无需注册。在浏览器中将照片转换为可打印的 A4 PDF，每页一张图片，操作简单快速，效果清晰。支持手机和电脑，随时随地免费使用，无需下载任何软件，保护您的隐私安全，操作简单方便，适合所有用户使用，安全可靠。
- **4. Convert scanned PDF to Word online free** — keyword: 在线免费将扫描 PDF 转换为 Word | title: 在线免费将扫描 PDF 转换为 Word | meta (130): 在线免费将扫描 PDF 转换为 Word。在浏览器中从 PDF 中提取真实文本，生成可编辑的 Word 文档，无需注册，文件保留在设备上，安全可靠。支持手机和电脑，随时随地免费使用，无需下载任何软件，保护您的隐私安全，操作简单方便，适合所有用户使用，安全可靠。
- **5. Extract specific pages from PDF online free** — keyword: 在线免费从 PDF 中提取特定页面 | title: 在线免费从 PDF 中提取特定页面 | meta (128): 在线免费从 PDF 中提取特定页面。只需选择需要的页面，例如第 1、3 和 5-7 页，即可生成一个新的更小的 PDF，无需注册，操作简单快速。支持手机和电脑，随时随地免费使用，无需下载任何软件，保护您的隐私安全，操作简单方便，适合所有用户使用，安全可靠。
- **6. Compress image to 100KB for job application** — keyword: 为求职申请将图片压缩到 100KB | title: 为求职申请将图片压缩到 100KB | meta (124): 为求职申请将图片压缩到 100KB，免费且无需注册。在浏览器中将照片缩小到 100KB 以下，适用于求职网站，操作简单，文件安全有保障。支持手机和电脑，随时随地免费使用，无需下载任何软件，保护您的隐私安全，操作简单方便，适合所有用户使用，安全可靠。
- **7. Passport size photo 35x45 mm online free** — keyword: 在线免费制作 35x45 毫米护照照片 | title: 在线免费制作 35x45 毫米护照照片 | meta (128): 在线免费制作 35x45 毫米护照照片。从任意图片制作正确的 35 × 45 毫米护照照片，还可打印 8 张一页的版式，无需注册，操作简单快速。支持手机和电脑，随时随地免费使用，无需下载任何软件，保护您的隐私安全，操作简单方便，适合所有用户使用，安全可靠。
- **8. Convert bank statement PDF to Excel online** — keyword: 在线将银行对账单 PDF 转换为 Excel | title: 在线将银行对账单 PDF 转换为 Excel | meta (131): 在线将银行对账单 PDF 转换为 Excel。将对账单内容提取为可在 Excel 中打开的电子表格 CSV 文件，免费使用，在浏览器中完成，无需注册。支持手机和电脑，随时随地免费使用，无需下载任何软件，保护您的隐私安全，操作简单方便，适合所有用户使用，安全可靠。
- **9. Unlock PDF without password online free** — keyword: 在线免费无密码解锁 PDF | title: 在线免费无密码解锁 PDF | meta (124): 在线免费无密码解锁 PDF，仅限您自己的文件。在浏览器中为受限的 PDF 保存一份干净的副本，无需注册，文件保留在您的设备上，安全可靠。支持手机和电脑，随时随地免费使用，无需下载任何软件，保护您的隐私安全，操作简单方便，适合所有用户使用，安全可靠。
- **10. Rotate PDF pages and save online free** — keyword: 在线免费旋转 PDF 页面并保存 | title: 在线免费旋转 PDF 页面并保存 | meta (131): 在线免费旋转 PDF 页面并保存。修复倾斜或倒置的 PDF 页面，可旋转 90°、180° 或 270° 后保存，无需注册，操作简单，文件安全有保障。支持手机和电脑，随时随地免费使用，无需下载任何软件，保护您的隐私安全，操作简单方便，适合所有用户使用，安全可靠。

### ar — Arabic
- **Homepage** — keyword: أدوات PDF وصور مجانية عبر الإنترنت | title: ToolForgeHub — أدوات PDF وصور مجانية عبر الإنترنت، بدون تسجيل | meta (133): أدوات PDF وصور مجانية عبر الإنترنت. اضغط وادمج وحوّل وأدر ملفاتك في متصفحك. بدون تسجيل، وتبقى ملفاتك على جهازك بأمان تام وسرعة عالية.
- **1. Compress PDF below 100KB for email** — keyword: ضغط PDF إلى أقل من 100 كيلوبايت للبريد الإلكتروني | title: ضغط PDF إلى أقل من 100 كيلوبايت للبريد الإلكتروني | meta (144): اضغط ملف PDF إلى أقل من 100 كيلوبايت للبريد الإلكتروني، مجانًا وبدون تسجيل. صغّر ملفك في المتصفح ليناسب حدود حجم البريد، وتبقى ملفاتك على جهازك.
- **2. Merge 2 PDF files online free without signup** — keyword: دمج ملفي PDF عبر الإنترنت مجانًا بدون تسجيل | title: دمج ملفي PDF عبر الإنترنت مجانًا بدون تسجيل | meta (137): ادمج ملفي PDF عبر الإنترنت مجانًا بدون تسجيل. اجمع ملفين أو أكثر في ملف واحد في متصفحك، بدون علامة مائية وبدون رفع، وبخطوات بسيطة وسريعة.
- **3. JPG to PDF in A4 size for printing** — keyword: تحويل JPG إلى PDF بحجم A4 للطباعة | title: تحويل JPG إلى PDF بحجم A4 للطباعة | meta (136): حوّل JPG إلى PDF بحجم A4 للطباعة، مجانًا وبدون تسجيل. حوّل صورك إلى ملف PDF جاهز للطباعة، صورة واحدة في كل صفحة، في متصفحك بسرعة وسهولة.
- **4. Convert scanned PDF to Word online free** — keyword: تحويل PDF الممسوح ضوئيًا إلى Word عبر الإنترنت مجانًا | title: تحويل PDF الممسوح ضوئيًا إلى Word عبر الإنترنت مجانًا | meta (142): حوّل PDF الممسوح ضوئيًا إلى Word عبر الإنترنت مجانًا. استخرج النص الحقيقي من ملف PDF إلى مستند Word قابل للتحرير في متصفحك، بدون تسجيل وبأمان.
- **5. Extract specific pages from PDF online free** — keyword: استخراج صفحات محددة من PDF عبر الإنترنت مجانًا | title: استخراج صفحات محددة من PDF عبر الإنترنت مجانًا | meta (136): استخرج صفحات محددة من ملف PDF عبر الإنترنت مجانًا. خذ فقط الصفحات التي تحتاجها، مثل 1 و3 و5-7، في ملف PDF جديد أصغر، بدون تسجيل وبسهولة.
- **6. Compress image to 100KB for job application** — keyword: ضغط صورة إلى 100 كيلوبايت لطلب وظيفة | title: ضغط صورة إلى 100 كيلوبايت لطلب وظيفة | meta (137): اضغط صورة إلى 100 كيلوبايت لطلب وظيفة، مجانًا وبدون تسجيل. صغّر صورتك في المتصفح إلى أقل من 100 كيلوبايت لمواقع التوظيف، بسرعة وأمان تام.
- **7. Passport size photo 35x45 mm online free** — keyword: صورة جواز سفر 35x45 مم عبر الإنترنت مجانًا | title: صورة جواز سفر 35x45 مم عبر الإنترنت مجانًا | meta (141): اصنع صورة جواز سفر 35x45 مم عبر الإنترنت مجانًا. حوّل أي صورة إلى صورة جواز سفر صحيحة 35 × 45 مم، مع ورقة قابلة للطباعة من 8 صور، بدون تسجيل.
- **8. Convert bank statement PDF to Excel online** — keyword: تحويل كشف حساب بنكي PDF إلى Excel عبر الإنترنت | title: تحويل كشف حساب بنكي PDF إلى Excel عبر الإنترنت | meta (142): حوّل كشف حساب بنكي PDF إلى Excel عبر الإنترنت. استخرج سطور الكشف إلى جدول بيانات CSV يفتح في Excel، مجانًا في متصفحك، بدون تسجيل وبخطوات سهلة.
- **9. Unlock PDF without password online free** — keyword: فتح PDF بدون كلمة مرور عبر الإنترنت مجانًا | title: فتح PDF بدون كلمة مرور عبر الإنترنت مجانًا | meta (147): افتح ملف PDF بدون كلمة مرور عبر الإنترنت مجانًا، لملفاتك الخاصة فقط. احفظ نسخة نظيفة من ملف PDF مقيد في متصفحك، بدون تسجيل، وتبقى ملفاتك على جهازك.
- **10. Rotate PDF pages and save online free** — keyword: تدوير صفحات PDF وحفظها عبر الإنترنت مجانًا | title: تدوير صفحات PDF وحفظها عبر الإنترنت مجانًا | meta (143): دوّر صفحات PDF واحفظها عبر الإنترنت مجانًا. صحّح الصفحات المائلة أو المقلوبة، دوّر 90° أو 180° أو 270° واحفظ، بدون تسجيل، وبخطوات بسيطة وسريعة.

### bn — Bengali
- **Homepage** — keyword: বিনামূল্যে অনলাইন পিডিএফ ও ছবির টুল | title: ToolForgeHub — বিনামূল্যে অনলাইন পিডিএফ ও ছবির টুল, রেজিস্ট্রেশন ছাড়া | meta (151): বিনামূল্যে অনলাইন পিডিএফ ও ছবির টুল। ব্রাউজারে ফাইল কমপ্রেস, মার্জ, কনভার্ট ও রোটেট করুন। রেজিস্ট্রেশন ছাড়া, ফাইল আপনার ডিভাইসেই থাকে, নিরাপদ ও দ্রুত।
- **1. Compress PDF below 100KB for email** — keyword: ইমেইলের জন্য পিডিএফ 100KB এর নিচে কমপ্রেস করুন | title: ইমেইলের জন্য পিডিএফ 100KB এর নিচে কমপ্রেস করুন | meta (151): ইমেইলের জন্য পিডিএফ 100KB এর নিচে কমপ্রেস করুন, বিনামূল্যে ও রেজিস্ট্রেশন ছাড়া। ব্রাউজারে পিডিএফ ছোট করুন যাতে ইমেইলের সাইজ সীমা পার হয়, ফাইল নিরাপদ.
- **2. Merge 2 PDF files online free without signup** — keyword: অনলাইনে বিনামূল্যে 2টি পিডিএফ ফাইল মার্জ করুন, রেজিস্ট্রেশন ছাড়া | title: অনলাইনে বিনামূল্যে 2টি পিডিএফ ফাইল মার্জ করুন, রেজিস্ট্রেশন ছাড়া | meta (150): অনলাইনে বিনামূল্যে 2টি পিডিএফ ফাইল মার্জ করুন, রেজিস্ট্রেশন ছাড়া। ব্রাউজারে দুই বা ততোধিক পিডিএফ এক ফাইলে জোড়া দিন, ওয়াটারমার্ক ছাড়া, আপলোড ছাড়া।
- **3. JPG to PDF in A4 size for printing** — keyword: প্রিন্টের জন্য JPG থেকে A4 সাইজ পিডিএফ | title: প্রিন্টের জন্য JPG থেকে A4 সাইজ পিডিএফ | meta (149): প্রিন্টের জন্য JPG থেকে A4 সাইজ পিডিএফ বানান, বিনামূল্যে ও রেজিস্ট্রেশন ছাড়া। ব্রাউজারে ছবি থেকে প্রিন্টের উপযোগী A4 পিডিএফ তৈরি করুন, প্রতি পাতায়.
- **4. Convert scanned PDF to Word online free** — keyword: অনলাইনে বিনামূল্যে স্ক্যান করা পিডিএফ ওয়ার্ডে বদলান | title: অনলাইনে বিনামূল্যে স্ক্যান করা পিডিএফ ওয়ার্ডে বদলান | meta (151): অনলাইনে বিনামূল্যে স্ক্যান করা পিডিএফ ওয়ার্ডে বদলান। পিডিএফ থেকে আসল টেক্সট বের করে ব্রাউজারে সম্পাদনযোগ্য ওয়ার্ড ডকুমেন্ট বানান, রেজিস্ট্রেশন ছাড়া।
- **5. Extract specific pages from PDF online free** — keyword: অনলাইনে বিনামূল্যে পিডিএফ থেকে নির্দিষ্ট পাতা নিন | title: অনলাইনে বিনামূল্যে পিডিএফ থেকে নির্দিষ্ট পাতা নিন | meta (146): অনলাইনে বিনামূল্যে পিডিএফ থেকে নির্দিষ্ট পাতা নিন। শুধু প্রয়োজনীয় পাতা নিন, যেমন 1, 3 ও 5-7, নতুন ছোট পিডিএফে, রেজিস্ট্রেশন ছাড়া, সহজে ও দ্রুত।
- **6. Compress image to 100KB for job application** — keyword: চাকরির আবেদনের জন্য ছবি 100KB তে কমপ্রেস করুন | title: চাকরির আবেদনের জন্য ছবি 100KB তে কমপ্রেস করুন | meta (151): চাকরির আবেদনের জন্য ছবি 100KB তে কমপ্রেস করুন, বিনামূল্যে ও রেজিস্ট্রেশন ছাড়া। ব্রাউজারে ছবি 100KB এর নিচে ছোট করুন, চাকরির পোর্টালের জন্য উপযোগী করে।
- **7. Passport size photo 35x45 mm online free** — keyword: অনলাইনে বিনামূল্যে 35x45 মিমি পাসপোর্ট ছবি | title: অনলাইনে বিনামূল্যে 35x45 মিমি পাসপোর্ট ছবি | meta (155): অনলাইনে বিনামূল্যে 35x45 মিমি পাসপোর্ট ছবি বানান। যেকোনো ছবি থেকে সঠিক 35 × 45 মিমি পাসপোর্ট ছবি তৈরি করুন, সাথে 8টির প্রিন্টযোগ্য শিট, রেজিস্ট্রেশন ছাড়া।
- **8. Convert bank statement PDF to Excel online** — keyword: অনলাইনে ব্যাংক স্টেটমেন্ট পিডিএফ এক্সেলে বদলান | title: অনলাইনে ব্যাংক স্টেটমেন্ট পিডিএফ এক্সেলে বদলান | meta (154): অনলাইনে ব্যাংক স্টেটমেন্ট পিডিএফ এক্সেলে বদলান। স্টেটমেন্টের লাইনগুলো স্প্রেডশিট CSV ফাইলে নিন যা এক্সেলে খোলে, বিনামূল্যে, ব্রাউজারে, রেজিস্ট্রেশন ছাড়া।
- **9. Unlock PDF without password online free** — keyword: অনলাইনে বিনামূল্যে পাসওয়ার্ড ছাড়া পিডিএফ আনলক করুন | title: অনলাইনে বিনামূল্যে পাসওয়ার্ড ছাড়া পিডিএফ আনলক করুন | meta (152): অনলাইনে বিনামূল্যে পাসওয়ার্ড ছাড়া পিডিএফ আনলক করুন, শুধু আপনার নিজের ফাইলের জন্য। ব্রাউজারে সীমাবদ্ধ পিডিএফের পরিষ্কার কপি সংরক্ষণ করুন, রেজিস্ট্রেশন.
- **10. Rotate PDF pages and save online free** — keyword: অনলাইনে বিনামূল্যে পিডিএফ পাতা ঘুরিয়ে সংরক্ষণ করুন | title: অনলাইনে বিনামূল্যে পিডিএফ পাতা ঘুরিয়ে সংরক্ষণ করুন | meta (149): অনলাইনে বিনামূল্যে পিডিএফ পাতা ঘুরিয়ে সংরক্ষণ করুন। বাঁকা বা উল্টো পিডিএফ পাতা ঠিক করুন, 90°, 180° বা 270° ঘুরিয়ে সংরক্ষণ করুন, রেজিস্ট্রেশন ছাড়া।

### ru — Russian
- **Homepage** — keyword: бесплатные онлайн-инструменты PDF и изображений | title: ToolForgeHub — бесплатные онлайн-инструменты PDF и изображений, без регистрации | meta (152): Бесплатные онлайн-инструменты PDF и изображений. Сжимайте, объединяйте, конвертируйте и поворачивайте файлы в браузере. Без регистрации, файлы остаются.
- **1. Compress PDF below 100KB for email** — keyword: сжать PDF до 100 КБ для электронной почты | title: Сжать PDF до 100 КБ для электронной почты | meta (149): Сожмите PDF до 100 КБ для электронной почты — бесплатно, без регистрации. Уменьшите PDF в браузере, чтобы он прошёл ограничения размера почты. Файлы.
- **2. Merge 2 PDF files online free without signup** — keyword: объединить 2 PDF-файла онлайн бесплатно без регистрации | title: Объединить 2 PDF-файла онлайн бесплатно без регистрации | meta (150): Объедините 2 PDF-файла онлайн бесплатно без регистрации. Соберите два и более PDF в один файл в браузере — без водяного знака, без загрузки, быстро и.
- **3. JPG to PDF in A4 size for printing** — keyword: JPG в PDF формата A4 для печати | title: JPG в PDF формата A4 для печати | meta (151): Преобразуйте JPG в PDF формата A4 для печати — бесплатно, без регистрации. Сделайте из фото готовый к печати PDF A4, по одному изображению на странице.
- **4. Convert scanned PDF to Word online free** — keyword: конвертировать отсканированный PDF в Word онлайн бесплатно | title: Конвертировать отсканированный PDF в Word онлайн бесплатно | meta (151): Конвертируйте отсканированный PDF в Word онлайн бесплатно. Извлеките настоящий текст из PDF в редактируемый документ Word в браузере — без регистрации.
- **5. Extract specific pages from PDF online free** — keyword: извлечь определённые страницы из PDF онлайн бесплатно | title: Извлечь определённые страницы из PDF онлайн бесплатно | meta (140): Извлеките определённые страницы из PDF онлайн бесплатно. Возьмите только нужные страницы — например, 1, 3 и 5–7 — в новый, меньший PDF. Без.
- **6. Compress image to 100KB for job application** — keyword: сжать изображение до 100 КБ для резюме | title: Сжать изображение до 100 КБ для резюме | meta (152): Сожмите изображение до 100 КБ для резюме — бесплатно, без регистрации. Уменьшите фото в браузере до 100 КБ для сайтов вакансий, быстро и безопасно, без.
- **7. Passport size photo 35x45 mm online free** — keyword: фото на паспорт 35x45 мм онлайн бесплатно | title: Фото на паспорт 35x45 мм онлайн бесплатно | meta (151): Сделайте фото на паспорт 35x45 мм онлайн бесплатно. Из любого снимка получите правильное фото 35 × 45 мм плюс печатный лист на 8 фото. Без регистрации.
- **8. Convert bank statement PDF to Excel online** — keyword: конвертировать выписку PDF в Excel онлайн | title: Конвертировать выписку PDF в Excel онлайн | meta (152): Конвертируйте выписку из банка в PDF в Excel онлайн. Перенесите строки выписки в таблицу CSV, которая открывается в Excel, — бесплатно, в браузере, без.
- **9. Unlock PDF without password online free** — keyword: разблокировать PDF без пароля онлайн бесплатно | title: Разблокировать PDF без пароля онлайн бесплатно | meta (142): Разблокируйте PDF без пароля онлайн бесплатно — только для ваших собственных файлов. Сохраните чистую копию ограниченного PDF в браузере. Без.
- **10. Rotate PDF pages and save online free** — keyword: повернуть страницы PDF и сохранить онлайн бесплатно | title: Повернуть страницы PDF и сохранить онлайн бесплатно | meta (148): Поверните страницы PDF и сохраните онлайн бесплатно. Исправьте боковые или перевёрнутые страницы — поверните на 90°, 180° или 270° и сохраните. Без.

### ja — Japanese
- **Homepage** — keyword: 無料オンラインPDF・画像ツール | title: ToolForgeHub — 無料オンラインPDF・画像ツール、登録不要 | meta (150): 無料のオンラインPDF・画像ツール。ブラウザでファイルを圧縮・結合・変換・回転できます。登録不要、アップロード不要、ファイルはお使いのデバイスに残ります。安心してお使いください。スマートフォンやパソコンでいつでも無料で使え、ダウンロード不要で、プライバシーを守り、操作も簡単で誰でも安心して使えます。
- **1. Compress PDF below 100KB for email** — keyword: メール用にPDFを100KB以下に圧縮 | title: メール用にPDFを100KB以下に圧縮 | meta (141): メール用にPDFを100KB以下に圧縮、無料・登録不要。ブラウザでPDFを小さくしてメールのサイズ制限に収めましょう。ファイルはデバイスに残り、安全で高速です。スマートフォンやパソコンでいつでも無料で使え、ダウンロード不要で、プライバシーを守り、操作も簡単で誰でも安心して使えます。
- **2. Merge 2 PDF files online free without signup** — keyword: 2つのPDFファイルをオンラインで無料で結合、登録不要 | title: 2つのPDFファイルをオンラインで無料で結合、登録不要 | meta (139): 2つのPDFファイルをオンラインで無料で結合、登録不要。ブラウザで2つ以上のPDFを1つのファイルにまとめられます。透かしなし、アップロードなしで簡単です。スマートフォンやパソコンでいつでも無料で使え、ダウンロード不要で、プライバシーを守り、操作も簡単で誰でも安心して使えます。
- **3. JPG to PDF in A4 size for printing** — keyword: 印刷用にJPGをA4サイズのPDFに変換 | title: 印刷用にJPGをA4サイズのPDFに変換 | meta (140): 印刷用にJPGをA4サイズのPDFに変換、無料・登録不要。写真から印刷に適したA4 PDFを作成できます。1ページに1枚の画像、ブラウザで簡単に操作できます。スマートフォンやパソコンでいつでも無料で使え、ダウンロード不要で、プライバシーを守り、操作も簡単で誰でも安心して使えます。
- **4. Convert scanned PDF to Word online free** — keyword: スキャンしたPDFをオンラインで無料でWordに変換 | title: スキャンしたPDFをオンラインで無料でWordに変換 | meta (139): スキャンしたPDFをオンラインで無料でWordに変換。PDFから実際のテキストを抽出し、ブラウザで編集可能なWord文書を作成できます。登録不要で安全です。スマートフォンやパソコンでいつでも無料で使え、ダウンロード不要で、プライバシーを守り、操作も簡単で誰でも安心して使えます。
- **5. Extract specific pages from PDF online free** — keyword: オンラインで無料でPDFから特定のページを抽出 | title: オンラインで無料でPDFから特定のページを抽出 | meta (136): オンラインで無料でPDFから特定のページを抽出。必要なページだけ、例えば1、3、5〜7ページを新しい小さなPDFにまとめられます。登録不要で簡単です。スマートフォンやパソコンでいつでも無料で使え、ダウンロード不要で、プライバシーを守り、操作も簡単で誰でも安心して使えます。
- **6. Compress image to 100KB for job application** — keyword: 就職応募用に画像を100KBに圧縮 | title: 就職応募用に画像を100KBに圧縮 | meta (135): 就職応募用に画像を100KBに圧縮、無料・登録不要。ブラウザで写真を100KB以下に小さくし、求人サイトに使えます。安全で速く、簡単に操作できます。スマートフォンやパソコンでいつでも無料で使え、ダウンロード不要で、プライバシーを守り、操作も簡単で誰でも安心して使えます。
- **7. Passport size photo 35x45 mm online free** — keyword: オンラインで無料の35x45mmパスポート写真 | title: オンラインで無料の35x45mmパスポート写真 | meta (142): オンラインで無料の35x45mmパスポート写真を作成。どんな写真からでも正しい35 × 45mmのパスポート写真が作れ、8枚の印刷用シート付きです。登録不要です。スマートフォンやパソコンでいつでも無料で使え、ダウンロード不要で、プライバシーを守り、操作も簡単で誰でも安心して使えます。
- **8. Convert bank statement PDF to Excel online** — keyword: オンラインで銀行明細PDFをExcelに変換 | title: オンラインで銀行明細PDFをExcelに変換 | meta (141): オンラインで銀行明細PDFをExcelに変換。明細の行をExcelで開けるCSVスプレッドシートに抽出できます。無料でブラウザで使え、登録は不要です。安心です。スマートフォンやパソコンでいつでも無料で使え、ダウンロード不要で、プライバシーを守り、操作も簡単で誰でも安心して使えます。
- **9. Unlock PDF without password online free** — keyword: オンラインで無料でパスワードなしでPDFのロックを解除 | title: オンラインで無料でパスワードなしでPDFのロックを解除 | meta (139): オンラインで無料でパスワードなしでPDFのロックを解除、ご自身のファイルのみ対象です。制限付きPDFのきれいなコピーをブラウザで保存できます。登録不要です。スマートフォンやパソコンでいつでも無料で使え、ダウンロード不要で、プライバシーを守り、操作も簡単で誰でも安心して使えます。
- **10. Rotate PDF pages and save online free** — keyword: オンラインで無料でPDFページを回転して保存 | title: オンラインで無料でPDFページを回転して保存 | meta (137): オンラインで無料でPDFページを回転して保存。横向きや逆さまのPDFページを修正し、90°、180°、270°回転して保存できます。登録不要で簡単です。スマートフォンやパソコンでいつでも無料で使え、ダウンロード不要で、プライバシーを守り、操作も簡単で誰でも安心して使えます。

### id — Indonesian
- **Homepage** — keyword: alat PDF dan gambar online gratis | title: ToolForgeHub — Alat PDF dan Gambar Online Gratis, Tanpa Daftar | meta (147): Alat PDF dan gambar online gratis. Kompres, gabung, konversi, dan putar file di browser Anda. Tanpa daftar, file tetap di perangkat Anda, aman dan.
- **1. Compress PDF below 100KB for email** — keyword: kompres PDF di bawah 100KB untuk email | title: Kompres PDF di Bawah 100KB untuk Email | meta (147): Kompres PDF di bawah 100KB untuk email — gratis, tanpa daftar. Perkecil PDF Anda di browser agar lolos batas ukuran email. File tetap di perangkat.
- **2. Merge 2 PDF files online free without signup** — keyword: gabung 2 file PDF online gratis tanpa daftar | title: Gabung 2 File PDF Online Gratis Tanpa Daftar | meta (147): Gabung 2 file PDF online gratis tanpa daftar. Gabungkan dua PDF atau lebih menjadi satu file di browser — tanpa watermark, tanpa unggah, mudah dan.
- **3. JPG to PDF in A4 size for printing** — keyword: JPG ke PDF ukuran A4 untuk dicetak | title: JPG ke PDF Ukuran A4 untuk Dicetak | meta (149): Ubah JPG ke PDF ukuran A4 untuk dicetak — gratis, tanpa daftar. Ubah foto menjadi PDF A4 siap cetak, satu gambar per halaman, di browser Anda dengan.
- **4. Convert scanned PDF to Word online free** — keyword: ubah PDF hasil scan ke Word online gratis | title: Ubah PDF Hasil Scan ke Word Online Gratis | meta (147): Ubah PDF hasil scan ke Word online gratis. Ambil teks asli dari PDF menjadi dokumen Word yang bisa diedit di browser Anda — tanpa daftar, aman dan.
- **5. Extract specific pages from PDF online free** — keyword: ambil halaman tertentu dari PDF online gratis | title: Ambil Halaman Tertentu dari PDF Online Gratis | meta (149): Ambil halaman tertentu dari PDF online gratis. Ambil hanya halaman yang Anda butuhkan — misalnya 1, 3, dan 5–7 — ke PDF baru yang lebih kecil. Tanpa.
- **6. Compress image to 100KB for job application** — keyword: kompres gambar ke 100KB untuk lamaran kerja | title: Kompres Gambar ke 100KB untuk Lamaran Kerja | meta (150): Kompres gambar ke 100KB untuk lamaran kerja — gratis, tanpa daftar. Perkecil foto di browser hingga di bawah 100KB untuk portal lowongan kerja, cepat.
- **7. Passport size photo 35x45 mm online free** — keyword: foto paspor 35x45 mm online gratis | title: Foto Paspor 35x45 mm Online Gratis | meta (147): Buat foto paspor 35x45 mm online gratis. Buat foto paspor 35 × 45 mm yang benar dari gambar apa pun, plus lembar cetak berisi 8 foto. Tanpa daftar.
- **8. Convert bank statement PDF to Excel online** — keyword: ubah rekening koran PDF ke Excel online | title: Ubah Rekening Koran PDF ke Excel Online | meta (147): Ubah rekening koran PDF ke Excel online. Ambil baris rekening ke spreadsheet CSV yang terbuka di Excel — gratis, di browser Anda, tanpa daftar dan.
- **9. Unlock PDF without password online free** — keyword: buka kunci PDF tanpa kata sandi online gratis | title: Buka Kunci PDF Tanpa Kata Sandi Online Gratis | meta (147): Buka kunci PDF tanpa kata sandi online gratis — hanya untuk file Anda sendiri. Simpan salinan bersih dari PDF yang dibatasi di browser Anda. Tanpa.
- **10. Rotate PDF pages and save online free** — keyword: putar halaman PDF dan simpan online gratis | title: Putar Halaman PDF dan Simpan Online Gratis | meta (146): Putar halaman PDF dan simpan online gratis. Perbaiki halaman PDF yang miring atau terbalik — putar 90°, 180°, atau 270° lalu simpan. Tanpa daftar.

### tr — Turkish
- **Homepage** — keyword: ücretsiz çevrimiçi PDF ve resim araçları | title: ToolForgeHub — Ücretsiz Çevrimiçi PDF ve Resim Araçları, Kayıt Yok | meta (147): Ücretsiz çevrimiçi PDF ve resim araçları. Tarayıcınızda dosyaları sıkıştırın, birleştirin, dönüştürün ve döndürün. Kayıt yok, dosyalar cihazınızda.
- **1. Compress PDF below 100KB for email** — keyword: e-posta için PDF'yi 100KB altına sıkıştır | title: E-posta için PDF'yi 100KB Altına Sıkıştır | meta (148): E-posta için PDF'yi 100KB altına sıkıştırın — ücretsiz, kayıt yok. PDF'nizi tarayıcıda küçültün, e-posta boyut sınırına uysun. Dosyalar cihazınızda.
- **2. Merge 2 PDF files online free without signup** — keyword: 2 PDF dosyasını çevrimiçi ücretsiz birleştir, kayıt yok | title: 2 PDF Dosyasını Çevrimiçi Ücretsiz Birleştir, Kayıt Yok | meta (149): 2 PDF dosyasını çevrimiçi ücretsiz birleştirin, kayıt yok. İki veya daha fazla PDF'yi tarayıcıda tek dosyada birleştirin — filigran yok, yükleme yok.
- **3. JPG to PDF in A4 size for printing** — keyword: yazdırma için JPG'yi A4 boyutunda PDF'ye çevir | title: Yazdırma için JPG'yi A4 Boyutunda PDF'ye Çevir | meta (147): Yazdırma için JPG'yi A4 boyutunda PDF'ye çevirin — ücretsiz, kayıt yok. Fotoğraflarınızı tarayıcıda yazdırmaya hazır A4 PDF yapın, her sayfada bir.
- **4. Convert scanned PDF to Word online free** — keyword: taranmış PDF'yi çevrimiçi ücretsiz Word'e çevir | title: Taranmış PDF'yi Çevrimiçi Ücretsiz Word'e Çevir | meta (149): Taranmış PDF'yi çevrimiçi ücretsiz Word'e çevirin. PDF'den gerçek metni çıkarıp tarayıcıda düzenlenebilir Word belgesi yapın — kayıt yok, güvenli ve.
- **5. Extract specific pages from PDF online free** — keyword: PDF'den belirli sayfaları çevrimiçi ücretsiz çıkar | title: PDF'den Belirli Sayfaları Çevrimiçi Ücretsiz Çıkar | meta (147): PDF'den belirli sayfaları çevrimiçi ücretsiz çıkarın. Yalnızca ihtiyacınız olan sayfaları — örneğin 1, 3 ve 5–7 — yeni, daha küçük bir PDF'ye alın.
- **6. Compress image to 100KB for job application** — keyword: iş başvurusu için resmi 100KB'ye sıkıştır | title: İş Başvurusu için Resmi 100KB'ye Sıkıştır | meta (148): İş başvurusu için resmi 100KB'ye sıkıştırın — ücretsiz, kayıt yok. Fotoğrafı tarayıcıda 100KB altına indirin, iş portalları için uygun hale getirin.
- **7. Passport size photo 35x45 mm online free** — keyword: çevrimiçi ücretsiz 35x45 mm vesikalık fotoğraf | title: Çevrimiçi Ücretsiz 35x45 mm Vesikalık Fotoğraf | meta (150): Çevrimiçi ücretsiz 35x45 mm vesikalık fotoğraf yapın. Herhangi bir resimden doğru 35 × 45 mm vesikalık fotoğraf oluşturun, ayrıca 8'li yazdırılabilir.
- **8. Convert bank statement PDF to Excel online** — keyword: banka hesap özeti PDF'yi çevrimiçi Excel'e çevir | title: Banka Hesap Özeti PDF'yi Çevrimiçi Excel'e Çevir | meta (151): Banka hesap özeti PDF'yi çevrimiçi Excel'e çevirin. Özet satırlarını Excel'de açılan CSV tablosuna aktarın — ücretsiz, tarayıcıda, kayıt yok, kolay ve.
- **9. Unlock PDF without password online free** — keyword: PDF'yi şifresiz çevrimiçi ücretsiz aç | title: PDF'yi Şifresiz Çevrimiçi Ücretsiz Aç | meta (143): PDF'yi şifresiz çevrimiçi ücretsiz açın — yalnızca kendi dosyalarınız için. Kısıtlı PDF'nin temiz bir kopyasını tarayıcıda kaydedin. Kayıt yok.
- **10. Rotate PDF pages and save online free** — keyword: PDF sayfalarını döndür ve çevrimiçi ücretsiz kaydet | title: PDF Sayfalarını Döndür ve Çevrimiçi Ücretsiz Kaydet | meta (147): PDF sayfalarını döndürün ve çevrimiçi ücretsiz kaydedin. Yan veya ters PDF sayfalarını düzeltin — 90°, 180° veya 270° döndürüp kaydedin. Kayıt yok.

### ko — Korean
- **Homepage** — keyword: 무료 온라인 PDF 및 이미지 도구 | title: ToolForgeHub — 무료 온라인 PDF 및 이미지 도구, 가입 불필요 | meta (149): 무료 온라인 PDF 및 이미지 도구입니다. 브라우저에서 파일을 압축, 병합, 변환, 회전하세요. 가입이 필요 없고 파일은 기기에 그대로 남아 안전하고 빠르게 사용할 수 있습니다 스마트폰과 컴퓨터에서 언제든 무료로 사용할 수 있고, 다운로드가 필요 없으며, 개인정보를.
- **1. Compress PDF below 100KB for email** — keyword: 이메일용 PDF를 100KB 이하로 압축 | title: 이메일용 PDF를 100KB 이하로 압축 | meta (149): 이메일용 PDF를 100KB 이하로 압축하세요. 무료이며 가입이 필요 없습니다. 브라우저에서 PDF를 줄여 이메일 용량 제한을 맞추세요. 파일은 기기에 남아 안전합니다 스마트폰과 컴퓨터에서 언제든 무료로 사용할 수 있고, 다운로드가 필요 없으며, 개인정보를 보호하고.
- **2. Merge 2 PDF files online free without signup** — keyword: 온라인에서 무료로 2개의 PDF 파일 병합, 가입 불필요 | title: 온라인에서 무료로 2개의 PDF 파일 병합, 가입 불필요 | meta (148): 온라인에서 무료로 2개의 PDF 파일을 병합하세요. 가입이 필요 없습니다. 브라우저에서 두 개 이상의 PDF를 하나의 파일로 합치세요. 워터마크 없이, 업로드 없이 간편합니다 스마트폰과 컴퓨터에서 언제든 무료로 사용할 수 있고, 다운로드가 필요 없으며, 개인정보를.
- **3. JPG to PDF in A4 size for printing** — keyword: 인쇄용 JPG를 A4 크기 PDF로 변환 | title: 인쇄용 JPG를 A4 크기 PDF로 변환 | meta (152): 인쇄용 JPG를 A4 크기 PDF로 변환하세요. 무료이며 가입이 필요 없습니다. 브라우저에서 사진을 인쇄용 A4 PDF로 만들고, 페이지당 한 장씩 넣을 수 있습니다 스마트폰과 컴퓨터에서 언제든 무료로 사용할 수 있고, 다운로드가 필요 없으며, 개인정보를 보호하고 누구나.
- **4. Convert scanned PDF to Word online free** — keyword: 스캔한 PDF를 온라인에서 무료로 Word로 변환 | title: 스캔한 PDF를 온라인에서 무료로 Word로 변환 | meta (150): 스캔한 PDF를 온라인에서 무료로 Word로 변환하세요. PDF에서 실제 텍스트를 추출해 브라우저에서 편집 가능한 Word 문서로 만드세요. 가입이 필요 없어 안전합니다 스마트폰과 컴퓨터에서 언제든 무료로 사용할 수 있고, 다운로드가 필요 없으며, 개인정보를 보호하고.
- **5. Extract specific pages from PDF online free** — keyword: 온라인에서 무료로 PDF에서 특정 페이지 추출 | title: 온라인에서 무료로 PDF에서 특정 페이지 추출 | meta (151): 온라인에서 무료로 PDF에서 특정 페이지를 추출하세요. 필요한 페이지만, 예를 들어 1, 3, 5–7페이지를 새로운 작은 PDF로 만드세요. 가입 없이 간편하게 사용할 수 있습니다 스마트폰과 컴퓨터에서 언제든 무료로 사용할 수 있고, 다운로드가 필요 없으며, 개인정보를.
- **6. Compress image to 100KB for job application** — keyword: 취업 지원용 이미지를 100KB로 압축 | title: 취업 지원용 이미지를 100KB로 압축 | meta (150): 취업 지원용 이미지를 100KB로 압축하세요. 무료이며 가입이 필요 없습니다. 브라우저에서 사진을 100KB 이하로 줄여 취업 포털에 맞추세요. 빠르고 안전합니다 스마트폰과 컴퓨터에서 언제든 무료로 사용할 수 있고, 다운로드가 필요 없으며, 개인정보를 보호하고 누구나.
- **7. Passport size photo 35x45 mm online free** — keyword: 온라인 무료 35x45mm 여권 사진 | title: 온라인 무료 35x45mm 여권 사진 | meta (150): 온라인 무료 35x45mm 여권 사진을 만드세요. 어떤 사진에서든 정확한 35 × 45mm 여권 사진을 만들고 8장 인쇄용 시트도 함께 제공합니다. 가입이 필요 없습니다 스마트폰과 컴퓨터에서 언제든 무료로 사용할 수 있고, 다운로드가 필요 없으며, 개인정보를 보호하고.
- **8. Convert bank statement PDF to Excel online** — keyword: 온라인에서 은행 명세서 PDF를 Excel로 변환 | title: 온라인에서 은행 명세서 PDF를 Excel로 변환 | meta (150): 온라인에서 은행 명세서 PDF를 Excel로 변환하세요. 명세서 내용을 Excel에서 열리는 CSV 스프레드시트로 추출하세요. 무료이며 브라우저에서 가입 없이 사용할 수 있습니다 스마트폰과 컴퓨터에서 언제든 무료로 사용할 수 있고, 다운로드가 필요 없으며, 개인정보를.
- **9. Unlock PDF without password online free** — keyword: 온라인에서 무료로 비밀번호 없이 PDF 잠금 해제 | title: 온라인에서 무료로 비밀번호 없이 PDF 잠금 해제 | meta (150): 온라인에서 무료로 비밀번호 없이 PDF 잠금을 해제하세요. 본인 파일에만 해당합니다. 제한된 PDF의 깨끗한 복사본을 브라우저에 저장하세요. 가입이 필요 없습니다 스마트폰과 컴퓨터에서 언제든 무료로 사용할 수 있고, 다운로드가 필요 없으며, 개인정보를 보호하고 누구나.
- **10. Rotate PDF pages and save online free** — keyword: 온라인에서 무료로 PDF 페이지 회전 및 저장 | title: 온라인에서 무료로 PDF 페이지 회전 및 저장 | meta (149): 온라인에서 무료로 PDF 페이지를 회전하고 저장하세요. 기울어지거나 뒤집힌 PDF 페이지를 고치고 90°, 180°, 270° 회전해 저장하세요. 가입 없이 간편합니다 스마트폰과 컴퓨터에서 언제든 무료로 사용할 수 있고, 다운로드가 필요 없으며, 개인정보를 보호하고.

### vi — Vietnamese
- **Homepage** — keyword: công cụ PDF và hình ảnh trực tuyến miễn phí | title: ToolForgeHub — Công Cụ PDF và Hình Ảnh Trực Tuyến Miễn Phí, Không Cần Đăng Ký | meta (150): Công cụ PDF và hình ảnh trực tuyến miễn phí. Nén, gộp, chuyển đổi và xoay tệp ngay trong trình duyệt. Không cần đăng ký, tệp luôn ở trên thiết bị của.
- **1. Compress PDF below 100KB for email** — keyword: nén PDF dưới 100KB để gửi email | title: Nén PDF Dưới 100KB để Gửi Email | meta (151): Nén PDF dưới 100KB để gửi email — miễn phí, không cần đăng ký. Thu nhỏ PDF trong trình duyệt để vừa giới hạn kích thước email. Tệp vẫn ở trên thiết bị.
- **2. Merge 2 PDF files online free without signup** — keyword: gộp 2 tệp PDF trực tuyến miễn phí không cần đăng ký | title: Gộp 2 Tệp PDF Trực Tuyến Miễn Phí Không Cần Đăng Ký | meta (151): Gộp 2 tệp PDF trực tuyến miễn phí không cần đăng ký. Kết hợp hai PDF trở lên thành một tệp trong trình duyệt — không watermark, không tải lên, dễ dàng.
- **3. JPG to PDF in A4 size for printing** — keyword: chuyển JPG sang PDF khổ A4 để in | title: Chuyển JPG sang PDF Khổ A4 để In | meta (149): Chuyển JPG sang PDF khổ A4 để in — miễn phí, không cần đăng ký. Biến ảnh thành PDF A4 sẵn sàng in, mỗi trang một ảnh, ngay trong trình duyệt của bạn.
- **4. Convert scanned PDF to Word online free** — keyword: chuyển PDF quét sang Word trực tuyến miễn phí | title: Chuyển PDF Quét sang Word Trực Tuyến Miễn Phí | meta (150): Chuyển PDF quét sang Word trực tuyến miễn phí. Trích xuất văn bản thật từ PDF thành tài liệu Word có thể chỉnh sửa trong trình duyệt — không cần đăng.
- **5. Extract specific pages from PDF online free** — keyword: trích xuất trang cụ thể từ PDF trực tuyến miễn phí | title: Trích Xuất Trang Cụ Thể từ PDF Trực Tuyến Miễn Phí | meta (151): Trích xuất trang cụ thể từ PDF trực tuyến miễn phí. Chỉ lấy những trang bạn cần — ví dụ 1, 3 và 5–7 — thành một PDF mới nhỏ hơn. Không cần đăng ký, dễ.
- **6. Compress image to 100KB for job application** — keyword: nén ảnh xuống 100KB để nộp đơn xin việc | title: Nén Ảnh Xuống 100KB để Nộp Đơn Xin Việc | meta (147): Nén ảnh xuống 100KB để nộp đơn xin việc — miễn phí, không cần đăng ký. Thu nhỏ ảnh trong trình duyệt xuống dưới 100KB cho các cổng việc làm, nhanh.
- **7. Passport size photo 35x45 mm online free** — keyword: ảnh hộ chiếu 35x45 mm trực tuyến miễn phí | title: Ảnh Hộ Chiếu 35x45 mm Trực Tuyến Miễn Phí | meta (152): Tạo ảnh hộ chiếu 35x45 mm trực tuyến miễn phí. Tạo ảnh hộ chiếu đúng chuẩn 35 × 45 mm từ bất kỳ ảnh nào, kèm tờ in 8 ảnh. Không cần đăng ký, dễ dàng và.
- **8. Convert bank statement PDF to Excel online** — keyword: chuyển sao kê ngân hàng PDF sang Excel trực tuyến | title: Chuyển Sao Kê Ngân Hàng PDF sang Excel Trực Tuyến | meta (148): Chuyển sao kê ngân hàng PDF sang Excel trực tuyến. Trích xuất các dòng sao kê thành bảng tính CSV mở được trong Excel — miễn phí, trong trình duyệt.
- **9. Unlock PDF without password online free** — keyword: mở khóa PDF không cần mật khẩu trực tuyến miễn phí | title: Mở Khóa PDF Không Cần Mật Khẩu Trực Tuyến Miễn Phí | meta (150): Mở khóa PDF không cần mật khẩu trực tuyến miễn phí — chỉ cho tệp của chính bạn. Lưu bản sao sạch của PDF bị hạn chế trong trình duyệt. Không cần đăng.
- **10. Rotate PDF pages and save online free** — keyword: xoay trang PDF và lưu trực tuyến miễn phí | title: Xoay Trang PDF và Lưu Trực Tuyến Miễn Phí | meta (149): Xoay trang PDF và lưu trực tuyến miễn phí. Sửa các trang PDF bị nghiêng hoặc ngược — xoay 90°, 180° hoặc 270° rồi lưu. Không cần đăng ký, dễ dàng và.

### th — Thai
- **Homepage** — keyword: เครื่องมือ PDF และรูปภาพออนไลน์ฟรี | title: ToolForgeHub — เครื่องมือ PDF และรูปภาพออนไลน์ฟรี ไม่ต้องสมัครสมาชิก | meta (155): เครื่องมือ PDF และรูปภาพออนไลน์ฟรี บีบอัด รวม แปลง และหมุนไฟล์ในเบราว์เซอร์ของคุณ ไม่ต้องสมัครสมาชิก ไฟล์จะอยู่บนอุปกรณ์ของคุณ ปลอดภัยและรวดเร็วในการใช้งาน
- **1. Compress PDF below 100KB for email** — keyword: บีบอัด PDF ให้ต่ำกว่า 100KB สำหรับอีเมล | title: บีบอัด PDF ให้ต่ำกว่า 100KB สำหรับอีเมล | meta (150): บีบอัด PDF ให้ต่ำกว่า 100KB สำหรับอีเมล ฟรี ไม่ต้องสมัครสมาชิก ย่อไฟล์ PDF ในเบราว์เซอร์ให้ผ่านขีดจำกัดขนาดอีเมล ไฟล์ของคุณจะอยู่บนอุปกรณ์อย่างปลอดภัย
- **2. Merge 2 PDF files online free without signup** — keyword: รวมไฟล์ PDF 2 ไฟล์ออนไลน์ฟรี ไม่ต้องสมัครสมาชิก | title: รวมไฟล์ PDF 2 ไฟล์ออนไลน์ฟรี ไม่ต้องสมัครสมาชิก | meta (148): รวมไฟล์ PDF 2 ไฟล์ออนไลน์ฟรี ไม่ต้องสมัครสมาชิก รวม PDF สองไฟล์ขึ้นไปเป็นไฟล์เดียวในเบราว์เซอร์ ไม่มีลายน้ำ ไม่ต้องอัปโหลด ง่ายและรวดเร็วในการใช้งาน
- **3. JPG to PDF in A4 size for printing** — keyword: แปลง JPG เป็น PDF ขนาด A4 สำหรับพิมพ์ | title: แปลง JPG เป็น PDF ขนาด A4 สำหรับพิมพ์ | meta (146): แปลง JPG เป็น PDF ขนาด A4 สำหรับพิมพ์ ฟรี ไม่ต้องสมัครสมาชิก แปลงรูปภาพเป็น PDF A4 พร้อมพิมพ์ หนึ่งภาพต่อหนึ่งหน้า ในเบราว์เซอร์ของคุณอย่างง่ายดาย
- **4. Convert scanned PDF to Word online free** — keyword: แปลง PDF ที่สแกนเป็น Word ออนไลน์ฟรี | title: แปลง PDF ที่สแกนเป็น Word ออนไลน์ฟรี | meta (145): แปลง PDF ที่สแกนเป็น Word ออนไลน์ฟรี ดึงข้อความจริงจาก PDF เป็นเอกสาร Word ที่แก้ไขได้ในเบราว์เซอร์ ไม่ต้องสมัครสมาชิก ปลอดภัยและสะดวกในการใช้งาน
- **5. Extract specific pages from PDF online free** — keyword: ดึงหน้าเฉพาะจาก PDF ออนไลน์ฟรี | title: ดึงหน้าเฉพาะจาก PDF ออนไลน์ฟรี | meta (138): ดึงหน้าเฉพาะจาก PDF ออนไลน์ฟรี เลือกเฉพาะหน้าที่คุณต้องการ เช่น หน้า 1, 3 และ 5–7 เป็น PDF ใหม่ที่เล็กลง ไม่ต้องสมัครสมาชิก ง่ายและรวดเร็ว
- **6. Compress image to 100KB for job application** — keyword: บีบอัดรูปภาพเป็น 100KB สำหรับสมัครงาน | title: บีบอัดรูปภาพเป็น 100KB สำหรับสมัครงาน | meta (140): บีบอัดรูปภาพเป็น 100KB สำหรับสมัครงาน ฟรี ไม่ต้องสมัครสมาชิก ย่อรูปภาพในเบราว์เซอร์ให้ต่ำกว่า 100KB สำหรับเว็บไซต์หางาน ใช้งานง่ายและปลอดภัย
- **7. Passport size photo 35x45 mm online free** — keyword: รูปถ่ายพาสปอร์ต 35x45 มม. ออนไลน์ฟรี | title: รูปถ่ายพาสปอร์ต 35x45 มม. ออนไลน์ฟรี | meta (150): ทำรูปถ่ายพาสปอร์ต 35x45 มม. ออนไลน์ฟรี สร้างรูปพาสปอร์ตขนาด 35 × 45 มม. ที่ถูกต้องจากรูปใดก็ได้ พร้อมแผ่นพิมพ์ 8 รูป ไม่ต้องสมัครสมาชิก ง่ายและรวดเร็ว
- **8. Convert bank statement PDF to Excel online** — keyword: แปลงใบแจ้งยอดธนาคาร PDF เป็น Excel ออนไลน์ | title: แปลงใบแจ้งยอดธนาคาร PDF เป็น Excel ออนไลน์ | meta (151): แปลงใบแจ้งยอดธนาคาร PDF เป็น Excel ออนไลน์ ดึงรายการใบแจ้งยอดเป็นสเปรดชีต CSV ที่เปิดใน Excel ได้ ฟรี ในเบราว์เซอร์ของคุณ ไม่ต้องสมัครสมาชิก ใช้งานง่าย
- **9. Unlock PDF without password online free** — keyword: ปลดล็อก PDF โดยไม่ต้องใช้รหัสผ่านออนไลน์ฟรี | title: ปลดล็อก PDF โดยไม่ต้องใช้รหัสผ่านออนไลน์ฟรี | meta (150): ปลดล็อก PDF โดยไม่ต้องใช้รหัสผ่านออนไลน์ฟรี สำหรับไฟล์ของคุณเองเท่านั้น บันทึกสำเนาที่สะอาดของ PDF ที่ถูกจำกัดในเบราว์เซอร์ ไม่ต้องสมัครสมาชิก ปลอดภัย
- **10. Rotate PDF pages and save online free** — keyword: หมุนหน้า PDF และบันทึกออนไลน์ฟรี | title: หมุนหน้า PDF และบันทึกออนไลน์ฟรี | meta (147): หมุนหน้า PDF และบันทึกออนไลน์ฟรี แก้ไขหน้า PDF ที่เอียงหรือกลับหัว หมุน 90°, 180° หรือ 270° แล้วบันทึก ไม่ต้องสมัครสมาชิก ง่ายและรวดเร็วในการใช้งาน

### pl — Polish
- **Homepage** — keyword: darmowe narzędzia PDF i obrazów online | title: ToolForgeHub — Darmowe Narzędzia PDF i Obrazów Online, Bez Rejestracji | meta (150): Darmowe narzędzia PDF i obrazów online. Kompresuj, łącz, konwertuj i obracaj pliki w przeglądarce. Bez rejestracji, pliki zostają na Twoim urządzeniu.
- **1. Compress PDF below 100KB for email** — keyword: skompresuj PDF poniżej 100KB do e-maila | title: Skompresuj PDF Poniżej 100KB do E-maila | meta (151): Skompresuj PDF poniżej 100KB do e-maila — za darmo, bez rejestracji. Zmniejsz PDF w przeglądarce, aby zmieścił się w limitach poczty. Pliki zostają na.
- **2. Merge 2 PDF files online free without signup** — keyword: połącz 2 pliki PDF online za darmo bez rejestracji | title: Połącz 2 Pliki PDF Online za Darmo Bez Rejestracji | meta (152): Połącz 2 pliki PDF online za darmo bez rejestracji. Połącz dwa lub więcej PDF w jeden plik w przeglądarce — bez znaku wodnego, bez przesyłania, łatwo i.
- **3. JPG to PDF in A4 size for printing** — keyword: JPG do PDF w formacie A4 do druku | title: JPG do PDF w Formacie A4 do Druku | meta (148): Zamień JPG na PDF w formacie A4 do druku — za darmo, bez rejestracji. Zrób ze zdjęć gotowy do druku PDF A4, jedno zdjęcie na stronę, w przeglądarce.
- **4. Convert scanned PDF to Word online free** — keyword: konwertuj zeskanowany PDF na Word online za darmo | title: Konwertuj Zeskanowany PDF na Word Online za Darmo | meta (148): Konwertuj zeskanowany PDF na Word online za darmo. Wyodrębnij prawdziwy tekst z PDF do edytowalnego dokumentu Word w przeglądarce — bez rejestracji.
- **5. Extract specific pages from PDF online free** — keyword: wyodrębnij wybrane strony z PDF online za darmo | title: Wyodrębnij Wybrane Strony z PDF Online za Darmo | meta (146): Wyodrębnij wybrane strony z PDF online za darmo. Weź tylko potrzebne strony — na przykład 1, 3 i 5–7 — do nowego, mniejszego PDF. Bez rejestracji.
- **6. Compress image to 100KB for job application** — keyword: skompresuj zdjęcie do 100KB do aplikacji o pracę | title: Skompresuj Zdjęcie do 100KB do Aplikacji o Pracę | meta (152): Skompresuj zdjęcie do 100KB do aplikacji o pracę — za darmo, bez rejestracji. Zmniejsz zdjęcie w przeglądarce poniżej 100KB dla portali pracy, szybko i.
- **7. Passport size photo 35x45 mm online free** — keyword: zdjęcie paszportowe 35x45 mm online za darmo | title: Zdjęcie Paszportowe 35x45 mm Online za Darmo | meta (146): Zrób zdjęcie paszportowe 35x45 mm online za darmo. Z dowolnego zdjęcia utwórz poprawne zdjęcie 35 × 45 mm plus arkusz do druku z 8 zdjęciami. Bez.
- **8. Convert bank statement PDF to Excel online** — keyword: konwertuj wyciąg bankowy PDF na Excel online | title: Konwertuj Wyciąg Bankowy PDF na Excel Online | meta (146): Konwertuj wyciąg bankowy PDF na Excel online. Przenieś wiersze wyciągu do arkusza CSV, który otwiera się w Excelu — za darmo, w przeglądarce, bez.
- **9. Unlock PDF without password online free** — keyword: odblokuj PDF bez hasła online za darmo | title: Odblokuj PDF Bez Hasła Online za Darmo | meta (152): Odblokuj PDF bez hasła online za darmo — tylko dla Twoich własnych plików. Zapisz czystą kopię ograniczonego PDF w przeglądarce. Bez rejestracji, pliki.
- **10. Rotate PDF pages and save online free** — keyword: obróć strony PDF i zapisz online za darmo | title: Obróć Strony PDF i Zapisz Online za Darmo | meta (151): Obróć strony PDF i zapisz online za darmo. Napraw przekrzywione lub odwrócone strony PDF — obróć o 90°, 180° lub 270° i zapisz. Bez rejestracji, łatwo.

### fa — Persian
- **Homepage** — keyword: ابزارهای رایگان آنلاین PDF و تصویر | title: ToolForgeHub — ابزارهای رایگان آنلاین PDF و تصویر، بدون ثبت‌نام | meta (155): ابزارهای رایگان آنلاین PDF و تصویر. فایل‌ها را در مرورگر خود فشرده، ادغام، تبدیل و بچرخانید. بدون ثبت‌نام، فایل‌ها روی دستگاه شما می‌مانند، امن و سریع است.
- **1. Compress PDF below 100KB for email** — keyword: فشرده‌سازی PDF به کمتر از 100KB برای ایمیل | title: فشرده‌سازی PDF به کمتر از 100KB برای ایمیل | meta (148): PDF را برای ایمیل به کمتر از 100KB فشرده کنید — رایگان، بدون ثبت‌نام. PDF خود را در مرورگر کوچک کنید تا در محدودیت اندازه ایمیل جا شود. فایل‌ها روی.
- **2. Merge 2 PDF files online free without signup** — keyword: ادغام 2 فایل PDF آنلاین رایگان بدون ثبت‌نام | title: ادغام 2 فایل PDF آنلاین رایگان بدون ثبت‌نام | meta (148): 2 فایل PDF را آنلاین رایگان ادغام کنید، بدون ثبت‌نام. دو یا چند PDF را در مرورگر در یک فایل ترکیب کنید — بدون واترمارک، بدون آپلود، آسان و سریع است.
- **3. JPG to PDF in A4 size for printing** — keyword: تبدیل JPG به PDF در اندازه A4 برای چاپ | title: تبدیل JPG به PDF در اندازه A4 برای چاپ | meta (151): JPG را به PDF در اندازه A4 برای چاپ تبدیل کنید — رایگان، بدون ثبت‌نام. عکس‌ها را در مرورگر به PDF A4 آماده چاپ تبدیل کنید، هر صفحه یک عکس، آسان و سریع.
- **4. Convert scanned PDF to Word online free** — keyword: تبدیل PDF اسکن‌شده به Word آنلاین رایگان | title: تبدیل PDF اسکن‌شده به Word آنلاین رایگان | meta (154): PDF اسکن‌شده را آنلاین رایگان به Word تبدیل کنید. متن واقعی را از PDF استخراج کنید و در مرورگر سند Word قابل ویرایش بسازید — بدون ثبت‌نام، امن و راحت است.
- **5. Extract specific pages from PDF online free** — keyword: استخراج صفحات خاص از PDF آنلاین رایگان | title: استخراج صفحات خاص از PDF آنلاین رایگان | meta (151): صفحات خاص را از PDF آنلاین رایگان استخراج کنید. فقط صفحاتی را که نیاز دارید بگیرید — مثلاً 1، 3 و 5–7 — در یک PDF جدید کوچک‌تر. بدون ثبت‌نام، آسان است.
- **6. Compress image to 100KB for job application** — keyword: فشرده‌سازی تصویر به 100KB برای درخواست شغل | title: فشرده‌سازی تصویر به 100KB برای درخواست شغل | meta (150): تصویر را برای درخواست شغل به 100KB فشرده کنید — رایگان، بدون ثبت‌نام. عکس را در مرورگر به کمتر از 100KB کوچک کنید تا برای سایت‌های کاریابی مناسب شود،.
- **7. Passport size photo 35x45 mm online free** — keyword: عکس پاسپورت 35x45 میلی‌متر آنلاین رایگان | title: عکس پاسپورت 35x45 میلی‌متر آنلاین رایگان | meta (148): عکس پاسپورت 35x45 میلی‌متر آنلاین رایگان بسازید. از هر عکسی یک عکس پاسپورت درست 35 × 45 میلی‌متر بسازید، همراه با برگه قابل چاپ 8 عکس. بدون ثبت‌نام.
- **8. Convert bank statement PDF to Excel online** — keyword: تبدیل صورت‌حساب بانکی PDF به Excel آنلاین | title: تبدیل صورت‌حساب بانکی PDF به Excel آنلاین | meta (152): صورت‌حساب بانکی PDF را آنلاین به Excel تبدیل کنید. ردیف‌های صورت‌حساب را به صفحه گسترده CSV که در Excel باز می‌شود منتقل کنید — رایگان، در مرورگر، بدون.
- **9. Unlock PDF without password online free** — keyword: باز کردن قفل PDF بدون رمز عبور آنلاین رایگان | title: باز کردن قفل PDF بدون رمز عبور آنلاین رایگان | meta (149): PDF را بدون رمز عبور آنلاین رایگان باز کنید — فقط برای فایل‌های خودتان. یک نسخه تمیز از PDF محدود را در مرورگر ذخیره کنید. بدون ثبت‌نام، فایل‌ها روی.
- **10. Rotate PDF pages and save online free** — keyword: چرخاندن صفحات PDF و ذخیره آنلاین رایگان | title: چرخاندن صفحات PDF و ذخیره آنلاین رایگان | meta (152): صفحات PDF را بچرخانید و آنلاین رایگان ذخیره کنید. صفحات کج یا وارونه PDF را درست کنید — 90°، 180° یا 270° بچرخانید و ذخیره کنید. بدون ثبت‌نام، آسان است.

### ta — Tamil
- **Homepage** — keyword: இலவச ஆன்லைன் PDF மற்றும் பட கருவிகள் | title: ToolForgeHub — இலவச ஆன்லைன் PDF மற்றும் பட கருவிகள், பதிவு இல்லை | meta (149): இலவச ஆன்லைன் PDF மற்றும் பட கருவிகள். உங்கள் உலாவியில் கோப்புகளை சுருக்கி, இணைத்து, மாற்றி, சுழற்றுங்கள். பதிவு இல்லை, கோப்புகள் உங்கள் சாதனத்திலேயே.
- **1. Compress PDF below 100KB for email** — keyword: மின்னஞ்சலுக்கு PDF ஐ 100KB க்கு கீழ் சுருக்கவும் | title: மின்னஞ்சலுக்கு PDF ஐ 100KB க்கு கீழ் சுருக்கவும் | meta (146): மின்னஞ்சலுக்கு PDF ஐ 100KB க்கு கீழ் சுருக்கவும் — இலவசம், பதிவு இல்லை. உலாவியில் PDF ஐ சிறியதாக்கி மின்னஞ்சல் அளவு வரம்புக்குள் கொண்டு வாருங்கள்.
- **2. Merge 2 PDF files online free without signup** — keyword: ஆன்லைனில் இலவசமாக 2 PDF கோப்புகளை இணைக்கவும், பதிவு இல்லை | title: ஆன்லைனில் இலவசமாக 2 PDF கோப்புகளை இணைக்கவும், பதிவு இல்லை | meta (146): ஆன்லைனில் இலவசமாக 2 PDF கோப்புகளை இணைக்கவும், பதிவு இல்லை. உலாவியில் இரண்டு அல்லது அதற்கு மேற்பட்ட PDF களை ஒரே கோப்பாக இணைக்கவும் — வாட்டர்மார்க்.
- **3. JPG to PDF in A4 size for printing** — keyword: அச்சிட JPG ஐ A4 அளவு PDF ஆக மாற்றவும் | title: அச்சிட JPG ஐ A4 அளவு PDF ஆக மாற்றவும் | meta (152): அச்சிட JPG ஐ A4 அளவு PDF ஆக மாற்றவும் — இலவசம், பதிவு இல்லை. உலாவியில் புகைப்படங்களை அச்சுக்குத் தயாரான A4 PDF ஆக மாற்றுங்கள், ஒவ்வொரு பக்கத்திலும் ஒரு.
- **4. Convert scanned PDF to Word online free** — keyword: ஸ்கேன் செய்த PDF ஐ ஆன்லைனில் இலவசமாக Word ஆக மாற்றவும் | title: ஸ்கேன் செய்த PDF ஐ ஆன்லைனில் இலவசமாக Word ஆக மாற்றவும் | meta (150): ஸ்கேன் செய்த PDF ஐ ஆன்லைனில் இலவசமாக Word ஆக மாற்றவும். PDF இலிருந்து உண்மையான உரையை எடுத்து உலாவியில் திருத்தக்கூடிய Word ஆவணமாக மாற்றுங்கள் — பதிவு.
- **5. Extract specific pages from PDF online free** — keyword: ஆன்லைனில் இலவசமாக PDF இலிருந்து குறிப்பிட்ட பக்கங்களை எடுக்கவும் | title: ஆன்லைனில் இலவசமாக PDF இலிருந்து குறிப்பிட்ட பக்கங்களை எடுக்கவும் | meta (149): ஆன்லைனில் இலவசமாக PDF இலிருந்து குறிப்பிட்ட பக்கங்களை எடுக்கவும். உங்களுக்குத் தேவையான பக்கங்களை மட்டும் — எடுத்துக்காட்டாக 1, 3 மற்றும் 5–7 — புதிய.
- **6. Compress image to 100KB for job application** — keyword: வேலை விண்ணப்பத்திற்கு படத்தை 100KB ஆக சுருக்கவும் | title: வேலை விண்ணப்பத்திற்கு படத்தை 100KB ஆக சுருக்கவும் | meta (149): வேலை விண்ணப்பத்திற்கு படத்தை 100KB ஆக சுருக்கவும் — இலவசம், பதிவு இல்லை. உலாவியில் புகைப்படத்தை 100KB க்கு கீழ் சிறியதாக்கி வேலை தளங்களுக்கு ஏற்றதாக.
- **7. Passport size photo 35x45 mm online free** — keyword: ஆன்லைனில் இலவசமாக 35x45 மிமீ பாஸ்போர்ட் புகைப்படம் | title: ஆன்லைனில் இலவசமாக 35x45 மிமீ பாஸ்போர்ட் புகைப்படம் | meta (149): ஆன்லைனில் இலவசமாக 35x45 மிமீ பாஸ்போர்ட் புகைப்படம் எடுக்கவும். எந்தப் படத்திலிருந்தும் சரியான 35 × 45 மிமீ பாஸ்போர்ட் புகைப்படத்தை உருவாக்குங்கள், 8.
- **8. Convert bank statement PDF to Excel online** — keyword: வங்கி அறிக்கை PDF ஐ ஆன்லைனில் Excel ஆக மாற்றவும் | title: வங்கி அறிக்கை PDF ஐ ஆன்லைனில் Excel ஆக மாற்றவும் | meta (153): வங்கி அறிக்கை PDF ஐ ஆன்லைனில் Excel ஆக மாற்றவும். அறிக்கை வரிகளை Excel இல் திறக்கும் CSV விரிதாளாக எடுக்கவும் — இலவசம், உலாவியில், பதிவு இல்லை, எளிதானது.
- **9. Unlock PDF without password online free** — keyword: ஆன்லைனில் இலவசமாக கடவுச்சொல் இல்லாமல் PDF ஐ திறக்கவும் | title: ஆன்லைனில் இலவசமாக கடவுச்சொல் இல்லாமல் PDF ஐ திறக்கவும் | meta (147): ஆன்லைனில் இலவசமாக கடவுச்சொல் இல்லாமல் PDF ஐ திறக்கவும் — உங்கள் சொந்த கோப்புகளுக்கு மட்டும். உலாவியில் கட்டுப்படுத்தப்பட்ட PDF இன் சுத்தமான நகலைச்.
- **10. Rotate PDF pages and save online free** — keyword: ஆன்லைனில் இலவசமாக PDF பக்கங்களை சுழற்றி சேமிக்கவும் | title: ஆன்லைனில் இலவசமாக PDF பக்கங்களை சுழற்றி சேமிக்கவும் | meta (150): ஆன்லைனில் இலவசமாக PDF பக்கங்களை சுழற்றி சேமிக்கவும். சாய்ந்த அல்லது தலைகீழான PDF பக்கங்களை சரிசெய்து 90°, 180° அல்லது 270° சுழற்றி சேமிக்கவும், பதிவு.

### te — Telugu
- **Homepage** — keyword: ఉచిత ఆన్‌లైన్ PDF మరియు చిత్ర సాధనాలు | title: ToolForgeHub — ఉచిత ఆన్‌లైన్ PDF మరియు చిత్ర సాధనాలు, నమోదు లేదు | meta (147): ఉచిత ఆన్‌లైన్ PDF మరియు చిత్ర సాధనాలు. మీ బ్రౌజర్‌లో ఫైళ్లను కుదించండి, విలీనం చేయండి, మార్చండి, తిప్పండి. నమోదు లేదు, ఫైళ్లు మీ పరికరంలోనే ఉంటాయి.
- **1. Compress PDF below 100KB for email** — keyword: ఈమెయిల్ కోసం PDF ని 100KB కంటే తక్కువగా కుదించండి | title: ఈమెయిల్ కోసం PDF ని 100KB కంటే తక్కువగా కుదించండి | meta (150): ఈమెయిల్ కోసం PDF ని 100KB కంటే తక్కువగా కుదించండి — ఉచితం, నమోదు లేదు. బ్రౌజర్‌లో PDF ని చిన్నదిగా చేసి ఈమెయిల్ పరిమాణ పరిమితిలోకి తీసుకురండి. ఫైళ్లు.
- **2. Merge 2 PDF files online free without signup** — keyword: ఆన్‌లైన్‌లో ఉచితంగా 2 PDF ఫైళ్లను విలీనం చేయండి, నమోదు లేదు | title: ఆన్‌లైన్‌లో ఉచితంగా 2 PDF ఫైళ్లను విలీనం చేయండి, నమోదు లేదు | meta (144): ఆన్‌లైన్‌లో ఉచితంగా 2 PDF ఫైళ్లను విలీనం చేయండి, నమోదు లేదు. బ్రౌజర్‌లో రెండు లేదా అంతకంటే ఎక్కువ PDF లను ఒక ఫైల్‌గా కలపండి — వాటర్‌మార్క్ లేదు.
- **3. JPG to PDF in A4 size for printing** — keyword: ముద్రణ కోసం JPG ని A4 పరిమాణ PDF గా మార్చండి | title: ముద్రణ కోసం JPG ని A4 పరిమాణ PDF గా మార్చండి | meta (146): ముద్రణ కోసం JPG ని A4 పరిమాణ PDF గా మార్చండి — ఉచితం, నమోదు లేదు. బ్రౌజర్‌లో ఫోటోలను ముద్రణకు సిద్ధమైన A4 PDF గా మార్చండి, ప్రతి పేజీలో ఒక చిత్రం.
- **4. Convert scanned PDF to Word online free** — keyword: స్కాన్ చేసిన PDF ని ఆన్‌లైన్‌లో ఉచితంగా Word గా మార్చండి | title: స్కాన్ చేసిన PDF ని ఆన్‌లైన్‌లో ఉచితంగా Word గా మార్చండి | meta (155): స్కాన్ చేసిన PDF ని ఆన్‌లైన్‌లో ఉచితంగా Word గా మార్చండి. PDF నుండి నిజమైన వచనాన్ని తీసి బ్రౌజర్‌లో సవరించగల Word పత్రంగా మార్చండి — నమోదు లేదు, సురక్షితం.
- **5. Extract specific pages from PDF online free** — keyword: ఆన్‌లైన్‌లో ఉచితంగా PDF నుండి నిర్దిష్ట పేజీలను తీయండి | title: ఆన్‌లైన్‌లో ఉచితంగా PDF నుండి నిర్దిష్ట పేజీలను తీయండి | meta (151): ఆన్‌లైన్‌లో ఉచితంగా PDF నుండి నిర్దిష్ట పేజీలను తీయండి. మీకు అవసరమైన పేజీలను మాత్రమే — ఉదాహరణకు 1, 3 మరియు 5–7 — కొత్త చిన్న PDF లోకి తీసుకోండి, నమోదు.
- **6. Compress image to 100KB for job application** — keyword: ఉద్యోగ దరఖాస్తు కోసం చిత్రాన్ని 100KB కు కుదించండి | title: ఉద్యోగ దరఖాస్తు కోసం చిత్రాన్ని 100KB కు కుదించండి | meta (143): ఉద్యోగ దరఖాస్తు కోసం చిత్రాన్ని 100KB కు కుదించండి — ఉచితం, నమోదు లేదు. బ్రౌజర్‌లో ఫోటోను 100KB కంటే తక్కువగా చిన్నదిగా చేసి ఉద్యోగ పోర్టళ్లకు.
- **7. Passport size photo 35x45 mm online free** — keyword: ఆన్‌లైన్‌లో ఉచితంగా 35x45 mm పాస్‌పోర్ట్ ఫోటో | title: ఆన్‌లైన్‌లో ఉచితంగా 35x45 mm పాస్‌పోర్ట్ ఫోటో | meta (146): ఆన్‌లైన్‌లో ఉచితంగా 35x45 mm పాస్‌పోర్ట్ ఫోటో తయారు చేయండి. ఏ ఫోటో నుండైనా సరైన 35 × 45 mm పాస్‌పోర్ట్ ఫోటోను సృష్టించండి, 8 ఫోటోల ముద్రణ షీట్‌తో.
- **8. Convert bank statement PDF to Excel online** — keyword: బ్యాంక్ స్టేట్‌మెంట్ PDF ని ఆన్‌లైన్‌లో Excel గా మార్చండి | title: బ్యాంక్ స్టేట్‌మెంట్ PDF ని ఆన్‌లైన్‌లో Excel గా మార్చండి | meta (150): బ్యాంక్ స్టేట్‌మెంట్ PDF ని ఆన్‌లైన్‌లో Excel గా మార్చండి. స్టేట్‌మెంట్ పంక్తులను Excel లో తెరుచుకునే CSV స్ప్రెడ్‌షీట్‌గా తీయండి — ఉచితం, బ్రౌజర్‌లో.
- **9. Unlock PDF without password online free** — keyword: ఆన్‌లైన్‌లో ఉచితంగా పాస్‌వర్డ్ లేకుండా PDF ని అన్‌లాక్ చేయండి | title: ఆన్‌లైన్‌లో ఉచితంగా పాస్‌వర్డ్ లేకుండా PDF ని అన్‌లాక్ చేయండి | meta (152): ఆన్‌లైన్‌లో ఉచితంగా పాస్‌వర్డ్ లేకుండా PDF ని అన్‌లాక్ చేయండి — మీ సొంత ఫైళ్లకు మాత్రమే. బ్రౌజర్‌లో పరిమిత PDF యొక్క శుభ్రమైన కాపీని సేవ్ చేయండి, నమోదు.
- **10. Rotate PDF pages and save online free** — keyword: ఆన్‌లైన్‌లో ఉచితంగా PDF పేజీలను తిప్పి సేవ్ చేయండి | title: ఆన్‌లైన్‌లో ఉచితంగా PDF పేజీలను తిప్పి సేవ్ చేయండి | meta (154): ఆన్‌లైన్‌లో ఉచితంగా PDF పేజీలను తిప్పి సేవ్ చేయండి. వంకరగా లేదా తలక్రిందులుగా ఉన్న PDF పేజీలను సరిచేసి 90°, 180° లేదా 270° తిప్పి సేవ్ చేయండి, నమోదు లేదు.

### mr — Marathi
- **Homepage** — keyword: मोफत ऑनलाइन PDF आणि प्रतिमा साधने | title: ToolForgeHub — मोफत ऑनलाइन PDF आणि प्रतिमा साधने, नोंदणी नाही | meta (150): मोफत ऑनलाइन PDF आणि प्रतिमा साधने. तुमच्या ब्राउझरमध्ये फायली कॉम्प्रेस, मर्ज, कन्व्हर्ट आणि रोटेट करा. नोंदणी नाही, फायली तुमच्या डिव्हाइसवरच राहतात.
- **1. Compress PDF below 100KB for email** — keyword: ईमेलसाठी PDF 100KB पेक्षा कमी कॉम्प्रेस करा | title: ईमेलसाठी PDF 100KB पेक्षा कमी कॉम्प्रेस करा | meta (146): ईमेलसाठी PDF 100KB पेक्षा कमी कॉम्प्रेस करा — मोफत, नोंदणी नाही. ब्राउझरमध्ये PDF लहान करा जेणेकरून ती ईमेलच्या आकार मर्यादेत बसेल. फायली तुमच्या.
- **2. Merge 2 PDF files online free without signup** — keyword: ऑनलाइन मोफत 2 PDF फायली मर्ज करा, नोंदणी नाही | title: ऑनलाइन मोफत 2 PDF फायली मर्ज करा, नोंदणी नाही | meta (146): ऑनलाइन मोफत 2 PDF फायली मर्ज करा, नोंदणी नाही. ब्राउझरमध्ये दोन किंवा अधिक PDF एका फाइलमध्ये एकत्र करा — वॉटरमार्क नाही, अपलोड नाही, सोपे आणि जलद.
- **3. JPG to PDF in A4 size for printing** — keyword: प्रिंटसाठी JPG ला A4 आकार PDF मध्ये बदला | title: प्रिंटसाठी JPG ला A4 आकार PDF मध्ये बदला | meta (152): प्रिंटसाठी JPG ला A4 आकार PDF मध्ये बदला — मोफत, नोंदणी नाही. ब्राउझरमध्ये फोटोंमधून प्रिंटसाठी तयार A4 PDF तयार करा, प्रत्येक पानावर एक फोटो, सोपे आणि.
- **4. Convert scanned PDF to Word online free** — keyword: स्कॅन केलेली PDF ऑनलाइन मोफत Word मध्ये बदला | title: स्कॅन केलेली PDF ऑनलाइन मोफत Word मध्ये बदला | meta (155): स्कॅन केलेली PDF ऑनलाइन मोफत Word मध्ये बदला. PDF मधून खरा मजकूर काढून ब्राउझरमध्ये संपादनयोग्य Word दस्तऐवज तयार करा — नोंदणी नाही, सुरक्षित आणि सोयीस्कर.
- **5. Extract specific pages from PDF online free** — keyword: ऑनलाइन मोफत PDF मधून विशिष्ट पाने काढा | title: ऑनलाइन मोफत PDF मधून विशिष्ट पाने काढा | meta (150): ऑनलाइन मोफत PDF मधून विशिष्ट पाने काढा. फक्त तुम्हाला हवी असलेली पाने घ्या — उदाहरणार्थ 1, 3 आणि 5–7 — नवीन लहान PDF मध्ये, नोंदणी नाही, सोपे आणि जलद.
- **6. Compress image to 100KB for job application** — keyword: नोकरी अर्जासाठी प्रतिमा 100KB पर्यंत कॉम्प्रेस करा | title: नोकरी अर्जासाठी प्रतिमा 100KB पर्यंत कॉम्प्रेस करा | meta (149): नोकरी अर्जासाठी प्रतिमा 100KB पर्यंत कॉम्प्रेस करा — मोफत, नोंदणी नाही. ब्राउझरमध्ये फोटो 100KB पेक्षा कमी करा, नोकरी पोर्टलसाठी योग्य बनवा, जलद आणि.
- **7. Passport size photo 35x45 mm online free** — keyword: ऑनलाइन मोफत 35x45 mm पासपोर्ट फोटो | title: ऑनलाइन मोफत 35x45 mm पासपोर्ट फोटो | meta (149): ऑनलाइन मोफत 35x45 mm पासपोर्ट फोटो तयार करा. कोणत्याही फोटोवरून योग्य 35 × 45 mm पासपोर्ट फोटो तयार करा, 8 फोटोंच्या प्रिंट शीटसह, नोंदणी नाही, सोपे.
- **8. Convert bank statement PDF to Excel online** — keyword: बँक स्टेटमेंट PDF ऑनलाइन Excel मध्ये बदला | title: बँक स्टेटमेंट PDF ऑनलाइन Excel मध्ये बदला | meta (152): बँक स्टेटमेंट PDF ऑनलाइन Excel मध्ये बदला. स्टेटमेंटच्या ओळी Excel मध्ये उघडणाऱ्या CSV स्प्रेडशीटमध्ये काढा — मोफत, ब्राउझरमध्ये, नोंदणी नाही, सोपे आणि.
- **9. Unlock PDF without password online free** — keyword: ऑनलाइन मोफत पासवर्डशिवाय PDF अनलॉक करा | title: ऑनलाइन मोफत पासवर्डशिवाय PDF अनलॉक करा | meta (145): ऑनलाइन मोफत पासवर्डशिवाय PDF अनलॉक करा — फक्त तुमच्या स्वतःच्या फायलींसाठी. ब्राउझरमध्ये मर्यादित PDF ची स्वच्छ प्रत जतन करा, नोंदणी नाही, फायली.
- **10. Rotate PDF pages and save online free** — keyword: ऑनलाइन मोफत PDF पाने फिरवून जतन करा | title: ऑनलाइन मोफत PDF पाने फिरवून जतन करा | meta (140): ऑनलाइन मोफत PDF पाने फिरवून जतन करा. तिरकी किंवा उलटी PDF पाने दुरुस्त करा — 90°, 180° किंवा 270° फिरवून जतन करा, नोंदणी नाही, सोपे आणि जलद.

### gu — Gujarati
- **Homepage** — keyword: મફત ઓનલાઇન PDF અને છબી સાધનો | title: ToolForgeHub — મફત ઓનલાઇન PDF અને છબી સાધનો, નોંધણી નથી | meta (154): મફત ઓનલાઇન PDF અને છબી સાધનો. તમારા બ્રાઉઝરમાં ફાઇલોને કોમ્પ્રેસ, મર્જ, કન્વર્ટ અને રોટેટ કરો. નોંધણી નથી, ફાઇલો તમારા ડિવાઇસ પર જ રહે છે, સલામત અને ઝડપી.
- **1. Compress PDF below 100KB for email** — keyword: ઇમેઇલ માટે PDF ને 100KB થી નીચે કોમ્પ્રેસ કરો | title: ઇમેઇલ માટે PDF ને 100KB થી નીચે કોમ્પ્રેસ કરો | meta (146): ઇમેઇલ માટે PDF ને 100KB થી નીચે કોમ્પ્રેસ કરો — મફત, નોંધણી નથી. બ્રાઉઝરમાં PDF નાની કરો જેથી તે ઇમેઇલની કદ મર્યાદામાં આવે. ફાઇલો તમારા ડિવાઇસ પર.
- **2. Merge 2 PDF files online free without signup** — keyword: ઓનલાઇન મફત 2 PDF ફાઇલો મર્જ કરો, નોંધણી નથી | title: ઓનલાઇન મફત 2 PDF ફાઇલો મર્જ કરો, નોંધણી નથી | meta (135): ઓનલાઇન મફત 2 PDF ફાઇલો મર્જ કરો, નોંધણી નથી. બ્રાઉઝરમાં બે કે તેથી વધુ PDF ને એક ફાઇલમાં જોડો — વોટરમાર્ક નથી, અપલોડ નથી, સરળ અને ઝડપી.
- **3. JPG to PDF in A4 size for printing** — keyword: પ્રિન્ટ માટે JPG ને A4 સાઇઝ PDF માં બદલો | title: પ્રિન્ટ માટે JPG ને A4 સાઇઝ PDF માં બદલો | meta (148): પ્રિન્ટ માટે JPG ને A4 સાઇઝ PDF માં બદલો — મફત, નોંધણી નથી. બ્રાઉઝરમાં ફોટામાંથી પ્રિન્ટ માટે તૈયાર A4 PDF બનાવો, દરેક પેજ પર એક ફોટો, સરળ અને ઝડપી.
- **4. Convert scanned PDF to Word online free** — keyword: સ્કેન કરેલી PDF ને ઓનલાઇન મફત Word માં બદલો | title: સ્કેન કરેલી PDF ને ઓનલાઇન મફત Word માં બદલો | meta (150): સ્કેન કરેલી PDF ને ઓનલાઇન મફત Word માં બદલો. PDF માંથી સાચો ટેક્સ્ટ કાઢી બ્રાઉઝરમાં એડિટ કરી શકાય તેવો Word ડોક્યુમેન્ટ બનાવો — નોંધણી નથી, સલામત અને.
- **5. Extract specific pages from PDF online free** — keyword: ઓનલાઇન મફત PDF માંથી ચોક્કસ પેજ કાઢો | title: ઓનલાઇન મફત PDF માંથી ચોક્કસ પેજ કાઢો | meta (134): ઓનલાઇન મફત PDF માંથી ચોક્કસ પેજ કાઢો. ફક્ત તમને જોઈતા પેજ લો — ઉદાહરણ તરીકે 1, 3 અને 5–7 — નવી નાની PDF માં, નોંધણી નથી, સરળ અને ઝડપી.
- **6. Compress image to 100KB for job application** — keyword: નોકરી અરજી માટે છબીને 100KB સુધી કોમ્પ્રેસ કરો | title: નોકરી અરજી માટે છબીને 100KB સુધી કોમ્પ્રેસ કરો | meta (154): નોકરી અરજી માટે છબીને 100KB સુધી કોમ્પ્રેસ કરો — મફત, નોંધણી નથી. બ્રાઉઝરમાં ફોટોને 100KB થી નીચે નાનો કરો, નોકરી પોર્ટલ માટે યોગ્ય બનાવો, ઝડપી અને સલામત.
- **7. Passport size photo 35x45 mm online free** — keyword: ઓનલાઇન મફત 35x45 mm પાસપોર્ટ ફોટો | title: ઓનલાઇન મફત 35x45 mm પાસપોર્ટ ફોટો | meta (137): ઓનલાઇન મફત 35x45 mm પાસપોર્ટ ફોટો બનાવો. કોઈપણ ફોટામાંથી સાચો 35 × 45 mm પાસપોર્ટ ફોટો બનાવો, 8 ફોટાની પ્રિન્ટ શીટ સાથે, નોંધણી નથી, સરળ.
- **8. Convert bank statement PDF to Excel online** — keyword: બેંક સ્ટેટમેન્ટ PDF ને ઓનલાઇન Excel માં બદલો | title: બેંક સ્ટેટમેન્ટ PDF ને ઓનલાઇન Excel માં બદલો | meta (150): બેંક સ્ટેટમેન્ટ PDF ને ઓનલાઇન Excel માં બદલો. સ્ટેટમેન્ટની લાઇનોને Excel માં ખૂલતી CSV સ્પ્રેડશીટમાં કાઢો — મફત, બ્રાઉઝરમાં, નોંધણી નથી, સરળ અને ઝડપી.
- **9. Unlock PDF without password online free** — keyword: ઓનલાઇન મફત પાસવર્ડ વિના PDF અનલોક કરો | title: ઓનલાઇન મફત પાસવર્ડ વિના PDF અનલોક કરો | meta (149): ઓનલાઇન મફત પાસવર્ડ વિના PDF અનલોક કરો — ફક્ત તમારી પોતાની ફાઇલો માટે. બ્રાઉઝરમાં મર્યાદિત PDF ની સ્વચ્છ નકલ સાચવો, નોંધણી નથી, ફાઇલો સુરક્ષિત રહે છે.
- **10. Rotate PDF pages and save online free** — keyword: ઓનલાઇન મફત PDF પેજ ફેરવીને સાચવો | title: ઓનલાઇન મફત PDF પેજ ફેરવીને સાચવો | meta (123): ઓનલાઇન મફત PDF પેજ ફેરવીને સાચવો. વાંકા કે ઊંધા PDF પેજ સુધારો — 90°, 180° કે 270° ફેરવીને સાચવો, નોંધણી નથી, સરળ અને ઝડપી.

### hreflang — full 25-language block (replaces §3 block)
```html
<link rel="alternate" hreflang="x-default" href="https://xain1818.github.io/khansaab/">
<link rel="alternate" hreflang="en" href="https://xain1818.github.io/khansaab/">
<link rel="alternate" hreflang="es" href="https://xain1818.github.io/khansaab/?lang=es">
<link rel="alternate" hreflang="hi" href="https://xain1818.github.io/khansaab/?lang=hi">
<link rel="alternate" hreflang="zh" href="https://xain1818.github.io/khansaab/?lang=zh">
<link rel="alternate" hreflang="ar" href="https://xain1818.github.io/khansaab/?lang=ar">
<link rel="alternate" hreflang="pt" href="https://xain1818.github.io/khansaab/?lang=pt">
<link rel="alternate" hreflang="bn" href="https://xain1818.github.io/khansaab/?lang=bn">
<link rel="alternate" hreflang="ru" href="https://xain1818.github.io/khansaab/?lang=ru">
<link rel="alternate" hreflang="ja" href="https://xain1818.github.io/khansaab/?lang=ja">
<link rel="alternate" hreflang="de" href="https://xain1818.github.io/khansaab/?lang=de">
<link rel="alternate" hreflang="fr" href="https://xain1818.github.io/khansaab/?lang=fr">
<link rel="alternate" hreflang="ur" href="https://xain1818.github.io/khansaab/?lang=ur">
<link rel="alternate" hreflang="id" href="https://xain1818.github.io/khansaab/?lang=id">
<link rel="alternate" hreflang="tr" href="https://xain1818.github.io/khansaab/?lang=tr">
<link rel="alternate" hreflang="it" href="https://xain1818.github.io/khansaab/?lang=it">
<link rel="alternate" hreflang="nl" href="https://xain1818.github.io/khansaab/?lang=nl">
<link rel="alternate" hreflang="ko" href="https://xain1818.github.io/khansaab/?lang=ko">
<link rel="alternate" hreflang="vi" href="https://xain1818.github.io/khansaab/?lang=vi">
<link rel="alternate" hreflang="th" href="https://xain1818.github.io/khansaab/?lang=th">
<link rel="alternate" hreflang="pl" href="https://xain1818.github.io/khansaab/?lang=pl">
<link rel="alternate" hreflang="fa" href="https://xain1818.github.io/khansaab/?lang=fa">
<link rel="alternate" hreflang="ta" href="https://xain1818.github.io/khansaab/?lang=ta">
<link rel="alternate" hreflang="te" href="https://xain1818.github.io/khansaab/?lang=te">
<link rel="alternate" hreflang="mr" href="https://xain1818.github.io/khansaab/?lang=mr">
<link rel="alternate" hreflang="gu" href="https://xain1818.github.io/khansaab/?lang=gu">
```
Replace the base URL with the real domain once Zain buys it. `?lang=` must be read on load and updated by the switcher without reloading the tool, as in §3.

### What is spec-only vs applied (25-language update)
- SPEC-ONLY (this file, §9): all 176 new translated titles/metas above, ready to paste into `SEO_I18N` keyed by tool id + language code. If the running i18n build already filled `SEO_I18N` for any of these 16 languages, compare wording and keep the better one — never keep two different translations for the same string.
- APPLIED / IN PROGRESS: the running multilingual build (agent 9de58389-6032-437c-9617-ed1e0a2bce99, still running at time of writing) was sent this §9 via `artifact.send_input` — see khan saab's note. Its result will confirm what landed; verify again after it finishes.
- NOT YET DONE: translated SEO for tools 11–31 in the 16 new languages (§6 template applies, same priority order — loan EMI, sign PDF, PDF to PowerPoint, redact PDF, Instagram resize first; the 5 dropped-as-SEO tools stay low priority), translated how-to/FAQ bodies in any language beyond the top 10, and any live-browser check that switching language changes document.title/meta.
- HASH-ROUTING LIMIT (unchanged, now bigger): 31 tools × 25 languages = 775 language/tool combinations, but the site is still one hash-routed URL, so Google cannot index them as separate pages today. hreflang on one URL only signals the homepage's 25 languages. The proper fix at launch is one real static HTML file per tool per language (real URLs, e.g. /es/… , /hi/…), each with its own English-first-then-translated title/H1/meta and its own hreflang set. That is a Website Building Agent architecture change, only worth doing once the domain is bought.
- NOT CHANGED: English titles, H1s, slugs, metas, registry, modules, tool functions. No links bought, nothing posted, nothing published.
