// Standalone-pages generator for Miroriva.
// Source of truth: the current toolforgehub artifact source (~/workspace/ts-spaces/toolforgehub/index.html).
// Output: a static multi-page site — one real HTML page per tool (+ home + info pages),
// shared assets/app.css + assets/app.js, sitemap.xml, robots.txt.
// Domain-agnostic: every internal link is relative. The ONLY place an absolute URL
// appears is canonical / hreflang / sitemap, and those come from ONE value:
// site.config.json -> baseUrl. To point the site at a new .com later, change
// baseUrl there and re-run: node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import zlib from 'node:zlib';
import * as acorn from 'acorn';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC = '/home/hatch/workspace/ts-spaces/toolforgehub/index.html';
const OUT = path.join(__dirname, 'site');
const CONFIG = JSON.parse(fs.readFileSync(path.join(__dirname, 'site.config.json'), 'utf8'));
const BASE = CONFIG.baseUrl.replace(/\/+$/, ''); // e.g. https://miroriva.com
const TODAY = '2027-01-01';
const LANGS = ['en','es','hi','zh','ar','pt','bn','ru','ja','de','fr','ur','id','tr','it','nl','ko','vi','th','pl','fa','ta','te','mr','gu'];

const src = fs.readFileSync(SRC, 'utf8');
const esc = (s) => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const escAttr = (s) => esc(s).replace(/'/g, '&#39;');

// ---- extract JS data with a real parser (acorn): exact source ranges ----
const mainScriptStart = src.indexOf('<script>\n', src.indexOf('</style>'));
const mainScriptEnd = src.indexOf('</script>', mainScriptStart);
const mainScript = src.slice(mainScriptStart + '<script>\n'.length, mainScriptEnd);
const ast = acorn.parse(mainScript, { ecmaVersion: 2022 });
function evalDeclarator(name) {
  for (const st of ast.body) {
    if (st.type !== 'VariableDeclaration') continue;
    for (const d of st.declarations) {
      if (d.id.name === name) {
        return vm.runInNewContext('(' + mainScript.slice(d.init.start, d.init.end) + ')', {}, { timeout: 5000 });
      }
    }
  }
  throw new Error('declarator not found: ' + name);
}

const REGISTRY = evalDeclarator('TOOL_REGISTRY');
const MODULES = evalDeclarator('TOOL_MODULES');
const SEO_CONTENT = evalDeclarator('SEO_CONTENT');
const UI_EN = evalDeclarator('UI_EN');

if (REGISTRY.length !== 183) throw new Error('expected 183 registry entries, got ' + REGISTRY.length);
const slugs = REGISTRY.map(t => t.slug);
// CTR-01 (25 Dec 2026): hidden tools (handwritten until real handwriting OCR)
// keep a direct-URL page with noindex, but are excluded from homepage grid,
// hubs, related, llms.txt and sitemap. Registry still holds all 183.
// E42 merge-5 (31 Dec 2026, Zain approved 30 Dec): mergedInto tools are
// hidden+noindex AND get no page/module file at all — their old slug
// 301-redirects to the canonical tool via _redirects (never bare delete;
// each variant's unique mode was ported into the canonical first).
const VISIBLE = REGISTRY.filter(t => !t.hidden);
for (const t of REGISTRY) {
  if (!t.mergedInto) continue;
  const target = REGISTRY.find(x => x.slug === t.mergedInto);
  if (!t.hidden || !t.noindex) throw new Error('merged tool ' + t.slug + ' must be hidden+noindex');
  if (!target || target.hidden) throw new Error('merged tool ' + t.slug + ' target ' + t.mergedInto + ' is not a visible tool');
}
if (new Set(slugs).size !== slugs.length) throw new Error('duplicate slugs in registry');
// Honest dates (19 Dec 2026, trust core): registry updated/checked are
// real ship/fix/check dates only. Fail loudly on malformed, future, or
// checked-without-source dates so a fake-fresh date can never ship.
for (const t of REGISTRY) {
  for (const f of ['updated', 'checked']) {
    if (t[f] !== undefined && (!/^\d{4}-\d{2}-\d{2}$/.test(t[f]) || t[f] > TODAY))
      throw new Error('registry ' + t.slug + ': ' + f + ' must be a real past ISO date, got ' + t[f]);
  }
  if (t.checked && (!t.checkSource || !t.reviewDays))
    throw new Error('registry ' + t.slug + ': checked needs checkSource + reviewDays');
  if (!t.checked && (t.checkSource || t.reviewDays))
    throw new Error('registry ' + t.slug + ': checkSource/reviewDays without checked');
}
// NEW badge rule (Zain, 20 Dec 2026): NEW shows only for the first 10
// calendar days from the registry added date (added day + next 9).
// No manual isNew flag may come back; added must be a real past date.
// Tools #1-21 predate the dated records (existed by 29 Nov 2026, exact
// day not recorded) and carry no added date, so they never show NEW.
// Every future tool MUST set added to its real ship date.
for (const t of REGISTRY) {
  if ('isNew' in t) throw new Error('registry ' + t.slug + ': isNew flag removed 20 Dec 2026 — set added date instead');
  if (t.added !== undefined && (!/^\d{4}-\d{2}-\d{2}$/.test(t.added) || t.added > TODAY))
    throw new Error('registry ' + t.slug + ': added must be a real past ISO date, got ' + t.added);
}
function isNewTool(t) {
  if (!t || !t.added) return false;
  const age = Math.round((Date.parse(TODAY + 'T00:00:00Z') - Date.parse(t.added + 'T00:00:00Z')) / 86400000);
  return age >= 0 && age < 10;
}

// ---- shared CSS / JS ----
let css = src.slice(src.indexOf('<style>') + 7, src.indexOf('</style>'));
// T5 (30 Nov 2026): static homepage cards are real <a class="card"> links —
// keep the site's blue link colour / hover underline off the card itself.
css += '\na.card{color:inherit}a.card:hover{text-decoration:none}\n';
// L1 (30 Nov 2026): demoted H1s keep their exact look — .heroH1 mirrors
// .hero h1, .infoH1 mirrors .prose h1 (including the browser-default h1 margin).
css += '.hero .heroH1{font-size:clamp(32px,5vw,44px);line-height:1.15;margin:0 auto 16px;letter-spacing:-.02em;font-weight:700;max-width:760px;text-wrap:balance}\n';
css += '.prose .infoH1{font-size:clamp(27px,4.4vw,34px);letter-spacing:-.018em;line-height:1.2;font-weight:700;color:var(--ink);margin:.67em 0}\n';
// ---- Stage A language split (13 Dec 2026, Zain approved 12 Dec) ----
// Translations were ~79% of the JS and every English page downloaded and
// parsed all 24 non-English languages. The generator now re-slices the
// translation packs BY LANGUAGE into assets/lang/<code>.js; the core keeps
// English only and lazy-loads one language file when that language is
// chosen (switcher, saved tfh-lang, or ?lang=). The artifact source stays
// the single source of truth — new packs added there in the established
// patterns below are split automatically; anything unrecognised in the
// pack region FAILS the build loudly instead of silently shipping heavy
// or half-translated. Parity is proven below by simulating the original
// packs and the generated per-language files and deep-comparing the
// materialised UI/tool/howto/SEO data for every language.
const LANG_LOAD_STRINGS = {
  es: ['Cargando idioma…', 'No se pudo cargar ese idioma. Comprueba tu conexión e inténtalo de nuevo.'],
  hi: ['भाषा लोड हो रही है…', 'वह भाषा लोड नहीं हो सकी — अपना कनेक्शन जांचें और फिर कोशिश करें।'],
  zh: ['正在加载语言…', '无法加载该语言 — 请检查网络连接后重试。'],
  ar: ['جارٍ تحميل اللغة…', 'تعذّر تحميل تلك اللغة — تحقق من اتصالك وحاول مرة أخرى.'],
  pt: ['Carregando idioma…', 'Não foi possível carregar esse idioma — verifique sua conexão e tente novamente.'],
  bn: ['ভাষা লোড হচ্ছে…', 'ওই ভাষা লোড করা যায়নি — সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।'],
  ru: ['Загрузка языка…', 'Не удалось загрузить этот язык — проверьте соединение и попробуйте ещё раз.'],
  ja: ['言語を読み込んでいます…', 'その言語を読み込めませんでした。接続を確認して、もう一度お試しください。'],
  de: ['Sprache wird geladen…', 'Diese Sprache konnte nicht geladen werden — bitte Verbindung prüfen und erneut versuchen.'],
  fr: ['Chargement de la langue…', 'Impossible de charger cette langue — vérifiez votre connexion et réessayez.'],
  ur: ['زبان لوڈ ہو رہی ہے…', 'وہ زبان لوڈ نہیں ہو سکی — اپنا کنکشن چیک کر کے دوبارہ کوشش کریں۔'],
  id: ['Memuat bahasa…', 'Bahasa itu tidak dapat dimuat — periksa koneksi Anda dan coba lagi.'],
  tr: ['Dil yükleniyor…', 'O dil yüklenemedi — bağlantınızı kontrol edip tekrar deneyin.'],
  it: ['Caricamento della lingua…', 'Impossibile caricare quella lingua — controlla la connessione e riprova.'],
  nl: ['Taal laden…', 'Die taal kon niet worden geladen — controleer uw verbinding en probeer het opnieuw.'],
  ko: ['언어를 불러오는 중…', '해당 언어를 불러오지 못했습니다. 연결을 확인하고 다시 시도하세요.'],
  vi: ['Đang tải ngôn ngữ…', 'Không thể tải ngôn ngữ đó — hãy kiểm tra kết nối và thử lại.'],
  th: ['กำลังโหลดภาษา…', 'โหลดภาษานั้นไม่ได้ — โปรดตรวจสอบการเชื่อมต่อแล้วลองอีกครั้ง'],
  pl: ['Ładowanie języka…', 'Nie udało się wczytać tego języka — sprawdź połączenie i spróbuj ponownie.'],
  fa: ['در حال بارگذاری زبان…', 'آن زبان بارگذاری نشد — اتصال خود را بررسی کنید و دوباره تلاش کنید.'],
  ta: ['மொழி ஏற்றப்படுகிறது…', 'அந்த மொழியை ஏற்ற முடியவில்லை — இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.'],
  te: ['భాష లోడ్ అవుతోంది…', 'ఆ భాషను లోడ్ చేయలేకపోయాము — మీ కనెక్షన్‌ను తనిఖీ చేసి మళ్లీ ప్రయత్నించండి.'],
  mr: ['भाषा लोड होत आहे…', 'ती भाषा लोड होऊ शकली नाही — तुमचे कनेक्शन तपासा आणि पुन्हा प्रयत्न करा.'],
  gu: ['ભાષા લોડ થઈ રહી છે…', 'તે ભાષા લોડ થઈ શકી નહીં — તમારું કનેક્શન તપાસો અને ફરી પ્રયત્ન કરો.'],
};
const NON_EN_LANGS = LANGS.filter(l => l !== 'en');
for (const l of NON_EN_LANGS) if (!LANG_LOAD_STRINGS[l]) throw new Error('Stage A: missing langLoading/langLoadFailed strings for ' + l);
// Stage B (17 Dec 2026): per-tool module lazy-load messages, injected the
// same way as the Stage A language messages (English into UI_EN, each
// other language into its lang file) so the loading/failure/retry state
// is translated in all 25 languages from day one.
const TOOL_LOAD_STRINGS = {
  es: ['Cargando esta herramienta…', 'Esta herramienta no se pudo cargar — comprueba tu conexión y toca Intentar de nuevo.', 'Intentar de nuevo'],
  hi: ['यह टूल लोड हो रहा है…', 'यह टूल लोड नहीं हो सका — अपना कनेक्शन जांचें और फिर कोशिश करें दबाएं।', 'फिर कोशिश करें'],
  zh: ['正在加载此工具…', '此工具无法加载 — 请检查网络连接，然后点“重试”。', '重试'],
  ar: ['جارٍ تحميل هذه الأداة…', 'تعذّر تحميل هذه الأداة — تحقق من اتصالك واضغط حاول مرة أخرى.', 'حاول مرة أخرى'],
  pt: ['Carregando esta ferramenta…', 'Esta ferramenta não pôde ser carregada — verifique sua conexão e toque em Tentar de novo.', 'Tentar de novo'],
  bn: ['এই টুলটি লোড হচ্ছে…', 'এই টুলটি লোড করা যায়নি — সংযোগ পরীক্ষা করে আবার চেষ্টা করুন চাপুন।', 'আবার চেষ্টা করুন'],
  ru: ['Загрузка инструмента…', 'Не удалось загрузить этот инструмент — проверьте соединение и нажмите «Повторить».', 'Повторить'],
  ja: ['このツールを読み込んでいます…', 'このツールを読み込めませんでした。接続を確認して「再試行」を押してください。', '再試行'],
  de: ['Dieses Tool wird geladen…', 'Dieses Tool konnte nicht geladen werden — bitte Verbindung prüfen und auf Erneut versuchen tippen.', 'Erneut versuchen'],
  fr: ['Chargement de cet outil…', 'Cet outil n’a pas pu être chargé — vérifiez votre connexion et touchez Réessayer.', 'Réessayer'],
  ur: ['یہ ٹول لوڈ ہو رہا ہے…', 'یہ ٹول لوڈ نہیں ہو سکا — اپنا کنکشن چیک کر کے دوبارہ کوشش کریں دبائیں۔', 'دوبارہ کوشش کریں'],
  id: ['Memuat alat ini…', 'Alat ini tidak dapat dimuat — periksa koneksi Anda dan ketuk Coba lagi.', 'Coba lagi'],
  tr: ['Bu araç yükleniyor…', 'Bu araç yüklenemedi — bağlantınızı kontrol edip Tekrar dene’ye dokunun.', 'Tekrar dene'],
  it: ['Caricamento di questo strumento…', 'Questo strumento non è stato caricato — controlla la connessione e tocca Riprova.', 'Riprova'],
  nl: ['Deze tool wordt geladen…', 'Deze tool kon niet worden geladen — controleer uw verbinding en tik op Opnieuw proberen.', 'Opnieuw proberen'],
  ko: ['이 도구를 불러오는 중…', '이 도구를 불러오지 못했습니다 — 연결을 확인하고 다시 시도를 누르세요.', '다시 시도'],
  vi: ['Đang tải công cụ này…', 'Không thể tải công cụ này — hãy kiểm tra kết nối và chạm Thử lại.', 'Thử lại'],
  th: ['กำลังโหลดเครื่องมือนี้…', 'โหลดเครื่องมือนี้ไม่ได้ — โปรดตรวจสอบการเชื่อมต่อแล้วแตะลองอีกครั้ง', 'ลองอีกครั้ง'],
  pl: ['Ładowanie tego narzędzia…', 'Nie udało się wczytać tego narzędzia — sprawdź połączenie i dotknij Spróbuj ponownie.', 'Spróbuj ponownie'],
  fa: ['در حال بارگذاری این ابزار…', 'این ابزار بارگذاری نشد — اتصال خود را بررسی کنید و تلاش دوباره را بزنید.', 'تلاش دوباره'],
  ta: ['இந்தக் கருவி ஏற்றப்படுகிறது…', 'இந்தக் கருவியை ஏற்ற முடியவில்லை — இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சி செய் என்பதைத் தட்டவும்.', 'மீண்டும் முயற்சி செய்'],
  te: ['ఈ సాధనం లోడ్ అవుతోంది…', 'ఈ సాధనాన్ని లోడ్ చేయలేకపోయాము — మీ కనెక్షన్‌ను తనిఖీ చేసి మళ్లీ ప్రయత్నించండి నొక్కండి.', 'మళ్లీ ప్రయత్నించండి'],
  mr: ['हे टूल लोड होत आहे…', 'हे टूल लोड होऊ शकले नाही — तुमचे कनेक्शन तपासा आणि पुन्हा प्रयत्न करा दाबा.', 'पुन्हा प्रयत्न करा'],
  gu: ['આ ટૂલ લોડ થઈ રહ્યું છે…', 'આ ટૂલ લોડ થઈ શક્યું નહીં — તમારું કનેક્શન તપાસો અને ફરી પ્રયત્ન કરો દબાવો.', 'ફરી પ્રયત્ન કરો'],
};
for (const l of NON_EN_LANGS) if (!TOOL_LOAD_STRINGS[l] || TOOL_LOAD_STRINGS[l].length !== 3)
  throw new Error('Stage B: missing toolLoading/toolLoadFailed/toolRetry strings for ' + l);
// Share/Print/Copy blocked-state messages (17 Dec 2026, Zain): injected
// the same way, translated in all 25 languages from day one.
const SHARE_PRINT_STRINGS = {
  es: ['Esta aplicación no se pudo abrir aquí — el enlace se copió, pégalo en la aplicación.', 'La copia automática está bloqueada aquí — el texto está seleccionado, mantén pulsado y toca Copiar.'],
  hi: ['यह ऐप यहाँ नहीं खुल सका — लिंक कॉपी हो गया है, उसे ऐप में पेस्ट करें।', 'यहाँ अपने-आप कॉपी बंद है — टेक्स्ट चुना गया है, दबाकर रखें और कॉपी दबाएं।'],
  zh: ['无法在此处打开该应用 — 链接已复制，请粘贴到应用中。', '此处自动复制被阻止 — 文本已选中，请长按并点“复制”。'],
  ar: ['تعذّر فتح هذا التطبيق هنا — تم نسخ الرابط، الصقه في التطبيق.', 'النسخ التلقائي محظور هنا — النص محدد، اضغط مطولاً ثم انسخ.'],
  pt: ['Este aplicativo não pôde abrir aqui — o link foi copiado, cole-o no aplicativo.', 'A cópia automática está bloqueada aqui — o texto está selecionado, pressione e segure e toque em Copiar.'],
  bn: ['এই অ্যাপটি এখানে খোলা যায়নি — লিঙ্ক কপি হয়েছে, অ্যাপে পেস্ট করুন।', 'এখানে স্বয়ংক্রিয় কপি বন্ধ — লেখা নির্বাচিত আছে, চেপে ধরে কপি চাপুন।'],
  ru: ['Не удалось открыть приложение здесь — ссылка скопирована, вставьте её в приложение.', 'Автокопирование здесь заблокировано — текст выделен, нажмите и удерживайте, затем «Копировать».'],
  ja: ['ここではアプリを開けませんでした — リンクをコピーしました。アプリに貼り付けてください。', 'ここでは自動コピーがブロックされています — テキストを選択しました。長押ししてコピーしてください。'],
  de: ['Diese App konnte hier nicht geöffnet werden — der Link wurde kopiert, füge ihn in der App ein.', 'Automatisches Kopieren ist hier blockiert — der Text ist markiert, lange drücken und Kopieren tippen.'],
  fr: ['Cette application n’a pas pu s’ouvrir ici — le lien a été copié, collez-le dans l’application.', 'La copie automatique est bloquée ici — le texte est sélectionné, appuyez longuement puis Copier.'],
  ur: ['یہ ایپ یہاں نہیں کھل سکی — لنک کاپی ہو گیا ہے، اسے ایپ میں پیسٹ کریں۔', 'یہاں خودکار کاپی بند ہے — متن منتخب ہے، دبا کر رکھیں اور کاپی دبائیں۔'],
  id: ['Aplikasi ini tidak dapat dibuka di sini — tautan disalin, tempelkan ke aplikasi.', 'Salin otomatis diblokir di sini — teks dipilih, tekan lama lalu ketuk Salin.'],
  tr: ['Bu uygulama burada açılamadı — bağlantı kopyalandı, uygulamaya yapıştırın.', 'Otomatik kopyalama burada engellendi — metin seçildi, basılı tutup Kopyala’ya dokunun.'],
  it: ['Questa app non si è aperta qui — il link è stato copiato, incollalo nell’app.', 'La copia automatica è bloccata qui — il testo è selezionato, premi a lungo e tocca Copia.'],
  nl: ['Deze app kon hier niet worden geopend — de link is gekopieerd, plak hem in de app.', 'Automatisch kopiëren is hier geblokkeerd — de tekst is geselecteerd, houd ingedrukt en tik op Kopiëren.'],
  ko: ['여기서 이 앱을 열 수 없었습니다 — 링크가 복사되었으니 앱에 붙여넣으세요.', '여기서는 자동 복사가 차단되어 있습니다 — 텍스트가 선택되었으니 길게 눌러 복사하세요.'],
  vi: ['Không mở được ứng dụng này tại đây — liên kết đã được sao chép, hãy dán vào ứng dụng.', 'Sao chép tự động bị chặn tại đây — văn bản đã được chọn, nhấn giữ rồi chạm Sao chép.'],
  th: ['เปิดแอปนี้ที่นี่ไม่ได้ — คัดลอกลิงก์แล้ว วางลงในแอป', 'การคัดลอกอัตโนมัติถูกบล็อกที่นี่ — เลือกข้อความแล้ว กดค้างแล้วแตะคัดลอก'],
  pl: ['Nie udało się otworzyć aplikacji tutaj — link skopiowano, wklej go w aplikacji.', 'Automatyczne kopiowanie jest tu zablokowane — tekst jest zaznaczony, przytrzymaj i dotknij Kopiuj.'],
  fa: ['این برنامه اینجا باز نشد — پیوند کپی شد، آن را در برنامه بچسبانید.', 'کپی خودکار اینجا مسدود است — متن انتخاب شده، نگه دارید و کپی را بزنید.'],
  ta: ['இந்த ஆப் இங்கே திறக்க முடியவில்லை — இணைப்பு நகலெடுக்கப்பட்டது, ஆப்பில் ஒட்டவும்.', 'தானியங்கு நகல் இங்கே தடுக்கப்பட்டுள்ளது — உரை தேர்ந்தெடுக்கப்பட்டுள்ளது, அழுத்திப் பிடித்து நகலெடு என்பதைத் தட்டவும்.'],
  te: ['ఈ యాప్ ఇక్కడ తెరవలేకపోయింది — లింక్ కాపీ అయింది, యాప్‌లో అతికించండి.', 'ఆటోమేటిక్ కాపీ ఇక్కడ బ్లాక్ చేయబడింది — వచనం ఎంచుకోబడింది, నొక్కి పట్టుకుని కాపీ నొక్కండి.'],
  mr: ['हे अॅप येथे उघडता आले नाही — लिंक कॉपी झाली, ती अॅपमध्ये पेस्ट करा.', 'स्वयंचलित कॉपी येथे ब्लॉक आहे — मजकूर निवडला आहे, दाबून धरा आणि कॉपी दाबा.'],
  gu: ['આ એપ અહીં ખૂલી શકી નહીં — લિંક કૉપિ થઈ, તેને એપમાં પેસ્ટ કરો.', 'ઑટોમેટિક કૉપિ અહીં બ્લૉક છે — લખાણ પસંદ થયું છે, દબાવી રાખો અને કૉપિ દબાવો.'],
};
for (const l of NON_EN_LANGS) if (!SHARE_PRINT_STRINGS[l] || SHARE_PRINT_STRINGS[l].length !== 2)
  throw new Error('Share/Print: missing shareBlocked/copyManual strings for ' + l);
// Skip-to-main link label (17 Dec 2026, QA TFH-A11Y-001): injected
// like the Stage A/B strings above so all 25 languages carry it.
const SKIP_STRINGS = {
  es: 'Saltar al contenido principal', hi: 'मुख्य सामग्री पर जाएं', zh: '跳到主要内容',
  ar: 'تخطَّ إلى المحتوى الرئيسي', pt: 'Ir para o conteúdo principal', bn: 'মূল বিষয়বস্তুতে যান',
  ru: 'Перейти к основному содержанию', ja: 'メインコンテンツへスキップ', de: 'Zum Hauptinhalt springen',
  fr: 'Aller au contenu principal', ur: 'مرکزی مواد پر جائیں', id: 'Lewati ke konten utama',
  tr: 'Ana içeriğe geç', it: 'Vai al contenuto principale', nl: 'Ga naar hoofdinhoud',
  ko: '본문으로 건너뛰기', vi: 'Bỏ qua đến nội dung chính', th: 'ข้ามไปยังเนื้อหาหลัก',
  pl: 'Przejdź do treści głównej', fa: 'رفتن به محتوای اصلی', ta: 'முக்கிய உள்ளடக்கத்திற்குச் செல்லவும்',
  te: 'ప్రధాన విషయానికి వెళ్లండి', mr: 'मुख्य मजकुराकडे जा', gu: 'મુખ્ય સામગ્રી પર જાઓ',
};
for (const l of NON_EN_LANGS) if (!SKIP_STRINGS[l])
  throw new Error('Skip link: missing skipToMain string for ' + l);
// Trust core + page-cap strings (19 Dec 2026): 13 provided core strings
// plus crop/extract cap messages, in all 24 non-English languages.
// English masters live in UI_EN in the source; these are injected into
// each language file exactly like the share/skip strings above, and
// the parity capture below deletes them on both sides.
const TRUST_STRINGS = {
 "es": {
  "citeBtn": "Citar esta herramienta",
  "lastUpdated": "Última actualización: {date}",
  "checkedOn": "Comprobado el {date}",
  "staleWarn": "Cifras comprobadas por última vez el {date}: pueden haber cambiado.",
  "privacyFile": "Privado por diseño: tu archivo no se sube. Se procesa en tu navegador, en este dispositivo; cierra la pestaña y desaparece.",
  "privacyFileShort": "Sin subida: se procesa en tu dispositivo.",
  "privacyHealth": "Tus valores se quedan en tu navegador. Nada de lo que escribes se envía ni se guarda. Esta herramienta no diagnostica. Solo información: consulta a un médico sobre tu propio resultado.",
  "privacyHardware": "Tu cámara/micrófono se queda en este dispositivo. Nunca se graba, sube ni guarda.",
  "privacyText": "Tu texto se queda en tu navegador. Nada de lo que pegas o escribes se envía a ningún sitio.",
  "privacyCalc": "Tus números se quedan en tu navegador. Nada de lo que escribes se envía ni se guarda.",
  "hubUmbrellaTpl": "Grupo paraguas · {n} herramientas, contadas en las familias de abajo",
  "editorialNav": "Cómo creamos y comprobamos nuestras herramientas",
  "statusNav": "Estado y ayuda",
  "verifyNav": "Verificar un informe",
  "citeNote": "Citar esta herramienta no convierte su resultado en consejo médico o financiero.",
  "cropCap": "Este PDF tiene {total} páginas. Recorta hasta 1.000 páginas cada vez: escribe un rango como 1-1000 y repite para el resto.",
  "extractCap": "Solo se escanearon las primeras 500 páginas: este PDF tiene {total} páginas. Divídelo en partes para extraer imágenes del resto."
 },
 "hi": {
  "citeBtn": "इस टूल का उल्लेख करें",
  "lastUpdated": "अंतिम अपडेट: {date}",
  "checkedOn": "{date} को जाँचा गया",
  "staleWarn": "आँकड़े अंतिम बार {date} को जाँचे गए — वे बदल सकते हैं।",
  "privacyFile": "गोपनीयता डिज़ाइन से: आपकी फ़ाइल अपलोड नहीं होती। यह आपके ब्राउज़र में, इसी डिवाइस पर प्रोसेस होती है — टैब बंद करें और वह समाप्त।",
  "privacyFileShort": "अपलोड नहीं — आपके डिवाइस पर प्रोसेस होता है।",
  "privacyHealth": "आपके मान आपके ब्राउज़र में रहते हैं। आप जो लिखते हैं वह कहीं नहीं भेजा या सहेजा जाता। यह टूल निदान नहीं करता। केवल जानकारी के लिए — अपने परिणाम के बारे में डॉक्टर से मिलें।",
  "privacyHardware": "आपका कैमरा/माइक्रोफ़ोन इसी डिवाइस पर रहता है। यह कभी रिकॉर्ड, अपलोड या सहेजा नहीं जाता।",
  "privacyText": "आपका टेक्स्ट आपके ब्राउज़र में रहता है। आप जो पेस्ट या लिखते हैं वह कहीं नहीं भेजा जाता।",
  "privacyCalc": "आपके नंबर आपके ब्राउज़र में रहते हैं। आप जो लिखते हैं वह कहीं नहीं भेजा या रखा जाता।",
  "hubUmbrellaTpl": "छत्र समूह · {n} टूल, नीचे दिए परिवारों में गिने गए",
  "editorialNav": "हम अपने टूल कैसे बनाते और जाँचते हैं",
  "statusNav": "स्थिति और सहायता",
  "verifyNav": "रिपोर्ट सत्यापित करें",
  "citeNote": "इस टूल का उल्लेख करने से इसका परिणाम चिकित्सीय या वित्तीय सलाह नहीं बनता।",
  "cropCap": "इस PDF में {total} पेज हैं। एक बार में 1,000 पेज तक क्रॉप करें — 1-1000 जैसा रेंज लिखें, फिर बाकी के लिए फिर चलाएँ।",
  "extractCap": "केवल पहले 500 पेज स्कैन हुए — इस PDF में {total} पेज हैं। बाकी से चित्र निकालने के लिए इसे भागों में बाँटें।"
 },
 "zh": {
  "citeBtn": "引用此工具",
  "lastUpdated": "最后更新：{date}",
  "checkedOn": "已于 {date} 核查",
  "staleWarn": "数据最后核查于 {date}，可能已变化。",
  "privacyFile": "隐私设计：您的文件不会上传。它在您的浏览器中、在此设备上处理——关闭标签页即消失。",
  "privacyFileShort": "不上传——在您的设备上处理。",
  "privacyHealth": "您的数值只留在浏览器中。您输入的内容不会发送或存储。此工具不作诊断。仅供参考——请就您自己的结果咨询医生。",
  "privacyHardware": "您的摄像头/麦克风只在此设备上使用，绝不录制、上传或存储。",
  "privacyText": "您的文本只留在浏览器中。您粘贴或输入的内容不会发送到任何地方。",
  "privacyCalc": "您的数字只留在浏览器中。您输入的内容不会被发送或存储。",
  "hubUmbrellaTpl": "总类 · {n} 个工具，已计入下方各类别",
  "editorialNav": "我们如何制作和检查工具",
  "statusNav": "状态与支持",
  "verifyNav": "验证报告",
  "citeNote": "引用此工具并不使其结果成为医疗或财务建议。",
  "cropCap": "此 PDF 有 {total} 页。每次最多裁剪 1,000 页——输入 1-1000 这样的范围，然后对其余部分再次运行。",
  "extractCap": "仅扫描了前 500 页——此 PDF 有 {total} 页。请将其拆分后提取其余图片。"
 },
 "ar": {
  "citeBtn": "الاستشهاد بهذه الأداة",
  "lastUpdated": "آخر تحديث: {date}",
  "checkedOn": "تم التحقق في {date}",
  "staleWarn": "تم التحقق من الأرقام آخر مرة في {date} — قد تكون تغيّرت.",
  "privacyFile": "خصوصية بالتصميم: لا يتم رفع ملفك. تتم معالجته في متصفحك على هذا الجهاز — أغلق علامة التبويب فيختفي.",
  "privacyFileShort": "لا رفع — تتم المعالجة على جهازك.",
  "privacyHealth": "تبقى قيمك في متصفحك. لا يُرسل ولا يُحفظ أي شيء تكتبه. هذه الأداة لا تُشخّص. للمعلومات فقط — راجع طبيبًا بشأن نتيجتك الخاصة.",
  "privacyHardware": "تبقى الكاميرا/الميكروفون على هذا الجهاز. لا تُسجَّل ولا تُرفع ولا تُحفظ أبدًا.",
  "privacyText": "يبقى نصك في متصفحك. لا يُرسل أي شيء تلصقه أو تكتبه إلى أي مكان.",
  "privacyCalc": "تبقى أرقامك في متصفحك. لا يُرسل أو يُحفظ أي شيء تكتبه.",
  "hubUmbrellaTpl": "مجموعة شاملة · {n} أداة، محسوبة في العائلات أدناه",
  "editorialNav": "كيف نبني أدواتنا ونتحقق منها",
  "statusNav": "الحالة والدعم",
  "verifyNav": "التحقق من تقرير",
  "citeNote": "الاستشهاد بهذه الأداة لا يجعل نتيجتها نصيحة طبية أو مالية.",
  "cropCap": "يحتوي ملف PDF هذا على {total} صفحة. قصّ حتى 1,000 صفحة في المرة — اكتب نطاقًا مثل 1-1000 ثم كرّر للباقي.",
  "extractCap": "تم فحص أول 500 صفحة فقط — يحتوي هذا الملف على {total} صفحة. قسّمه إلى أجزاء لاستخراج صور الباقي."
 },
 "pt": {
  "citeBtn": "Citar esta ferramenta",
  "lastUpdated": "Última atualização: {date}",
  "checkedOn": "Verificado em {date}",
  "staleWarn": "Valores verificados pela última vez em {date} — podem ter mudado.",
  "privacyFile": "Privado por design: o seu ficheiro não é enviado. É processado no seu navegador, neste dispositivo — feche o separador e desaparece.",
  "privacyFileShort": "Sem envio — processado no seu dispositivo.",
  "privacyHealth": "Os seus valores ficam no seu navegador. Nada do que escreve é enviado ou guardado. Esta ferramenta não faz diagnósticos. Apenas informação — consulte um médico sobre o seu próprio resultado.",
  "privacyHardware": "A sua câmara/microfone fica neste dispositivo. Nunca é gravada, enviada ou guardada.",
  "privacyText": "O seu texto fica no seu navegador. Nada do que cola ou escreve é enviado para lado nenhum.",
  "privacyCalc": "Os seus números ficam no navegador. Nada do que escreve é enviado ou guardado.",
  "hubUmbrellaTpl": "Grupo guarda-chuva · {n} ferramentas, contadas nas famílias abaixo",
  "editorialNav": "Como criamos e verificamos as nossas ferramentas",
  "statusNav": "Estado e apoio",
  "verifyNav": "Verificar um relatório",
  "citeNote": "Citar esta ferramenta não torna o resultado aconselhamento médico ou financeiro.",
  "cropCap": "Este PDF tem {total} páginas. Recorte até 1.000 páginas de cada vez — escreva um intervalo como 1-1000 e repita para o resto.",
  "extractCap": "Só foram examinadas as primeiras 500 páginas — este PDF tem {total} páginas. Divida-o em partes para extrair imagens do resto."
 },
 "bn": {
  "citeBtn": "এই টুলটি উদ্ধৃত করুন",
  "lastUpdated": "সর্বশেষ আপডেট: {date}",
  "checkedOn": "{date} তারিখে যাচাই করা",
  "staleWarn": "পরিসংখ্যান সর্বশেষ {date} তারিখে যাচাই করা — বদলে যেতে পারে।",
  "privacyFile": "নকশাগত গোপনীয়তা: আপনার ফাইল আপলোড হয় না। এটি আপনার ব্রাউজারে, এই ডিভাইসেই প্রসেস হয় — ট্যাব বন্ধ করলেই শেষ।",
  "privacyFileShort": "আপলোড নয় — আপনার ডিভাইসে প্রসেস হয়।",
  "privacyHealth": "আপনার মান আপনার ব্রাউজারেই থাকে। আপনি যা লেখেন তা পাঠানো বা সংরক্ষণ করা হয় না। এই টুল রোগ নির্ণয় করে না। শুধু তথ্যের জন্য — নিজের ফলাফল নিয়ে ডাক্তারের পরামর্শ নিন।",
  "privacyHardware": "আপনার ক্যামেরা/মাইক্রোফোন এই ডিভাইসেই থাকে। কখনো রেকর্ড, আপলোড বা সংরক্ষণ করা হয় না।",
  "privacyText": "আপনার লেখা আপনার ব্রাউজারেই থাকে। আপনি যা পেস্ট বা লেখেন তা কোথাও পাঠানো হয় না।",
  "privacyCalc": "আপনার সংখ্যা ব্রাউজারেই থাকে। যা লেখেন তা কোথাও পাঠানো বা রাখা হয় না।",
  "hubUmbrellaTpl": "ছাতা গোষ্ঠী · {n} টুল, নিচের পরিবারগুলোতে গণনা করা",
  "editorialNav": "আমরা কীভাবে টুল তৈরি ও যাচাই করি",
  "statusNav": "অবস্থা ও সহায়তা",
  "verifyNav": "রিপোর্ট যাচাই করুন",
  "citeNote": "এই টুল উদ্ধৃত করলে এর ফলাফল চিকিৎসা বা আর্থিক পরামর্শ হয় না।",
  "cropCap": "এই PDF-এ {total} পৃষ্ঠা আছে। একবারে সর্বোচ্চ 1,000 পৃষ্ঠা ক্রপ করুন — 1-1000-এর মতো পরিসর লিখুন, তারপর বাকিটার জন্য আবার চালান।",
  "extractCap": "শুধু প্রথম 500 পৃষ্ঠা স্ক্যান হয়েছে — এই PDF-এ {total} পৃষ্ঠা আছে। বাকি ছবি বের করতে এটিকে ভাগ করুন।"
 },
 "ru": {
  "citeBtn": "Цитировать этот инструмент",
  "lastUpdated": "Последнее обновление: {date}",
  "checkedOn": "Проверено {date}",
  "staleWarn": "Данные последний раз проверялись {date} — они могли измениться.",
  "privacyFile": "Приватность по дизайну: ваш файл не загружается. Он обрабатывается в вашем браузере на этом устройстве — закройте вкладку, и его нет.",
  "privacyFileShort": "Без загрузки — обрабатывается на вашем устройстве.",
  "privacyHealth": "Ваши значения остаются в браузере. Ничего из введённого не отправляется и не хранится. Инструмент не ставит диагноз. Только информация — обсудите свой результат с врачом.",
  "privacyHardware": "Камера/микрофон остаются на этом устройстве. Никогда не записываются, не загружаются и не хранятся.",
  "privacyText": "Ваш текст остаётся в браузере. Ничего из вставленного или введённого никуда не отправляется.",
  "privacyCalc": "Ваши числа остаются в браузере. Ничего из введённого не отправляется и не хранится.",
  "hubUmbrellaTpl": "Зонтичная группа · {n} инструментов, учтены в семьях ниже",
  "editorialNav": "Как мы создаём и проверяем инструменты",
  "statusNav": "Статус и поддержка",
  "verifyNav": "Проверить отчёт",
  "citeNote": "Цитирование инструмента не делает его результат медицинской или финансовой рекомендацией.",
  "cropCap": "В этом PDF {total} страниц. Обрезайте до 1 000 страниц за раз — укажите диапазон, например 1-1000, затем повторите для остальных.",
  "extractCap": "Проверены только первые 500 страниц — в этом PDF {total} страниц. Разделите его на части, чтобы извлечь остальные изображения."
 },
 "ja": {
  "citeBtn": "このツールを引用",
  "lastUpdated": "最終更新：{date}",
  "checkedOn": "{date} に確認済み",
  "staleWarn": "数値は {date} に最終確認されました。変更されている場合があります。",
  "privacyFile": "プライバシー設計：ファイルはアップロードされません。ブラウザ内でこのデバイス上でのみ処理され、タブを閉じれば消えます。",
  "privacyFileShort": "アップロードなし — デバイス上で処理されます。",
  "privacyHealth": "入力値はブラウザ内に留まります。送信も保存もされません。このツールは診断を行いません。情報提供のみです。ご自身の結果については医師に相談してください。",
  "privacyHardware": "カメラ/マイクはこのデバイス内でのみ使われます。録画・アップロード・保存はされません。",
  "privacyText": "テキストはブラウザ内に留まります。貼り付け・入力した内容はどこにも送信されません。",
  "privacyCalc": "数字はブラウザ内に留まります。入力内容が送信・保存されることはありません。",
  "hubUmbrellaTpl": "総称グループ · {n} ツール（下の各カテゴリに含まれます）",
  "editorialNav": "ツールの作成と確認の方法",
  "statusNav": "ステータスとサポート",
  "verifyNav": "レポートを検証",
  "citeNote": "このツールを引用しても、結果が医療・金融アドバイスになるわけではありません。",
  "cropCap": "このPDFは{total}ページあります。一度に最大1,000ページまで切り取れます。1-1000のような範囲を入力し、残りは再度実行してください。",
  "extractCap": "最初の500ページのみスキャンしました。このPDFは{total}ページあります。残りの画像を取り出すには分割してください。"
 },
 "de": {
  "citeBtn": "Dieses Tool zitieren",
  "lastUpdated": "Zuletzt aktualisiert: {date}",
  "checkedOn": "Geprüft am {date}",
  "staleWarn": "Angaben zuletzt geprüft am {date} — sie können sich geändert haben.",
  "privacyFile": "Privat per Design: Ihre Datei wird nicht hochgeladen. Sie wird in Ihrem Browser auf diesem Gerät verarbeitet — Tab schließen, und sie ist weg.",
  "privacyFileShort": "Kein Upload — Verarbeitung auf Ihrem Gerät.",
  "privacyHealth": "Ihre Werte bleiben in Ihrem Browser. Nichts wird gesendet oder gespeichert. Dieses Tool stellt keine Diagnose. Nur zur Information — besprechen Sie Ihr eigenes Ergebnis mit einem Arzt.",
  "privacyHardware": "Kamera/Mikrofon bleiben auf diesem Gerät. Sie werden nie aufgezeichnet, hochgeladen oder gespeichert.",
  "privacyText": "Ihr Text bleibt in Ihrem Browser. Nichts wird irgendwohin gesendet.",
  "privacyCalc": "Ihre Zahlen bleiben im Browser. Nichts wird gesendet oder gespeichert.",
  "hubUmbrellaTpl": "Dachgruppe · {n} Tools, in den Familien unten gezählt",
  "editorialNav": "Wie wir unsere Tools bauen und prüfen",
  "statusNav": "Status & Hilfe",
  "verifyNav": "Bericht prüfen",
  "citeNote": "Das Zitieren macht das Ergebnis nicht zu medizinischer oder finanzieller Beratung.",
  "cropCap": "Dieses PDF hat {total} Seiten. Schneiden Sie bis zu 1.000 Seiten auf einmal zu — geben Sie einen Bereich wie 1-1000 ein und wiederholen Sie es für den Rest.",
  "extractCap": "Nur die ersten 500 Seiten wurden geprüft — dieses PDF hat {total} Seiten. Teilen Sie es, um Bilder aus dem Rest zu holen."
 },
 "fr": {
  "citeBtn": "Citer cet outil",
  "lastUpdated": "Dernière mise à jour : {date}",
  "checkedOn": "Vérifié le {date}",
  "staleWarn": "Chiffres vérifiés pour la dernière fois le {date} — ils ont pu changer.",
  "privacyFile": "Privé par conception : votre fichier n'est pas envoyé. Il est traité dans votre navigateur, sur cet appareil — fermez l'onglet et il disparaît.",
  "privacyFileShort": "Aucun envoi — traité sur votre appareil.",
  "privacyHealth": "Vos valeurs restent dans votre navigateur. Rien n'est envoyé ni enregistré. Cet outil ne pose pas de diagnostic. À titre d'information — consultez un médecin au sujet de votre propre résultat.",
  "privacyHardware": "Votre caméra/micro reste sur cet appareil. Jamais enregistré, envoyé ni stocké.",
  "privacyText": "Votre texte reste dans votre navigateur. Rien n'est envoyé nulle part.",
  "privacyCalc": "Vos chiffres restent dans votre navigateur. Rien n'est envoyé ni conservé.",
  "hubUmbrellaTpl": "Groupe parapluie · {n} outils, comptés dans les familles ci-dessous",
  "editorialNav": "Comment nous créons et vérifions nos outils",
  "statusNav": "État et aide",
  "verifyNav": "Vérifier un rapport",
  "citeNote": "Citer cet outil ne fait pas de son résultat un avis médical ou financier.",
  "cropCap": "Ce PDF compte {total} pages. Rognez jusqu'à 1 000 pages à la fois — saisissez une plage comme 1-1000, puis recommencez pour le reste.",
  "extractCap": "Seules les 500 premières pages ont été examinées — ce PDF compte {total} pages. Divisez-le pour extraire les images du reste."
 },
 "ur": {
  "citeBtn": "اس ٹول کا حوالہ دیں",
  "lastUpdated": "آخری اپڈیٹ: {date}",
  "checkedOn": "{date} کو جانچا گیا",
  "staleWarn": "اعداد آخری بار {date} کو جانچے گئے — بدل سکتے ہیں۔",
  "privacyFile": "رازداری ڈیزائن سے: آپ کی فائل اپ لوڈ نہیں ہوتی۔ یہ آپ کے براؤزر میں اسی ڈیوائس پر پروسیس ہوتی ہے — ٹیب بند کریں تو ختم۔",
  "privacyFileShort": "اپ لوڈ نہیں — آپ کی ڈیوائس پر پروسیس ہوتا ہے۔",
  "privacyHealth": "آپ کی اقدار آپ کے براؤزر میں رہتی ہیں۔ جو لکھتے ہیں وہ نہ بھیجا جاتا ہے نہ محفوظ۔ یہ ٹول تشخیص نہیں کرتا۔ صرف معلومات کے لیے — اپنے نتیجے کے بارے میں ڈاکٹر سے مشورہ کریں۔",
  "privacyHardware": "آپ کا کیمرہ/مائیکروفون اسی ڈیوائس پر رہتا ہے۔ کبھی ریکارڈ، اپ لوڈ یا محفوظ نہیں ہوتا۔",
  "privacyText": "آپ کا متن آپ کے براؤزر میں رہتا ہے۔ جو پیسٹ یا لکھتے ہیں وہ کہیں نہیں بھیجا جاتا۔",
  "privacyCalc": "آپ کے اعداد آپ کے براؤزر میں رہتے ہیں۔ جو لکھتے ہیں وہ کہیں بھیجا یا محفوظ نہیں ہوتا۔",
  "hubUmbrellaTpl": "چھتری گروپ · {n} ٹولز، نیچے والے خاندانوں میں شمار",
  "editorialNav": "ہم اپنے ٹول کیسے بناتے اور جانچتے ہیں",
  "statusNav": "حالت اور مدد",
  "verifyNav": "رپورٹ کی تصدیق کریں",
  "citeNote": "اس ٹول کا حوالہ دینے سے اس کا نتیجہ طبی یا مالی مشورہ نہیں بنتا۔",
  "cropCap": "اس PDF میں {total} صفحات ہیں۔ ایک بار میں 1,000 صفحات تک کراپ کریں — 1-1000 جیسی حد لکھیں، پھر باقی کے لیے دوبارہ چلائیں۔",
  "extractCap": "صرف پہلے 500 صفحات جانچے گئے — اس PDF میں {total} صفحات ہیں۔ باقی تصاویر نکالنے کے لیے اسے حصوں میں تقسیم کریں۔"
 },
 "id": {
  "citeBtn": "Kutip alat ini",
  "lastUpdated": "Terakhir diperbarui: {date}",
  "checkedOn": "Diperiksa pada {date}",
  "staleWarn": "Angka terakhir diperiksa pada {date} — mungkin telah berubah.",
  "privacyFile": "Privasi sejak desain: berkas Anda tidak diunggah. Diproses di browser Anda, di perangkat ini — tutup tab dan selesai.",
  "privacyFileShort": "Tanpa unggah — diproses di perangkat Anda.",
  "privacyHealth": "Nilai Anda tetap di browser. Tidak ada yang dikirim atau disimpan. Alat ini tidak mendiagnosis. Hanya informasi — konsultasikan hasil Anda sendiri ke dokter.",
  "privacyHardware": "Kamera/mikrofon Anda tetap di perangkat ini. Tidak pernah direkam, diunggah, atau disimpan.",
  "privacyText": "Teks Anda tetap di browser. Tidak ada yang dikirim ke mana pun.",
  "privacyCalc": "Angka Anda tetap di browser. Tidak ada yang dikirim atau disimpan.",
  "hubUmbrellaTpl": "Grup payung · {n} alat, dihitung dalam keluarga di bawah",
  "editorialNav": "Cara kami membuat dan memeriksa alat",
  "statusNav": "Status & dukungan",
  "verifyNav": "Verifikasi laporan",
  "citeNote": "Mengutip alat ini tidak menjadikan hasilnya nasihat medis atau keuangan.",
  "cropCap": "PDF ini memiliki {total} halaman. Potong hingga 1.000 halaman sekali jalan — tulis rentang seperti 1-1000, lalu ulangi untuk sisanya.",
  "extractCap": "Hanya 500 halaman pertama yang dipindai — PDF ini memiliki {total} halaman. Bagi menjadi beberapa bagian untuk mengambil gambar sisanya."
 },
 "tr": {
  "citeBtn": "Bu aracı alıntıla",
  "lastUpdated": "Son güncelleme: {date}",
  "checkedOn": "{date} tarihinde kontrol edildi",
  "staleWarn": "Rakamlar son olarak {date} tarihinde kontrol edildi — değişmiş olabilir.",
  "privacyFile": "Tasarım gereği gizli: dosyanız yüklenmez. Tarayıcınızda, bu cihazda işlenir — sekmeyi kapatın, biter.",
  "privacyFileShort": "Yükleme yok — cihazınızda işlenir.",
  "privacyHealth": "Değerleriniz tarayıcınızda kalır. Yazdığınız hiçbir şey gönderilmez veya saklanmaz. Bu araç tanı koymaz. Yalnızca bilgilendirme amaçlıdır — kendi sonucunuz için bir doktora danışın.",
  "privacyHardware": "Kamera/mikrofonunuz bu cihazda kalır. Asla kaydedilmez, yüklenmez veya saklanmaz.",
  "privacyText": "Metniniz tarayıcınızda kalır. Yapıştırdığınız veya yazdığınız hiçbir şey gönderilmez.",
  "privacyCalc": "Sayılarınız tarayıcınızda kalır. Yazdığınız hiçbir şey gönderilmez veya saklanmaz.",
  "hubUmbrellaTpl": "Şemsiye grup · {n} araç, aşağıdaki ailelerde sayılır",
  "editorialNav": "Araçlarımızı nasıl yapıp kontrol ediyoruz",
  "statusNav": "Durum ve destek",
  "verifyNav": "Raporu doğrula",
  "citeNote": "Bu aracı alıntılamak sonucunu tıbbi veya finansal tavsiye yapmaz.",
  "cropCap": "Bu PDF {total} sayfa. Bir seferde en fazla 1.000 sayfa kırpın — 1-1000 gibi bir aralık yazın, sonra kalanı için tekrar çalıştırın.",
  "extractCap": "Yalnızca ilk 500 sayfa tarandı — bu PDF {total} sayfa. Kalan görüntüleri çıkarmak için parçalara bölün."
 },
 "it": {
  "citeBtn": "Cita questo strumento",
  "lastUpdated": "Ultimo aggiornamento: {date}",
  "checkedOn": "Verificato il {date}",
  "staleWarn": "Dati verificati l'ultima volta il {date} — potrebbero essere cambiati.",
  "privacyFile": "Privato per progettazione: il tuo file non viene caricato. Viene elaborato nel browser, su questo dispositivo — chiudi la scheda e sparisce.",
  "privacyFileShort": "Nessun caricamento — elaborato sul tuo dispositivo.",
  "privacyHealth": "I tuoi valori restano nel browser. Nulla viene inviato o salvato. Questo strumento non fa diagnosi. Solo a scopo informativo — consulta un medico per il tuo risultato.",
  "privacyHardware": "Fotocamera/microfono restano su questo dispositivo. Mai registrati, caricati o salvati.",
  "privacyText": "Il tuo testo resta nel browser. Nulla viene inviato da nessuna parte.",
  "privacyCalc": "I tuoi numeri restano nel browser. Nulla viene inviato o salvato.",
  "hubUmbrellaTpl": "Gruppo ombrello · {n} strumenti, conteggiati nelle famiglie sotto",
  "editorialNav": "Come creiamo e controlliamo i nostri strumenti",
  "statusNav": "Stato e assistenza",
  "verifyNav": "Verifica un rapporto",
  "citeNote": "Citare questo strumento non rende il risultato un consiglio medico o finanziario.",
  "cropCap": "Questo PDF ha {total} pagine. Ritaglia fino a 1.000 pagine alla volta — scrivi un intervallo come 1-1000, poi ripeti per il resto.",
  "extractCap": "Sono state esaminate solo le prime 500 pagine — questo PDF ha {total} pagine. Dividilo in parti per estrarre le immagini restanti."
 },
 "nl": {
  "citeBtn": "Citeer deze tool",
  "lastUpdated": "Laatst bijgewerkt: {date}",
  "checkedOn": "Gecontroleerd op {date}",
  "staleWarn": "Cijfers voor het laatst gecontroleerd op {date} — ze kunnen zijn veranderd.",
  "privacyFile": "Privé door ontwerp: je bestand wordt niet geüpload. Het wordt in je browser op dit apparaat verwerkt — sluit het tabblad en het is weg.",
  "privacyFileShort": "Geen upload — verwerkt op je apparaat.",
  "privacyHealth": "Je waarden blijven in je browser. Niets wordt verzonden of opgeslagen. Deze tool stelt geen diagnose. Alleen ter informatie — bespreek je eigen resultaat met een arts.",
  "privacyHardware": "Camera/microfoon blijven op dit apparaat. Nooit opgenomen, geüpload of opgeslagen.",
  "privacyText": "Je tekst blijft in je browser. Niets wordt ergens heen gestuurd.",
  "privacyCalc": "Je cijfers blijven in je browser. Niets wordt verzonden of opgeslagen.",
  "hubUmbrellaTpl": "Paraplugroep · {n} tools, geteld in de families hieronder",
  "editorialNav": "Hoe we onze tools bouwen en controleren",
  "statusNav": "Status & ondersteuning",
  "verifyNav": "Rapport verifiëren",
  "citeNote": "Citeren maakt het resultaat geen medisch of financieel advies.",
  "cropCap": "Deze PDF heeft {total} pagina's. Knip tot 1.000 pagina's tegelijk — typ een bereik zoals 1-1000 en herhaal voor de rest.",
  "extractCap": "Alleen de eerste 500 pagina's zijn gescand — deze PDF heeft {total} pagina's. Splits het om afbeeldingen uit de rest te halen."
 },
 "ko": {
  "citeBtn": "이 도구 인용하기",
  "lastUpdated": "마지막 업데이트: {date}",
  "checkedOn": "{date}에 확인함",
  "staleWarn": "수치는 {date}에 마지막으로 확인했습니다 — 변경되었을 수 있습니다.",
  "privacyFile": "프라이버시 설계: 파일은 업로드되지 않습니다. 브라우저에서 이 기기에서만 처리되며, 탭을 닫으면 사라집니다.",
  "privacyFileShort": "업로드 없음 — 기기에서 처리됩니다.",
  "privacyHealth": "입력값은 브라우저에만 남습니다. 전송되거나 저장되지 않습니다. 이 도구는 진단하지 않습니다. 정보 제공용입니다. 본인의 결과는 의사와 상담하세요.",
  "privacyHardware": "카메라/마이크는 이 기기에서만 사용됩니다. 녹화·업로드·저장되지 않습니다.",
  "privacyText": "텍스트는 브라우저에만 남습니다. 붙여넣거나 입력한 내용은 어디로도 전송되지 않습니다.",
  "privacyCalc": "숫자는 브라우저에만 남습니다. 입력한 내용은 전송·저장되지 않습니다.",
  "hubUmbrellaTpl": "통합 그룹 · 도구 {n}개, 아래 카테고리에 포함",
  "editorialNav": "도구를 만들고 확인하는 방법",
  "statusNav": "상태 및 지원",
  "verifyNav": "보고서 검증",
  "citeNote": "이 도구를 인용해도 결과가 의료·금융 조언이 되지는 않습니다.",
  "cropCap": "이 PDF는 {total}페이지입니다. 한 번에 최대 1,000페이지까지 자를 수 있습니다. 1-1000 같은 범위를 입력한 뒤 나머지도 같은 방식으로 실행하세요.",
  "extractCap": "처음 500페이지만 검사했습니다. 이 PDF는 {total}페이지입니다. 나머지의 이미지를 추출하려면 파일을 나누세요."
 },
 "vi": {
  "citeBtn": "Trích dẫn công cụ này",
  "lastUpdated": "Cập nhật lần cuối: {date}",
  "checkedOn": "Đã kiểm tra ngày {date}",
  "staleWarn": "Số liệu kiểm tra lần cuối ngày {date} — có thể đã thay đổi.",
  "privacyFile": "Riêng tư theo thiết kế: tệp của bạn không được tải lên. Nó được xử lý trong trình duyệt, trên thiết bị này — đóng thẻ là xong.",
  "privacyFileShort": "Không tải lên — xử lý trên thiết bị của bạn.",
  "privacyHealth": "Giá trị của bạn ở lại trong trình duyệt. Không có gì được gửi hay lưu. Công cụ này không chẩn đoán. Chỉ để tham khảo — hãy hỏi bác sĩ về kết quả của chính bạn.",
  "privacyHardware": "Camera/micrô ở lại trên thiết bị này. Không bao giờ bị ghi, tải lên hay lưu trữ.",
  "privacyText": "Văn bản của bạn ở lại trong trình duyệt. Không có gì được gửi đi đâu.",
  "privacyCalc": "Số của bạn ở lại trong trình duyệt. Không có gì được gửi hay lưu.",
  "hubUmbrellaTpl": "Nhóm tổng · {n} công cụ, đã tính trong các nhóm dưới",
  "editorialNav": "Cách chúng tôi tạo và kiểm tra công cụ",
  "statusNav": "Trạng thái & hỗ trợ",
  "verifyNav": "Xác minh báo cáo",
  "citeNote": "Trích dẫn công cụ này không biến kết quả thành lời khuyên y tế hay tài chính.",
  "cropCap": "PDF này có {total} trang. Cắt tối đa 1.000 trang mỗi lần — nhập khoảng như 1-1000, rồi chạy lại cho phần còn lại.",
  "extractCap": "Chỉ quét 500 trang đầu — PDF này có {total} trang. Hãy chia nhỏ để trích xuất hình ảnh ở phần còn lại."
 },
 "th": {
  "citeBtn": "อ้างอิงเครื่องมือนี้",
  "lastUpdated": "อัปเดตล่าสุด: {date}",
  "checkedOn": "ตรวจสอบเมื่อ {date}",
  "staleWarn": "ตัวเลขตรวจสอบล่าสุดเมื่อ {date} — อาจเปลี่ยนแปลงแล้ว",
  "privacyFile": "ความเป็นส่วนตัวโดยการออกแบบ: ไฟล์ของคุณไม่ถูกอัปโหลด ประมวลผลในเบราว์เซอร์บนอุปกรณ์นี้ — ปิดแท็บแล้วจบ",
  "privacyFileShort": "ไม่อัปโหลด — ประมวลผลบนอุปกรณ์ของคุณ",
  "privacyHealth": "ค่าของคุณอยู่ในเบราว์เซอร์ ไม่มีการส่งหรือจัดเก็บ เครื่องมือนี้ไม่วินิจฉัยโรค เพื่อข้อมูลเท่านั้น — โปรดปรึกษาแพทย์เกี่ยวกับผลของคุณเอง",
  "privacyHardware": "กล้อง/ไมโครโฟนอยู่บนอุปกรณ์นี้ ไม่เคยบันทึก อัปโหลด หรือจัดเก็บ",
  "privacyText": "ข้อความของคุณอยู่ในเบราว์เซอร์ ไม่มีการส่งไปที่ใด",
  "privacyCalc": "ตัวเลขของคุณอยู่ในเบราว์เซอร์ ไม่มีการส่งหรือเก็บข้อมูล",
  "hubUmbrellaTpl": "กลุ่มรวม · {n} เครื่องมือ นับในกลุ่มด้านล่าง",
  "editorialNav": "เราสร้างและตรวจสอบเครื่องมืออย่างไร",
  "statusNav": "สถานะและการสนับสนุน",
  "verifyNav": "ตรวจสอบรายงาน",
  "citeNote": "การอ้างอิงเครื่องมือนี้ไม่ทำให้ผลลัพธ์เป็นคำแนะนำทางการแพทย์หรือการเงิน",
  "cropCap": "PDF นี้มี {total} หน้า ครอบตัดได้ครั้งละไม่เกิน 1,000 หน้า — พิมพ์ช่วงเช่น 1-1000 แล้วทำซ้ำสำหรับส่วนที่เหลือ",
  "extractCap": "สแกนเฉพาะ 500 หน้าแรก — PDF นี้มี {total} หน้า แบ่งไฟล์เพื่อดึงภาพจากส่วนที่เหลือ"
 },
 "pl": {
  "citeBtn": "Cytuj to narzędzie",
  "lastUpdated": "Ostatnia aktualizacja: {date}",
  "checkedOn": "Sprawdzono {date}",
  "staleWarn": "Dane ostatnio sprawdzono {date} — mogły się zmienić.",
  "privacyFile": "Prywatność z założenia: Twój plik nie jest wysyłany. Jest przetwarzany w przeglądarce na tym urządzeniu — zamknij kartę i znika.",
  "privacyFileShort": "Bez wysyłania — przetwarzane na Twoim urządzeniu.",
  "privacyHealth": "Twoje wartości zostają w przeglądarce. Nic nie jest wysyłane ani zapisywane. To narzędzie nie diagnozuje. Tylko informacja — omów własny wynik z lekarzem.",
  "privacyHardware": "Kamera/mikrofon zostają na tym urządzeniu. Nigdy nie są nagrywane, wysyłane ani zapisywane.",
  "privacyText": "Twój tekst zostaje w przeglądarce. Nic nie jest nigdzie wysyłane.",
  "privacyCalc": "Twoje liczby zostają w przeglądarce. Nic nie jest wysyłane ani zapisywane.",
  "hubUmbrellaTpl": "Grupa parasolowa · {n} narzędzi, liczone w rodzinach poniżej",
  "editorialNav": "Jak tworzymy i sprawdzamy nasze narzędzia",
  "statusNav": "Status i pomoc",
  "verifyNav": "Zweryfikuj raport",
  "citeNote": "Cytowanie nie czyni wyniku poradą medyczną ani finansową.",
  "cropCap": "Ten PDF ma {total} stron. Przycinaj do 1 000 stron naraz — wpisz zakres, np. 1-1000, i powtórz dla reszty.",
  "extractCap": "Przeskanowano tylko pierwsze 500 stron — ten PDF ma {total} stron. Podziel go, aby wyodrębnić obrazy z reszty."
 },
 "fa": {
  "citeBtn": "استناد به این ابزار",
  "lastUpdated": "آخرین به‌روزرسانی: {date}",
  "checkedOn": "بررسی‌شده در {date}",
  "staleWarn": "ارقام آخرین بار در {date} بررسی شدند — ممکن است تغییر کرده باشند.",
  "privacyFile": "حریم خصوصی در طراحی: فایل شما بارگذاری نمی‌شود. در مرورگر شما روی همین دستگاه پردازش می‌شود — زبانه را ببندید تا تمام شود.",
  "privacyFileShort": "بدون بارگذاری — روی دستگاه شما پردازش می‌شود.",
  "privacyHealth": "مقادیر شما در مرورگرتان می‌ماند. چیزی ارسال یا ذخیره نمی‌شود. این ابزار تشخیص نمی‌دهد. فقط برای اطلاع‌رسانی — درباره نتیجه خودتان با پزشک مشورت کنید.",
  "privacyHardware": "دوربین/میکروفون روی همین دستگاه می‌ماند. هرگز ضبط، بارگذاری یا ذخیره نمی‌شود.",
  "privacyText": "متن شما در مرورگرتان می‌ماند. چیزی به جایی ارسال نمی‌شود.",
  "privacyCalc": "عددهای شما در مرورگر می‌مانند. چیزی ارسال یا ذخیره نمی‌شود.",
  "hubUmbrellaTpl": "گروه چتری · {n} ابزار، در خانواده‌های زیر شمرده شده",
  "editorialNav": "ابزارهایمان را چگونه می‌سازیم و بررسی می‌کنیم",
  "statusNav": "وضعیت و پشتیبانی",
  "verifyNav": "راستی‌آزمایی گزارش",
  "citeNote": "استناد به این ابزار نتیجه‌اش را توصیه پزشکی یا مالی نمی‌کند.",
  "cropCap": "این PDF دارای {total} صفحه است. هر بار تا 1,000 صفحه برش بزنید — بازه‌ای مانند 1-1000 بنویسید و برای بقیه تکرار کنید.",
  "extractCap": "فقط 500 صفحه اول بررسی شد — این PDF دارای {total} صفحه است. برای استخراج تصاویر بقیه، آن را تقسیم کنید."
 },
 "ta": {
  "citeBtn": "இந்தக் கருவியை மேற்கோள் காட்டவும்",
  "lastUpdated": "கடைசியாகப் புதுப்பிக்கப்பட்டது: {date}",
  "checkedOn": "{date} அன்று சரிபார்க்கப்பட்டது",
  "staleWarn": "எண்கள் கடைசியாக {date} அன்று சரிபார்க்கப்பட்டன — மாறியிருக்கலாம்.",
  "privacyFile": "வடிவமைப்பிலேயே தனியுரிமை: உங்கள் கோப்பு பதிவேற்றப்படாது. உங்கள் உலாவியில், இந்தச் சாதனத்திலேயே செயலாக்கப்படும் — தாவலை மூடினால் முடிந்தது.",
  "privacyFileShort": "பதிவேற்றம் இல்லை — உங்கள் சாதனத்தில் செயலாக்கப்படும்.",
  "privacyHealth": "உங்கள் மதிப்புகள் உலாவியிலேயே இருக்கும். எதுவும் அனுப்பப்படவோ சேமிக்கப்படவோ இல்லை. இந்தக் கருவி நோயைக் கண்டறியாது. தகவலுக்காக மட்டுமே — உங்கள் சொந்த முடிவைப் பற்றி மருத்துவரை அணுகவும்.",
  "privacyHardware": "கேமரா/மைக்ரோஃபோன் இந்தச் சாதனத்திலேயே இருக்கும். ஒருபோதும் பதிவு, பதிவேற்றம் அல்லது சேமிப்பு இல்லை.",
  "privacyText": "உங்கள் உரை உலாவியிலேயே இருக்கும். எதுவும் எங்கும் அனுப்பப்படாது.",
  "privacyCalc": "உங்கள் எண்கள் உலாவியிலேயே இருக்கும். எதுவும் அனுப்பப்படவோ சேமிக்கப்படவோ இல்லை.",
  "hubUmbrellaTpl": "குடை குழு · {n} கருவிகள், கீழுள்ள குடும்பங்களில் எண்ணப்பட்டவை",
  "editorialNav": "எங்கள் கருவிகளை எப்படி உருவாக்கிச் சரிபார்க்கிறோம்",
  "statusNav": "நிலை மற்றும் ஆதரவு",
  "verifyNav": "அறிக்கையைச் சரிபார்க்கவும்",
  "citeNote": "மேற்கோள் காட்டுவதால் முடிவு மருத்துவ அல்லது நிதி ஆலோசனை ஆகாது.",
  "cropCap": "இந்த PDF-இல் {total} பக்கங்கள் உள்ளன. ஒரே நேரத்தில் 1,000 பக்கங்கள் வரை வெட்டலாம் — 1-1000 போன்ற வரம்பை எழுதி, மீதிக்கு மீண்டும் இயக்கவும்.",
  "extractCap": "முதல் 500 பக்கங்கள் மட்டுமே ஸ்கேன் செய்யப்பட்டன — இந்த PDF-இல் {total} பக்கங்கள் உள்ளன. மீதிப் படங்களுக்கு இதைப் பிரிக்கவும்."
 },
 "te": {
  "citeBtn": "ఈ సాధనాన్ని ఉదహరించండి",
  "lastUpdated": "చివరిగా నవీకరించబడింది: {date}",
  "checkedOn": "{date} న తనిఖీ చేయబడింది",
  "staleWarn": "సంఖ్యలు చివరిగా {date} న తనిఖీ చేయబడ్డాయి — మారి ఉండవచ్చు.",
  "privacyFile": "రూపకల్పనలోనే గోప్యత: మీ ఫైల్ అప్‌లోడ్ కాదు. మీ బ్రౌజర్‌లో, ఈ పరికరంలోనే ప్రాసెస్ అవుతుంది — ట్యాబ్ మూస్తే ముగిసింది.",
  "privacyFileShort": "అప్‌లోడ్ లేదు — మీ పరికరంలో ప్రాసెస్ అవుతుంది.",
  "privacyHealth": "మీ విలువలు బ్రౌజర్‌లోనే ఉంటాయి. ఏదీ పంపబడదు, నిల్వ కాదు. ఈ సాధనం నిర్ధారణ చేయదు. సమాచారం కోసం మాత్రమే — మీ సొంత ఫలితం గురించి వైద్యుడిని సంప్రదించండి.",
  "privacyHardware": "కెమెరా/మైక్రోఫోన్ ఈ పరికరంలోనే ఉంటుంది. ఎప్పుడూ రికార్డ్, అప్‌లోడ్ లేదా నిల్వ కాదు.",
  "privacyText": "మీ వచనం బ్రౌజర్‌లోనే ఉంటుంది. ఏదీ ఎక్కడికీ పంపబడదు.",
  "privacyCalc": "మీ సంఖ్యలు బ్రౌజర్‌లోనే ఉంటాయి. ఏదీ పంపబడదు, నిల్వ చేయబడదు.",
  "hubUmbrellaTpl": "గొడుగు సమూహం · {n} సాధనాలు, కింద కుటుంబాల్లో లెక్కించబడ్డాయి",
  "editorialNav": "మా సాధనాలను ఎలా తయారు చేసి తనిఖీ చేస్తాము",
  "statusNav": "స్థితి & మద్దతు",
  "verifyNav": "నివేదికను ధృవీకరించండి",
  "citeNote": "ఉదహరించడం వల్ల ఫలితం వైద్య లేదా ఆర్థిక సలహా కాదు.",
  "cropCap": "ఈ PDFలో {total} పేజీలు ఉన్నాయి. ఒకసారి 1,000 పేజీల వరకు క్రాప్ చేయండి — 1-1000 వంటి పరిధిని రాయండి, తర్వాత మిగిలిన వాటికి మళ్లీ నడపండి.",
  "extractCap": "మొదటి 500 పేజీలు మాత్రమే స్కాన్ అయ్యాయి — ఈ PDFలో {total} పేజీలు ఉన్నాయి. మిగిలిన చిత్రాల కోసం దీన్ని భాగాలుగా విభజించండి."
 },
 "mr": {
  "citeBtn": "या साधनाचा संदर्भ द्या",
  "lastUpdated": "शेवटचे अद्यतन: {date}",
  "checkedOn": "{date} रोजी तपासले",
  "staleWarn": "आकडे शेवटचे {date} रोजी तपासले — बदलले असू शकतात.",
  "privacyFile": "रचनेतच गोपनीयता: तुमची फाइल अपलोड होत नाही. ती तुमच्या ब्राउझरमध्ये, याच डिव्हाइसवर प्रक्रिया होते — टॅब बंद करा, संपले.",
  "privacyFileShort": "अपलोड नाही — तुमच्या डिव्हाइसवर प्रक्रिया होते.",
  "privacyHealth": "तुमची मूल्ये ब्राउझरमध्येच राहतात. काहीही पाठवले किंवा साठवले जात नाही. हे साधन निदान करत नाही. फक्त माहितीसाठी — तुमच्या स्वतःच्या निकालाबद्दल डॉक्टरांचा सल्ला घ्या.",
  "privacyHardware": "कॅमेरा/मायक्रोफोन याच डिव्हाइसवर राहतो. कधीही रेकॉर्ड, अपलोड किंवा साठवला जात नाही.",
  "privacyText": "तुमचा मजकूर ब्राउझरमध्येच राहतो. काहीही कुठेही पाठवले जात नाही.",
  "privacyCalc": "तुमचे आकडे ब्राउझरमध्येच राहतात. काहीही पाठवले किंवा साठवले जात नाही.",
  "hubUmbrellaTpl": "छत्र गट · {n} साधने, खालील कुटुंबांत मोजलेली",
  "editorialNav": "आम्ही साधने कशी बनवतो आणि तपासतो",
  "statusNav": "स्थिती आणि मदत",
  "verifyNav": "अहवाल पडताळा",
  "citeNote": "संदर्भ दिल्याने निकाल वैद्यकीय किंवा आर्थिक सल्ला होत नाही.",
  "cropCap": "या PDF मध्ये {total} पाने आहेत. एकावेळी 1,000 पानांपर्यंत क्रॉप करा — 1-1000 सारखी श्रेणी लिहा, मग उरलेल्यासाठी पुन्हा चालवा.",
  "extractCap": "फक्त पहिली 500 पाने तपासली — या PDF मध्ये {total} पाने आहेत. उरलेली चित्रे काढण्यासाठी ते भागांत विभागा."
 },
 "gu": {
  "citeBtn": "આ સાધનનો ઉલ્લેખ કરો",
  "lastUpdated": "છેલ્લું અપડેટ: {date}",
  "checkedOn": "{date} ના રોજ ચકાસ્યું",
  "staleWarn": "આંકડા છેલ્લે {date} ના રોજ ચકાસ્યા — બદલાઈ શકે છે.",
  "privacyFile": "રચનામાં જ ગોપનીયતા: તમારી ફાઇલ અપલોડ થતી નથી. તે તમારા બ્રાઉઝરમાં, આ જ ઉપકરણ પર પ્રોસેસ થાય છે — ટેબ બંધ કરો એટલે પૂરું.",
  "privacyFileShort": "અપલોડ નહીં — તમારા ઉપકરણ પર પ્રોસેસ થાય છે.",
  "privacyHealth": "તમારા મૂલ્યો બ્રાઉઝરમાં જ રહે છે. કંઈ મોકલાતું કે સંગ્રહાતું નથી. આ સાધન નિદાન કરતું નથી. ફક્ત માહિતી માટે — તમારા પોતાના પરિણામ વિશે ડૉક્ટરની સલાહ લો.",
  "privacyHardware": "કેમેરા/માઇક્રોફોન આ જ ઉપકરણ પર રહે છે. ક્યારેય રેકોર્ડ, અપલોડ કે સંગ્રહ થતો નથી.",
  "privacyText": "તમારું લખાણ બ્રાઉઝરમાં જ રહે છે. કંઈ ક્યાંય મોકલાતું નથી.",
  "privacyCalc": "તમારા આંકડા બ્રાઉઝરમાં જ રહે છે. કંઈ મોકલાતું કે સંગ્રહાતું નથી.",
  "hubUmbrellaTpl": "છત્ર જૂથ · {n} સાધનો, નીચેના પરિવારોમાં ગણેલા",
  "editorialNav": "અમે સાધનો કેવી રીતે બનાવીએ અને ચકાસીએ છીએ",
  "statusNav": "સ્થિતિ અને સહાય",
  "verifyNav": "અહેવાલ ચકાસો",
  "citeNote": "ઉલ્લેખ કરવાથી પરિણામ તબીબી કે નાણાકીય સલાહ બનતું નથી.",
  "cropCap": "આ PDFમાં {total} પાનાં છે. એક વખતમાં 1,000 પાનાં સુધી ક્રોપ કરો — 1-1000 જેવી શ્રેણી લખો, પછી બાકીના માટે ફરી ચલાવો.",
  "extractCap": "ફક્ત પહેલાં 500 પાનાં તપાસાયાં — આ PDFમાં {total} પાનાં છે. બાકીની છબીઓ માટે તેને ભાગોમાં વહેંચો."
 }
};
const TRUST_KEYS = ['citeBtn','lastUpdated','checkedOn','staleWarn','privacyFile','privacyFileShort','privacyHealth','privacyHardware','privacyText','privacyCalc','hubUmbrellaTpl','editorialNav','statusNav','verifyNav','citeNote','cropCap','extractCap'];
for (const l of NON_EN_LANGS) {
  if (!TRUST_STRINGS[l] || TRUST_KEYS.some(k => typeof TRUST_STRINGS[l][k] !== 'string' || !TRUST_STRINGS[l][k]))
    throw new Error('Trust core: missing string for ' + l);
}

// Footer visitor links (20 Dec 2026, Hacker Night 7): Help / Accessibility /
// Request a tool / What's new now live in the shared footer on every page
// (source shell), so their labels are injected into every language file
// exactly like the trust strings above. English masters live in UI_EN.
const FOOTER_STRINGS = {
  es: ['Ayuda','Accesibilidad','Solicitar una herramienta','Novedades'],
  hi: ['सहायता','सुलभता','टूल का अनुरोध करें','नया क्या है'],
  zh: ['帮助','无障碍','申请工具','最新动态'],
  ar: ['المساعدة','إمكانية الوصول','اطلب أداة','ما الجديد'],
  pt: ['Ajuda','Acessibilidade','Pedir uma ferramenta','Novidades'],
  bn: ['সহায়তা','অ্যাক্সেসিবিলিটি','টুলের অনুরোধ করুন','নতুন কী'],
  ru: ['Помощь','Доступность','Запросить инструмент','Что нового'],
  ja: ['ヘルプ','アクセシビリティ','ツールをリクエスト','新着情報'],
  de: ['Hilfe','Barrierefreiheit','Tool anfragen','Neuigkeiten'],
  fr: ['Aide','Accessibilité','Demander un outil','Nouveautés'],
  ur: ['مدد','رسائی','ٹول کی درخواست کریں','نیا کیا ہے'],
  id: ['Bantuan','Aksesibilitas','Minta alat','Yang baru'],
  tr: ['Yardım','Erişilebilirlik','Araç isteyin','Yenilikler'],
  it: ['Aiuto','Accessibilità','Richiedi uno strumento','Novità'],
  nl: ['Hulp','Toegankelijkheid','Tool aanvragen','Nieuw'],
  ko: ['도움말','접근성','도구 요청','새 소식'],
  vi: ['Trợ giúp','Khả năng tiếp cận','Yêu cầu công cụ','Có gì mới'],
  th: ['ความช่วยเหลือ','การเข้าถึง','ขอเครื่องมือ','มีอะไรใหม่'],
  pl: ['Pomoc','Dostępność','Poproś o narzędzie','Co nowego'],
  fa: ['راهنما','دسترس‌پذیری','درخواست ابزار','تازه‌ها'],
  ta: ['உதவி','அணுகல்தன்மை','கருவியைக் கோரவும்','புதியது என்ன'],
  te: ['సహాయం','ప్రాప్యత','సాధనాన్ని అభ్యర్థించండి','కొత్తది ఏమిటి'],
  mr: ['मदत','सुलभता','साधनाची विनंती करा','नवीन काय आहे'],
  gu: ['મદદ','સુલભતા','સાધનની વિનંતી કરો','નવું શું છે'],
};
const FOOTER_KEYS = ['navHelp','navAccessibility','navRequestTool','navWhatsNew'];
for (const l of NON_EN_LANGS) {
  if (!FOOTER_STRINGS[l] || FOOTER_STRINGS[l].length !== 4 || FOOTER_STRINGS[l].some(v => !v))
    throw new Error('Footer links: missing string for ' + l);
}
const UI_EN_INJECT = "var UI_EN={langLoading:'Loading language…',langLoadFailed:'That language could not be loaded — check your connection and try again.'," +
  "toolLoading:'Loading this tool…',toolLoadFailed:'This tool could not be loaded — check your connection and tap Try again.',toolRetry:'Try again',"
  + "shareBlocked:'That app could not open here — the link is copied, paste it in the app.',copyManual:'Automatic copy is blocked here — the text is selected, long-press and tap Copy.',"
  + "skipToMain:'Skip to main content',";


const stageA = (() => {
  const stmts = ast.body;
  const stmtText = (st) => mainScript.slice(st.start, st.end);
  const keyName = (p) => (p.computed ? null : (p.key.name !== undefined ? p.key.name : p.key.value));
  const varName = (st) => (st.type === 'VariableDeclaration' && st.declarations.length === 1 ? st.declarations[0].id.name : null);
  const findVar = (name) => stmts.findIndex(st => varName(st) === name);
  const regionStart = findVar('UI_PACKS');
  const regionEnd = findVar('SharedUtils'); // exclusive
  if (regionStart < 0 || regionEnd < 0 || regionEnd <= regionStart)
    throw new Error('Stage A: translation pack region (UI_PACKS..SharedUtils) not found — source changed');

  const isLangKeyed = (init) => init && init.type === 'ObjectExpression' && init.properties.length > 0 &&
    init.properties.every(p => p.type === 'Property' && NON_EN_LANGS.includes(keyName(p)));
  const isSeoShaped = (init) => init && init.type === 'ObjectExpression' && init.properties.length > 0 &&
    init.properties.every(p => p.type === 'Property' && p.value.type === 'ObjectExpression' &&
      p.value.properties.length > 0 &&
      p.value.properties.every(q => q.type === 'Property' && NON_EN_LANGS.includes(keyName(q))));

  // A lang-keyed / SEO-shaped top-level pack OUTSIDE the region would stay
  // in the English core — fail loudly so the classifier is extended
  // deliberately (GUIDE_H/DETAILS_H/NEW_NOTE are handled explicitly).
  stmts.forEach((st, i) => {
    if (i >= regionStart && i < regionEnd) return;
    const name = varName(st);
    if (!name || ['GUIDE_H', 'DETAILS_H', 'NEW_NOTE', 'RTL_LANGS'].includes(name)) return;
    const init = st.declarations[0].init;
    if (isLangKeyed(init) || isSeoShaped(init))
      throw new Error('Stage A: translation pack ' + name + ' is outside the UI_PACKS..SharedUtils region — move it into the region or extend the Stage A classifier in build.mjs');
  });

  const CORE_KEEP_VARS = new Set(['RTL_LANGS', 'LANG_LIST', 'TOP10_IDS', 'HOWTO_PACKS', 'T11_IDS', 'SEO_HOME', 'TOOL_PACKS', 'PHASE2_DONE']);
  const langChunks = {}; // lang -> [code chunks in original order]
  for (const l of NON_EN_LANGS) langChunks[l] = [];
  const packNames = [];
  const phase2DoneStmts = [];
  let stubsEmitted = false;
  let duplicateKeys = 0;

  // First pass: collect pack names (for core stubs) without emitting.
  const classified = [];
  for (let i = regionStart; i < regionEnd; i++) {
    const st = stmts[i];
    const text = stmtText(st);
    const name = varName(st);
    if (name && CORE_KEEP_VARS.has(name)) { classified.push({ i, kind: 'core' }); continue; }
    if (name === 'NEW_NOTE') { classified.push({ i, kind: 'newNote' }); continue; }
    if (name) {
      const init = st.declarations[0].init;
      if (isLangKeyed(init)) { classified.push({ i, kind: 'langPack', name }); packNames.push(name); continue; }
      if (isSeoShaped(init)) {
        if (!name.includes('SEO')) throw new Error('Stage A: ' + name + ' is SEO-shaped (id -> lang -> entry) but its name has no SEO — review before splitting');
        classified.push({ i, kind: 'seoPack', name }); packNames.push(name); continue;
      }
      throw new Error('Stage A: unrecognised var ' + name + ' in translation region — extend the classifier in build.mjs, do not ship it unsplit');
    }
    if (/^LANG_LIST\.forEach\(/.test(text)) { classified.push({ i, kind: 'core' }); continue; }
    if (/^Object\.assign\(PHASE2_DONE,/.test(text)) { classified.push({ i, kind: 'core' }); phase2DoneStmts.push(text); continue; }
    if (/^Object\.assign\(UI_PACKS,UI_PACKS\d+\);$/.test(text)) { classified.push({ i, kind: 'langStmt' }); continue; }
    if (/^Object\.keys\((UI_PACKS|TOOL_PACKS|HOWTO_PACKS)\)\.forEach\(/.test(text)) { classified.push({ i, kind: 'langStmt' }); continue; }
    const seoWrap = text.match(/^Object\.keys\(([A-Z0-9_]+)\)\.forEach\(function\(id\)\{SEO_I18N\[id\]=\1\[id\]\}\);$/);
    if (seoWrap) { classified.push({ i, kind: 'seoWrap', name: seoWrap[1] }); continue; }
    throw new Error('Stage A: unrecognised statement in translation region at index ' + i + ': ' + text.slice(0, 120));
  }
  if (new Set(packNames).size !== packNames.length) throw new Error('Stage A: duplicate pack var names: ' + packNames.join(','));
  for (const c of classified) if (c.kind === 'seoWrap' && !packNames.includes(c.name))
    throw new Error('Stage A: SEO wrapper references unknown pack ' + c.name);

  const stubBlock = '/* Stage A (13 Dec 2026): translation packs live in assets/lang/<code>.js,\n' +
    '   loaded only when that language is chosen. These stubs keep every pack\n' +
    '   name defined in the English core; a language file redeclares its packs\n' +
    '   with that language only and materialises them immediately on load. */\n' +
    packNames.map(n => 'var ' + n + '={};').join('\n') + '\n';

  const propByLang = (objExpr) => {
    const m = {};
    for (const p of objExpr.properties) {
      const k = keyName(p);
      if (m[k]) duplicateKeys++;
      m[k] = p; // last wins, exactly as JS object semantics in the source
    }
    return m;
  };

  // Emit per-language chunks for one classified statement.
  function emitLang(c) {
    const st = stmts[c.i];
    const text = stmtText(st);
    if (c.kind === 'langStmt') {
      for (const l of NON_EN_LANGS) langChunks[l].push(text);
      return;
    }
    if (c.kind === 'seoWrap') return; // seoPack emission already merges into SEO_I18N per language
    if (c.kind === 'newNote') {
      const byLang = propByLang(st.declarations[0].init);
      for (const l of NON_EN_LANGS) {
        if (byLang[l]) langChunks[l].push('NEW_NOTE[' + JSON.stringify(l) + ']=' + mainScript.slice(byLang[l].value.start, byLang[l].value.end) + ';');
      }
      return;
    }
    const init = st.declarations[0].init;
    if (c.kind === 'langPack') {
      const byLang = propByLang(init);
      for (const l of NON_EN_LANGS) {
        const p = byLang[l];
        langChunks[l].push(p
          ? 'var ' + c.name + '={' + JSON.stringify(l) + ':' + mainScript.slice(p.value.start, p.value.end) + '};'
          : 'var ' + c.name + '={};');
      }
      return;
    }
    if (c.kind === 'seoPack') {
      // id -> {lang: entry} becomes, per language file, a merge of just
      // that language's entries into the core SEO_I18N, in original order
      // (a later batch for the same id still wins, as in the source).
      const byId = propByLang(init);
      for (const l of NON_EN_LANGS) {
        const entries = [];
        for (const id of Object.keys(byId)) {
          const byLang = propByLang(byId[id].value);
          if (byLang[l]) entries.push(JSON.stringify(id) + ':' + mainScript.slice(byLang[l].value.start, byLang[l].value.end));
        }
        langChunks[l].push('(function(){var d={' + entries.join(',') + '};Object.keys(d).forEach(function(id){SEO_I18N[id]=SEO_I18N[id]||{};SEO_I18N[id][' + JSON.stringify(l) + ']=d[id];});})();');
      }
    }
  }
  for (const c of classified) if (c.kind !== 'core') emitLang(c);

  // ---- rebuild the English core ----
  const loaderCode = [
    '/* Stage A (13 Dec 2026): per-language files in assets/lang/<code>.js,',
    '   loaded only when that language is chosen. CUR_LANG changes only after',
    '   the file has loaded and materialised — never a half-translated page.',
    '   On failure the previous language stays and a clear message shows. */',
    'var TFH_LANG_LOADED={en:1};',
    'var TFH_LANG_PROMISES={};',
    'var TFH_LANG_REQ=0;',
    'function tfhAssetBase(){try{var ss=document.getElementsByTagName(\'script\');for(var i=ss.length-1;i>=0;i--){var src=ss[i].getAttribute(\'src\')||\'\';var m=src.match(/^(.*assets\\/)app-\\d+\\.js(?:\\?.*)?$/);if(m)return m[1];}}catch(e){}return (window.__PAGE_SLUG?\'../assets/\':\'assets/\');}',
    'function tfhLangReady(lang){return lang===\'en\'||!!TFH_LANG_LOADED[lang]||!!(UI_STRINGS[lang]&&TOOL_I18N[lang]&&HOWTO_I18N[lang]);}',
    'function loadLangPack(lang){',
    '  if(lang===\'en\')return;',
    '  if(UI_PACKS[lang]&&!UI_STRINGS[lang])UI_STRINGS[lang]=UI_PACKS[lang]();',
    '  if(TOOL_PACKS[lang]&&!TOOL_I18N[lang])TOOL_I18N[lang]=TOOL_PACKS[lang]();',
    '  if(HOWTO_PACKS[lang]&&!HOWTO_I18N[lang])HOWTO_I18N[lang]=HOWTO_PACKS[lang]();',
    '}',
    'window.__tfhMaterialiseLang=function(lang){loadLangPack(lang);};',
    'function ensureLangPack(lang){',
    '  if(tfhLangReady(lang)){TFH_LANG_LOADED[lang]=1;return Promise.resolve(true);}',
    '  if(TFH_LANG_PROMISES[lang])return TFH_LANG_PROMISES[lang];',
    '  TFH_LANG_PROMISES[lang]=new Promise(function(resolve){',
    '    var settled=false;',
    '    function done(ok){if(ok)TFH_LANG_LOADED[lang]=1;if(settled)return;settled=true;if(!ok)delete TFH_LANG_PROMISES[lang];resolve(ok);}',
    '    var sc=document.createElement(\'script\');',
    '    sc.src=tfhAssetBase()+\'lang/\'+lang+\'.js\';',
    '    sc.async=true;',
    '    sc.onload=function(){done(window.__TFH_LANG_FILE===lang);};',
    '    sc.onerror=function(){done(false);};',
    '    setTimeout(function(){done(false);},15000);',
    '    (document.head||document.documentElement).appendChild(sc);',
    '  });',
    '  return TFH_LANG_PROMISES[lang];',
    '}',
  ].join('\n');
  const applyWrapper = [
    'function applyLanguage(lang,skipRoute){',
    '  if(LANG_LIST.indexOf(lang)<0)lang=\'en\';',
    '  if(tfhLangReady(lang)){TFH_LANG_REQ++;applyLanguageNow(lang,skipRoute);return;}',
    '  var req=++TFH_LANG_REQ;',
    '  var sel=$(\'langSelect\');',
    '  if(sel){sel.value=lang;sel.disabled=true;sel.setAttribute(\'aria-busy\',\'true\');}',
    '  try{if(window.tfhToast)tfhToast(T(\'langLoading\'),4000,\'info\');}catch(e){}',
    '  ensureLangPack(lang).then(function(ok){',
    '    if(req!==TFH_LANG_REQ)return;',
    '    if(sel){sel.disabled=false;sel.removeAttribute(\'aria-busy\');}',
    '    if(!ok){if(sel)sel.value=CUR_LANG;try{if(window.tfhToast)tfhToast(T(\'langLoadFailed\'),6000,\'error\');}catch(e){}return;}',
    '    /* skipRoute is only safe when synchronous (init, route() follows).',
    '       After an async load the current view must re-render translated. */',
    '    applyLanguageNow(lang,false);',
    '  });',
    '}',
  ].join('\n');

  const coreChunks = [];
  let prevEnd = 0;
  stmts.forEach((st, i) => {
    const trivia = mainScript.slice(prevEnd, st.start);
    prevEnd = st.end;
    const text = stmtText(st);
    const name = varName(st);
    const inRegion = i >= regionStart && i < regionEnd;
    if (inRegion) {
      const c = classified[i - regionStart];
      if (c.kind === 'core') { coreChunks.push(trivia + text); return; }
      if (!stubsEmitted) { coreChunks.push('\n' + stubBlock); stubsEmitted = true; }
      if (c.kind === 'newNote') {
        const byLang = propByLang(st.declarations[0].init);
        const en = byLang.en ? mainScript.slice(byLang.en.value.start, byLang.en.value.end)
          : "'<strong>New tool:</strong> this page was added as a single module through our registry.'";
        coreChunks.push('var NEW_NOTE={en:' + en + '};');
      }
      return; // moved to per-language files (trivia/comments dropped)
    }
    if (name === 'GUIDE_H' || name === 'DETAILS_H') {
      coreChunks.push(trivia + 'var ' + name + '={}; /* Stage A: filled by assets/lang/<code>.js */');
      const byLang = propByLang(st.declarations[0].init);
      for (const l of NON_EN_LANGS) {
        if (byLang[l]) langChunks[l].unshift(name + '[' + JSON.stringify(l) + ']=' + mainScript.slice(byLang[l].value.start, byLang[l].value.end) + ';');
      }
      return;
    }
    if (name === 'UI_EN') {
      if (!text.startsWith('var UI_EN={')) throw new Error('Stage A: UI_EN shape changed — cannot inject langLoading/langLoadFailed');
      coreChunks.push(trivia + text.replace('var UI_EN={', UI_EN_INJECT));
      return;
    }
    if (st.type === 'FunctionDeclaration' && st.id.name === 'loadLangPack') { coreChunks.push(trivia + loaderCode); return; }
    if (st.type === 'FunctionDeclaration' && st.id.name === 'applyLanguage') {
      coreChunks.push(trivia + text.replace('function applyLanguage(', 'function applyLanguageNow(') + '\n' + applyWrapper);
      return;
    }
    coreChunks.push(trivia + text);
  });
  coreChunks.push(mainScript.slice(prevEnd));
  const coreJs = coreChunks.join('');
  if (!stubsEmitted) throw new Error('Stage A: pack stubs were never emitted');

  // No moved pack may be referenced by remaining core code (comments aside):
  // such a reference would read the empty stub instead of real data.
  acorn.parse(coreJs, { ecmaVersion: 2022 }); // core must parse standalone
  // Stubs themselves declare the names; a declaration is not a use. Count
  // uses in the ORIGINAL core statements instead: any pack identifier in a
  // statement that stayed in core (outside the region, or core-kept).
  const coreUse = new Set();
  stmts.forEach((st, i) => {
    const inRegion = i >= regionStart && i < regionEnd;
    if (inRegion && classified[i - regionStart].kind !== 'core') return;
    (function walk(node) {
      if (!node || typeof node.type !== 'string') return;
      if (node.type === 'Identifier' && packNames.includes(node.name)) coreUse.add(node.name);
      for (const k of Object.keys(node)) {
        const v = node[k];
        if (Array.isArray(v)) v.forEach(walk);
        else if (v && typeof v.type === 'string') walk(v);
      }
    })(st);
  });
  // Known safe core uses: loadLangPack reads UI_PACKS; the TOOL_PACKS base
  // factory reads SEO_I18N and T11_TITLES — all materialised by the time a
  // language is applied, and all covered by the parity simulation below.
  const SAFE_CORE_USE = new Set(['UI_PACKS', 'SEO_I18N', 'T11_TITLES']);
  const unsafe = [...coreUse].filter(n => !SAFE_CORE_USE.has(n));
  if (unsafe.length) throw new Error('Stage A: core code references moved pack(s) ' + unsafe.join(', ') + ' — review before splitting');

  // ---- assemble language files ----
  const langFiles = {};
  for (const l of NON_EN_LANGS) {
    const [loading, failed] = LANG_LOAD_STRINGS[l];
    const [tLoading, tFailed, tRetry] = TOOL_LOAD_STRINGS[l];
    const [sBlocked, cManual] = SHARE_PRINT_STRINGS[l];
    const skipLbl = SKIP_STRINGS[l];
    const trustAssign = TRUST_KEYS.map(k => 'o.' + k + '=' + JSON.stringify(TRUST_STRINGS[l][k]) + ';').join('');
    const footerAssign = FOOTER_KEYS.map((k, i) => 'o.' + k + '=' + JSON.stringify(FOOTER_STRINGS[l][i]) + ';').join('');
    langFiles[l] =
      '/* Miroriva language file: ' + l + ' — generated by build.mjs (Stage A,\n' +
      '   13 Dec 2026) from the artifact source. Loaded only when this language\n' +
      '   is chosen. Do not edit by hand; edit the source packs and rebuild. */\n' +
      langChunks[l].join('\n') + '\n' +
      'if(UI_PACKS[' + JSON.stringify(l) + ']){var __tfhOrigUi=UI_PACKS[' + JSON.stringify(l) + '];UI_PACKS[' + JSON.stringify(l) +
      ']=function(){var o=__tfhOrigUi();o.langLoading=' + JSON.stringify(loading) + ';o.langLoadFailed=' + JSON.stringify(failed) +
      ';o.toolLoading=' + JSON.stringify(tLoading) + ';o.toolLoadFailed=' + JSON.stringify(tFailed) +
      ';o.toolRetry=' + JSON.stringify(tRetry) + ';o.shareBlocked=' + JSON.stringify(sBlocked) +
      ';o.copyManual=' + JSON.stringify(cManual) + ';o.skipToMain=' + JSON.stringify(skipLbl) + ';' + trustAssign + footerAssign + 'return o;};}\n' +
      'if(window.__tfhMaterialiseLang)window.__tfhMaterialiseLang(' + JSON.stringify(l) + ');\n' +
      'window.__TFH_LANG_FILE=' + JSON.stringify(l) + ';\n';
    acorn.parse(langFiles[l], { ecmaVersion: 2022 }); // must parse standalone
  }

  // ---- parity proof: original packs vs generated files, deep-compared ----
  const stmtByVar = (n) => stmtText(stmts[findVar(n)]);
  const fnText = (n) => stmtText(stmts.find(st => st.type === 'FunctionDeclaration' && st.id.name === n));
  const uiEnText = stmtByVar('UI_EN').replace('var UI_EN={', UI_EN_INJECT);
  const capture = (lang) => '(function(lang){var seo={};Object.keys(SEO_I18N).forEach(function(id){if(SEO_I18N[id]&&SEO_I18N[id][lang])seo[id]=SEO_I18N[id][lang];});' +
    'var ui=Object.assign({},UI_STRINGS[lang]);delete ui.langLoading;delete ui.langLoadFailed;delete ui.toolLoading;delete ui.toolLoadFailed;delete ui.toolRetry;delete ui.shareBlocked;delete ui.copyManual;delete ui.skipToMain;delete ui.citeBtn;delete ui.lastUpdated;delete ui.checkedOn;delete ui.staleWarn;delete ui.privacyFile;delete ui.privacyFileShort;delete ui.privacyHealth;delete ui.privacyHardware;delete ui.privacyText;delete ui.privacyCalc;delete ui.hubUmbrellaTpl;delete ui.editorialNav;delete ui.statusNav;delete ui.verifyNav;delete ui.citeNote;delete ui.cropCap;delete ui.extractCap;delete ui.navHelp;delete ui.navAccessibility;delete ui.navRequestTool;delete ui.navWhatsNew;' +
    'return JSON.stringify({ui:ui,tool:TOOL_I18N[lang]||null,howto:HOWTO_I18N[lang]||null,seo:seo,guide:GUIDE_H[lang]||null,details:DETAILS_H[lang]||null,newNote:NEW_NOTE[lang]||null,phase2Done:PHASE2_DONE});})(' + JSON.stringify(lang) + ')';
  const counts = (json) => {
    const o = JSON.parse(json);
    return { ui: Object.keys(o.ui).length, tool: o.tool ? Object.keys(o.tool).length : 0,
      howto: o.howto ? Object.keys(o.howto).length : 0, seo: Object.keys(o.seo).length };
  };
  // Original: shell stubs + the whole pack region verbatim.
  const origCtx = vm.createContext({ console });
  const origShell = [fnText('esc'), uiEnText, stmtByVar('GUIDE_H'), stmtByVar('DETAILS_H'),
    stmtByVar('UI_STRINGS'), stmtByVar('TOOL_I18N'), fnText('loadLangPack'), stmtByVar('HOWTO_I18N'), fnText('U')].join('\n');
  vm.runInContext(origShell, origCtx, { timeout: 10000 });
  vm.runInContext(stmts.slice(regionStart, regionEnd).map(stmtText).join('\n'), origCtx, { timeout: 10000 });
  const origCapture = {};
  for (const l of NON_EN_LANGS) {
    vm.runInContext('loadLangPack(' + JSON.stringify(l) + ')', origCtx, { timeout: 10000 });
    origCapture[l] = vm.runInContext(capture(l), origCtx, { timeout: 10000 });
  }
  // Generated: core stubs + base factories, then each language file in
  // sequence in ONE context — exactly like a visitor switching through
  // every language in a single page session.
  const genCtx = vm.createContext({ console });
  genCtx.window = genCtx;
  const newNoteEn = (() => {
    const byLang = propByLang(stmts[findVar('NEW_NOTE')].declarations[0].init);
    return byLang.en ? mainScript.slice(byLang.en.value.start, byLang.en.value.end) : "''";
  })();
  const genShell = [fnText('esc'), uiEnText, 'var GUIDE_H={};', 'var DETAILS_H={};',
    stmtByVar('UI_STRINGS'), stmtByVar('TOOL_I18N'), fnText('loadLangPack'),
    'window.__tfhMaterialiseLang=function(lang){loadLangPack(lang);};',
    stmtByVar('HOWTO_I18N'), fnText('U'), stubBlock,
    stmtByVar('RTL_LANGS'), stmtByVar('LANG_LIST'), stmtByVar('TOP10_IDS'),
    stmtByVar('HOWTO_PACKS'), stmtText(stmts[regionStart + classified.findIndex(c => c.kind === 'core' && /^LANG_LIST\.forEach/.test(stmtText(stmts[c.i])))]),
    stmtByVar('T11_IDS'), stmtByVar('SEO_HOME'), stmtByVar('TOOL_PACKS'),
    // second LANG_LIST.forEach (TOOL_PACKS base factory)
    stmtText(stmts.filter((st, i) => i >= regionStart && i < regionEnd && /^LANG_LIST\.forEach/.test(stmtText(st)))[1]),
    stmtByVar('PHASE2_DONE'), ...phase2DoneStmts,
    'var NEW_NOTE={en:' + newNoteEn + '};',
  ].join('\n');
  vm.runInContext(genShell, genCtx, { timeout: 10000 });
  const parity = {};
  for (const l of NON_EN_LANGS) {
    vm.runInContext(langFiles[l], genCtx, { timeout: 10000 });
    const got = vm.runInContext(capture(l), genCtx, { timeout: 10000 });
    if (got !== origCapture[l]) {
      const a = JSON.parse(origCapture[l]), b = JSON.parse(got);
      const diffs = Object.keys(a).filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
      throw new Error('Stage A parity FAILED for ' + l + ' — differing sections: ' + diffs.join(', ') +
        ' (original counts ' + JSON.stringify(counts(origCapture[l])) + ', generated ' + JSON.stringify(counts(got)) + ')');
    }
    parity[l] = counts(got);
  }
  // Switching back to the first language after all others loaded must still
  // serve its cached, complete data.
  const backAgain = vm.runInContext(capture(NON_EN_LANGS[0]), genCtx, { timeout: 10000 });
  if (backAgain !== origCapture[NON_EN_LANGS[0]])
    throw new Error('Stage A parity FAILED switching back to ' + NON_EN_LANGS[0] + ' after loading every language');

  const gzipLen = (s) => zlib.gzipSync(s).length;
  const stats = {
    beforeRaw: Buffer.byteLength(mainScript), beforeGzip: gzipLen(mainScript),
    coreRaw: Buffer.byteLength(coreJs), coreGzip: gzipLen(coreJs),
    duplicateKeys, parity,
    lang: Object.fromEntries(NON_EN_LANGS.map(l => [l, { raw: Buffer.byteLength(langFiles[l]), gzip: gzipLen(langFiles[l]) }])),
  };
  console.log('Stage A language split: core ' + stats.coreRaw + ' raw / ' + stats.coreGzip + ' gzip' +
    ' (was ' + stats.beforeRaw + ' / ' + stats.beforeGzip + '); ' +
    NON_EN_LANGS.length + ' language files, parity deep-equal for every language' +
    (duplicateKeys ? '; ' + duplicateKeys + ' duplicate source keys kept last-wins' : ''));
  return { coreJs, langFiles, stats };
})();
const LANG_FILES = stageA.langFiles;

// ---- Stage B per-tool module lazy-load (17 Dec 2026, khan saab flag) ----
// TOOL_MODULES was 2.36MB of the 2.72MB English core: every visitor
// downloaded every tool's code to use one tool (or just the homepage).
// The generator now re-slices TOOL_MODULES by tool into
// assets/tool/<slug>.js; the core keeps an empty registry + loader, and
// openTool() fetches only that tool's module, once. The artifact source
// stays the single source of truth — a new module added there in the
// established shape (one object entry per registry id) is split
// automatically; anything else FAILS the build loudly. The tool page
// shell (title, description, steps, base FAQs, guide fallback) renders
// instantly; controls appear when the module arrives. On failure the
// visitor gets a bold warning + toast + Try again button, never a dead
// page; files added while loading are kept. Homepage/info pages fetch
// no tool file at all.
const stageB = (() => {
  const core = stageA.coreJs;
  const tree = acorn.parse(core, { ecmaVersion: 2022 });
  const varName = (st) => (st.type === 'VariableDeclaration' && st.declarations.length === 1 ? st.declarations[0].id.name : null);
  const modStmt = tree.body.find(st => varName(st) === 'TOOL_MODULES');
  if (!modStmt) throw new Error('Stage B: TOOL_MODULES statement not found in core — source changed');
  const init = modStmt.declarations[0].init;
  if (!init || init.type !== 'ObjectExpression')
    throw new Error('Stage B: TOOL_MODULES is not an object literal — extend the Stage B splitter in build.mjs deliberately');
  const byId = new Map(REGISTRY.map(t => [t.id, t]));
  const toolFiles = {};
  const seen = new Set();
  for (const prop of init.properties) {
    if (prop.type !== 'Property' || prop.computed)
      throw new Error('Stage B: unrecognised TOOL_MODULES entry — extend the Stage B splitter in build.mjs deliberately');
    const id = prop.key.name !== undefined ? prop.key.name : prop.key.value;
    const t = byId.get(id);
    if (!t) throw new Error('Stage B: TOOL_MODULES entry "' + id + '" has no registry entry — registry and modules must map 1:1');
    if (seen.has(id)) throw new Error('Stage B: duplicate TOOL_MODULES entry "' + id + '"');
    seen.add(id);
    if (prop.value.type !== 'ObjectExpression')
      throw new Error('Stage B: module "' + id + '" is not an object literal — extend the Stage B splitter in build.mjs deliberately');
    if (t.mergedInto) continue; // E42 merge-5: no module file for merged duplicates
    toolFiles[t.slug] =
      '/* Miroriva tool module: ' + t.slug + ' — generated by build.mjs (Stage B,\n' +
      '   17 Dec 2026) from the artifact source. Loaded only when this tool page\n' +
      '   is opened. Do not edit by hand; edit the source module and rebuild. */\n' +
      'TOOL_MODULES[' + JSON.stringify(id) + ']=' + core.slice(prop.value.start, prop.value.end) + ';\n' +
      'window.__TFH_TOOL_FILE=' + JSON.stringify(t.slug) + ';\n';
    acorn.parse(toolFiles[t.slug], { ecmaVersion: 2022 }); // must parse standalone
  }
  const missing = REGISTRY.filter(t => !seen.has(t.id)).map(t => t.id);
  if (missing.length) throw new Error('Stage B: registry tools with no module: ' + missing.join(', '));
  // Cross-module dependencies: a module may reuse another tool's module
  // (today: tdee-calculator reuses bmr-calculator's ACT table + maths).
  // Scan each module's source for TOOL_MODULES['<other-id>'] references
  // so dependencies load first, automatically, for every future tool.
  const toolDeps = {};
  for (const prop of init.properties) {
    const id = prop.key.name !== undefined ? prop.key.name : prop.key.value;
    const text = core.slice(prop.value.start, prop.value.end);
    const refs = [...text.matchAll(/TOOL_MODULES\[['"]([a-z0-9-]+)['"]\]/g)].map(m => m[1]);
    const deps = [...new Set(refs)].filter(r => r !== id);
    for (const d of deps)
      if (!byId.has(d)) throw new Error('Stage B: module "' + id + '" references unknown module "' + d + '"');
    if (deps.length) toolDeps[id] = deps.map(d => [d, byId.get(d).slug]);
  }
  if (Object.keys(toolDeps).length)
    console.log('Stage B cross-module dependencies: ' +
      Object.entries(toolDeps).map(([id, ds]) => id + ' -> ' + ds.map(d => d[0]).join(',')).join('; '));

  const loaderCode = [
    '/* Stage B (17 Dec 2026): per-tool modules in assets/tool/<slug>.js,',
    '   loaded only when that tool page is opened — the homepage and every',
    '   other tool stay light. The shell renders instantly; controls appear',
    '   when the module arrives. Failure shows a bold warning + toast +',
    '   Try again, never a dead page; files added while loading are kept. */',
    'var TOOL_MODULES={};',
    'var TFH_TOOL_DEPS=' + JSON.stringify(toolDeps) + ';',
    'var TFH_TOOL_PROMISES={};',
    'var TFH_TOOL_REQ=0;',
    'function ensureToolFile(id,slug){',
    '  if(TOOL_MODULES[id])return Promise.resolve(true);',
    '  if(TFH_TOOL_PROMISES[id])return TFH_TOOL_PROMISES[id];',
    '  TFH_TOOL_PROMISES[id]=new Promise(function(resolve){',
    '    var settled=false;',
    '    function done(ok){if(settled)return;settled=true;if(!ok)delete TFH_TOOL_PROMISES[id];resolve(ok);}',
    '    var sc=document.createElement(\'script\');',
    '    sc.src=tfhAssetBase()+\'tool/\'+slug+\'.js\';',
    '    sc.async=true;',
    '    sc.onload=function(){done(window.__TFH_TOOL_FILE===slug&&!!TOOL_MODULES[id]);};',
    '    sc.onerror=function(){done(false);};',
    '    setTimeout(function(){done(false);},15000);',
    '    (document.head||document.documentElement).appendChild(sc);',
    '  });',
    '  return TFH_TOOL_PROMISES[id];',
    '}',
    'function ensureToolModule(t){',
    '  var deps=TFH_TOOL_DEPS[t.id]||[];',
    '  var chain=Promise.resolve(true);',
    '  deps.forEach(function(d){chain=chain.then(function(ok){return ok?ensureToolFile(d[0],d[1]):false;});});',
    '  return chain.then(function(ok){return ok?ensureToolFile(t.id,t.slug):false;});',
    '}',
  ].join('\n');
  const openWrapper = [
    'function openTool(t){',
    '  var req=++TFH_TOOL_REQ;',
    '  if(TOOL_MODULES[t.id]){openToolNow(t);return;}',
    '  openToolNow(t); /* instant shell: title, description, steps, base FAQs */',
    '  var ctl=$(\'tControls\');',
    '  if(ctl){ctl.innerHTML=\'<p class="note" role="status">\'+esc(T(\'toolLoading\'))+\'</p>\';ctl.style.display=\'grid\';}',
    '  var rb=$(\'runBtn\');',
    '  if(rb){rb.disabled=true;rb.setAttribute(\'aria-busy\',\'true\');}',
    '  ensureToolModule(t).then(function(ok){',
    '    if(req!==TFH_TOOL_REQ||typeof cur===\'undefined\'||!cur||cur.id!==t.id)return;',
    '    if(rb){rb.disabled=false;rb.removeAttribute(\'aria-busy\');}',
    '    if(!ok){',
    '      if(ctl){ctl.innerHTML=\'<div class="alertBox" role="alert"><strong>⚠ \'+esc(T(\'toolLoadFailed\'))+\'</strong> <button type="button" class="sbtn" onclick="openTool(cur)">\'+esc(T(\'toolRetry\'))+\'</button></div>\';ctl.style.display=\'grid\';}',
    '      try{if(window.tfhToast)tfhToast(T(\'toolLoadFailed\'),6000,\'error\');}catch(e){}',
    '      return;',
    '    }',
    '    var keepFiles=SharedUtils.files.slice();',
    '    var rec=window.tfhRecordUse;window.tfhRecordUse=null;',
    '    openToolNow(t);',
    '    window.tfhRecordUse=rec;',
    '    if(keepFiles.length){SharedUtils.files=keepFiles;SharedUtils.renderFiles();SharedUtils._showReset(true);}',
    '  });',
    '}',
  ].join('\n');

  // Rebuild the core: TOOL_MODULES statement -> stub + loader;
  // openTool -> openToolNow + lazy wrapper. Everything else verbatim.
  const chunks = [];
  let prevEnd = 0, sawOpen = false;
  for (const st of tree.body) {
    const trivia = core.slice(prevEnd, st.start);
    prevEnd = st.end;
    const text = core.slice(st.start, st.end);
    if (st === modStmt) { chunks.push(trivia + loaderCode); continue; }
    if (st.type === 'FunctionDeclaration' && st.id.name === 'openTool') {
      if (!text.startsWith('function openTool(t){'))
        throw new Error('Stage B: openTool signature changed — review the lazy wrapper in build.mjs');
      chunks.push(trivia + text.replace('function openTool(t){', 'function openToolNow(t){') + '\n' + openWrapper);
      sawOpen = true;
      continue;
    }
    chunks.push(trivia + text);
  }
  chunks.push(core.slice(prevEnd));
  if (!sawOpen) throw new Error('Stage B: openTool function not found in core — source changed');
  const coreJs = chunks.join('');
  acorn.parse(coreJs, { ecmaVersion: 2022 }); // core must parse standalone
  const gzipLen = (x) => zlib.gzipSync(x).length;
  const stats = {
    coreRaw: Buffer.byteLength(coreJs), coreGzip: gzipLen(coreJs),
    toolFiles: Object.fromEntries(Object.entries(toolFiles).map(([slug, code]) =>
      [slug, { raw: Buffer.byteLength(code), gzip: gzipLen(code) }])),
  };
  const toolTotal = Object.values(stats.toolFiles).reduce((a, f) => a + f.raw, 0);
  console.log('Stage B tool split: core ' + stats.coreRaw + ' raw / ' + stats.coreGzip + ' gzip' +
    ' (was ' + stageA.stats.coreRaw + ' / ' + stageA.stats.coreGzip + '); ' +
    Object.keys(toolFiles).length + ' tool files, ' + toolTotal + ' raw total, loaded one at a time');
  return { coreJs, toolFiles, stats };
})();
let js = stageB.coreJs;
const TOOL_FILES = stageB.toolFiles;
// Tester 11 Dec 2026 (dead theme toggle): the dark/light handler once lived
// in a SECOND <script> after the main one. Only the main script is copied
// to assets/app.js and transformPage() swallowed the second script, so the
// live button had no handler at all. Fail the build loudly if that ever
// recurs instead of silently shipping a dead button again.
if (!js.includes("document.getElementById('themeToggle')") || !js.includes("localStorage.setItem('tfh-theme'"))
  throw new Error('theme toggle handler missing from main script — it must live inside the main <script>, not a separate one');
if (src.slice(mainScriptEnd).includes('<script'))
  throw new Error('extra <script> after the main script — build.mjs only copies the main script to assets/app.js, so it would be silently dropped; merge it into the main script');

// ---- patch the app JS for pretty URLs (hash -> real paths) ----
// 1) Router: prefer the page's own slug (set by a tiny boot script), then hash
//    (back-compat), then derive from the URL path (works under any base path).
// ?q= deep link (2 Dec 2026): the 404 page search form sends the visitor
// home with ?q=... — pre-fill the search box and filter on load.
const qPatch = `
/* ?q= search deep link (2 Dec 2026) — used by the 404 page search form. */
try{var __q=new URLSearchParams(location.search).get('q');if(__q){var __s=$('search');if(__s&&$('view-home')&&$('view-home').classList.contains('on')){__s.value=__q;applyFilters();}}}catch(e){}
`;
// Shell trim (1 Jan 2027): search listener is guarded in source (search
// box exists only in view-home); anchor the ?q= patch on the guarded form.
const SEARCH_LISTENER = "var _searchEl=$('search');if(_searchEl)_searchEl.addEventListener('input',applyFilters);";
if (!js.includes(SEARCH_LISTENER)) throw new Error('search listener not found — source changed');
js = js.replace(SEARCH_LISTENER, SEARCH_LISTENER + qPatch);
const routePatch = `function routeFromPath(){try{var p=location.pathname.replace(/\\/index\\.html$/,'').replace(/\\/+$/,'');if(/\\/blog\\/?$/.test(p))return 'blog';var bm=p.match(/\\/blog\\/([a-z0-9-]+)\\/?$/);if(bm)return 'blog/'+bm[1];if(/\\/insights\\/?$/.test(p))return 'insights';var im=p.match(/\\/insights\\/([a-z0-9-]+)\\/?$/);if(im)return 'insights/'+im[1];var seg=p.split('/').filter(Boolean).pop()||'';if(!seg)return '';if(TOOL_REGISTRY.some(function(t){return t.slug===seg}))return seg;if(['about','contact','privacy','terms','disclaimer','verify-report','categories','blog','insights'].indexOf(seg)>=0)return seg;if(typeof CAT_HUBS!=='undefined'&&CAT_HUBS.some(function(h){return h.slug===seg}))return seg;return '';}catch(e){return '';}}
window.__goTool=function(slug){var depth=0;try{if(window.__PAGE_SLUG)depth=(window.__PAGE_SLUG.indexOf('blog/')===0||window.__PAGE_SLUG.indexOf('insights/')===0)?2:1;else{var p=location.pathname.replace(/\\/index\\.html$/,'').replace(/\\/+$/,'');var seg=p.split('/').filter(Boolean).pop()||'';if(['about','contact','privacy','terms','disclaimer','verify-report','categories','blog','insights'].indexOf(seg)>=0)depth=1;else if(typeof CAT_HUBS!=='undefined'&&CAT_HUBS.some(function(h){return h.slug===seg}))depth=1;else if(TOOL_REGISTRY.some(function(t){return t.slug===seg}))depth=1;}}catch(e){}location.href=(depth===2?'../../':depth?'../':'')+slug+'/';};
`;
if (!js.includes("var h=location.hash.replace(/^#\\//,'');")) throw new Error('route() signature not found — source changed');
js = js.replace(
  "var h=location.hash.replace(/^#\\//,'');",
  "var h=(window.__PAGE_SLUG||'')||location.hash.replace(/^#\\//,'')||routeFromPath();"
);
// 2) Tool cards: navigate to the real page instead of setting the hash.
// CAUTION (1 Dec 2026 fix): cardHTML builds the onclick inside a single-quoted
// JS string, so the slug must stay a CONCATENATED literal —
// __goTool(\''+t.slug+'\') — NOT __goTool(t.slug). The bare form evaluated
// `t` in global scope at click time (ReferenceError: t is not defined) and
// every homepage card click silently did nothing on the live site.
if (!js.includes("location.hash=\\'#/'+t.slug+'\\'")) throw new Error('cardHTML onclick not found — source changed');
js = js.replaceAll("location.hash=\\'#/'+t.slug+'\\'", "__goTool(\\''+t.slug+'\\')");

// ---- Domain-Day features (19 Dec 2026, Zain order): Ctrl+K search,
// no-result search log (on-device only), paste-to-upload, report-wrong-result,
// runs-on-your-device badge linking to /privacy-proof/. Example button needs
// per-tool example data — queued, not faked here.
const featurePatch = `
/* Domain-Day features 19 Dec 2026 */
(function(){
  function homeDepth(){var s=window.__PAGE_SLUG||'';if(!s)return 0;return s.indexOf('/')>=0?2:1}
  document.addEventListener('keydown',function(e){
    if((e.ctrlKey||e.metaKey)&&!e.altKey&&(e.key==='k'||e.key==='K')){
      e.preventDefault();
      var inp=document.getElementById('search'),home=document.getElementById('view-home');
      if(inp&&home&&home.classList.contains('on')){inp.focus();inp.select&&inp.select();}
      else{var d=homeDepth();location.href=(d===2?'../../':d?'../':'./')+'?focus=search';}
    }
  });
  try{if(new URLSearchParams(location.search).get('focus')==='search'){var i2=document.getElementById('search');if(i2)setTimeout(function(){i2.focus()},80);}}catch(e){}
  /* Failed searches are NOT stored (CTR-11, Zain approved 25 Dec 2026:
     write-only storage with zero visitor benefit). Any key left by an
     older version is removed. The visitor can still choose to email
     the search as a tool request themselves. */
  try{localStorage.removeItem('tfh-noresult')}catch(err){}
  var nrTimer=null;
  document.addEventListener('input',function(e){
    if(!e.target||e.target.id!=='search')return;
    clearTimeout(nrTimer);
    nrTimer=setTimeout(function(){
      var q=(e.target.value||'').trim(),nr=document.getElementById('noResults');
      if(!nr||q.length<2||nr.style.display==='none')return;
      if(!document.getElementById('nrRequest')){
        var a=document.createElement('a');a.id='nrRequest';
        a.textContent=' Request this tool by email';
        a.href='mailto:support@miroriva.com?subject='+encodeURIComponent('Tool request: '+q)+'&body='+encodeURIComponent('I searched Miroriva for: '+q+'\\nPlease consider adding this tool.');
        nr.appendChild(a);
      }
    },600);
  });
  /* Paste-to-upload: pasting a file/image on a tool page feeds the visible
     file input, same as choosing it. Nothing is uploaded by this. */
  document.addEventListener('paste',function(e){
    try{
      var files=e.clipboardData&&e.clipboardData.files;
      if(!files||!files.length)return;
      var inputs=[].slice.call(document.querySelectorAll('input[type=file]')).filter(function(x){return x.offsetParent!==null});
      if(!inputs.length)return;
      var dt=new DataTransfer();
      for(var i=0;i<files.length;i++)dt.items.add(files[i]);
      inputs[0].files=dt.files;
      inputs[0].dispatchEvent(new Event('change',{bubbles:true}));
    }catch(err){}
  });
  /* Report a wrong result + runs-on-device badge on tool pages */
  function inject(){
    var bug=document.getElementById('bugBtn');
    if(bug&&!document.getElementById('wrongBtn')){
      var b=document.createElement('button');b.type='button';b.className='btn ghost';b.id='wrongBtn';
      b.textContent='Report a wrong result';
      b.addEventListener('click',function(){
        if(typeof openBugReport==='function')openBugReport();
        var w=document.getElementById('bugWhat');
        if(w&&!w.value)w.value='Wrong result: I entered … and got …, but expected …';
        if(w)w.focus();
      });
      bug.parentNode.appendChild(b);
    }
    /* Per-tool feedback (20 Dec 2026): same honest mailto flow as bug report */
    if(bug&&!document.getElementById('feedbackBtn')){
      var fb=document.createElement('button');fb.type='button';fb.className='btn ghost';fb.id='feedbackBtn';
      fb.textContent='Give feedback on this tool';
      fb.addEventListener('click',function(){
        if(typeof openBugReport==='function')openBugReport();
        var w=document.getElementById('bugWhat');
        if(w&&!w.value)w.value='Feedback: what worked well, and what should improve? ';
        if(w)w.focus();
      });
      bug.parentNode.appendChild(fb);
    }
    /* Example button pilot (20 Dec 2026, Zain): text tools only, sample
       fills the first visible textarea and fires input so the live result
       updates exactly as if typed. Pilot slugs are explicit — no guessing
       sample data for calculators/medical/file tools. */
    var EXAMPLES={
      'character-counter-online-free-no-signup':'Miroriva makes free tools simple. Type or paste your own text here and the counts update instantly — characters, words, lines and sentences.',
      'remove-duplicate-lines-online-free-no-signup':'apple\\nbanana\\napple\\norange\\nbanana\\nkiwi',
      'ai-token-counter':'Tokens are the pieces of text an AI model reads. This sample sentence shows how many tokens a short paragraph uses.'
    };
    var slug=window.__PAGE_SLUG||'';
    if(bug&&EXAMPLES[slug]&&!document.getElementById('exampleBtn')){
      var ex=document.createElement('button');ex.type='button';ex.className='btn ghost';ex.id='exampleBtn';
      ex.textContent='Try an example';
      ex.addEventListener('click',function(){
        var tas=[].slice.call(document.querySelectorAll('textarea')).filter(function(x){return x.offsetParent!==null});
        if(!tas.length)return;
        tas[0].value=EXAMPLES[slug];
        tas[0].dispatchEvent(new Event('input',{bubbles:true}));
        tas[0].dispatchEvent(new Event('change',{bubbles:true}));
        tas[0].focus();
      });
      bug.parentNode.insertBefore(ex,bug);
    }
    var trust=document.getElementById('toolTrust');
    if(trust&&!document.getElementById('deviceBadge')){
      var d=homeDepth();
      var a=document.createElement('a');a.id='deviceBadge';a.className='sbtn';
      a.href=(d===2?'../../':d?'../':'')+'privacy-proof/';
      a.textContent='Runs on your device — privacy proof';
      trust.appendChild(a);
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',inject);else inject();
  setInterval(inject,1500);
})();
`;
js = routePatch + js + featurePatch;
// L2 (30 Nov 2026): how-to/SEO text inside tool modules links to other tools
// with hash hrefs (href="#/slug"). On standalone pages __PAGE_SLUG wins over
// the hash in route(), so clicking one re-rendered the same page instead of
// navigating. The artifact SPA still needs the hash form, so the conversion
// happens here, in the generator: real relative links in assets/app.js.
// The links appear in two forms — plain quotes in single-quoted JS strings
// (href="#/slug") and escaped quotes in double-quoted JS strings
// (href=\"#/slug") — one pattern with an optional backslash covers both.
js = js.replace(/href=(\\?")#\/([^"\\]+)(\\?")/g, function (m, q1, slug, q2) {
  return 'href=' + q1 + '../' + slug + '/' + q2;
});
// Stage A: translated how-to text in the language files carries the same
// hash links — rewrite them the same way, or a translated page would link
// to '#/slug' instead of the real page.
for (const l of Object.keys(LANG_FILES)) {
  LANG_FILES[l] = LANG_FILES[l].replace(/href=(\\?")#\/([^"\\]+)(\\?")/g, function (m, q1, slug, q2) {
    return 'href=' + q1 + '../' + slug + '/' + q2;
  });
  if (LANG_FILES[l].includes('href="#/') || LANG_FILES[l].includes('href=\\"#/'))
    throw new Error('Stage A: hash link survived in assets/lang/' + l + '.js');
}
// Stage B: tool module how-to/guide text carries the same hash links.
for (const slug of Object.keys(TOOL_FILES)) {
  TOOL_FILES[slug] = TOOL_FILES[slug].replace(/href=(\\?")#\/([^"\\]+)(\\?")/g, function (m, q1, target, q2) {
    return 'href=' + q1 + '../' + target + '/' + q2;
  });
  if (TOOL_FILES[slug].includes('href="#/') || TOOL_FILES[slug].includes('href=\\"#/'))
    throw new Error('Stage B: hash link survived in assets/tool/' + slug + '.js');
}

// ---- split app JS into ordered parts (12 Dec 2026, permanent 413 fix) ----
// assets/app.js reached 5.60MB and the GitHub push connector rejects files
// over ~5.14MB (HTTP 413), leaving live Pages with new pages + old JS.
// Split the SAME code, in the SAME order, at top-level statement boundaries
// (acorn ranges, so strings/templates/comments can never be cut) into
// assets/app-1.js, app-2.js, ... each ~1.4MB. Classic scripts loaded in
// order at end of body: identical execution semantics (top-level let/const
// share the global lexical scope across scripts; order preserved, so no
// TDZ change). Auto-scales as tools are added — no part can approach the
// push limit unless a single statement exceeds it, which fails loudly.
const APP_PART_TARGET = 1400000;
const APP_PART_MAX = 4500000;
const APP_PARTS = (() => {
  const tree = acorn.parse(js, { ecmaVersion: 2022 });
  const parts = [];
  let cur = '', curBytes = 0, pos = 0;
  for (const st of tree.body) {
    const chunk = js.slice(pos, st.end); // includes comments/space before stmt
    const bytes = Buffer.byteLength(chunk);
    if (bytes > APP_PART_MAX) throw new Error('single top-level statement exceeds push-safe size: ' + bytes + ' bytes at offset ' + st.start);
    if (cur && curBytes + bytes > APP_PART_TARGET) { parts.push(cur); cur = ''; curBytes = 0; }
    cur += chunk; curBytes += bytes; pos = st.end;
  }
  cur += js.slice(pos);
  if (cur) parts.push(cur);
  if (parts.join('') !== js) throw new Error('app split does not reassemble to original js');
  return parts.map((code, i) => ({ name: 'app-' + (i + 1) + '.js', code, bytes: Buffer.byteLength(code) }));
})();
console.log('app JS split:', APP_PARTS.map(p => p.name + ' ' + (p.bytes / 1048576).toFixed(2) + 'MB').join(', '));

// ---- page helpers ----
function headMeta({ title, meta, path: relPath, jsonLd }) {
  const abs = BASE + relPath;
  const hreflang = ['x-default', ...LANGS].map(l => {
    const href = l === 'x-default' ? abs : abs + (l === 'en' ? '' : '?lang=' + l);
    // en keeps the clean URL; other languages use ?lang=
    const h = l === 'x-default' ? abs : (l === 'en' ? abs : abs + '?lang=' + l);
    return `<link rel="alternate" hreflang="${l}" href="${escAttr(h)}"/>`;
  }).join('\n');
  return { title, meta, abs, hreflang, jsonLd };
}

function transformPage(html, opts) {
  // opts: {rel ('../' or ''), title, meta, canonicalPath, jsonLd, pageSlug, prefill}
  let out = html;
  // --- head: title / meta / og / twitter / json-ld / canonical / hreflang ---
  out = out.replace(/<title>[^<]*<\/title>/, `<title>${esc(opts.title)}</title>`);
  out = out.replace(/(<meta name="description" id="metaDesc" content=")[^"]*("\/>)/, `$1${escAttr(opts.meta)}$2`);
  out = out.replace(/(<meta property="og:title" id="ogTitle" content=")[^"]*("\/>)/, `$1${escAttr(opts.title)}$2`);
  out = out.replace(/(<meta property="og:description" id="ogDesc" content=")[^"]*("\/>)/, `$1${escAttr(opts.meta)}$2`);
  out = out.replace(/(<meta name="twitter:title" id="twTitle" content=")[^"]*("\/>)/, `$1${escAttr(opts.title)}$2`);
  out = out.replace(/(<meta name="twitter:description" id="twDesc" content=")[^"]*("\/>)/, `$1${escAttr(opts.meta)}$2`);
  // 2 Dec 2026: social preview image + favicon. The source carries relative
  // asset paths; standalone pages need the absolute og:image URL (crawlers
  // fetch it out of page context) and the favicon relative to the page.
  out = out.replace(/(<meta property="og:image" id="ogImage" content=")[^"]*("\/>)/, `$1${escAttr(BASE + '/assets/og-image.png')}$2`);
  out = out.replace(/(<meta name="twitter:image" id="twImage" content=")[^"]*("\/>)/, `$1${escAttr(BASE + '/assets/og-image.png')}$2`);
  out = out.replace('href="assets/favicon.svg"', `href="${opts.rel}assets/favicon.svg"`);
  out = out.replace('href="assets/favicon.ico"', `href="${opts.rel}assets/favicon.ico"`);
  // replace the WebSite JSON-LD block with the page-specific one
  out = out.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json">${opts.jsonLd}</script>`);
  // replace the whole hreflang block (absolute github.io links) with config-based ones
  const hlStart = out.indexOf('<link rel="alternate" hreflang="x-default"');
  const hlEnd = out.indexOf('/>', out.lastIndexOf('<link rel="alternate" hreflang="gu"')) + 2;
  if (hlStart < 0 || hlEnd < 2) throw new Error('hreflang block not found');
  const abs = BASE + opts.canonicalPath;
  const hreflang = ['x-default', ...LANGS].map(l => {
    const href = (l === 'x-default' || l === 'en') ? abs : abs + '?lang=' + l;
    return `<link rel="alternate" hreflang="${l}" href="${escAttr(href)}"/>`;
  }).join('\n');
  out = out.slice(0, hlStart) + hreflang + out.slice(hlEnd);
  // canonical (absolute, from the single config value)
  out = out.replace('</title>', `</title>\n<link rel="canonical" href="${escAttr(abs)}"/>`);
  // --- CSS: inline <style> -> shared stylesheet ---
  out = out.replace(/<style>[\s\S]*?<\/style>/, `<link rel="preload" href="${opts.rel}assets/app.css" as="style"/><link rel="preload" href="${opts.rel}assets/app-1.js" as="script"/><link rel="stylesheet" href="${opts.rel}assets/app.css"/>`);
  // --- JS: inline main script -> boot script + shared script ---
  const boot = opts.pageSlug === null
    ? `<script>window.__PAGE_SLUG='';window.__TFH_BASE_URL=${JSON.stringify(BASE)};</script>`
    : `<script>window.__PAGE_SLUG='${opts.pageSlug}';window.__TFH_BASE_URL=${JSON.stringify(BASE)};</script>`;
  const appScripts = APP_PARTS.map(p => `<script src="${opts.rel}assets/${p.name}"></script>`).join('\n');
  out = out.replace(/<script>\n\/\* =+[\s\S]*?<\/script>\n<\/body>/,
    `${boot}\n${appScripts}\n</body>`);
  // Privacy proof link in footer (19 Dec 2026 Domain-Day)
  out = out.replace('data-i18n="verifyNav">Verify a report</a> · <a href="#/help"',
    'data-i18n="verifyNav">Verify a report</a> · <a href="' + opts.rel + 'privacy-proof/">Privacy proof</a> · <a href="#/help"');
  // --- hash links -> relative pretty links ---
  const rewriteHashLinks = (html) => html.replace(/href="#\/([^"]*)"/g, (m, target) => {
    const t = target.replace(/\/$/, '');
    // L3 (30 Nov 2026): the home link ("#/") must never become href="" — it
    // reloaded the page instead of navigating. Home is "./" from the homepage
    // and "../" from a subpage (relative, so it works under any base path,
    // e.g. /khansaab/ on GitHub Pages — never "/").
    const dest = t === '' ? (opts.rel || './') : opts.rel + t + '/';
    return `href="${dest}"`;
  });
  out = rewriteHashLinks(out);
  // --- static prefill (tool pages): content visible before/without JS ---
  if (opts.prefill) out = opts.prefill(out);
  // prefilled how-to text can itself contain hash links — rewrite those too
  out = rewriteHashLinks(out);
  // --- L1 (30 Nov 2026): one H1 per page. The shared shell carries 7 H1s
  // (hero + tool + 5 info pages) because the artifact is a single-file SPA
  // where every view lives in one DOM. On a standalone page only one view is
  // ever visible, so the hidden views' H1s are demoted to styled <p>s.
  // The homepage keeps its real hero H1; tool pages keep #tTitle; info pages
  // keep their own H1. Everything else hidden on that page is demoted:
  // hero H1 -> <p class="heroH1">, info H1s -> <p class="infoH1">, and the
  // empty #tTitle (hidden on home/info pages) -> <p id="tTitle">.
  if (opts.pageSlug !== null) {
    out = out.replace(/<h1 id="heroH1">([\s\S]*?)<\/h1>/, '<p id="heroH1" class="heroH1">$1</p>');
  }
  const INFO_H1 = { about: 'About Miroriva', contact: 'Contact', privacy: 'Privacy Policy', terms: 'Terms of Service', disclaimer: 'Disclaimer', 'verify-report': 'Verify this report' };
  for (const [slug, text] of Object.entries(INFO_H1)) {
    if (slug === opts.pageSlug) continue;
    out = out.replace(`<h1>${text}</h1>`, `<p class="infoH1">${text}</p>`);
    if (slug === 'verify-report') out = out.replace(`<h1 data-i18n="verifyTitle">${text}</h1>`, `<p class="infoH1" data-i18n="verifyTitle">${text}</p>`);
  }
  // Category hubs (17 Dec 2026): hub/categories H1s demoted unless own page.
  if (opts.pageSlug !== 'categories') out = out.replace('<h1 id="catsTitle">Browse categories</h1>', '<p id="catsTitle" class="infoH1">Browse categories</p>');
  const HUB_SLUGS = CAT_HUBS_S.map(h => h.slug);
  if (!HUB_SLUGS.includes(opts.pageSlug)) out = out.replace('<h1 id="hubTitle"></h1>', '<p id="hubTitle"></p>');
  const isToolPage = opts.pageSlug !== null && !INFO_H1[opts.pageSlug] && opts.pageSlug !== 'categories' && opts.pageSlug !== 'blog' && !String(opts.pageSlug).startsWith('blog/') && opts.pageSlug !== 'insights' && !String(opts.pageSlug).startsWith('insights/') && !HUB_SLUGS.includes(opts.pageSlug);
  if (!isToolPage) {
    out = out.replace('<h1 id="tTitle"></h1>', '<p id="tTitle"></p>');
  }
  // Skip-to-main (17 Dec 2026, QA TFH-A11Y-001): the shell carries one
  // skip link; point it at THIS page's visible view (route() re-points
  // it at runtime in the SPA) and make that view a focus target.
  const skipView = opts.pageSlug === null ? 'view-home'
    : opts.pageSlug === 'blog' ? 'view-blog'
    : String(opts.pageSlug).startsWith('blog/') ? 'view-blog-post'
    : opts.pageSlug === 'insights' ? 'view-insights'
    : String(opts.pageSlug).startsWith('insights/') ? 'view-insights-post'
    : opts.pageSlug === 'categories' ? 'view-categories'
    : HUB_SLUGS.includes(opts.pageSlug) ? 'view-category'
    : INFO_H1[opts.pageSlug] ? 'view-' + opts.pageSlug
    : 'view-tool';
  if (!out.includes('id="skipLink"')) throw new Error('skip link missing from shell — source changed');
  out = out.replace('id="skipLink" href="#view-home"', 'id="skipLink" href="#' + skipView + '"');
  out = out.replace('<main id="' + skipView + '"', '<main id="' + skipView + '" tabindex="-1"');
  // Shell trim (1 Jan 2027, extra hardware/medical run; queue item 1):
  // every standalone page used to carry ALL SPA views (home grid + steps,
  // categories, hubs, blog, insights, verify, about/contact/privacy/
  // terms/disclaimer) hidden in raw HTML — about 47% of a tool page, and
  // crawlers read "Upload your file" / homepage / legal text on medical
  // and hardware pages that have no file at all (hypothesis contributor
  // to crawled-not-indexed). Keep only this page's own view; header,
  // footer, bug modal and toast stay. Runtime guards: renderGrid() and
  // route() tolerate the absent views; every other init path already
  // null-checks its elements. Views contain no nested <main>.
  let keptViews = 0;
  out = out.replace(/<main id="(view-[a-z-]+)"[^>]*>[\s\S]*?<\/main>/g, (m, id) => {
    if (id === skipView) { keptViews++; return m; }
    return '';
  });
  if (keptViews !== 1) throw new Error('shell trim kept ' + keptViews + ' views for ' + opts.pageSlug + ' (want 1: ' + skipView + ')');
  return out;
}

function faqList(t) {
  const faqKey = !t.noFile ? 'faqUpload'
    : (t.cat === 'medical-tests' || t.cat === 'health-fitness') ? 'faqHealth'
    : t.cat === 'hardware-tests' ? (/(webcam|camera|microphone)/.test(t.id) ? 'faqHardware' : 'faqInputs')
    : (t.cat === 'text-tools' || t.cat === 'ai-world' || t.cat === 'digital-money-crypto' || t.cat === 'internet-network' || t.cat === 'digital-authenticity-forensics') ? 'faqText' : 'faqCalc';
  const base = [UI_EN.faqFree, UI_EN[faqKey], UI_EN.faqMobile];
  if (t.id === 'ldl-cholesterol-calculator') base[1] = ['How do I convert LDL from mmol/L to mg/dL?', 'Multiply mmol/L by 38.67 — for example 3.90 mmol/L is about 151 mg/dL. This calculator accepts either unit, shows both, and never changes the number you typed; values stay in your browser. It estimates LDL with the Friedewald formula and does not diagnose — see a doctor about your own result.'];
  if (t.id === 'email-header-analyzer') base[1] = ['What is the Authentication-Results line in an email header?', 'It is the receiving mail server’s own record of the SPF, DKIM and DMARC checks it ran when the message arrived. This tool reads that line plus the Received path so you can see who sent the message and whether it authenticated for the visible From domain — evidence to judge by, not proof a message is safe.'];
  if (t.id === 'unlock-pdf') base.unshift(['Should I unlock someone else’s PDF?', 'No. Use this tool only on your own files — for example a statement or certificate issued to you that has copy/print restrictions. Never use it on a file that belongs to someone else.']);
  if (t.partial) base.unshift(UI_EN.faqPartial);
  const mod = MODULES[t.id] || {};
  const seo = SEO_CONTENT[t.id] || {};
  const extra = mod.faqs || seo.faqs || [];
  return base.concat(extra);
}
/* "What to enter" fallback for file tools without their own guide —
   mirrors fileGuide() in the artifact SPA. */
function fileGuide(t) {
  if (!t || t.noFile) return '';
  const h = t.hint || t.accept || 'a file';
  return '<div class="enterGuide"><h3>What to enter</h3><p>' + (t.multiple ? 'Files: ' : 'File: ') + esc(h) + '. ' + (t.multiple ? 'Add as many as you like' : 'One file at a time') + ', each under 100 MB. A file of the wrong type is refused with a message and nothing is uploaded — your file never leaves your device.</p></div>';
}
function relatedTools(t) {
  const mod = MODULES[t.id] || {};
  const seo = SEO_CONTENT[t.id] || {};
  const ids = (mod.related || seo.related || null);
  const list = ids ? ids.map(id => REGISTRY.find(x => x.id === id)).filter(x => x && !x.hidden) : [];
  // QA P0 (21 Dec 2026): fill from same category, then same hub families.
  if (list.length < 3) {
    const seen = new Set([t.id, ...list.map(x => x.id)]);
    const hub = CAT_HUBS_S.find(h => h.subs.includes(t.cat));
    const pool = VISIBLE.filter(x => x.cat === t.cat)
      .concat(hub ? VISIBLE.filter(x => hub.subs.includes(x.cat)) : [])
      .concat(VISIBLE);
    for (const x of pool) { if (list.length >= 3) break; if (!seen.has(x.id)) { seen.add(x.id); list.push(x); } }
  }
  return list;
}
const TOOL_ICON_S = evalDeclarator('TOOL_ICON'); // 11 Dec 2026: unique icon per tool
const TOOL_COLOR_S = evalDeclarator('TOOL_COLOR'); // 11 Dec 2026: solid colour per tool
function iconDiv(t) {
  const svg = TOOL_ICON_S[t.id] || IC_MAP[CAT_ICON_S[t.cat]] || IC_MAP.text;
  const bg = TOOL_COLOR_S[t.id] ? ` style="--ic:${TOOL_COLOR_S[t.id]}"` : '';
  return `<div class="ic"${bg}>${svg}</div>`;
}
const PARTIAL_LABEL_S = evalDeclarator('PARTIAL_LABEL');
function badgeStatic(t) {
  return t.partial ? `<span class="badge partial">${esc(UI_EN[PARTIAL_LABEL_S[t.id]] || UI_EN.badgePartial)}</span>`
    : isNewTool(t) ? `<span class="badge new">${esc(UI_EN.badgeNew)}</span>`
    : `<span class="badge">${esc(UI_EN.badgeOk)}</span>`;
}
function cardCatStatic(t) {
  return `<span class="cardCat"><i aria-hidden="true"></i>${esc(UI_EN[CAT_LABEL_S[t.cat]] || t.cat)}</span>`;
}
function cardStatic(rel, t) {
  return `<article class="card" style="position:relative"><button type="button" class="favStar" data-fav="${t.id}" aria-pressed="false" aria-label="Add to favourites" onclick="tfhToggleFav(event,'${t.id}')"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg></button><a href="${rel}${t.slug}/" style="display:block;color:inherit;text-decoration:none">${iconDiv(t)}<h3>${esc(t.title)}</h3><p>${esc(t.desc.split('.')[0])}.</p>${badgeStatic(t)}${cardCatStatic(t)}</a></article>`;
}

// ---- T5 (30 Nov 2026): static homepage grid --------------------------------
// The homepage grid is JS-rendered (renderGrid), so a no-JS crawl of the live
// homepage found no tool links at all. Prefill #toolsGrid with the same 34
// cards as real <a class="card"> links, grouped exactly like renderGrid
// (CAT_ORDER groups with counts, English labels). app.js replaces the grid on
// load, so search/filter keep working exactly as now. Icons come from the
// artifact's own IC map; badge/label text from UI_EN — no invented copy.
const CAT_ORDER_S = evalDeclarator('CAT_ORDER');
const CAT_HUBS_S = evalDeclarator('CAT_HUBS'); // 17 Dec 2026 category hubs
const CAT_ICON_S = evalDeclarator('CAT_ICON'); // 8 Dec 2026: 15 specific cats map to 15 distinct icons
const CAT_LABEL_S = evalDeclarator('CAT_LABEL');
const IC_MAP = (() => {
  const m = mainScript.match(/var IC=(\{.*?\});/s);
  if (!m) throw new Error('card icon map (IC) not found — source changed');
  const ic = vm.runInNewContext('(' + m[1] + ')', {}, { timeout: 5000 });
  for (const k of ['pdf-compress', 'pdf-convert', 'pdf-edit', 'image-compress', 'image-resize', 'image-convert', 'image-edit', 'loan-finance', 'income-tax', 'saving-investing', 'student-education', 'health-fitness', 'math', 'text-tools', 'time-date', 'text'])
    if (!ic[k] || !ic[k].includes('<svg')) throw new Error('card icon missing for category: ' + k);
  return ic;
})();
function homeCardStatic(t) {
  return `<a class="card" href="${t.slug}/" style="color:inherit">${iconDiv(t)}<h3>${esc(t.title)}</h3><p>${esc(t.desc.split('.')[0])}.</p>${badgeStatic(t)}${cardCatStatic(t)}</a>`;
}
function homeGridStatic() {
  let html = '';
  CAT_ORDER_S.forEach(function (c) {
    const items = VISIBLE.filter(function (x) { return x.cat === c; });
    if (!items.length) return;
    const hub = CAT_HUBS_S.find(h => h.subs.includes(c)); html += `<section class="catGroup"><h2 class="catH">${hub ? `<a href="${hub.slug}/">${esc(UI_EN[CAT_LABEL_S[c]])}</a>` : esc(UI_EN[CAT_LABEL_S[c]])} <span class="catN">${items.length}</span></h2><div class="grid">${items.map(homeCardStatic).join('')}</div></section>`;
  });
  const rest = VISIBLE.filter(function (x) { return CAT_ORDER_S.indexOf(x.cat) < 0; });
  if (rest.length) html += `<div class="grid">${rest.map(homeCardStatic).join('')}</div>`;
  return html;
}
function hubTileStatic(rel, hub) {
  const n = VISIBLE.filter(t => hub.subs.includes(t.cat)).length;
  const icon = IC_MAP[hub.icon] || '';
  const count = hub.slug === 'digital-and-ai-world-tools-online'
    ? `<span class="hubUmb">${esc(UI_EN.hubUmbrellaTpl.replace('{n}', n))}</span>`
    : `<span>${n===1?'1 free tool':n+' free tools'}</span>`;
  return `<a class="hubTile" style="--hubAccent:${hub.accent}" href="${rel}${hub.slug}/"><span class="ic">${icon}</span><span><b>${esc(UI_EN[hub.nameKey])}</b>${count}</span></a>`;
}
const homePrefill = (out) => out
  .replace('<div class="hubTiles" id="hubTiles"></div>', `<div class="hubTiles" id="hubTiles">${CAT_HUBS_S.map(h => hubTileStatic('', h)).join('')}</div>`)
  .replace('<div id="toolsGrid"></div>', `<div id="toolsGrid">${homeGridStatic()}</div>`);

// ---- build output ----
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'assets', 'app.css'), css);
for (const p of APP_PARTS) fs.writeFileSync(path.join(OUT, 'assets', p.name), p.code);
// Stage A: per-language files, loaded only when that language is chosen.
fs.mkdirSync(path.join(OUT, 'assets', 'lang'), { recursive: true });
for (const [l, code] of Object.entries(LANG_FILES)) {
  fs.writeFileSync(path.join(OUT, 'assets', 'lang', l + '.js'), code);
}
// Stage B: per-tool module files, loaded only when that tool page opens.
fs.mkdirSync(path.join(OUT, 'assets', 'tool'), { recursive: true });
for (const [slug, code] of Object.entries(TOOL_FILES)) {
  fs.writeFileSync(path.join(OUT, 'assets', 'tool', slug + '.js'), code);
}
// 2 Dec 2026: favicon + social preview image (sources in assets-src/).
for (const f of ['favicon.svg', 'favicon.ico', 'og-image.png', 'tokenizer-o200k.js']) {
  fs.copyFileSync(path.join(__dirname, 'assets-src', f), path.join(OUT, 'assets', f));
}

const pages = []; // {path, file}

// ---------- homepage ----------
{
  const jsonLd = JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Miroriva', description: 'Every free online tool you need, in one place. Free online tools for everyday jobs — no signup, no upload, your files stay on your device.', inLanguage: 'en' });
  let html = transformPage(src, {
    rel: '', title: 'Every free online tool you need, in one place — Miroriva',
    meta: 'Every free online tool you need, in one place. Free online tools for everyday jobs — no signup, no upload, your files stay on your device.',
    canonicalPath: '/', jsonLd, pageSlug: null, prefill: homePrefill,
  });
  // C1b (4 Dec 2026): the static (no-JS) category-checkbox counts are
  // recomputed from TOOL_REGISTRY at build time, so the static fallback
  // can never go stale again when tools are added — the artifact source
  // once said Image (4) / Calculators (5) for a 46-tool registry.
  // Hacker night 1 (14 Dec 2026): the replace was NOT global, so only
  // the inline filter row was refreshed and the "More filters" popup
  // kept stale counts (PDF Compress 4 vs inline 5, Medical Tests 5 vs
  // 10). Both lists now come from the same registry counts, and the
  // build fails unless BOTH occurrences were rewritten.
  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const c of CAT_ORDER_S) {
    const label = UI_EN[CAT_LABEL_S[c]];
    const n = VISIBLE.filter((t) => t.cat === c).length;
    const re = new RegExp(escRe(label) + ' \\(\\d+\\)', 'g');
    const hits = (html.match(re) || []).length;
    if (hits < 2) throw new Error('static category label should appear in inline filters AND More-filters popup for: ' + c + ' (found ' + hits + ')');
    html = html.replace(re, label + ' (' + n + ')');
  }
  fs.writeFileSync(path.join(OUT, 'index.html'), html);
  pages.push({ path: '/', file: 'index.html', lastmod: REGISTRY.map(x => x.updated).filter(Boolean).sort().pop() });
}

// ---------- tool pages ----------
for (const t of REGISTRY) {
  if (t.mergedInto) continue; // E42 merge-5: old slug 301s to canonical, no page asset
  const mod = MODULES[t.id] || {};
  const seo = SEO_CONTENT[t.id] || {};
  // 2 Dec 2026: "What to enter" guide lives in #tGuide, immediately below
  // the tool panel — NOT inside #tHowto (that section sits below the
  // "How to use" steps, so the guide rendered a viewport below the tool).
  const guide = (mod.guide || fileGuide(t));
  const howto = (seo.howto || mod.howto || '');
  const faqs = faqList(t);
  const rel = relatedTools(t);
  const title = `${t.title} — Miroriva`;
  const meta = t.meta || t.desc.slice(0, 155);
  const jsonLd = JSON.stringify([
    { '@context': 'https://schema.org', '@type': 'WebPage', name: t.title,
      description: meta, inLanguage: 'en',
      ...(t.updated ? { dateModified: t.updated } : {}) },
    { '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: faqs.map(f => ({ '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: f[1] } })) },
  ]);
  const prefill = (out) => {
    // Trust core static prefill (19 Dec 2026): privacy line + honest
    // dates visible before/without JS; app.js re-renders localised.
    const privKey = !t.noFile ? 'privacyFile'
      : (t.cat === 'medical-tests' || t.cat === 'health-fitness') ? 'privacyHealth'
      : t.cat === 'hardware-tests' ? (/(webcam|camera|microphone)/.test(t.id) ? 'privacyHardware' : 'privacyInputs')
      : (t.cat === 'text-tools' || t.cat === 'ai-world' || t.cat === 'digital-money-crypto' || t.cat === 'internet-network' || t.cat === 'digital-authenticity-forensics') ? 'privacyText' : 'privacyCalc';
    out = out.replace('<p class="privacyLine" id="privacyLine"></p>',
      `<p class="privacyLine" id="privacyLine"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><span>${esc(UI_EN[privKey])} <a href="../privacy/">${esc(UI_EN.navPrivacy)}</a></span></p>`);
    const dateEn = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
    const dateParts = [];
    if (t.updated) dateParts.push(`<time datetime="${t.updated}">${esc(UI_EN.lastUpdated.replace('{date}', dateEn(t.updated)))}</time>`);
    if (t.checked) dateParts.push(`<time datetime="${t.checked}">${esc(UI_EN.checkedOn.replace('{date}', dateEn(t.checked)) + (t.checkSource ? ' (' + t.checkSource + ')' : ''))}</time>`);
    if (dateParts.length) out = out.replace('<span id="trustDates"></span>',
      `<span id="trustDates">${dateParts.join(' <span aria-hidden="true">·</span> ')}</span>`);
    if (t.noFile || t.guideOnly) {
      out = out.replace('<div class="drop" id="drop">', '<div class="drop" id="drop" style="display:none">');
      out = out.replace('<div class="fileList" id="fileList"></div>', '<div class="fileList" id="fileList" style="display:none"></div>');
      out = out.replace('>Upload another file</button>', '>Reset</button>');
    }
    out = out.replace('<h1 id="tTitle"></h1>', `<h1 id="tTitle">${esc(t.title)}</h1>`);
    out = out.replace('<p id="tDesc"></p>', `<p id="tDesc">${esc(t.desc)}</p>`);
    out = out.replace('<span class="slug" id="tSlugTop"></span>', `<span class="slug" id="tSlugTop">/${t.slug}</span>`);
    const hub = CAT_HUBS_S.find(h => h.subs.includes(t.cat));
    const umb = ['ai-world','digital-money-crypto','internet-network','digital-authenticity-forensics'].includes(t.cat)
      ? `<a href="../digital-and-ai-world-tools-online/">${esc(UI_EN.hubDigitalAiWorld)}</a> · ` : '';
    if (hub) { const hn = UI_EN[hub.nameKey], cn = UI_EN[CAT_LABEL_S[t.cat]];
      out = out.replace('<span id="tCatCrumb"></span>', `<span id="tCatCrumb">${umb}<a href="../${hub.slug}/">${esc(hn)}</a>${cn && cn !== hn ? ' · ' + esc(cn) : ''}</span>`); }
    out = out.replace('<code id="tKeyword"></code>', `<code id="tKeyword">${esc(t.keyword)}</code>`);
    // Hacker Night 6 (19 Dec 2026): About-this-tool box shows the
    // canonical page address, never the raw internal slug.
    out = out.replace('<code id="tSlug"></code>', `<code id="tSlug">${BASE}/${t.slug}/</code>`);
    out = out.replace('<span class="badge" id="tBadge"></span>',
      `<span class="badge${t.partial ? ' partial' : (isNewTool(t) ? ' new' : '')}" id="tBadge">${t.partial ? esc(UI_EN[PARTIAL_LABEL_S[t.id]] || UI_EN.badgePartial) : (isNewTool(t) ? 'New' : 'Free tool')}</span>`);
    if (guide) out = out.replace('<div id="tGuide"></div>', `<div id="tGuide">${guide}</div>`);
    if (howto) {
      out = out.replace('<section class="block" id="tHowtoWrap" style="display:none">',
        '<section class="block" id="tHowtoWrap">');
      out = out.replace('<div class="prose" id="tHowto"></div>', `<div class="prose" id="tHowto">${howto}</div>`);
    }
    out = out.replace('<div id="tFaq"></div>',
      `<div id="tFaq">${faqs.map(f => `<details><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('')}</div>`);
    out = out.replace('<div class="grid" id="tRelated"></div>',
      `<div class="grid" id="tRelated">${rel.map(r => cardStatic('../', r)).join('')}</div>`);
    return out;
  };
  let html = transformPage(src, {
    rel: '../', title, meta, canonicalPath: `/${t.slug}/`, jsonLd, pageSlug: t.slug, prefill,
  });
  if (t.noindex) html = html.replace('</title>', '</title>\n<meta name="robots" content="noindex"/>');
  fs.mkdirSync(path.join(OUT, t.slug), { recursive: true });
  fs.writeFileSync(path.join(OUT, t.slug, 'index.html'), html);
  if (!t.hidden) pages.push({ path: `/${t.slug}/`, file: `${t.slug}/index.html`, lastmod: t.updated });
}


// ---------- category hub pages (17 Dec 2026, Zain 16 Dec order) ----------
// Parent hubs are real indexable pages; homepage sub-category filters stay.
// Static prefill = crawlable English content; app.js re-renders localized.
for (const hub of CAT_HUBS_S) {
  const tools = VISIBLE.filter(t => hub.subs.includes(t.cat));
  const featured = [];
  for (const c of hub.subs) { const t = tools.find(x => x.cat === c); if (t && !featured.includes(t)) featured.push(t); }
  for (const t of tools) { if (featured.length >= 6) break; if (!featured.includes(t)) featured.push(t); }
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: hub.title,
    description: hub.meta, inLanguage: 'en',
    mainEntity: { '@type': 'ItemList', numberOfItems: tools.length,
      itemListElement: tools.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.title, url: BASE + '/' + t.slug + '/' })) },
    hasPart: hub.faqs.map(f => ({ '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: f[1] } })),
  });
  const prefill = (out) => {
    out = out.replace('<h1 id="hubTitle"></h1>', `<h1 id="hubTitle">${esc(hub.title)}</h1>`);
    out = out.replace('<div class="hubMeta" id="hubMeta"></div>',
      `<div class="hubMeta" id="hubMeta">${hub.subs.map(c => `<span class="hubChip">${esc(UI_EN[CAT_LABEL_S[c]])} · ${tools.filter(t => t.cat === c).length}</span>`).join('')}<span class="hubChip">${tools.length===1?'1 free tool':tools.length+' free tools'}</span></div>`);
    out = out.replace('<div class="hubIntro" id="hubIntro"></div>',
      `<div class="hubIntro" id="hubIntro">${hub.intro.map(p => `<p>${esc(p.replace('{n}',tools.length))}</p>`).join('')}</div>`);
    out = out.replace('<h2 id="hubStartH"></h2>', `<h2 id="hubStartH">${esc(UI_EN.hubStart)}</h2>`);
    out = out.replace('<p class="sub" id="hubStartNote"></p>', `<p class="sub" id="hubStartNote">${esc(hub.featuredNote)}</p>`);
    out = out.replace('<div class="grid" id="hubFeatured"></div>',
      `<div class="grid" id="hubFeatured">${featured.slice(0, 6).map(t => cardStatic('../', t)).join('')}</div>`);
    out = out.replace('<div id="hubAll"></div>', `<div id="hubAll">${hub.subs.map(c => {
      const items = tools.filter(t => t.cat === c);
      return items.length ? `<section class="catGroup" id="hub-${c}"><h2 class="catH">${esc(UI_EN[CAT_LABEL_S[c]])} <span class="catN">${items.length}</span></h2><div class="grid">${items.map(t => cardStatic('../', t)).join('')}</div></section>` : '';
    }).join('')}</div>`);
    out = out.replace('<h2 id="hubFaqH"></h2>', `<h2 id="hubFaqH">${esc(UI_EN.hubFaq)}</h2>`);
    out = out.replace('<div id="hubFaq"></div>',
      `<div id="hubFaq">${hub.faqs.map(f => `<details><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('')}</div>`);
    out = out.replace('<h2 id="hubOtherH"></h2>', `<h2 id="hubOtherH">${esc(UI_EN.hubOther)}</h2>`);
    out = out.replace('<div class="hubTiles" id="hubOther"></div>',
      `<div class="hubTiles" id="hubOther">${CAT_HUBS_S.filter(h => h.slug !== hub.slug).map(h => hubTileStatic('../', h)).join('')}</div>`);
    return out;
  };
  const html = transformPage(src, {
    rel: '../', title: `${hub.title} — Miroriva`, meta: hub.meta,
    canonicalPath: `/${hub.slug}/`, jsonLd, pageSlug: hub.slug, prefill,
  });
  fs.mkdirSync(path.join(OUT, hub.slug), { recursive: true });
  fs.writeFileSync(path.join(OUT, hub.slug, 'index.html'), html);
  pages.push({ path: `/${hub.slug}/`, file: `${hub.slug}/index.html`, lastmod: tools.map(x => x.updated).filter(Boolean).sort().pop() });
}
{
  const meta = 'Browse Miroriva categories: free PDF, image, finance, health, hardware, medical, text and math tools online — no signup, files stay on your device.';
  const jsonLd = JSON.stringify({ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Browse categories', description: meta, inLanguage: 'en' });
  const prefill = (out) => out
    .replace('<div class="hubIntro" id="catsIntro"></div>', `<div class="hubIntro" id="catsIntro"><p>${VISIBLE.length} free tools in ${CAT_HUBS_S.length - 1} categories, all running in your browser — no signup and no upload.</p></div>`)
    .replace('<div class="hubTiles" id="catsTiles"></div>', `<div class="hubTiles" id="catsTiles">${CAT_HUBS_S.map(h => hubTileStatic('../', h)).join('')}</div>`);
  const html = transformPage(src, {
    rel: '../', title: 'Browse Categories — Miroriva', meta,
    canonicalPath: '/categories/', jsonLd, pageSlug: 'categories', prefill,
  });
  fs.mkdirSync(path.join(OUT, 'categories'), { recursive: true });
  fs.writeFileSync(path.join(OUT, 'categories', 'index.html'), html);
  pages.push({ path: '/categories/', file: 'categories/index.html', lastmod: REGISTRY.map(x => x.updated).filter(Boolean).sort().pop() });
}


// ---------- blog hub + guides (19 Dec 2026) ----------
// Static English prefill mirrors renderBlog()/renderBlogPost() in the
// source so the pages are crawlable without JS; app.js re-renders in the
// visitor's language (guide text lives in UI_EN + UI_T20 packs).
const BLOG_POSTS_S = evalDeclarator('BLOG_POSTS');
const STORY_ART_S = evalDeclarator('STORY_ART'); // unique original SVG banner per story slug
const storyArtS = (slug, cls, label) => STORY_ART_S[slug] ? `<div class="storyArt ${cls}"${label ? ` role="img" aria-label="${esc(label)}"` : ' aria-hidden="true"'}>${STORY_ART_S[slug]}</div>` : '';
const blogDateEn = (iso) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const blogMetaHtmlS = (p) => `<div class="blogMeta"><span>${esc(UI_EN.blogUpdated)} ${esc(blogDateEn(p.date))}</span><span aria-hidden="true">·</span><span>${esc(UI_EN.blogMinRead.replace('{n}', p.readMins))}</span></div>`;

const blogActionsS = () => `<div class="blogActions"><button type="button" class="blogActBtn" data-blog-act="share">↗ Share</button><button type="button" class="blogActBtn" data-blog-act="save" aria-pressed="false">★ Save</button><button type="button" class="blogActBtn" data-blog-act="copy">⧉ Copy link</button><button type="button" class="blogActBtn" data-blog-act="print">⎙ Print</button></div>`;
const blogAuthorS = () => `<div class="blogAuthorBox"><div class="blogAuthorAvatar" aria-hidden="true">M</div><div><h2>Written by a human, checked like a tool</h2><p>Miroriva stories are written and edited by our small human team, sourced, and tied to tools you can try on your own device. No copied news, no price predictions, no fake certainty. — Zain, founder</p></div></div>`;
const blogNewsS = () => `<div class="blogNews"><h2>One thoughtful email, now and then</h2><p>New guides and future stories, without spam. Email us and we will add you by hand — no account, no tracking pixels.</p><a href="mailto:support@miroriva.com?subject=Miroriva%20stories%20by%20email">Join by email</a></div>`;
const blogSearchS = (rss) => `<div class="blogToolsBar"><label class="blogSearch"><span aria-hidden="true">⌕</span><input type="search" data-blog-search placeholder="Search stories…" aria-label="Search stories"></label><button type="button" class="blogBarBtn" data-rss-copy="${rss}">◉ RSS feed</button></div><p class="blogNoResults" data-blog-noresults>No stories match that search yet.</p>`;
const blogTocS = (secs) => secs && secs.length >= 3 ? `<nav class="blogToc" aria-label="In this story"><h2>In this story</h2><ol>${secs.map((x, i) => `<li><a href="#story-sec-${i}">${esc(x.h)}</a></li>`).join('')}</ol></nav>` : '';
// More-guides static links (23 Dec 2026, CEO indexing audit E1): Guides had
// only 1 static inbound link (the hub) vs Insights 10-11, so crawlers saw
// them as near-orphans. Every guide now links to every other guide in
// static HTML; app.js re-render keeps the same links for visitors.
const moreGuidesS = (cur) => { const others = BLOG_POSTS_S.filter(x => x.slug !== cur); return others.length ? `<nav class="blogMore" aria-label="More guides"><h2>More guides</h2><ul>${others.map(x => `<li><a href="../../blog/${x.slug}/">${esc(x.titleKey ? UI_EN[x.titleKey] : x.title)}</a></li>`).join('')}</ul></nav>` : ''; };
const xmlEsc = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function writeRss(relPath, title, desc, items) {
  // Valid RSS 2.0 for feed readers + XSLT stylesheet so a human who opens
  // the feed URL sees a styled Miroriva page, never raw XML (Zain catch
  // 21 Dec 2026 23:08). Feed readers ignore the stylesheet instruction.
  const rss = `<?xml version="1.0" encoding="UTF-8"?>\n<?xml-stylesheet type="text/xsl" href="../rss-feed.xsl"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${xmlEsc(title)}</title><link>${BASE}/</link><atom:link href="${BASE}/${relPath}" rel="self" type="application/rss+xml"/><description>${xmlEsc(desc)}</description>` +
    items.map(it => `<item><title>${xmlEsc(it.title)}</title><link>${it.url}</link><guid>${it.url}</guid><pubDate>${new Date(it.date + 'T00:00:00Z').toUTCString()}</pubDate><description>${xmlEsc(it.dek)}</description></item>`).join('') +
    `</channel></rss>\n`;
  fs.writeFileSync(path.join(OUT, relPath), rss);
  fs.writeFileSync(path.join(OUT, 'rss-feed.xsl'), RSS_XSL);
}
const RSS_XSL = `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
<xsl:output method="html" encoding="UTF-8"/>
<xsl:template match="/">
<html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/>
<title><xsl:value-of select="rss/channel/title"/> — RSS feed</title>
<style>body{font-family:system-ui,-apple-system,sans-serif;background:#faf6f1;color:#22303c;margin:0;padding:24px 16px 48px}.wrap{max-width:720px;margin:0 auto}.brand{font-weight:800;font-size:22px}.brand span{color:#e4572e}h1{font-size:30px;line-height:1.2;margin:18px 0 8px}.note{background:#fff;border:1.5px solid #ead9c8;border-radius:16px;padding:18px 20px;line-height:1.6}.note b{color:#b3401f}code{background:#f3e9dc;padding:2px 8px;border-radius:8px;word-break:break-all}.item{background:#fff;border:1.5px solid #eee2d4;border-radius:16px;padding:18px 20px;margin:14px 0}.item a{color:#22303c;text-decoration:none;font-size:20px;font-weight:750;line-height:1.3}.item p{color:#5a6a76;line-height:1.6;margin:8px 0 0}.date{color:#8a97a2;font-size:14px;margin-top:10px}.back{display:inline-block;margin-top:22px;background:#e4572e;color:#fff;text-decoration:none;font-weight:750;padding:12px 22px;border-radius:999px}</style>
</head><body><div class="wrap">
<div class="brand"><span>M</span> Miroriva</div>
<h1><xsl:value-of select="rss/channel/title"/></h1>
<div class="note">This is an <b>RSS feed</b> — a subscription link for feed-reader apps, not a normal web page. To follow new stories, copy this page's address from your browser and paste it into your feed reader. Or simply read the latest stories below.</div>
<xsl:for-each select="rss/channel/item">
<div class="item"><a><xsl:attribute name="href"><xsl:value-of select="link"/></xsl:attribute><xsl:value-of select="title"/></a>
<p><xsl:value-of select="description"/></p><div class="date"><xsl:value-of select="pubDate"/></div></div>
</xsl:for-each>
<a class="back" href="https://miroriva.com/">← Back to Miroriva</a>
</div></body></html>
</xsl:template>
</xsl:stylesheet>
`;
{
  const meta = 'Practical guides tied to free online tools: fix file-size limits, upload errors and everyday document problems — no signup, files stay on your device.';
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Blog', name: UI_EN.blogTitle, description: meta, inLanguage: 'en',
    blogPost: BLOG_POSTS_S.map(p => ({ '@type': 'BlogPosting', headline: p.titleKey ? UI_EN[p.titleKey] : p.title, description: p.dekKey ? UI_EN[p.dekKey] : p.dek,
      datePublished: p.date, dateModified: p.date, url: BASE + '/blog/' + p.slug + '/',
      author: { '@type': 'Organization', name: 'Miroriva' } })),
  });
  const prefill = (out) => out.replace('<div id="blogHub"></div>',
    `<div id="blogHub"><div class="blogHero"><span class="blogEyebrow">${esc(UI_EN.navBlog)}</span><h1 id="blogTitle">${esc(UI_EN.blogTitle)}</h1><p>${esc(UI_EN.blogDek)}</p></div>` +
    blogSearchS('../blog/rss.xml') +
    `<div class="blogGrid">${BLOG_POSTS_S.map(p =>
      `<a class="blogCard" href="../blog/${p.slug}/">${storyArtS(p.slug, 'blogCardArt')}<span class="blogCat">${esc(p.catKey ? UI_EN[p.catKey] : (p.cat || 'Guides'))}</span><h2>${esc(p.titleKey ? UI_EN[p.titleKey] : p.title)}</h2><p>${esc(p.dekKey ? UI_EN[p.dekKey] : p.dek)}</p>${blogMetaHtmlS(p)}<p style="margin:14px 0 0"><span class="blogRead">${esc(UI_EN.blogReadGuide)} →</span></p></a>`).join('')}</div>` +
    blogNewsS() +
    `<div class="blogEditorial">${esc(UI_EN.blogEditorial)}</div></div>`);
  const html = transformPage(src, {
    rel: '../', title: `${UI_EN.blogTitle} — Miroriva`, meta,
    canonicalPath: '/blog/', jsonLd, pageSlug: 'blog', prefill,
  });
  fs.mkdirSync(path.join(OUT, 'blog'), { recursive: true });
  fs.writeFileSync(path.join(OUT, 'blog', 'index.html'), html);
  pages.push({ path: '/blog/', file: 'blog/index.html', lastmod: BLOG_POSTS_S.map(p => p.date).sort().pop() });
  writeRss('blog/rss.xml', 'Miroriva Guides', meta, BLOG_POSTS_S.map(p => ({ title: p.titleKey ? UI_EN[p.titleKey] : p.title, dek: p.dekKey ? UI_EN[p.dekKey] : p.dek, date: p.date, url: BASE + '/blog/' + p.slug + '/' })));
}
for (const p of BLOG_POSTS_S) {
  if (p.sections) {
    const faqsG = p.faqs || [];
    const jsonLdG = JSON.stringify({ '@context': 'https://schema.org', '@graph': [
      { '@type': 'BlogPosting', headline: p.title, description: p.dek, inLanguage: 'en', datePublished: p.date, dateModified: p.date,
        mainEntityOfPage: BASE + '/blog/' + p.slug + '/', author: { '@type': 'Organization', name: 'Miroriva Editorial' },
        publisher: { '@type': 'Organization', name: 'Miroriva' } },
      ...(faqsG.length ? [{ '@type': 'FAQPage', mainEntity: faqsG.map(f => ({ '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: f[1] } })) }] : []),
    ] });
    const toolCardsG = p.tools.map(slug => REGISTRY.find(x => x.slug === slug)).filter(Boolean).map(t => cardStatic('../../', t)).join('');
    const secsG = p.sections.map((sec, i) => `<h2 id="story-sec-${i}">${esc(sec.h)}</h2>` + sec.p.split('\n\n').map((par, j) => `<p${i === 0 && j === 0 ? ' class="blogLead"' : ''}>${esc(par)}</p>`).join('')).join('');
    const articleG = `<article class="blogArticle">` +
      `<p class="crumb"><a href="../../blog/">${esc(UI_EN.blogBack)}</a></p>` +
      `<span class="blogEyebrow">${esc(p.cat || 'Guides')}</span><h1 id="blogPostTitle">${esc(p.title)}</h1>` +
      `<p class="blogDek">${esc(p.dek)}</p>` +
      `<div class="blogByline"><b>${esc(UI_EN.blogByline)}</b><span aria-hidden="true">·</span><span>${esc(UI_EN.blogUpdated)} ${esc(blogDateEn(p.date))}</span><span aria-hidden="true">·</span><span>${esc(UI_EN.blogMinRead.replace('{n}', p.readMins))}</span></div>` +
      storyArtS(p.slug, 'insArt insHeroArt', p.title) +
      blogActionsS() +
      `<div class="blogQuick"><h2>${esc(UI_EN.g1QuickH)}</h2><p>${esc(p.quick)}</p></div>` +
      blogTocS(p.sections) + secsG +
      `<h2>${esc(UI_EN.blogToolsH)}</h2><div class="grid">${toolCardsG}</div>` +
      (faqsG.length ? `<h2>${esc(UI_EN.blogFaqH)}</h2><div class="blogFaq">${faqsG.map(f => `<details><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('')}</div>` : '') +
      ((p.sources || []).length ? `<h2>${esc(UI_EN.blogSourcesH)}</h2><ul class="blogSources">${p.sources.map(x => `<li><a href="${esc(x[1])}" rel="noopener" target="_blank">${esc(x[0])}</a></li>`).join('')}</ul>` : '') +
      blogAuthorS() + blogNewsS() + moreGuidesS(p.slug) +
      `<div class="blogEditorial" style="margin-top:28px">${esc(UI_EN.blogEditorial)}</div></article>`;
    const htmlG = transformPage(src, { rel: '../../', title: `${p.title} — Miroriva`, meta: p.dek.slice(0, 155),
      canonicalPath: `/blog/${p.slug}/`, jsonLd: jsonLdG, pageSlug: `blog/${p.slug}`,
      prefill: (out) => out.replace('<div id="blogPost"></div>', `<div id="blogPost">${articleG}</div>`) });
    fs.mkdirSync(path.join(OUT, 'blog', p.slug), { recursive: true });
    fs.writeFileSync(path.join(OUT, 'blog', p.slug, 'index.html'), htmlG);
    pages.push({ path: `/blog/${p.slug}/`, file: `blog/${p.slug}/index.html`, lastmod: p.date });
    continue;
  }
  const meta = 'Compress a PDF for a job application: find the portal limit, shrink an exported CV below 200KB, handle scans honestly, and check readability first.';
  const faqs = [1, 2, 3, 4].map(n => [UI_EN['g1Faq' + n + 'Q'], UI_EN['g1Faq' + n + 'A']]);
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org', '@graph': [
      { '@type': 'BlogPosting', headline: UI_EN[p.titleKey], description: meta, inLanguage: 'en',
        datePublished: p.date, dateModified: p.date, mainEntityOfPage: BASE + '/blog/' + p.slug + '/',
        author: { '@type': 'Organization', name: 'Miroriva' },
        publisher: { '@type': 'Organization', name: 'Miroriva' } },
      { '@type': 'FAQPage', mainEntity: faqs.map(f => ({ '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: f[1] } })) },
    ],
  });
  const rows = [
    ['100 KB', '~90 KB', 'compress-pdf-below-100kb-for-email', 'g1Row1'],
    ['200 KB', '~180 KB', 'compress-pdf-to-200kb-for-job-application', 'g1Row2'],
    ['1 MB', '~900 KB', 'compress-pdf-to-1mb-online-free', 'g1Row3'],
  ];
  const table = `<div class="blogTableWrap"><table class="blogTable"><thead><tr><th>${esc(UI_EN.g1ColLimit)}</th><th>${esc(UI_EN.g1ColAim)}</th><th>${esc(UI_EN.g1ColTool)}</th></tr></thead><tbody>` +
    rows.map(r => { const t = REGISTRY.find(x => x.slug === r[2]);
      return `<tr><td><b>${r[0]}</b><br/><span style="color:var(--muted)">${esc(UI_EN[r[3]])}</span></td><td><b>${r[1]}</b></td><td><a href="../../${r[2]}/">${esc(t.title)}</a></td></tr>`; }).join('') +
    `</tbody></table></div>`;
  const steps = [1, 2, 3, 4, 5].map(n => `<h3>${esc(UI_EN['g1S' + n + 'H'])}</h3><p>${esc(UI_EN['g1S' + n])}</p>`).join('');
  const toolCards = p.tools.map(slug => REGISTRY.find(x => x.slug === slug)).filter(Boolean)
    .map(t => cardStatic('../../', t)).join('');
  const article = `<article class="blogArticle">` +
    `<p class="crumb"><a href="../../blog/">${esc(UI_EN.blogBack)}</a></p>` +
    `<span class="blogEyebrow">${esc(UI_EN[p.catKey])}</span>` +
    `<h1 id="blogPostTitle">${esc(UI_EN[p.titleKey])}</h1>` +
    `<p class="blogDek">${esc(UI_EN[p.dekKey])}</p>` +
    `<div class="blogByline"><b>${esc(UI_EN.blogByline)}</b><span aria-hidden="true">·</span><span>${esc(UI_EN.blogUpdated)} ${esc(blogDateEn(p.date))}</span><span aria-hidden="true">·</span><span>${esc(UI_EN.blogMinRead.replace('{n}', p.readMins))}</span></div>` +
    storyArtS(p.slug, 'insArt insHeroArt', UI_EN[p.titleKey]) +
    `<div class="blogQuick"><h2>${esc(UI_EN.g1QuickH)}</h2><p>${esc(UI_EN.g1Quick)}</p></div>` +
    `<h2>${esc(UI_EN.g1WhyH)}</h2><p>${esc(UI_EN.g1Why)}</p>` +
    `<h2>${esc(UI_EN.g1TableH)}</h2>${table}` +
    `<h2>${esc(UI_EN.g1StepsH)}</h2>${steps}` +
    `<div class="blogWarn"><h2>⚠ ${esc(UI_EN.g1WarnH)}</h2><p>${esc(UI_EN.g1Warn)}</p></div>` +
    `<h2>${esc(UI_EN.g1StillH)}</h2><p>${esc(UI_EN.g1Still)}</p>` +
    `<h2>${esc(UI_EN.blogToolsH)}</h2><div class="grid">${toolCards}</div>` +
    `<h2>${esc(UI_EN.blogFaqH)}</h2><div class="blogFaq">${faqs.map(f => `<details><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('')}</div>` +
    `<h2>${esc(UI_EN.blogSourcesH)}</h2><ul class="blogSources"><li><a href="https://support.google.com/mail/answer/6584" rel="noopener" target="_blank">${esc(UI_EN.g1Src1)}</a></li><li>${esc(UI_EN.g1Src2)}</li></ul>` +
    moreGuidesS(p.slug) +
    `<div class="blogEditorial" style="margin-top:28px">${esc(UI_EN.blogEditorial)}</div></article>`;
  const prefill = (out) => out.replace('<div id="blogPost"></div>', `<div id="blogPost">${article}</div>`);
  const html = transformPage(src, {
    rel: '../../', title: `${UI_EN[p.titleKey]} — Miroriva`, meta,
    canonicalPath: `/blog/${p.slug}/`, jsonLd, pageSlug: `blog/${p.slug}`, prefill,
  });
  fs.mkdirSync(path.join(OUT, 'blog', p.slug), { recursive: true });
  fs.writeFileSync(path.join(OUT, 'blog', p.slug, 'index.html'), html);
  pages.push({ path: `/blog/${p.slug}/`, file: `blog/${p.slug}/index.html`, lastmod: p.date });
}


// ---------- Miroriva Insights (19 Dec 2026, Zain: no filter, blogger look) ----------
// Magazine hub + articles; static English prefill mirrors renderInsights()/
// renderInsightsPost() so pages crawl without JS; app.js re-renders UI in
// the visitor's language (article bodies English first, honest note shown).
const INSIGHTS_POSTS_S = evalDeclarator('INSIGHTS_POSTS');
const insCatEn = (c) => UI_EN[c === 'AI' ? 'insCatAI' : c === 'Blockchain' ? 'insCatChain' : c === 'Future' ? 'insCatFuture' : c === 'Security' ? 'insCatSecurity' : c === 'Surveillance' ? 'insCatSurveillance' : c === 'Robots' ? 'insCatRobots' : 'insCatTech'] || c;
const insArtEn = (c) => c === 'AI' ? 'insArtAI' : c === 'Blockchain' ? 'insArtChain' : c === 'Future' ? 'insArtFuture' : c === 'Security' ? 'insArtSecurity' : c === 'Surveillance' ? 'insArtSurveillance' : c === 'Robots' ? 'insArtRobots' : 'insArtTech';
const insGlyphEn = (c) => c === 'AI' ? 'AI' : c === 'Blockchain' ? '₿' : c === 'Future' ? '◎' : c === 'Security' ? '⛨' : c === 'Surveillance' ? '◉' : c === 'Robots' ? '⚙' : '⌘';
const insMetaEn = (p) => `<div class="insMeta"><b>${esc(UI_EN.insByline)}</b><span aria-hidden="true">·</span><span>${esc(blogDateEn(p.date))}</span><span aria-hidden="true">·</span><span>${esc(UI_EN.insMinRead.replace('{n}', p.readMins))}</span></div>`;
const insArtHtmlEn = (p) => storyArtS(p.slug, 'insArt') || `<div class="insArt ${insArtEn(p.category)}" aria-hidden="true"><span class="insGlyph">${insGlyphEn(p.category)}</span></div>`;
{
  const meta = 'Miroriva Insights: clear original articles on tech, AI, blockchain and the future, tied to free tools. No copied news, no price predictions.';
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Blog', name: UI_EN.insTitle, description: meta, inLanguage: 'en',
    blogPost: INSIGHTS_POSTS_S.map(p => ({ '@type': 'BlogPosting', headline: p.title, description: p.dek,
      datePublished: p.date, dateModified: p.date, url: BASE + '/insights/' + p.slug + '/',
      author: { '@type': 'Organization', name: 'Miroriva Editorial' } })),
  });
  const f = INSIGHTS_POSTS_S[0];
  const prefill = (out) => out.replace('<div id="insightsHub"></div>',
    `<div id="insightsHub"><div class="insMast"><span class="insKicker">${esc(UI_EN.navInsights)}</span><h1 id="insTitle">${esc(UI_EN.insTitle)}</h1><p>${esc(UI_EN.insDek)}</p>` + blogSearchS('../insights/rss.xml') + `</div>` +
    `<a class="insFeat" href="../insights/${f.slug}/">${insArtHtmlEn(f)}<div class="insFeatBody"><span class="insCat">${esc(UI_EN.insFeatured)} · ${esc(insCatEn(f.category))}</span><h2>${esc(f.title)}</h2><p>${esc(f.dek)}</p>${insMetaEn(f)}<p style="margin:16px 0 0"><span class="blogRead">${esc(UI_EN.insRead)} →</span></p></div></a>` +
    `<h2 class="insLatestH">Start here</h2><div class="insRail">${INSIGHTS_POSTS_S.slice(0, 4).map(p => `<a href="../insights/${p.slug}/"><span class="insCat">${esc(insCatEn(p.category))}</span><b>${esc(p.title)}</b>${insMetaEn(p)}</a>`).join('')}</div>` +
    `<h2 class="insLatestH">${esc(UI_EN.insLatest)}</h2><div class="insGrid">${INSIGHTS_POSTS_S.slice(1).map(p =>
      `<a class="insCard" href="../insights/${p.slug}/">${insArtHtmlEn(p)}<div class="insCardBody"><span class="insCat">${esc(insCatEn(p.category))}</span><h3>${esc(p.title)}</h3><p>${esc(p.dek)}</p>${insMetaEn(p)}<p style="margin:14px 0 0;flex:none"><span class="blogRead">${esc(UI_EN.insRead)} →</span></p></div></a>`).join('')}</div>` +
    blogNewsS() +
    `<div class="blogEditorial">${esc(UI_EN.insEditorial)}</div></div>`);
  const html = transformPage(src, {
    rel: '../', title: `${UI_EN.insTitle} — Tech, AI, Blockchain & Future`, meta,
    canonicalPath: '/insights/', jsonLd, pageSlug: 'insights', prefill,
  });
  fs.mkdirSync(path.join(OUT, 'insights'), { recursive: true });
  fs.writeFileSync(path.join(OUT, 'insights', 'index.html'), html);
  pages.push({ path: '/insights/', file: 'insights/index.html', lastmod: INSIGHTS_POSTS_S.map(p => p.date).sort().pop() });
  writeRss('insights/rss.xml', 'Miroriva Insights', meta, INSIGHTS_POSTS_S.map(p => ({ title: p.title, dek: p.dek, date: p.date, url: BASE + '/insights/' + p.slug + '/' })));
}
for (const p of INSIGHTS_POSTS_S) {
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.dek,
    inLanguage: 'en', datePublished: p.date, dateModified: p.date,
    mainEntityOfPage: BASE + '/insights/' + p.slug + '/',
    author: { '@type': 'Organization', name: 'Miroriva Editorial' },
    publisher: { '@type': 'Organization', name: 'Miroriva' },
  });
  const toolCards = p.tools.map(slug => REGISTRY.find(x => x.slug === slug)).filter(Boolean)
    .map(t => cardStatic('../../', t)).join('');
  const more = INSIGHTS_POSTS_S.filter(x => x.slug !== p.slug).map(x =>
    `<a class="insCard" href="../../insights/${x.slug}/">${insArtHtmlEn(x)}<div class="insCardBody"><span class="insCat">${esc(insCatEn(x.category))}</span><h3>${esc(x.title)}</h3><p>${esc(x.dek)}</p>${insMetaEn(x)}</div></a>`).join('');
  const article = `<article class="insArticle">` +
    `<p class="crumb"><a href="../../insights/">${esc(UI_EN.insBack)}</a></p>` +
    `<span class="blogEyebrow">${esc(insCatEn(p.category))}</span>` +
    `<h1 id="insPostTitle">${esc(p.title)}</h1>` +
    `<p class="blogDek">${esc(p.dek)}</p>` +
    `<div class="blogByline"><b>${esc(UI_EN.insByline)}</b><span aria-hidden="true">·</span><span>${esc(blogDateEn(p.date))}</span><span aria-hidden="true">·</span><span>${esc(UI_EN.insMinRead.replace('{n}', p.readMins))}</span></div>` +
    storyArtS(p.slug, 'insArt insHeroArt', p.title) +
    blogActionsS() + blogTocS(p.sections) +
    p.sections.map((sec, i) => `<h2 id="story-sec-${i}">${esc(sec.h)}</h2>` + sec.p.split('\n\n').map((par, j) => `<p${i === 0 && j === 0 ? ' class="blogLead"' : ''}>${esc(par)}</p>`).join('') + (i === 1 ? `<blockquote class="blogPull">${esc(p.takeaway)}</blockquote>` : '')).join('') +
    `<div class="insTake"><h2>${esc(UI_EN.insTakeaway)}</h2><p>${esc(p.takeaway)}</p></div>` +
    `<h2>${esc(UI_EN.insRelatedTools)}</h2><div class="grid">${toolCards}</div>` +
    `<h2>${esc(UI_EN.insSources)}</h2><ul class="blogSources">${p.sources.map(x => `<li><a href="${esc(x.url)}" rel="noopener" target="_blank">${esc(x.label)}</a></li>`).join('')}</ul>` +
    `<h2>${esc(UI_EN.insMore)}</h2><div class="insGrid">${more}</div>` +
    blogAuthorS() + blogNewsS() + moreGuidesS(p.slug) +
    `<div class="blogEditorial" style="margin-top:28px">${esc(UI_EN.insEditorial)}</div></article>`;
  const prefill = (out) => out.replace('<div id="insightsPost"></div>', `<div id="insightsPost">${article}</div>`);
  const html = transformPage(src, {
    rel: '../../', title: `${p.title} — ${UI_EN.insTitle}`, meta: p.dek.slice(0, 155),
    canonicalPath: `/insights/${p.slug}/`, jsonLd, pageSlug: `insights/${p.slug}`, prefill,
  });
  fs.mkdirSync(path.join(OUT, 'insights', p.slug), { recursive: true });
  fs.writeFileSync(path.join(OUT, 'insights', p.slug, 'index.html'), html);
  pages.push({ path: `/insights/${p.slug}/`, file: `insights/${p.slug}/index.html`, lastmod: p.date });
}

// ---------- info pages ----------
const INFO = [
  { slug: 'about', lastmod: '2026-12-19', title: 'About — Miroriva', meta: 'About Miroriva — free online tools, AI & verification that run in your browser. No signup, no upload, files stay on your device.' },
  { slug: 'contact', title: 'Contact — Miroriva', meta: 'Contact Miroriva — a question, a tool that failed, or a tool you wish existed? Email us; your files stay on your device.' },
  { slug: 'privacy', lastmod: '2026-12-26', title: 'Privacy Policy — Miroriva', meta: 'Miroriva Privacy Policy — your files are processed in your browser and never uploaded. No accounts, no signup, no tracking.' },
  { slug: 'terms', lastmod: '2026-11-29', title: 'Terms of Service — Miroriva', meta: 'Miroriva Terms of Service — free tools provided as-is, files processed on your device, use only files you have the right to use.' },
  { slug: 'verify-report', title: 'Verify this report — Miroriva', meta: 'Verify a Miroriva report: scan the QR code, paste the report text, and check the checksum on your device. Nothing is uploaded.' },
  { slug: 'disclaimer', title: 'Disclaimer — Miroriva', meta: 'Miroriva Disclaimer — results are provided as-is, calculator results are estimates, not financial, legal or medical advice.' },
];
for (const info of INFO) {
  const jsonLd = JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebPage', name: info.title, description: info.meta, inLanguage: 'en' });
  const html = transformPage(src, {
    rel: '../', title: info.title, meta: info.meta, canonicalPath: `/${info.slug}/`,
    jsonLd, pageSlug: info.slug,
  });
  fs.mkdirSync(path.join(OUT, info.slug), { recursive: true });
  fs.writeFileSync(path.join(OUT, info.slug, 'index.html'), html);
  pages.push({ path: `/${info.slug}/`, file: `${info.slug}/index.html`, lastmod: info.lastmod });
}

// ---------- 404 page (2 Dec 2026) ----------
// GitHub Pages serves 404.html for ANY missing URL, at any path depth, so
// every link and asset on this page is ABSOLUTE (from BASE) — relative links
// would break when the missing URL is nested. It is a static page on purpose:
// no app.js, no SPA shell — the header/footer markup is reused from the
// source, the language selector gets a 3-line redirect, and the search form
// sends the visitor home with ?q= (handled by the ?q= patch above).
// Not in the sitemap, noindex, no canonical.
{
  // Tester 11 Dec 2026: the 404 header carries the theme toggle too, but
  // this static page loads no app.js — inline the same pre-paint + toggle
  // code from the source so the button is not dead here either.
  const prePaint = src.match(/<script>\/\* Dark\/light switch \(11 Dec 2026\):[\s\S]*?<\/script>/);
  if (!prePaint) throw new Error('theme pre-paint script not found in source head');
  const themeJs = mainScript.slice(mainScript.indexOf('/* Dark/light switch (11 Dec 2026, Zain):')).trim();
  if (!themeJs.includes("btn.addEventListener('click'")) throw new Error('theme toggle code not found at end of main script');
  const headerHtml = src.slice(src.indexOf('<header>'), src.indexOf('</header>') + '</header>'.length);
  const footerHtml = src.slice(src.indexOf('<footer>'), src.indexOf('</footer>') + '</footer>'.length);
  const absolutize = (html) => html.replace(/href="#\/([^"]*)"/g, (m, t) => {
    const clean = t.replace(/\/$/, '');
    return 'href="' + BASE + (clean ? '/' + clean + '/' : '/') + '"';
  });
  const notFound = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"/>
${prePaint[0]}
<meta name="robots" content="noindex"/>
<title>Page not found — Miroriva</title>
<meta name="description" content="This page does not exist on Miroriva. Go back to the homepage or search for the tool you need."/>
<meta property="og:title" content="Page not found — Miroriva"/>
<meta property="og:description" content="This page does not exist on Miroriva. Go back to the homepage or search for the tool you need."/>
<meta property="og:image" content="${BASE}/assets/og-image.png"/>
<link rel="icon" type="image/svg+xml" href="${BASE}/assets/favicon.svg"/>
<link rel="alternate icon" href="${BASE}/assets/favicon.ico"/>
<link rel="stylesheet" href="${BASE}/assets/app.css"/>
</head>
<body>
<a class="skipLink" href="#main404">Skip to main content</a>
${absolutize(headerHtml)}
<main id="main404" tabindex="-1"><div class="wrap"><div class="hero" style="text-align:center;padding:56px 0 8px">
<p style="font-size:72px;line-height:1;font-weight:800;color:var(--blue);margin:0 0 8px">404</p>
<h1 style="font-size:clamp(32px,5vw,44px);line-height:1.15;margin:0 auto 16px;letter-spacing:-.02em">Page not found</h1>
<p style="font-size:18px;color:var(--muted);max-width:640px;margin:0 auto 24px">The page you were looking for does not exist or was moved. Search for the tool you need, or go back to all tools.</p>
<form action="${BASE}/" method="get" style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:0 auto 16px;max-width:640px"><input type="search" name="q" placeholder="Search tools — try “100kb”, “passport”, “merge”…" aria-label="Search tools" style="flex:1;min-width:220px"/><button class="btn" type="submit">Search tools</button></form>
<p><a href="${BASE}/">← Back to all tools</a></p>
</div></div></main>
${absolutize(footerHtml)}
<script>document.getElementById('langSelect').addEventListener('change',function(e){location.href='${BASE}/?lang='+e.target.value;});</script>
<script>${themeJs}</script>
</body>
</html>
`;
  fs.writeFileSync(path.join(OUT, '404.html'), notFound);
}


// ---------- privacy proof page (19 Dec 2026, Domain-Day) ----------
// Static page like 404: explains on-device processing honestly (inputs/files
// never leave device; page assets/fonts/analytics are network requests) and
// runs a live network test listing every resource this page loaded, by origin.
{
  const prePaint = src.match(/<script>\/\* Dark\/light switch \(11 Dec 2026\):[\s\S]*?<\/script>/);
  const themeJs = mainScript.slice(mainScript.indexOf('/* Dark/light switch (11 Dec 2026, Zain):')).trim();
  const headerHtml = src.slice(src.indexOf('<header>'), src.indexOf('</header>') + '</header>'.length);
  const footerHtml = src.slice(src.indexOf('<footer>'), src.indexOf('</footer>') + '</footer>'.length);
  const absolutize = (html) => html.replace(/href="#\/([^"]*)"/g, (m, t) => {
    const clean = t.replace(/\/$/, '');
    return 'href="' + BASE + (clean ? '/' + clean + '/' : '/') + '"';
  }).replace('data-i18n="verifyNav">Verify a report</a> · <a href="' + BASE + '/help/"',
    'data-i18n="verifyNav">Verify a report</a> · <a href="' + BASE + '/privacy-proof/">Privacy proof</a> · <a href="' + BASE + '/help/"');
  const meta = 'Miroriva privacy proof: tools run in your browser and your files and inputs never leave your device. Run the live network test and see every request this page made.';
  const jsonLd = JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebPage', name: 'Privacy proof — Miroriva', description: meta, inLanguage: 'en', url: BASE + '/privacy-proof/' });
  const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"/>
${prePaint[0]}
<title>Privacy proof — Miroriva</title>
<meta name="description" content="${meta}"/>
<link rel="canonical" href="${BASE}/privacy-proof/"/>
<meta property="og:title" content="Privacy proof — Miroriva"/>
<meta property="og:description" content="${meta}"/>
<meta property="og:image" content="${BASE}/assets/og-image.png"/>
<link rel="icon" type="image/svg+xml" href="${BASE}/assets/favicon.svg"/>
<link rel="alternate icon" href="${BASE}/assets/favicon.ico"/>
<link rel="preload" href="${BASE}/assets/app.css" as="style"/>
<link rel="stylesheet" href="${BASE}/assets/app.css"/>
<script type="application/ld+json">${jsonLd}</script>
</head>
<body>
<a class="skipLink" href="#mainProof">Skip to main content</a>
${absolutize(headerHtml)}
<main id="mainProof" tabindex="-1"><div class="wrap"><section class="block prose" style="max-width:820px;margin:0 auto">
<h1>Privacy proof</h1>
<p><strong>Your files and inputs never leave your device.</strong> Miroriva tools run in your browser: when you compress a PDF, check a report value or test your keyboard, the work happens on your phone or computer, not on our server. There is no upload step to switch off — the file is never sent.</p>
<h2>What does travel over the network, honestly</h2>
<ul>
<li>The page itself: HTML, CSS, JavaScript and images from miroriva.com, so the tool can load.</li>
<li>A font from Google Fonts, and on some tools a code library from a public CDN, loaded only when that tool needs it.</li>
<li>Anonymous visit counting by Cloudflare, so we know which tools people use. It does not receive your files or inputs.</li>
<li>When ads arrive later, ad requests will travel too — your files and inputs still will not. We will never claim "no tracking" while ads or analytics exist.</li>
</ul>
<h2>Live network test</h2>
<p>This test lists every network request <em>this page</em> made since it loaded, straight from your browser. Nothing here is typed or uploaded by you, and the list is built on your device.</p>
<p><button type="button" class="btn" id="netTestBtn">Run network test</button></p>
<div id="netTestOut" aria-live="polite"></div>
<h2>Check any tool yourself</h2>
<ol>
<li>Open a tool and let it load fully.</li>
<li>Turn on airplane mode, or disconnect Wi-Fi.</li>
<li>Use the tool with a real file. If it still works offline, your file was never uploaded.</li>
</ol>
<p>Some tools need the network by nature — for example checking a live price or a DNS record — and those pages say so. Everything else works on your device. Read the full <a href="${BASE}/privacy/">Privacy Policy</a>.</p>
</section></div></main>
${absolutize(footerHtml)}
<script>
document.getElementById('langSelect').addEventListener('change',function(e){location.href='${BASE}/?lang='+e.target.value;});
document.getElementById('netTestBtn').addEventListener('click',function(){
  var out=document.getElementById('netTestOut');
  var entries=(performance.getEntriesByType?performance.getEntriesByType('resource'):[])||[];
  var byOrigin={};
  entries.forEach(function(en){try{var o=new URL(en.name).origin;byOrigin[o]=(byOrigin[o]||0)+1;}catch(e){}});
  var origins=Object.keys(byOrigin).sort();
  var html='<p><strong>'+entries.length+' requests</strong> from '+origins.length+' origin(s) since this page loaded:</p><ul>';
  origins.forEach(function(o){html+='<li>'+o.replace(/</g,'&lt;')+' — '+byOrigin[o]+' request(s)</li>';});
  html+='</ul><p>None of these carried a file or input from you — this page has no upload. The same is true on tool pages: files are read by your browser, on your device.</p>';
  out.innerHTML=html;
});
</script>
<script>${themeJs}</script>
</body>
</html>
`;
  fs.mkdirSync(path.join(OUT, 'privacy-proof'), { recursive: true });
  fs.writeFileSync(path.join(OUT, 'privacy-proof', 'index.html'), page);
  pages.push({ path: '/privacy-proof/', file: 'privacy-proof/index.html', lastmod: '2026-12-19' });
}


// ---------- visitor pages: help / accessibility / request / what's new (20 Dec 2026) ----------
// Static pages like privacy-proof. English-first with translation backlog
// queued honestly (same as privacy-proof). Request/feedback use mailto:
// the visitor's own email app sends it — never claim auto-send.
{
  const prePaint = src.match(/<script>\/\* Dark\/light switch \(11 Dec 2026\):[\s\S]*?<\/script>/);
  const themeJs = mainScript.slice(mainScript.indexOf('/* Dark/light switch (11 Dec 2026, Zain):')).trim();
  const headerHtml = src.slice(src.indexOf('<header>'), src.indexOf('</header>') + '</header>'.length);
  const footerHtml = src.slice(src.indexOf('<footer>'), src.indexOf('</footer>') + '</footer>'.length);
  const absolutize = (html) => html.replace(/href="#\/([^"]*)"/g, (m, t) => {
    const clean = t.replace(/\/$/, '');
    return 'href="' + BASE + (clean ? '/' + clean + '/' : '/') + '"';
  }).replace('data-i18n="verifyNav">Verify a report</a> · <a href="' + BASE + '/help/"',
    'data-i18n="verifyNav">Verify a report</a> · <a href="' + BASE + '/privacy-proof/">Privacy proof</a> · <a href="' + BASE + '/help/"');
  const VISITOR_PAGES = [
    { slug:'help', title:'Help centre', meta:'Miroriva help: how tools work on your device, upload, copy, share, print, PDF reports, languages, dark mode and reporting a problem.',
      body:`<h1>Help centre</h1>
<p>Most Miroriva tools work the same way: open the tool, enter or upload, see the result instantly. Your files and inputs never leave your device — read the <a href="${BASE}/privacy-proof/">privacy proof</a>.</p>
<h2>Common questions</h2>
<h3>A button did nothing. What now?</h3><p>Check the result area for a message explaining what is missing, then try again. If it still fails, use <strong>Report a bug</strong> on that tool page — it already knows which tool you were using, and opens your email app with the details filled in. Nothing is sent until you press send in your email app.</p>
<h3>How do I upload a file?</h3><p>Drag and drop the file onto the tool, paste it, or tap the big Upload button. The file is read by your browser on your device; it is not uploaded to a server.</p>
<h3>How do I save or share a result?</h3><p>Use Copy, Share, Print or Download PDF beside the result. PDF reports carry a report ID and checksum; anyone can check them on the <a href="${BASE}/verify-report/">Verify a report</a> page.</p>
<h3>Language and dark mode</h3><p>Use the language selector and the moon/sun switch in the header. Your choices are remembered on this device only.</p>
<h3>Still stuck?</h3><p>Email <a href="mailto:support@miroriva.com">support@miroriva.com</a> or <a href="${BASE}/request-a-tool/">request a tool</a>.</p>` },
    { slug:'accessibility', title:'Accessibility', meta:'Miroriva accessibility statement: keyboard use, labels, contrast, dark mode, reduced motion, and how to report an accessibility problem.',
      body:`<h1>Accessibility</h1>
<p>We want every Miroriva tool to work with touch, mouse and keyboard, on phones, tablets, computers and large screens.</p>
<h2>What we do</h2>
<ul><li>Every page has a skip link to the main content and labelled controls.</li>
<li>Status is shown with words and signs, never colour alone — for example Low/Normal/High in medical reports.</li>
<li>Dark and light themes with strong contrast; the switch is in the header on every page.</li>
<li>Tools communicate every state in plain words, including errors and what to do next.</li>
<li>Layouts adapt from small phones to TV-size screens, with large tap targets.</li></ul>
<h2>Honest limits</h2>
<p>We are a small team and have not yet had an independent accessibility audit. Some hardware tests need the physical device, and a screen reader may describe visual test boards less well than we want. If something blocks you, that is a bug we want to fix.</p>
<h2>Report a problem</h2>
<p>Email <a href="mailto:support@miroriva.com?subject=Accessibility%20problem">support@miroriva.com</a> with the tool name and what happened, or use Report a bug on the tool page.</p>` },
    { slug:'request-a-tool', title:'Request a tool', meta:'Request a free online tool from Miroriva. Tell us the job you need done; requests are read and ranked by usefulness.',
      body:`<h1>Request a tool</h1>
<p>Tell us the job you need done. We read every request and rank new tools by how useful they are to many people. We cannot promise every request, and we never build tools that ask for passwords, seed phrases or private keys.</p>
<p><label>Tool you want<br/><input id="reqName" type="text" placeholder="e.g. split a PDF by page size" style="width:100%"/></label></p>
<p><label>What would you use it for?<br/><textarea id="reqWhy" rows="4" style="width:100%" placeholder="The job, how often, phone or computer…"></textarea></label></p>
<p><button type="button" class="btn" id="reqSend">Open my email app to send</button></p>
<p>This opens your own email app with the request filled in — nothing is sent until you press send there. Prefer direct email? <a href="mailto:support@miroriva.com?subject=Tool%20request">support@miroriva.com</a></p>
<script>document.getElementById('reqSend').addEventListener('click',function(){var n=document.getElementById('reqName').value.trim(),w=document.getElementById('reqWhy').value.trim();location.href='mailto:support@miroriva.com?subject='+encodeURIComponent('Tool request: '+(n||'new tool'))+'&body='+encodeURIComponent('Tool I want: '+n+'\\n\\nWhat I would use it for:\\n'+w);});</script>` },
    { slug:'whats-new', title:"What's new", meta:'What is new on Miroriva: recent tools, guides, privacy and quality improvements, dated honestly.',
      body:`<h1>What's new</h1>
<h2>20 December 2026</h2><ul><li>Professional email live: support@, privacy@ and security@miroriva.com.</li><li>Help centre, accessibility statement, request-a-tool and this page.</li><li>Try-an-example pilot on text tools, and per-tool feedback button.</li></ul>
<h2>19 December 2026</h2><ul><li>Miroriva live at miroriva.com with a redesigned homepage.</li><li>Privacy proof page with a live network test.</li><li>Guides and Miroriva Insights launched.</li><li>Calculator downloads became branded PDF reports.</li></ul>
<p>New tools are added in quality order. Search the <a href="${BASE}/">homepage</a> or browse <a href="${BASE}/categories/">categories</a>.</p>` },
  ];
  for (const vp of VISITOR_PAGES) {
    const jsonLd = JSON.stringify({ '@context':'https://schema.org','@type':'WebPage', name: vp.title+' — Miroriva', description: vp.meta, inLanguage:'en', url: BASE+'/'+vp.slug+'/' });
    const page = `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8"/>\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"/>\n${prePaint[0]}\n<title>${vp.title} — Miroriva</title>\n<meta name="description" content="${vp.meta}"/>\n<link rel="canonical" href="${BASE}/${vp.slug}/"/>\n<meta property="og:title" content="${vp.title} — Miroriva"/>\n<meta property="og:description" content="${vp.meta}"/>\n<meta property="og:image" content="${BASE}/assets/og-image.png"/>\n<link rel="icon" type="image/svg+xml" href="${BASE}/assets/favicon.svg"/>\n<link rel="stylesheet" href="${BASE}/assets/app.css"/>\n<script type="application/ld+json">${jsonLd}</script>\n</head>\n<body>\n<a class="skipLink" href="#mainPage">Skip to main content</a>\n${absolutize(headerHtml)}\n<main id="mainPage" tabindex="-1"><div class="wrap"><section class="block prose" style="max-width:820px;margin:0 auto">\n${vp.body}\n</section></div></main>\n${absolutize(footerHtml)}\n<script>document.getElementById('langSelect').addEventListener('change',function(e){location.href='${BASE}/?lang='+e.target.value;});</script>\n<script>${themeJs}</script>\n</body>\n</html>\n`;
    fs.mkdirSync(path.join(OUT, vp.slug), { recursive:true });
    fs.writeFileSync(path.join(OUT, vp.slug, 'index.html'), page);
    pages.push({ path:'/'+vp.slug+'/', file: vp.slug+'/index.html', lastmod:'2026-12-20' });
  }
}

// ---------- llms.txt + security.txt + Dependabot (19 Dec 2026) ----------
{
  const toolLines = VISIBLE.map(t => `- [${t.title}](${BASE}/${t.slug}/)`).join('\n');
  const llms = `# Miroriva\n\n> Free online tools, AI & verification. ${VISIBLE.length} tools that run in your browser - no signup, and your files and inputs never leave your device.\n\n## Key pages\n- [Homepage](${BASE}/)\n- [Categories](${BASE}/categories/)\n- [Guides](${BASE}/blog/)\n- [Miroriva Insights](${BASE}/insights/)\n- [Privacy proof](${BASE}/privacy-proof/)\n- [Privacy Policy](${BASE}/privacy/)\n- [About](${BASE}/about/)\n- [Sitemap](${BASE}/sitemap.xml)\n\n## Tools\n${toolLines}\n`;
  fs.writeFileSync(path.join(OUT, 'llms.txt'), llms);
  const security = `Contact: mailto:security@miroriva.com\nExpires: 2027-12-19T00:00:00.000Z\nPreferred-Languages: en\nCanonical: ${BASE}/.well-known/security.txt\nPolicy: ${BASE}/privacy/\n`;
  fs.mkdirSync(path.join(OUT, '.well-known'), { recursive: true });
  fs.writeFileSync(path.join(OUT, '.well-known', 'security.txt'), security);
  fs.writeFileSync(path.join(OUT, 'security.txt'), security);
  fs.mkdirSync(path.join(OUT, '.github'), { recursive: true });
  fs.writeFileSync(path.join(OUT, '.github', 'dependabot.yml'),
    'version: 2\nupdates:\n  - package-ecosystem: "github-actions"\n    directory: "/"\n    schedule:\n      interval: "weekly"\n');
}

// ---------- sitemap + robots ----------
// Honest lastmod (19 Dec 2026, trust core): only a real per-page date
// (registry updated / guide date / info-page date) is emitted; pages
// without a known genuine-change date omit <lastmod> entirely instead
// of stamping every URL with the build date.
for (const p of pages) {
  if (p.lastmod !== undefined && (!/^\d{4}-\d{2}-\d{2}$/.test(p.lastmod) || p.lastmod > TODAY))
    throw new Error('sitemap lastmod must be a real past ISO date for ' + p.path + ', got ' + p.lastmod);
}
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  pages.map(p => `  <url><loc>${esc(BASE + p.path)}</loc>${p.lastmod ? `<lastmod>${p.lastmod}</lastmod>` : ''}<changefreq>weekly</changefreq><priority>${p.path === '/' ? '1.0' : '0.8'}</priority></url>`).join('\n') +
  `\n</urlset>\n`;
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), sitemap);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${BASE}/sitemap.xml\n`);

// ---------- Cloudflare Workers static-assets deploy files ----------
// Canonical copies live in domain-day/; copied into output root every build
// so the GitHub repo root deploys as-is on Cloudflare (assets.directory ".").
// GitHub Pages ignores _headers/_redirects/wrangler.jsonc/.assetsignore.
for (const f of ['wrangler.jsonc', '_headers', '_redirects', '.assetsignore', 'fa3ffae13b8ca9416c49736fb104f140.txt', 'yandex_304a8d1a3c25caab.html']) { // + IndexNow key file (cutover 19 Dec) + Yandex Webmaster verification (26 Dec, gated batch)
  fs.copyFileSync(path.join(__dirname, 'domain-day', f), path.join(OUT, f));
}

console.log(JSON.stringify({
  tools: REGISTRY.length, pages: pages.length,
  toolSlugs: slugs,
  jsBytes: js.length, cssBytes: css.length,
  stageB: { coreRaw: stageB.stats.coreRaw, coreGzip: stageB.stats.coreGzip,
    toolFileCount: Object.keys(stageB.stats.toolFiles).length,
    toolFilesRawTotal: Object.values(stageB.stats.toolFiles).reduce((a, f) => a + f.raw, 0) },
  stageA: { coreRaw: stageA.stats.coreRaw, coreGzip: stageA.stats.coreGzip,
    beforeRaw: stageA.stats.beforeRaw, beforeGzip: stageA.stats.beforeGzip,
    langFiles: stageA.stats.lang, parityCounts: stageA.stats.parity },
  outDir: OUT, baseUrl: BASE,
}, null, 2));
