// Catalogues: voices, dialects, visual styles, text modes.

export const STUDIO_VOICES = [
  { id: 'Achird',      ar: 'أتشيرد',    desc: 'ودود ودافئ — الصوت اللي وافقت عليه', star: true },
  { id: 'Sulafat',     ar: 'سولافات',   desc: 'دافئ وهادي — مناسب للصلاة والخاتمة' },
  { id: 'Kore',        ar: 'كوري',      desc: 'رصين وواثق — شرح وتعليم' },
  { id: 'Charon',      ar: 'شارون',     desc: 'معلوماتي عميق — وثائقي' },
  { id: 'Puck',        ar: 'بَك',       desc: 'حيوي وسريع — هوك قوي' },
  { id: 'Fenrir',      ar: 'فنرير',     desc: 'متحمس — قصص مشوقة' },
  { id: 'Aoede',       ar: 'أويد',      desc: 'خفيف وهادئ — تأملات' },
  { id: 'Leda',        ar: 'ليدا',      desc: 'شبابي — مناسب للجمهور الصغير' },
  { id: 'Callirrhoe',  ar: 'كاليرهو',   desc: 'مرتاح وسلس — سرد هادي' },
  { id: 'Autonoe',     ar: 'أوتونو',    desc: 'مشرق وواضح' },
  { id: 'Enceladus',   ar: 'إنسيلادوس', desc: 'نفس هامس — مشاهد هادئة' },
  { id: 'Iapetus',     ar: 'إيابيتوس',  desc: 'نطق واضح جدًا — تعليم' },
  { id: 'Umbriel',     ar: 'أومبريل',   desc: 'مرتاح — حكاوي' },
  { id: 'Algieba',     ar: 'ألجيبا',    desc: 'ناعم — إلقاء هادي' },
  { id: 'Despina',     ar: 'ديسبينا',   desc: 'ناعم وسلس' },
  { id: 'Erinome',     ar: 'إرينومي',   desc: 'واضح ومباشر' },
  { id: 'Algenib',     ar: 'ألجنيب',    desc: 'صوت خشن قوي — دراما' },
  { id: 'Rasalgethi',  ar: 'رأس الجاثي',desc: 'معلوماتي' },
  { id: 'Laomedeia',   ar: 'لاوميديا',  desc: 'متحمس ومشرق' },
  { id: 'Achernar',    ar: 'أخرنار',    desc: 'ناعم جدًا' },
  { id: 'Alnilam',     ar: 'النظام',    desc: 'رصين وقوي' },
  { id: 'Schedar',     ar: 'شيدار',     desc: 'متوازن ثابت' },
  { id: 'Gacrux',      ar: 'غاكروكس',   desc: 'ناضج — حكمة' },
  { id: 'Pulcherrima', ar: 'بولكيريما', desc: 'جسور ومباشر' },
  { id: 'Zubenelgenubi',ar:'زوبين الجِنُبي', desc: 'عفوي — كلام طبيعي' },
  { id: 'Vindemiatrix',ar: 'فينديمياتريكس', desc: 'لطيف ورقيق' },
  { id: 'Sadachbia',   ar: 'ساداكبيا',  desc: 'حيوي' },
  { id: 'Sadaltager',  ar: 'سادالتاجر', desc: 'واسع المعرفة' },
  { id: 'Zephyr',      ar: 'زفير',      desc: 'مشرق' },
  { id: 'Orus',        ar: 'أوروس',     desc: 'رصين' },
];

// Dialect groups used to label voices and to steer the script language.
export const DIALECTS = [
  { id: 'eg',  ar: 'مصري',   prompt: 'العامية المصرية (زي كلام الناس في القاهرة، بلهجة مصرية طبيعية)' },
  { id: 'gulf',ar: 'خليجي',  prompt: 'اللهجة الخليجية' },
  { id: 'sa',  ar: 'سعودي',  prompt: 'اللهجة السعودية' },
  { id: 'ae',  ar: 'إماراتي',prompt: 'اللهجة الإماراتية' },
  { id: 'kw',  ar: 'كويتي',  prompt: 'اللهجة الكويتية' },
  { id: 'qa',  ar: 'قطري',   prompt: 'اللهجة القطرية' },
  { id: 'bh',  ar: 'بحريني', prompt: 'اللهجة البحرينية' },
  { id: 'om',  ar: 'عماني',  prompt: 'اللهجة العمانية' },
  { id: 'ye',  ar: 'يمني',   prompt: 'اللهجة اليمنية' },
  { id: 'iq',  ar: 'عراقي',  prompt: 'اللهجة العراقية' },
  { id: 'lb',  ar: 'لبناني', prompt: 'اللهجة اللبنانية' },
  { id: 'sy',  ar: 'سوري',   prompt: 'اللهجة السورية' },
  { id: 'jo',  ar: 'أردني',  prompt: 'اللهجة الأردنية' },
  { id: 'ps',  ar: 'فلسطيني',prompt: 'اللهجة الفلسطينية' },
  { id: 'ma',  ar: 'مغربي',  prompt: 'اللهجة المغربية' },
  { id: 'dz',  ar: 'جزائري', prompt: 'اللهجة الجزائرية' },
  { id: 'tn',  ar: 'تونسي',  prompt: 'اللهجة التونسية' },
  { id: 'ly',  ar: 'ليبي',   prompt: 'اللهجة الليبية' },
  { id: 'sd',  ar: 'سوداني', prompt: 'اللهجة السودانية' },
  { id: 'msa', ar: 'فصحى',   prompt: 'العربية الفصحى المبسطة' },
];

const ACCENT_HINTS = [
  [/\b(egypt|masri|masry|cairo|مصر)/i, 'eg'],
  [/\b(saudi|riyadh|jeddah|حجاز|نجد|سعود)/i, 'sa'],
  [/\b(emirat|dubai|abu.?dhabi|إمارات)/i, 'ae'],
  [/\b(kuwait|كويت)/i, 'kw'],
  [/\b(qatar|قطر)/i, 'qa'],
  [/\b(bahrain|بحرين)/i, 'bh'],
  [/\b(oman|عمان)/i, 'om'],
  [/\b(yemen|يمن)/i, 'ye'],
  [/\b(iraq|baghdad|عراق)/i, 'iq'],
  [/\b(leban|beirut|لبنان)/i, 'lb'],
  [/\b(syri|damasc|شام|سوري)/i, 'sy'],
  [/\b(jordan|amman|أردن)/i, 'jo'],
  [/\b(palestin|فلسطين)/i, 'ps'],
  [/\b(morocc|casablanc|مغرب)/i, 'ma'],
  [/\b(algeri|جزائر)/i, 'dz'],
  [/\b(tunisi|تونس)/i, 'tn'],
  [/\b(libya|ليبيا)/i, 'ly'],
  [/\b(sudan|سودان)/i, 'sd'],
  [/\b(gulf|khaleej|خليج)/i, 'gulf'],
];

export function dialectOf(accentText) {
  const s = String(accentText || '');
  for (const [re, id] of ACCENT_HINTS) if (re.test(s)) return id;
  return 'msa';
}

export const VISUAL_STYLES = [
  {
    id: 'cinematic',
    name: 'سينمائي واقعي',
    desc: 'صور واقعية بإضاءة درامية، مونتاج هادي بزوم بطيء.',
    tokens: 'photorealistic cinematic still, 35mm lens, shallow depth of field, dramatic directional light, natural textures, muted warm palette, film grain, no text',
    look: { transition: 'fade', textAnim: 'rise', kenBurns: 0.10, grade: 'warm', cross: 'gold', cut: 'slow' },
  },
  {
    id: 'flat',
    name: 'كارتون مسطح',
    desc: 'رسم مسطح بألوان قوية وحركة مرحة — مناسب للحكايات.',
    tokens: 'flat 2D vector illustration, bold clean outlines, solid colours, simple shapes, friendly cartoon style, no text',
    look: { transition: 'slide', textAnim: 'pop', kenBurns: 0.05, grade: 'vivid', cross: 'white', cut: 'fast' },
  },
  {
    id: 'painting',
    name: 'لوحات كلاسيكية',
    desc: 'لوحات زيتية قديمة بضوء ذهبي — إحساس تاريخي.',
    tokens: 'classical oil painting, chiaroscuro lighting, visible brush strokes, deep shadows, gold and umber palette, museum quality, no text',
    look: { transition: 'fade', textAnim: 'fade', kenBurns: 0.14, grade: 'sepia', cross: 'gold', cut: 'slow' },
  },
  {
    id: 'paper',
    name: 'ورق مقصوص',
    desc: 'كولاج ورقي بطبقات وظلال — شكل مختلف كل مرة.',
    tokens: 'paper-cut collage illustration, layered paper textures, soft drop shadows, torn edges, limited palette, no text',
    look: { transition: 'zoom', textAnim: 'pop', kenBurns: 0.06, grade: 'cool', cross: 'cream', cut: 'medium' },
  },
  {
    id: 'light',
    name: 'نور وخلفية داكنة',
    desc: 'مشاهد من غير صور: خلفية داكنة وأشعة نور — أسرع وأخف.',
    tokens: 'abstract dark background with soft volumetric light rays, dust particles, deep blue and gold, minimal, no text',
    look: { transition: 'fade', textAnim: 'word', kenBurns: 0, grade: 'night', cross: 'gold', cut: 'slow' },
  },
];

export const TEXT_MODES = [
  { id: 'word',    ar: 'كلمة كلمة',  desc: 'الكلام بيظهر ويتلوّن كلمة كلمة مع الصوت' },
  { id: 'chunk',   ar: 'مقطع مقطع', desc: 'كل مقطع قصير يظهر ويمشي لوحده' },
  { id: 'full',    ar: 'الجملة كاملة', desc: 'جملة المشهد كاملة ثابتة' },
  { id: 'none',    ar: 'بدون نص',    desc: 'الصوت بس والنص الكبير على الشاشة' },
];

export const POSITIONS = [
  { id: 'bottom', ar: 'تحت' }, { id: 'middle', ar: 'وسط' }, { id: 'top', ar: 'فوق' },
];

export const TRANSLATIONS = [
  { id: 'none', ar: 'بدون ترجمة', code: '' },
  { id: 'en', ar: 'إنجليزي', code: 'English' },
  { id: 'fr', ar: 'فرنسي', code: 'French' },
  { id: 'de', ar: 'ألماني', code: 'German' },
  { id: 'es', ar: 'إسباني', code: 'Spanish' },
];

// Languages documented as supported by Gemini 3.8 Flash TTS (and Flash-Lite).
// Format: NativeName:ArabicLabel|...
const LANG_RAW = 'English:إنجليزي|French:فرنسي|German:ألماني|Spanish:إسباني|Italian:إيطالي|Portuguese:برتغالي|Dutch:هولندي|Russian:روسي|Ukrainian:أوكراني|Polish:بولندي|Czech:تشيكي|Slovak:سلوفاكي|Romanian:روماني|Hungarian:هنغاري|Bulgarian:بلغاري|Greek:يوناني|Swedish:سويدي|Danish:دنماركي|Norwegian Bokmål:نرويجي|Finnish:فنلندي|Icelandic:آيسلندي|Croatian:كرواتي|Serbian:صربي|Bosnian:بوسني|Slovenian:سلوفيني|Macedonian:مقدوني|Albanian:ألباني|Estonian:إستوني|Latvian:لاتفي|Lithuanian:ليتواني|Turkish:تركي|Azerbaijani:أذري|Kazakh:كازاخي|Uzbek:أوزبكي|Kyrgyz:قيرغيزي|Tajik:طاجيكي|Turkmen:تركماني|Armenian:أرميني|Georgian:جورجي|Hebrew:عبري|Persian:فارسي|Pashto:بشتو|Kurdish:كردي|Urdu:أردو|Hindi:هندي|Bengali:بنغالي|Punjabi:بنجابي|Gujarati:غوجاراتي|Marathi:ماراثي|Tamil:تاميلي|Telugu:تيلوغو|Kannada:كانادي|Malayalam:مالايالامي|Sinhala:سنهالي|Nepali:نيبالي|Odia:أوديا|Assamese:أسامي|Chinese (Hans script):صيني مبسط|Chinese (Hant script):صيني تقليدي|Cantonese:كانتوني|Japanese:ياباني|Korean:كوري|Vietnamese:فيتنامي|Thai:تايلاندي|Khmer:خميري|Lao:لاوي|Burmese:بورمي|Indonesian:إندونيسي|Malay:ماليزي|Filipino:فلبيني|Javanese:جاوي|Sundanese:سونداوي|Swahili:سواحيلي|Amharic:أمهرى|Tigrinya:تيغريني|Somali:صومالي|Hausa:هاوسا|Yoruba:يوروبا|Igbo:إيبو|Zulu:زولو|Afrikaans:أفريكاني|Malagasy:ملغاشي';

export const LANGUAGES = LANG_RAW.split('|').map((s) => { const [n, ar] = s.split(':'); return { n, ar: ar || n }; });

// Arabic: only these two are documented as native TTS languages.
export const ARABIC_VARIANTS = [
  { id: 'eg', ar: 'مصري', prompt: 'العامية المصرية', native: 'Egyptian Arabic', supported: true, note: 'مدعوم رسميًا في جوجل' },
  { id: 'msa', ar: 'فصحى', prompt: 'العربية الفصحى المبسطة', native: 'Standard Arabic', supported: true, note: 'مدعوم رسميًا في جوجل' },
  { id: 'gulf', ar: 'خليجي', prompt: 'اللهجة الخليجية', supported: false, note: 'النص يكتب خليجي، لكن نبرة الصوت مش مضمونة' },
  { id: 'sa', ar: 'سعودي', prompt: 'اللهجة السعودية', supported: false, note: 'النص يكتب سعودي، لكن نبرة الصوت مش مضمونة' },
  { id: 'ae', ar: 'إماراتي', prompt: 'اللهجة الإماراتية', supported: false, note: 'النص يكتب إماراتي، لكن نبرة الصوت مش مضمونة' },
  { id: 'kw', ar: 'كويتي', prompt: 'اللهجة الكويتية', supported: false, note: 'النص يكتب كويتي، لكن نبرة الصوت مش مضمونة' },
  { id: 'qa', ar: 'قطري', prompt: 'اللهجة القطرية', supported: false, note: 'النص يكتب قطري، لكن نبرة الصوت مش مضمونة' },
  { id: 'bh', ar: 'بحريني', prompt: 'اللهجة البحرينية', supported: false, note: 'النص يكتب بحريني، لكن نبرة الصوت مش مضمونة' },
  { id: 'om', ar: 'عماني', prompt: 'اللهجة العمانية', supported: false, note: 'النص يكتب عماني، لكن نبرة الصوت مش مضمونة' },
  { id: 'ye', ar: 'يمني', prompt: 'اللهجة اليمنية', supported: false, note: 'النص يكتب يمني، لكن نبرة الصوت مش مضمونة' },
  { id: 'iq', ar: 'عراقي', prompt: 'اللهجة العراقية', supported: false, note: 'النص يكتب عراقي، لكن نبرة الصوت مش مضمونة' },
  { id: 'lb', ar: 'لبناني', prompt: 'اللهجة اللبنانية', supported: false, note: 'النص يكتب لبناني، لكن نبرة الصوت مش مضمونة' },
  { id: 'sy', ar: 'سوري', prompt: 'اللهجة السورية', supported: false, note: 'النص يكتب سوري، لكن نبرة الصوت مش مضمونة' },
  { id: 'jo', ar: 'أردني', prompt: 'اللهجة الأردنية', supported: false, note: 'النص يكتب أردني، لكن نبرة الصوت مش مضمونة' },
  { id: 'ps', ar: 'فلسطيني', prompt: 'اللهجة الفلسطينية', supported: false, note: 'النص يكتب فلسطيني، لكن نبرة الصوت مش مضمونة' },
  { id: 'ma', ar: 'مغربي', prompt: 'اللهجة المغربية', supported: false, note: 'النص يكتب مغربي، لكن نبرة الصوت مش مضمونة' },
  { id: 'dz', ar: 'جزائري', prompt: 'اللهجة الجزائرية', supported: false, note: 'النص يكتب جزائري، لكن نبرة الصوت مش مضمونة' },
  { id: 'tn', ar: 'تونسي', prompt: 'اللهجة التونسية', supported: false, note: 'النص يكتب تونسي، لكن نبرة الصوت مش مضمونة' },
  { id: 'ly', ar: 'ليبي', prompt: 'اللهجة الليبية', supported: false, note: 'النص يكتب ليبي، لكن نبرة الصوت مش مضمونة' },
  { id: 'sd', ar: 'سوداني', prompt: 'اللهجة السودانية', supported: false, note: 'النص يكتب سوداني، لكن نبرة الصوت مش مضمونة' },
];

export function languageLabel(id) {
  if (id.startsWith('ar')) {
    const v = ARABIC_VARIANTS.find((x) => x.id === id.split('-')[1]) || ARABIC_VARIANTS[0];
    return 'عربي — ' + v.ar;
  }
  const l = LANGUAGES.find((x) => x.n === id);
  return l ? l.ar + ' (' + l.n + ')' : id;
}

export function scriptLanguageRule(langId) {
  if (langId.startsWith('ar')) {
    const v = ARABIC_VARIANTS.find((x) => x.id === langId.split('-')[1]) || ARABIC_VARIANTS[0];
    return 'اكتب السكربت والنص على الشاشة بـ' + v.prompt + ' (ممنوع الإنجليزية).';
  }
  return 'اكتب السكربت والنص على الشاشة باللغة ' + langId + ' (بنفس لغة البلد وطبيعي، مش مترجم حرفيًا).';
}

// Export sizes: one project, many platform shapes.
export const EXPORTS = [
  { id: 'v1080', ar: 'طولي 1080×1920', tag: 'ريلز / شورتس / تيك توك', w: 1080, h: 1920, on: true },
  { id: 'v720',  ar: 'طولي 720×1280',  tag: 'نسخة أخف للرفع', w: 720, h: 1280, on: false },
  { id: 'h1080', ar: 'بالعرض 1920×1080', tag: 'يوتيوب', w: 1920, h: 1080, on: true },
  { id: 'h720',  ar: 'بالعرض 1280×720',  tag: 'يوتيوب نسخة أخف', w: 1280, h: 720, on: false },
  { id: 'sq1080',ar: 'مربع 1080×1080', tag: 'فيسبوك / إنستجرام بوست', w: 1080, h: 1080, on: true },
  { id: 'p45',   ar: 'طولي 4:5 — 1080×1350', tag: 'إنستجرام بوست', w: 1080, h: 1350, on: false },
  { id: 'p34',   ar: 'طولي 3:4 — 1080×1440', tag: 'بنترست', w: 1080, h: 1440, on: false },
  { id: 'sq720', ar: 'مربع 720×720', tag: 'خفيف سريع', w: 720, h: 720, on: false },
];

// Production methods: how the shots are made for a video.
export const METHODS = [
  { id: 'shots', ar: 'مشاهد فيديو', desc: 'تولّد المشاهد في Flow أو أي مولّد فيديو، ترفعها، والتطبيق يقصّها على الكلام.' },
  { id: 'stills', ar: 'صور ثابتة متحركة', desc: 'صور بس — التطبيق يعملها زوم وحركة (Ken Burns) مع النص.' },
  { id: 'code', ar: 'خلفيات متحركة', desc: 'من غير أي رفع: خلفيات وأشعة نور ونجوم متحركة بالكود.' },
  { id: 'text', ar: 'نص متحرك', desc: 'فيديو نص بس — كلام كبير ومتلوّن على خلفية داكنة، سريع وسهل.' },
];

export const RHYTHMS = [
  { id: 'fast', ar: 'سريع', desc: 'قصّ كل ١.٥–٢ ثانية، انتقالات خاطفة', trans: 0.22, kb: 0.16 },
  { id: 'medium', ar: 'متوسط', desc: 'قصّة مع كل جملة', trans: 0.40, kb: 0.10 },
  { id: 'slow', ar: 'هادي', desc: 'زوم بطيء وانتقالات ناعمة', trans: 0.60, kb: 0.06 },
];

export const TRANSLATIONS_FULL = [
  { id: 'none', ar: 'بدون ترجمة', code: '' },
  { id: 'en', ar: 'إنجليزي', code: 'English' },
  { id: 'fr', ar: 'فرنسي', code: 'French' },
  { id: 'de', ar: 'ألماني', code: 'German' },
  { id: 'es', ar: 'إسباني', code: 'Spanish' },
  { id: 'it', ar: 'إيطالي', code: 'Italian' },
  { id: 'pt', ar: 'برتغالي', code: 'Portuguese' },
  { id: 'ru', ar: 'روسي', code: 'Russian' },
  { id: 'tr', ar: 'تركي', code: 'Turkish' },
  { id: 'hi', ar: 'هندي', code: 'Hindi' },
  { id: 'ur', ar: 'أردو', code: 'Urdu' },
  { id: 'id', ar: 'إندونيسي', code: 'Indonesian' },
  { id: 'ms', ar: 'ماليزي', code: 'Malay' },
  { id: 'zh', ar: 'صيني', code: 'Chinese' },
  { id: 'ja', ar: 'ياباني', code: 'Japanese' },
  { id: 'ko', ar: 'كوري', code: 'Korean' },
  { id: 'fa', ar: 'فارسي', code: 'Persian' },
  { id: 'sw', ar: 'سواحيلي', code: 'Swahili' },
  { id: 'am', ar: 'أمهرى', code: 'Amharic' },
  { id: 'tl', ar: 'فلبيني', code: 'Filipino' },
  { id: 'vi', ar: 'فيتنامي', code: 'Vietnamese' },
  { id: 'bn', ar: 'بنغالي', code: 'Bengali' },
];
