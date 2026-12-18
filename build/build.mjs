// Standalone-pages generator for ToolForgeHub.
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
const BASE = CONFIG.baseUrl.replace(/\/+$/, ''); // e.g. https://xain1818.github.io/khansaab
const TODAY = '2026-12-18';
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

if (REGISTRY.length !== 131) throw new Error('expected 131 registry entries, got ' + REGISTRY.length);
const slugs = REGISTRY.map(t => t.slug);
if (new Set(slugs).size !== slugs.length) throw new Error('duplicate slugs in registry');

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
    '  try{if(window.tfhToast)tfhToast(T(\'langLoading\'),4000);}catch(e){}',
    '  ensureLangPack(lang).then(function(ok){',
    '    if(req!==TFH_LANG_REQ)return;',
    '    if(sel){sel.disabled=false;sel.removeAttribute(\'aria-busy\');}',
    '    if(!ok){if(sel)sel.value=CUR_LANG;try{if(window.tfhToast)tfhToast(T(\'langLoadFailed\'),6000);}catch(e){}return;}',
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
    langFiles[l] =
      '/* ToolForgeHub language file: ' + l + ' — generated by build.mjs (Stage A,\n' +
      '   13 Dec 2026) from the artifact source. Loaded only when this language\n' +
      '   is chosen. Do not edit by hand; edit the source packs and rebuild. */\n' +
      langChunks[l].join('\n') + '\n' +
      'if(UI_PACKS[' + JSON.stringify(l) + ']){var __tfhOrigUi=UI_PACKS[' + JSON.stringify(l) + '];UI_PACKS[' + JSON.stringify(l) +
      ']=function(){var o=__tfhOrigUi();o.langLoading=' + JSON.stringify(loading) + ';o.langLoadFailed=' + JSON.stringify(failed) +
      ';o.toolLoading=' + JSON.stringify(tLoading) + ';o.toolLoadFailed=' + JSON.stringify(tFailed) +
      ';o.toolRetry=' + JSON.stringify(tRetry) + ';o.shareBlocked=' + JSON.stringify(sBlocked) +
      ';o.copyManual=' + JSON.stringify(cManual) + ';o.skipToMain=' + JSON.stringify(skipLbl) + ';return o;};}\n' +
      'if(window.__tfhMaterialiseLang)window.__tfhMaterialiseLang(' + JSON.stringify(l) + ');\n' +
      'window.__TFH_LANG_FILE=' + JSON.stringify(l) + ';\n';
    acorn.parse(langFiles[l], { ecmaVersion: 2022 }); // must parse standalone
  }

  // ---- parity proof: original packs vs generated files, deep-compared ----
  const stmtByVar = (n) => stmtText(stmts[findVar(n)]);
  const fnText = (n) => stmtText(stmts.find(st => st.type === 'FunctionDeclaration' && st.id.name === n));
  const uiEnText = stmtByVar('UI_EN').replace('var UI_EN={', UI_EN_INJECT);
  const capture = (lang) => '(function(lang){var seo={};Object.keys(SEO_I18N).forEach(function(id){if(SEO_I18N[id]&&SEO_I18N[id][lang])seo[id]=SEO_I18N[id][lang];});' +
    'var ui=Object.assign({},UI_STRINGS[lang]);delete ui.langLoading;delete ui.langLoadFailed;delete ui.toolLoading;delete ui.toolLoadFailed;delete ui.toolRetry;delete ui.shareBlocked;delete ui.copyManual;delete ui.skipToMain;' +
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
    toolFiles[t.slug] =
      '/* ToolForgeHub tool module: ' + t.slug + ' — generated by build.mjs (Stage B,\n' +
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
    '      try{if(window.tfhToast)tfhToast(T(\'toolLoadFailed\'),6000);}catch(e){}',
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
if (!js.includes("$('search').addEventListener('input',applyFilters);")) throw new Error('search listener not found — source changed');
js = js.replace("$('search').addEventListener('input',applyFilters);",
  "$('search').addEventListener('input',applyFilters);" + qPatch);
const routePatch = `function routeFromPath(){try{var p=location.pathname.replace(/\\/index\\.html$/,'').replace(/\\/+$/,'');var seg=p.split('/').filter(Boolean).pop()||'';if(!seg)return '';if(TOOL_REGISTRY.some(function(t){return t.slug===seg}))return seg;if(['about','contact','privacy','terms','disclaimer','verify-report','categories'].indexOf(seg)>=0)return seg;if(typeof CAT_HUBS!=='undefined'&&CAT_HUBS.some(function(h){return h.slug===seg}))return seg;return '';}catch(e){return '';}}
window.__goTool=function(slug){var depth=0;try{if(window.__PAGE_SLUG)depth=1;else{var p=location.pathname.replace(/\\/index\\.html$/,'').replace(/\\/+$/,'');var seg=p.split('/').filter(Boolean).pop()||'';if(['about','contact','privacy','terms','disclaimer','verify-report','categories'].indexOf(seg)>=0)depth=1;else if(typeof CAT_HUBS!=='undefined'&&CAT_HUBS.some(function(h){return h.slug===seg}))depth=1;else if(TOOL_REGISTRY.some(function(t){return t.slug===seg}))depth=1;}}catch(e){}location.href=(depth?'../':'')+slug+'/';};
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
js = routePatch + js;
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
  out = out.replace(/<style>[\s\S]*?<\/style>/, `<link rel="stylesheet" href="${opts.rel}assets/app.css"/>`);
  // --- JS: inline main script -> boot script + shared script ---
  const boot = opts.pageSlug === null
    ? `<script>window.__PAGE_SLUG='';window.__TFH_BASE_URL=${JSON.stringify(BASE)};</script>`
    : `<script>window.__PAGE_SLUG='${opts.pageSlug}';window.__TFH_BASE_URL=${JSON.stringify(BASE)};</script>`;
  const appScripts = APP_PARTS.map(p => `<script src="${opts.rel}assets/${p.name}"></script>`).join('\n');
  out = out.replace(/<script>\n\/\* =+[\s\S]*?<\/script>\n<\/body>/,
    `${boot}\n${appScripts}\n</body>`);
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
  const INFO_H1 = { about: 'About ToolForgeHub', contact: 'Contact', privacy: 'Privacy Policy', terms: 'Terms of Service', disclaimer: 'Disclaimer', 'verify-report': 'Verify this report' };
  for (const [slug, text] of Object.entries(INFO_H1)) {
    if (slug === opts.pageSlug) continue;
    out = out.replace(`<h1>${text}</h1>`, `<p class="infoH1">${text}</p>`);
    if (slug === 'verify-report') out = out.replace(`<h1 data-i18n="verifyTitle">${text}</h1>`, `<p class="infoH1" data-i18n="verifyTitle">${text}</p>`);
  }
  // Category hubs (17 Dec 2026): hub/categories H1s demoted unless own page.
  if (opts.pageSlug !== 'categories') out = out.replace('<h1 id="catsTitle">Browse categories</h1>', '<p id="catsTitle" class="infoH1">Browse categories</p>');
  const HUB_SLUGS = CAT_HUBS_S.map(h => h.slug);
  if (!HUB_SLUGS.includes(opts.pageSlug)) out = out.replace('<h1 id="hubTitle"></h1>', '<p id="hubTitle"></p>');
  const isToolPage = opts.pageSlug !== null && !INFO_H1[opts.pageSlug] && opts.pageSlug !== 'categories' && !HUB_SLUGS.includes(opts.pageSlug);
  if (!isToolPage) {
    out = out.replace('<h1 id="tTitle"></h1>', '<p id="tTitle"></p>');
  }
  // Skip-to-main (17 Dec 2026, QA TFH-A11Y-001): the shell carries one
  // skip link; point it at THIS page's visible view (route() re-points
  // it at runtime in the SPA) and make that view a focus target.
  const skipView = opts.pageSlug === null ? 'view-home'
    : opts.pageSlug === 'categories' ? 'view-categories'
    : HUB_SLUGS.includes(opts.pageSlug) ? 'view-category'
    : INFO_H1[opts.pageSlug] ? 'view-' + opts.pageSlug
    : 'view-tool';
  if (!out.includes('id="skipLink"')) throw new Error('skip link missing from shell — source changed');
  out = out.replace('id="skipLink" href="#view-home"', 'id="skipLink" href="#' + skipView + '"');
  out = out.replace('<main id="' + skipView + '"', '<main id="' + skipView + '" tabindex="-1"');
  return out;
}

function faqList(t) {
  const base = [UI_EN.faqFree, UI_EN.faqUpload, UI_EN.faqMobile];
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
  const list = ids ? ids.map(id => REGISTRY.find(x => x.id === id)).filter(Boolean)
    : REGISTRY.filter(x => x.id !== t.id).slice(0, 3);
  return list;
}
const TOOL_ICON_S = evalDeclarator('TOOL_ICON'); // 11 Dec 2026: unique icon per tool
const TOOL_COLOR_S = evalDeclarator('TOOL_COLOR'); // 11 Dec 2026: solid colour per tool
function iconDiv(t) {
  const svg = TOOL_ICON_S[t.id] || IC_MAP[CAT_ICON_S[t.cat]] || IC_MAP.text;
  const bg = TOOL_COLOR_S[t.id] ? ` style="--ic:${TOOL_COLOR_S[t.id]}"` : '';
  return `<div class="ic"${bg}>${svg}</div>`;
}
function cardStatic(rel, t) {
  return `<article class="card" style="position:relative"><button type="button" class="favStar" data-fav="${t.id}" aria-pressed="false" aria-label="Add to favourites" onclick="tfhToggleFav(event,'${t.id}')"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg></button><a href="${rel}${t.slug}/" style="display:block;color:inherit;text-decoration:none">${iconDiv(t)}<h3>${esc(t.title)}</h3><p>${esc(t.desc.split('.')[0])}.</p><span class="slug">/${t.slug}</span></a></article>`;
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
  const badge = t.partial ? `<span class="badge partial">${esc(UI_EN.badgePartial)}</span>`
    : t.isNew ? `<span class="badge new">${esc(UI_EN.badgeNew)}</span>`
    : `<span class="badge">${esc(UI_EN.badgeOk)}</span>`;
  return `<a class="card" href="${t.slug}/" style="color:inherit">${iconDiv(t)}<h3>${esc(t.title)}</h3><p>${esc(t.desc.split('.')[0])}.</p>${badge}<span class="slug">/${t.slug}</span></a>`;
}
function homeGridStatic() {
  let html = '';
  CAT_ORDER_S.forEach(function (c) {
    const items = REGISTRY.filter(function (x) { return x.cat === c; });
    if (!items.length) return;
    const hub = CAT_HUBS_S.find(h => h.subs.includes(c)); html += `<section class="catGroup"><h2 class="catH">${hub ? `<a href="${hub.slug}/">${esc(UI_EN[CAT_LABEL_S[c]])}</a>` : esc(UI_EN[CAT_LABEL_S[c]])} <span class="catN">${items.length}</span></h2><div class="grid">${items.map(homeCardStatic).join('')}</div></section>`;
  });
  const rest = REGISTRY.filter(function (x) { return CAT_ORDER_S.indexOf(x.cat) < 0; });
  if (rest.length) html += `<div class="grid">${rest.map(homeCardStatic).join('')}</div>`;
  return html;
}
function hubTileStatic(rel, hub) {
  const n = REGISTRY.filter(t => hub.subs.includes(t.cat)).length;
  const icon = IC_MAP[hub.icon] || '';
  return `<a class="hubTile" style="--hubAccent:${hub.accent}" href="${rel}${hub.slug}/"><span class="ic">${icon}</span><span><b>${esc(UI_EN[hub.nameKey])}</b><span>${n} free tools</span></span></a>`;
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
  const jsonLd = JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'ToolForgeHub', description: 'Every free online tool you need, in one place. Free online tools for everyday jobs — no signup, no upload, your files stay on your device.', inLanguage: 'en' });
  let html = transformPage(src, {
    rel: '', title: 'Every free online tool you need, in one place — ToolForgeHub',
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
    const n = REGISTRY.filter((t) => t.cat === c).length;
    const re = new RegExp(escRe(label) + ' \\(\\d+\\)', 'g');
    const hits = (html.match(re) || []).length;
    if (hits < 2) throw new Error('static category label should appear in inline filters AND More-filters popup for: ' + c + ' (found ' + hits + ')');
    html = html.replace(re, label + ' (' + n + ')');
  }
  fs.writeFileSync(path.join(OUT, 'index.html'), html);
  pages.push({ path: '/', file: 'index.html' });
}

// ---------- tool pages ----------
for (const t of REGISTRY) {
  const mod = MODULES[t.id] || {};
  const seo = SEO_CONTENT[t.id] || {};
  // 2 Dec 2026: "What to enter" guide lives in #tGuide, immediately below
  // the tool panel — NOT inside #tHowto (that section sits below the
  // "How to use" steps, so the guide rendered a viewport below the tool).
  const guide = (mod.guide || fileGuide(t));
  const howto = (seo.howto || mod.howto || '');
  const faqs = faqList(t);
  const rel = relatedTools(t);
  const title = `${t.title} — ToolForgeHub`;
  const meta = t.meta || t.desc.slice(0, 155);
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'WebPage', name: t.title,
    description: meta, inLanguage: 'en',
    mainEntity: faqs.map(f => ({ '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: f[1] } })),
  });
  const prefill = (out) => {
    out = out.replace('<h1 id="tTitle"></h1>', `<h1 id="tTitle">${esc(t.title)}</h1>`);
    out = out.replace('<p id="tDesc"></p>', `<p id="tDesc">${esc(t.desc)}</p>`);
    out = out.replace('<span class="slug" id="tSlugTop"></span>', `<span class="slug" id="tSlugTop">/${t.slug}</span>`);
    const hub = CAT_HUBS_S.find(h => h.subs.includes(t.cat));
    if (hub) out = out.replace('<span id="tCatCrumb"></span>', `<span id="tCatCrumb"><a href="../${hub.slug}/">${esc(UI_EN[hub.nameKey])}</a> · ${esc(UI_EN[CAT_LABEL_S[t.cat]])}</span>`);
    out = out.replace('<code id="tKeyword"></code>', `<code id="tKeyword">${esc(t.keyword)}</code>`);
    out = out.replace('<code id="tSlug"></code>', `<code id="tSlug">/${t.slug}</code>`);
    out = out.replace('<span class="badge" id="tBadge"></span>',
      `<span class="badge${t.partial ? ' partial' : ''}" id="tBadge">${t.partial ? 'Partial tool' : (t.isNew ? 'New' : 'Free tool')}</span>`);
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
  const html = transformPage(src, {
    rel: '../', title, meta, canonicalPath: `/${t.slug}/`, jsonLd, pageSlug: t.slug, prefill,
  });
  fs.mkdirSync(path.join(OUT, t.slug), { recursive: true });
  fs.writeFileSync(path.join(OUT, t.slug, 'index.html'), html);
  pages.push({ path: `/${t.slug}/`, file: `${t.slug}/index.html` });
}


// ---------- category hub pages (17 Dec 2026, Zain 16 Dec order) ----------
// Parent hubs are real indexable pages; homepage sub-category filters stay.
// Static prefill = crawlable English content; app.js re-renders localized.
for (const hub of CAT_HUBS_S) {
  const tools = REGISTRY.filter(t => hub.subs.includes(t.cat));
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
      `<div class="hubMeta" id="hubMeta">${hub.subs.map(c => `<span class="hubChip">${esc(UI_EN[CAT_LABEL_S[c]])} · ${tools.filter(t => t.cat === c).length}</span>`).join('')}<span class="hubChip">${tools.length} free tools</span></div>`);
    out = out.replace('<div class="hubIntro" id="hubIntro"></div>',
      `<div class="hubIntro" id="hubIntro">${hub.intro.map(p => `<p>${esc(p)}</p>`).join('')}</div>`);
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
    rel: '../', title: `${hub.title} — ToolForgeHub`, meta: hub.meta,
    canonicalPath: `/${hub.slug}/`, jsonLd, pageSlug: hub.slug, prefill,
  });
  fs.mkdirSync(path.join(OUT, hub.slug), { recursive: true });
  fs.writeFileSync(path.join(OUT, hub.slug, 'index.html'), html);
  pages.push({ path: `/${hub.slug}/`, file: `${hub.slug}/index.html` });
}
{
  const meta = 'Browse ToolForgeHub categories: free PDF, image, finance, health, hardware, medical, text and math tools online — no signup, files stay on your device.';
  const jsonLd = JSON.stringify({ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Browse categories', description: meta, inLanguage: 'en' });
  const prefill = (out) => out
    .replace('<div class="hubIntro" id="catsIntro"></div>', `<div class="hubIntro" id="catsIntro"><p>${REGISTRY.length} free tools in ${CAT_HUBS_S.length} categories, all running in your browser — no signup and no upload.</p></div>`)
    .replace('<div class="hubTiles" id="catsTiles"></div>', `<div class="hubTiles" id="catsTiles">${CAT_HUBS_S.map(h => hubTileStatic('../', h)).join('')}</div>`);
  const html = transformPage(src, {
    rel: '../', title: 'Browse Categories — ToolForgeHub', meta,
    canonicalPath: '/categories/', jsonLd, pageSlug: 'categories', prefill,
  });
  fs.mkdirSync(path.join(OUT, 'categories'), { recursive: true });
  fs.writeFileSync(path.join(OUT, 'categories', 'index.html'), html);
  pages.push({ path: '/categories/', file: 'categories/index.html' });
}

// ---------- info pages ----------
const INFO = [
  { slug: 'about', title: 'About — ToolForgeHub', meta: 'About ToolForgeHub — free PDF and image tools that run in your browser. No signup, no upload, files stay on your device.' },
  { slug: 'contact', title: 'Contact — ToolForgeHub', meta: 'Contact ToolForgeHub — a question, a tool that failed, or a tool you wish existed? Email us; your files stay on your device.' },
  { slug: 'privacy', title: 'Privacy Policy — ToolForgeHub', meta: 'ToolForgeHub Privacy Policy — your files are processed in your browser and never uploaded. No accounts, no signup, no tracking.' },
  { slug: 'terms', title: 'Terms of Service — ToolForgeHub', meta: 'ToolForgeHub Terms of Service — free tools provided as-is, files processed on your device, use only files you have the right to use.' },
  { slug: 'verify-report', title: 'Verify this report — ToolForgeHub', meta: 'Verify a ToolForgeHub report: scan the QR code, paste the report text, and check the checksum on your device. Nothing is uploaded.' },
  { slug: 'disclaimer', title: 'Disclaimer — ToolForgeHub', meta: 'ToolForgeHub Disclaimer — results are provided as-is, calculator results are estimates, not financial, legal or medical advice.' },
];
for (const info of INFO) {
  const jsonLd = JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebPage', name: info.title, description: info.meta, inLanguage: 'en' });
  const html = transformPage(src, {
    rel: '../', title: info.title, meta: info.meta, canonicalPath: `/${info.slug}/`,
    jsonLd, pageSlug: info.slug,
  });
  fs.mkdirSync(path.join(OUT, info.slug), { recursive: true });
  fs.writeFileSync(path.join(OUT, info.slug, 'index.html'), html);
  pages.push({ path: `/${info.slug}/`, file: `${info.slug}/index.html` });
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
<title>Page not found — ToolForgeHub</title>
<meta name="description" content="This page does not exist on ToolForgeHub. Go back to the homepage or search for the tool you need."/>
<meta property="og:title" content="Page not found — ToolForgeHub"/>
<meta property="og:description" content="This page does not exist on ToolForgeHub. Go back to the homepage or search for the tool you need."/>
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

// ---------- sitemap + robots ----------
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  pages.map(p => `  <url><loc>${esc(BASE + p.path)}</loc><lastmod>${TODAY}</lastmod><changefreq>weekly</changefreq><priority>${p.path === '/' ? '1.0' : '0.8'}</priority></url>`).join('\n') +
  `\n</urlset>\n`;
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), sitemap);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${BASE}/sitemap.xml\n`);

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
