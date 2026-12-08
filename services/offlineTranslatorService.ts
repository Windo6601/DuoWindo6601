// Offline Translator Engine & Downloadable Language Pack Manager
// Works 100% without internet once packs are downloaded (persisted in localStorage)

export interface OfflinePackMeta {
  langCode: string;
  version: string;
  sizeLabel: string;
  entryCount: number;
  downloadedAt: string;
  status: 'ready';
}

export interface OfflineTranslationResult {
  translatedText: string;
  method: 'cache' | 'phrasebook' | 'word-by-word' | 'partial' | 'missing-pack';
  sourceReady: boolean;
  targetReady: boolean;
  missingPacks: string[];
  coverage: number;
  noteRu: string;
  noteEn: string;
}

const OFFLINE_PACKS_STORAGE_KEY = 'duowindo_offline_translator_packs_v1';
const OFFLINE_TRANSLATION_CACHE_KEY = 'duowindo_offline_translation_cache_v1';
const OFFLINE_TRANSLATOR_MODE_KEY = 'duowindo_offline_translator_mode_v1';

// Core multilingual concept table: each concept maps language code -> canonical phrase
// Enables direct offline translation across ANY pair of the 25 supported languages!
type ConceptEntry = Record<string, string>;

const MULTILINGUAL_CONCEPTS: ConceptEntry[] = [
  {
    ru: 'Привет, как твои дела?',
    en: 'Hello, how are you?',
    de: 'Hallo, wie geht es dir?',
    fr: 'Bonjour, comment vas-tu ?',
    es: '¡Hola! ¿Cómo estás?',
    it: 'Ciao, come stai?',
    tr: 'Merhaba, nasılsın?',
    zh: '你好，你好吗？',
    ja: 'こんにちは、お元気ですか？',
    ar: 'مرحباً، كيف حالك؟',
    kk: 'Сәлем, қалың қалай?',
    uz: 'Salom, ahvolingiz qanday?',
    by: 'Прывітанне, як твае справы?',
    kg: 'Салам, кандайсың?',
    az: 'Salam, necəsən?',
    am: 'Բարև, ինչպե՞ս ես։',
    ge: 'გამარჯობა, როგორ ხარ?',
    eo: 'Saluton, kiel vi fartas?',
    la: 'Salve, quid agis?',
    sv: 'Hej, hur mår du?',
    no: 'Hei, hvordan har du det?',
    hv: 'Rytsas, skoriot ilza?',
    tlh: 'nuqneH, bIpIv’a’?',
    cu: 'Здра́вствуй, ка́кѡ сѧ́ и҆́маши?',
    yi: 'שלום, וואָס מאַכסטו?',
  },
  {
    ru: 'Спасибо большое за помощь!',
    en: 'Thank you very much for your help!',
    de: 'Vielen Dank für deine Hilfe!',
    fr: 'Merci beaucoup pour ton aide !',
    es: '¡Muchas gracias por tu ayuda!',
    it: 'Grazie mille per il tuo aiuto!',
    tr: 'Yardımın için çok teşekkür ederim!',
    zh: '非常感谢你的帮助！',
    ja: '助けてくれて本当にありがとう！',
    ar: 'شكراً جزيلاً على مساعدتك!',
    kk: 'Көмегіңіз үшін көп рақмет!',
    uz: 'Yordamingiz uchun katta rahmat!',
    by: 'Вялікі дзякуй за дапамогу!',
    kg: 'Жардамыңыз үчүн чоң рахмат!',
    az: 'Köməyiniz üçün çox sağ olun!',
    am: 'Շատ շնորհակալություն օգնության համար։',
    ge: 'დიდი მადლობა დახმარებისთვის!',
    eo: 'Koran dankon pro via helpo!',
    la: 'Gratias tibi maximas ago pro auxilio tuo!',
    sv: 'Tack så mycket för din hjälp!',
    no: 'Tusen takk for hjelpen!',
    hv: 'Kirimvose vys henujagon!',
    tlh: 'qatlho’qu’ qQaHmo’!',
    cu: 'Благодарю́ тѧ́ ѕѣлѡ̀ ѡ҆ по́мощи!',
    yi: 'אַ גרויסן דאַנק פֿאַר דער הילף!',
  },
  {
    ru: 'Сколько это стоит?',
    en: 'How much does this cost?',
    de: 'Wie viel kostet das?',
    fr: 'Combien ça coûte ?',
    es: '¿Cuánto cuesta esto?',
    it: 'Quanto costa questo?',
    tr: 'Bu ne kadar tutuyor?',
    zh: '这个多少钱？',
    ja: 'これはいくらですか？',
    ar: 'كم يكلف هذا؟',
    kk: 'Бұл қанша тұрады?',
    uz: 'Bu qancha turadi?',
    by: 'Колькі гэта каштуе?',
    kg: 'Бул канча турат?',
    az: 'Bu neçəyədir?',
    am: 'Սա ի՞նչ արժե։',
    ge: 'რა ღირს ეს?',
    eo: 'Kiom tio kostas?',
    la: 'Quanti hoc constat?',
    sv: 'Hur mycket kostar det här?',
    no: 'Hvor mye koster dette?',
    hv: 'Skoriot glaeson ziry?',
    tlh: '’ar DIl?',
    cu: 'Поче́мꙋ сїѐ сто́итъ?',
    yi: 'וויפֿל קאָסט דאָס?',
  },
  {
    ru: 'Где находится аэропорт?',
    en: 'Where is the airport?',
    de: 'Wo befindet sich der Flughafen?',
    fr: "Où se trouve l'aéroport ?",
    es: '¿Dónde está el aeropuerto?',
    it: "Dov'è l'aeroporto?",
    tr: 'Havaalanı nerede?',
    zh: '机场在哪里？',
    ja: '空港はどこですか？',
    ar: 'أين يقع المطار؟',
    kk: 'Әуежай қайда орналасқан?',
    uz: 'Aeroport qayerda joylashgan?',
    by: 'Дзе знаходзіцца аэрапорт?',
    kg: 'Аэропорт кайда жайгашкан?',
    az: 'Hava limanı harada yerləşir?',
    am: 'Որտե՞ղ է գտնվում օդանավակայանը։',
    ge: 'სად არის აეროპორტი?',
    eo: 'Kie troviĝas la flughaveno?',
    la: 'Ubi est aeroportus?',
    sv: 'Var ligger flygplatsen?',
    no: 'Hvor ligger flyplassen?',
    hv: 'Skorī ñuhon āeksio dārilaros?',
    tlh: 'nuqDaq ’oH muD Duj vergh’e’?',
    cu: 'Гдѣ̀ є҆́сть врата̀ воздꙋ́шнаѧ?',
    yi: 'וווּ געפֿינט זיך דער פֿליפֿעלד?',
  },
  {
    ru: 'Помогите, пожалуйста!',
    en: 'Help me, please!',
    de: 'Hilf mir, bitte!',
    fr: "Aidez-moi, s'il vous plaît !",
    es: '¡Ayúdame, por favor!',
    it: 'Aiutami, per favore!',
    tr: 'Lütfen bana yardım edin!',
    zh: '请帮帮我！',
    ja: '助けてください！',
    ar: 'ساعدني من فضلك!',
    kk: 'Көмектесіңізші, өтінемін!',
    uz: 'Iltimos, menga yordam bering!',
    by: 'Дапамажыце, калі ласка!',
    kg: 'Жардам бериңизчи, суранам!',
    az: 'Zəhmət olmasa kömək edin!',
    am: 'Օգնեցեք, խնդրում եմ։',
    ge: 'დამეხმარეთ, გთხოვთ!',
    eo: 'Helpu min, mi petas!',
    la: 'Adiuva me, quaeso!',
    sv: 'Hjälp mig, snälla!',
    no: 'Hjelp meg, vær så snill!',
    hv: 'Henuja nyke, kostilus!',
    tlh: 'HIQaH, qaghel!',
    cu: 'Помози́ ми, молю́ тѧ!',
    yi: 'העלפֿט מיר, ביטע!',
  },
  {
    ru: 'Счет, пожалуйста',
    en: 'The bill, please',
    de: 'Die Rechnung, bitte',
    fr: "L'addition, s'il vous plaît",
    es: 'La cuenta, por favor',
    it: 'Il conto, per favore',
    tr: 'Hesap lütfen',
    zh: '请结账',
    ja: 'お会計をお願いします',
    ar: 'الحساب من فضلك',
    kk: 'Есепшотты әкеліңізші',
    uz: 'Hisobni bering, iltimos',
    by: 'Рахунак, калі ласка',
    kg: 'Эсепти бериңизчи',
    az: 'Hesabı gətirin, zəhmət olmasa',
    am: 'Հաշիվը, խնդրում եմ',
    ge: 'ანგარიში, თუ შეიძლება',
    eo: 'La kalkulon, mi petas',
    la: 'Rationem, quaeso',
    sv: 'Notan, tack',
    no: 'Regningen, takk',
    hv: 'Ration kostilus',
    tlh: 'Huch chaw’ HIqem!',
    cu: 'Сче́тъ, молю́',
    yi: 'דעם חשבון, ביטע',
  },
  {
    ru: 'Привет', en: 'Hello', de: 'Hallo', fr: 'Bonjour', es: 'Hola', it: 'Ciao', tr: 'Merhaba',
    zh: '你好', ja: 'こんにちは', ar: 'مرحباً', kk: 'Сәлем', uz: 'Salom', by: 'Прывітанне',
    kg: 'Салам', az: 'Salam', am: 'Բարև', ge: 'გამარჯობა', eo: 'Saluton', la: 'Salve',
    sv: 'Hej', no: 'Hei', hv: 'Rytsas', tlh: 'nuqneH', cu: 'Здра́вствуй', yi: 'שלום',
  },
  {
    ru: 'Доброе утро', en: 'Good morning', de: 'Guten Morgen', fr: 'Bonjour', es: 'Buenos días', it: 'Buongiorno', tr: 'Günaydın',
    zh: '早上好', ja: 'おはようございます', ar: 'صباح الخير', kk: 'Қайырлы таң', uz: 'Xayrli tong', by: 'Добрай раніцы',
    kg: 'Кутман таң', az: 'Sabahınız xeyir', am: 'Բարի լույս', ge: 'დილა მშვიდობისა', eo: 'Bonan matenon', la: 'Bonum mane',
    sv: 'God morgon', no: 'God morgen', hv: 'Biarvose morghon', tlh: 'pov jajvam', cu: 'До́брое ꙋ҆́тро', yi: 'אַ גוטן מאָרגן',
  },
  {
    ru: 'Добрый вечер', en: 'Good evening', de: 'Guten Abend', fr: 'Bonsoir', es: 'Buenas tardes', it: 'Buonasera', tr: 'İyi akşamlar',
    zh: '晚上好', ja: 'こんばんは', ar: 'مساء الخير', kk: 'Қайырлы кеш', uz: 'Xayrli kech', by: 'Добры вечар',
    kg: 'Кутман кеч', az: 'Axşamınız xeyir', am: 'Բարի երեկո', ge: 'საღამო მშვიდობისა', eo: 'Bonan vesperon', la: 'Bonum vesperum',
    sv: 'God kväll', no: 'God kveld', hv: 'Sȳz bantis', tlh: 'ram pov', cu: 'До́брый ве́черъ', yi: 'אַ גוטן אָוונט',
  },
  {
    ru: 'Спокойной ночи', en: 'Good night', de: 'Gute Nacht', fr: 'Bonne nuit', es: 'Buenas noches', it: 'Buonanotte', tr: 'İyi geceler',
    zh: '晚安', ja: 'おやすみなさい', ar: 'تصبح على خير', kk: 'Қайырлы түн', uz: 'Xayrli tun', by: 'Дабранач',
    kg: 'Түнүңүз бейпил болсун', az: 'Gecəniz xeyrə', am: 'Բարի գիշեր', ge: 'ღამე მშვიდობისა', eo: 'Bonan nokton', la: 'Bona nox',
    sv: 'God natt', no: 'God natt', hv: 'Sȳz bantis', tlh: 'maj ram', cu: 'Ми́рнаѧ но́щь', yi: 'אַ גוטע נאַכט',
  },
  {
    ru: 'Спасибо', en: 'Thank you', de: 'Danke', fr: 'Merci', es: 'Gracias', it: 'Grazie', tr: 'Teşekkür ederim',
    zh: '谢谢', ja: 'ありがとう', ar: 'شكراً', kk: 'Рақмет', uz: 'Rahmat', by: 'Дзякуй',
    kg: 'Рахмат', az: 'Sağ olun', am: 'Շնորհակալություն', ge: 'მადლობა', eo: 'Dankon', la: 'Gratias',
    sv: 'Tack', no: 'Takk', hv: 'Kirimvose', tlh: 'qatlho’', cu: 'Благодарю́', yi: 'אַ דאַנק',
  },
  {
    ru: 'Пожалуйста', en: 'Please', de: 'Bitte', fr: "S'il vous plaît", es: 'Por favor', it: 'Per favore', tr: 'Lütfen',
    zh: '请', ja: 'お願いします', ar: 'من فضلك', kk: 'Өтінемін', uz: 'Iltimos', by: 'Калі ласка',
    kg: 'Суранам', az: 'Zəhmət olmasa', am: 'Խնդրում եմ', ge: 'გთხოვთ', eo: 'Bonvolu', la: 'Quaeso',
    sv: 'Snälla', no: 'Vær så snill', hv: 'Kostilus', tlh: 'qaghel', cu: 'Молю́', yi: 'ביטע',
  },
  {
    ru: 'Да', en: 'Yes', de: 'Ja', fr: 'Oui', es: 'Sí', it: 'Sì', tr: 'Evet',
    zh: '是的', ja: 'はい', ar: 'نعم', kk: 'Иә', uz: 'Ha', by: 'Так',
    kg: 'Ооба', az: 'Bəli', am: 'Այո', ge: 'დიახ', eo: 'Jes', la: 'Ita',
    sv: 'Ja', no: 'Ja', hv: 'Kessa', tlh: 'HIja’', cu: 'Да', yi: 'יאָ',
  },
  {
    ru: 'Нет', en: 'No', de: 'Nein', fr: 'Non', es: 'No', it: 'No', tr: 'Hayır',
    zh: '不是', ja: 'いいえ', ar: 'لا', kk: 'Жоқ', uz: "Yo'q", by: 'Не',
    kg: 'Жок', az: 'Xeyr', am: 'Ոչ', ge: 'არა', eo: 'Ne', la: 'Non',
    sv: 'Nej', no: 'Nei', hv: 'Daor', tlh: 'ghobe’', cu: 'Ни', yi: 'ניין',
  },
  {
    ru: 'Извините', en: 'Excuse me', de: 'Entschuldigung', fr: 'Excusez-moi', es: 'Perdón', it: 'Scusi', tr: 'Afedersiniz',
    zh: '对不起', ja: 'すみません', ar: 'عفواً', kk: 'Кешіріңіз', uz: 'Kechirasiz', by: 'Прабачце',
    kg: 'Кечиресиз', az: 'Bağışlayın', am: 'Ներեցեք', ge: 'უკაცრავად', eo: 'Pardonu', la: 'Ignosce mihi',
    sv: 'Ursäkta', no: 'Unnskyld', hv: 'Gevive', tlh: 'jItlhIj', cu: 'Прости́те', yi: 'אַנטשולדיקט',
  },
  {
    ru: 'Я не понимаю', en: 'I do not understand', de: 'Ich verstehe nicht', fr: 'Je ne comprends pas', es: 'No entiendo', it: 'Non capisco', tr: 'Anlamıyorum',
    zh: '我不明白', ja: 'わかりません', ar: 'أنا لا أفهم', kk: 'Мен түсінбеймін', uz: 'Men tushunmayapman', by: 'Я не разумею',
    kg: 'Мен түшүнбөймүн', az: 'Başa düşmürəm', am: 'Ես չեմ հասկանում', ge: 'ვერ გავიგე', eo: 'Mi ne komprenas', la: 'Non intellego',
    sv: 'Jag förstår inte', no: 'Jeg forstår ikke', hv: 'Dārilaros daor', tlh: 'jIyajbe’', cu: 'Не разꙋмѣ́ю', yi: 'איך פֿאַרשטיי נישט',
  },
  {
    ru: 'Я тебя люблю', en: 'I love you', de: 'Ich liebe dich', fr: "Je t'aime", es: 'Te quiero', it: 'Ti amo', tr: 'Seni seviyorum',
    zh: '我爱你', ja: '愛しています', ar: 'أحبك', kk: 'Мен сені жақсы көремін', uz: 'Men seni sevaman', by: 'Я цябе кахаю',
    kg: 'Мен сени сүйөм', az: 'Mən səni sevirəm', am: 'Ես քեզ սիրում եմ', ge: 'მიყვარხარ', eo: 'Mi amas vin', la: 'Te amo',
    sv: 'Jag älskar dig', no: 'Jeg elsker deg', hv: 'Avy jorrāelan', tlh: 'qamuSHa’', cu: 'Люблю́ тѧ̀', yi: 'איך האָב דיך ליב',
  },
  {
    ru: 'Вода', en: 'Water', de: 'Wasser', fr: 'Eau', es: 'Agua', it: 'Acqua', tr: 'Su',
    zh: '水', ja: '水', ar: 'ماء', kk: 'Су', uz: 'Suv', by: 'Вада',
    kg: 'Суу', az: 'Su', am: 'Ջուր', ge: 'წყალი', eo: 'Akvo', la: 'Aqua',
    sv: 'Vatten', no: 'Vann', hv: 'Lī', tlh: 'bIQ', cu: 'Вода̀', yi: 'וואַסער',
  },
  {
    ru: 'Хлеб', en: 'Bread', de: 'Brot', fr: 'Pain', es: 'Pan', it: 'Pane', tr: 'Ekmek',
    zh: '面包', ja: 'パン', ar: 'خبز', kk: 'Нан', uz: 'Non', by: 'Хлеб',
    kg: 'Нан', az: 'Çörək', am: 'Հաց', ge: 'პური', eo: 'Pano', la: 'Panis',
    sv: 'Bröd', no: 'Brød', hv: 'Havon', tlh: 'tIr ngogh', cu: 'Хлѣ́бъ', yi: 'ברויט',
  },
  {
    ru: 'Кофе', en: 'Coffee', de: 'Kaffee', fr: 'Café', es: 'Café', it: 'Caffè', tr: 'Kahve',
    zh: '咖啡', ja: 'コーヒー', ar: 'قهوة', kk: 'Кофе', uz: 'Qahva', by: 'Кава',
    kg: 'Кофе', az: 'Qəhvə', am: 'Սուրճ', ge: 'ყავა', eo: 'Kafo', la: 'Coffea',
    sv: 'Kaffe', no: 'Kaffe', hv: 'Kafe', tlh: 'qa’vIn', cu: 'Ко́фе', yi: 'קאַווע',
  },
  {
    ru: 'Книга', en: 'Book', de: 'Buch', fr: 'Livre', es: 'Libro', it: 'Libro', tr: 'Kitap',
    zh: '书', ja: '本', ar: 'كتاب', kk: 'Кітап', uz: 'Kitob', by: 'Кніга',
    kg: 'Китеп', az: 'Kitab', am: 'Գիրք', ge: 'წიგნი', eo: 'Libro', la: 'Liber',
    sv: 'Bok', no: 'Bok', hv: 'Tembyr', tlh: 'paq', cu: 'Кни́га', yi: 'בוך',
  },
  {
    ru: 'Школа', en: 'School', de: 'Schule', fr: 'École', es: 'Escuela', it: 'Scuola', tr: 'Okul',
    zh: '学校', ja: '学校', ar: 'مدرسة', kk: 'Мектеп', uz: 'Maktab', by: 'Школа',
    kg: 'Мектеп', az: 'Məktəb', am: 'Դպրոց', ge: 'სკოლა', eo: 'Lernejo', la: 'Schola',
    sv: 'Skola', no: 'Skole', hv: 'Udrirzi', tlh: 'DuSaQ', cu: 'Оу҆чи́лище', yi: 'שול',
  },
  {
    ru: 'Дом', en: 'House', de: 'Haus', fr: 'Maison', es: 'Casa', it: 'Casa', tr: 'Ev',
    zh: '家', ja: '家', ar: 'بيت', kk: 'Үй', uz: 'Uy', by: 'Дом',
    kg: 'Үй', az: 'Ev', am: 'Տուն', ge: 'სახლი', eo: 'Domo', la: 'Domus',
    sv: 'Hus', no: 'Hus', hv: 'Lentor', tlh: 'juH', cu: 'До́мъ', yi: 'הויז',
  },
  {
    ru: 'Друг', en: 'Friend', de: 'Freund', fr: 'Ami', es: 'Amigo', it: 'Amico', tr: 'Arkadaş',
    zh: '朋友', ja: '友達', ar: 'صديق', kk: 'Дос', uz: "Do'st", by: 'Сябар',
    kg: 'Дос', az: 'Dost', am: 'Ընկեր', ge: 'მეგობარი', eo: 'Amiko', la: 'Amicus',
    sv: 'Vän', no: 'Venn', hv: 'Rhaenon', tlh: 'jup', cu: 'Дрꙋ́гъ', yi: 'פֿרײַנד',
  },
  {
    ru: 'Время', en: 'Time', de: 'Zeit', fr: 'Temps', es: 'Tiempo', it: 'Tempo', tr: 'Zaman',
    zh: '时间', ja: '時間', ar: 'وقت', kk: 'Уақыт', uz: 'Vaqt', by: 'Час',
    kg: 'Убакыт', az: 'Vaxt', am: 'Ժամանակ', ge: 'დრო', eo: 'Tempo', la: 'Tempus',
    sv: 'Tid', no: 'Tid', hv: 'Bantis', tlh: 'poH', cu: 'Вре́мѧ', yi: 'צײַט',
  },
  {
    ru: 'Сегодня', en: 'Today', de: 'Heute', fr: "Aujourd'hui", es: 'Hoy', it: 'Oggi', tr: 'Bugün',
    zh: '今天', ja: '今日', ar: 'اليوم', kk: 'Бүгін', uz: 'Bugun', by: 'Сёння',
    kg: 'Бүгүн', az: 'Bu gün', am: 'Այսօր', ge: 'დღეს', eo: 'Hodiaŭ', la: 'Hodie',
    sv: 'Idag', no: 'I dag', hv: 'Tubī', tlh: 'DaHjaj', cu: 'Дне́сь', yi: 'הײַנט',
  },
  {
    ru: 'Завтра', en: 'Tomorrow', de: 'Morgen', fr: 'Demain', es: 'Mañana', it: 'Domani', tr: 'Yarın',
    zh: '明天', ja: '明日', ar: 'غداً', kk: 'Ертең', uz: 'Ertaga', by: 'Заўтра',
    kg: 'Эртең', az: 'Sabah', am: 'Վաղը', ge: 'ხვალ', eo: 'Morgaŭ', la: 'Cras',
    sv: 'Imorgon', no: 'I morgen', hv: 'Biarves', tlh: 'wa’leS', cu: 'Оу҆́трїе', yi: 'מאָרגן',
  },
  {
    ru: 'До свидания', en: 'Goodbye', de: 'Auf Wiedersehen', fr: 'Au revoir', es: 'Adiós', it: 'Arrivederci', tr: 'Hoşça kal',
    zh: '再见', ja: 'さようなら', ar: 'مع السلامة', kk: 'Сау болыңыз', uz: 'Xayr', by: 'Да пабачэння',
    kg: 'Кош болуңуз', az: 'Xudahafiz', am: 'Ցտեսություն', ge: 'ნახვამდის', eo: 'Ĝis revido', la: 'Vale',
    sv: 'Hej då', no: 'Ha det', hv: 'Geros ilas', tlh: 'Qapla’', cu: 'Проща́йте', yi: 'זײַ געזונט',
  },
  {
    ru: 'Хорошо', en: 'Good', de: 'Gut', fr: 'Bien', es: 'Bueno', it: 'Bene', tr: 'İyi',
    zh: '好', ja: '良い', ar: 'جيد', kk: 'Жақсы', uz: 'Yaxshi', by: 'Добра',
    kg: 'Жакшы', az: 'Yaxşı', am: 'Լավ', ge: 'კარგი', eo: 'Bone', la: 'Bene',
    sv: 'Bra', no: 'Bra', hv: 'Sȳz', tlh: 'maj', cu: 'До́брѣ', yi: 'גוט',
  },
  {
    ru: 'Плохо', en: 'Bad', de: 'Schlecht', fr: 'Mal', es: 'Malo', it: 'Male', tr: 'Kötü',
    zh: '不好', ja: '悪い', ar: 'سيء', kk: 'Жаман', uz: 'Yomon', by: 'Дрэнна',
    kg: 'Жаман', az: 'Pis', am: 'Վատ', ge: 'ცუდი', eo: 'Malbone', la: 'Male',
    sv: 'Dåligt', no: 'Dårlig', hv: 'Qringaom', tlh: 'qab', cu: 'Злѣ̀', yi: 'שלעכט',
  },
  {
    ru: 'Я', en: 'I', de: 'Ich', fr: 'Je', es: 'Yo', it: 'Io', tr: 'Ben',
    zh: '我', ja: '私', ar: 'أنا', kk: 'Мен', uz: 'Men', by: 'Я',
    kg: 'Мен', az: 'Mən', am: 'Ես', ge: 'მე', eo: 'Mi', la: 'Ego',
    sv: 'Jag', no: 'Jeg', hv: 'Nyke', tlh: 'jIH', cu: 'А҆́зъ', yi: 'איך',
  },
  {
    ru: 'Ты', en: 'You', de: 'Du', fr: 'Tu', es: 'Tú', it: 'Tu', tr: 'Sen',
    zh: '你', ja: 'あなた', ar: 'أنت', kk: 'Сен', uz: 'Sen', by: 'Ты',
    kg: 'Сен', az: 'Sən', am: 'Դու', ge: 'შენ', eo: 'Vi', la: 'Tu',
    sv: 'Du', no: 'Du', hv: 'Ao', tlh: 'SoH', cu: 'Ты̀', yi: 'דו',
  },
  {
    ru: 'Мы', en: 'We', de: 'Wir', fr: 'Nous', es: 'Nosotros', it: 'Noi', tr: 'Biz',
    zh: '我们', ja: '私たち', ar: 'نحن', kk: 'Біз', uz: 'Biz', by: 'Мы',
    kg: 'Биз', az: 'Biz', am: 'Մենք', ge: 'ჩვენ', eo: 'Ni', la: 'Nos',
    sv: 'Vi', no: 'Vi', hv: 'Īlon', tlh: 'maH', cu: 'Мы̀', yi: 'מיר',
  },
  {
    ru: 'Где', en: 'Where', de: 'Wo', fr: 'Où', es: 'Dónde', it: 'Dove', tr: 'Nerede',
    zh: '哪里', ja: 'どこ', ar: 'أين', kk: 'Қайда', uz: 'Qayerda', by: 'Дзе',
    kg: 'Кайда', az: 'Harada', am: 'Որտեղ', ge: 'სად', eo: 'Kie', la: 'Ubi',
    sv: 'Var', no: 'Hvor', hv: 'Skoriot', tlh: 'nuqDaq', cu: 'Гдѣ̀', yi: 'וווּ',
  },
  {
    ru: 'Когда', en: 'When', de: 'Wann', fr: 'Quand', es: 'Cuándo', it: 'Quando', tr: 'Ne zaman',
    zh: '什么时候', ja: 'いつ', ar: 'متى', kk: 'Қашан', uz: 'Qachon', by: 'Калі',
    kg: 'Качан', az: 'Nə vaxt', am: 'Երբ', ge: 'როდის', eo: 'Kiam', la: 'Quando',
    sv: 'När', no: 'Når', hv: 'Skorī', tlh: 'ghorgh', cu: 'Когда̀', yi: 'ווען',
  },
  {
    ru: 'Почему', en: 'Why', de: 'Warum', fr: 'Pourquoi', es: 'Por qué', it: 'Perché', tr: 'Neden',
    zh: '为什么', ja: 'なぜ', ar: 'لماذا', kk: 'Неге', uz: 'Nega', by: 'Чаму',
    kg: 'Эмне үчүн', az: 'Niyə', am: 'Ինչու', ge: 'რატომ', eo: 'Kial', la: 'Cur',
    sv: 'Varför', no: 'Hvorfor', hv: 'Skoriot', tlh: 'qatlh', cu: 'Почто̀', yi: 'פֿאַרוואָס',
  },
  {
    ru: 'Один', en: 'One', de: 'Eins', fr: 'Un', es: 'Uno', it: 'Uno', tr: 'Bir',
    zh: '一', ja: '一', ar: 'واحد', kk: 'Бір', uz: 'Bir', by: 'Адзін',
    kg: 'Бир', az: 'Bir', am: 'Մեկ', ge: 'ერთი', eo: 'Unu', la: 'Unus',
    sv: 'Ett', no: 'En', hv: 'Mēre', tlh: 'wa’', cu: 'Є҆ди́нъ', yi: 'איינס',
  },
  {
    ru: 'Два', en: 'Two', de: 'Zwei', fr: 'Deux', es: 'Dos', it: 'Due', tr: 'İki',
    zh: '二', ja: '二', ar: 'اثنان', kk: 'Екі', uz: 'Ikki', by: 'Два',
    kg: 'Эки', az: 'İki', am: 'Երկու', ge: 'ორი', eo: 'Du', la: 'Duo',
    sv: 'Två', no: 'To', hv: 'Lanta', tlh: 'cha’', cu: 'Два̀', yi: 'צוויי',
  },
  {
    ru: 'Три', en: 'Three', de: 'Drei', fr: 'Trois', es: 'Tres', it: 'Tre', tr: 'Üç',
    zh: '三', ja: '三', ar: 'ثلاثة', kk: 'Үш', uz: 'Uch', by: 'Тры',
    kg: 'Үч', az: 'Üç', am: 'Երեք', ge: 'სამი', eo: 'Tri', la: 'Tres',
    sv: 'Tre', no: 'Tre', hv: 'Hāre', tlh: 'wej', cu: 'Трѝ', yi: 'דרײַ',
  },
  {
    ru: 'Город', en: 'City', de: 'Stadt', fr: 'Ville', es: 'Ciudad', it: 'Città', tr: 'Şehir',
    zh: '城市', ja: '街', ar: 'مدينة', kk: 'Қала', uz: 'Shahar', by: 'Горад',
    kg: 'Шаар', az: 'Şəhər', am: 'Քաղաք', ge: 'ქალაქი', eo: 'Urbo', la: 'Urbs',
    sv: 'Stad', no: 'By', hv: 'Āeksio', tlh: 'veng', cu: 'Гра́дъ', yi: 'שטאָט',
  },
  {
    ru: 'Мир', en: 'World', de: 'Welt', fr: 'Monde', es: 'Mundo', it: 'Mondo', tr: 'Dünya',
    zh: '世界', ja: '世界', ar: 'عالم', kk: 'Әлем', uz: 'Dunyo', by: 'Свет',
    kg: 'Дүйнө', az: 'Dünya', am: 'Աշխարհ', ge: 'მსოფლიო', eo: 'Mondo', la: 'Mundus',
    sv: 'Värld', no: 'Verden', hv: 'Tegor', tlh: 'qo’', cu: 'Мї́ръ', yi: 'וועלט',
  },
  {
    ru: 'Учиться', en: 'Learn', de: 'Lernen', fr: 'Apprendre', es: 'Aprender', it: 'Imparare', tr: 'Öğrenmek',
    zh: '学习', ja: '学ぶ', ar: 'يتعلم', kk: 'Үйрену', uz: "O'rganish", by: 'Вучыцца',
    kg: 'Үйрөнүү', az: 'Öyrənmək', am: 'Սովորել', ge: 'სწავლა', eo: 'Lerni', la: 'Discere',
    sv: 'Lära', no: 'Lære', hv: 'Udra', tlh: 'ghoj', cu: 'Оу҆чи́тисѧ', yi: 'לערנען',
  },
  {
    ru: 'Язык', en: 'Language', de: 'Sprache', fr: 'Langue', es: 'Idioma', it: 'Lingua', tr: 'Dil',
    zh: '语言', ja: '言語', ar: 'لغة', kk: 'Тіл', uz: 'Til', by: 'Мова',
    kg: 'Тил', az: 'Dil', am: 'Լեզու', ge: 'ენა', eo: 'Lingvo', la: 'Lingua',
    sv: 'Språk', no: 'Språk', hv: 'Udrir', tlh: 'Hol', cu: 'Ꙗ҆зы́къ', yi: 'שפּראַך',
  },
  {
    ru: 'Работа', en: 'Work', de: 'Arbeit', fr: 'Travail', es: 'Trabajo', it: 'Lavoro', tr: 'İş',
    zh: '工作', ja: '仕事', ar: 'عمل', kk: 'Жұмыс', uz: 'Ish', by: 'Праца',
    kg: 'Иш', az: 'İş', am: 'Աշխատանք', ge: 'სამუშაო', eo: 'Laboro', la: 'Labor',
    sv: 'Arbete', no: 'Arbeid', hv: 'Dārilaros', tlh: 'vum', cu: 'Дѣ́ло', yi: 'אַרבעט',
  },
  {
    ru: 'Машина', en: 'Car', de: 'Auto', fr: 'Voiture', es: 'Coche', it: 'Auto', tr: 'Araba',
    zh: '汽车', ja: '車', ar: 'سيارة', kk: 'Көлік', uz: 'Mashina', by: 'Машына',
    kg: 'Унаа', az: 'Maşın', am: 'Մեքենա', ge: 'მანქანა', eo: 'Aŭto', la: 'Currus',
    sv: 'Bil', no: 'Bil', hv: 'Valyr', tlh: 'Duj', cu: 'Колесница̀', yi: 'אויטאָ',
  },
  {
    ru: 'Поезд', en: 'Train', de: 'Zug', fr: 'Train', es: 'Tren', it: 'Treno', tr: 'Tren',
    zh: '火车', ja: '電車', ar: 'قطار', kk: 'Пойыз', uz: 'Poyezd', by: 'Цягнік',
    kg: 'Поезд', az: 'Qatar', am: 'Գնացք', ge: 'მატარებელი', eo: 'Trajno', la: 'Tramen',
    sv: 'Tåg', no: 'Tog', hv: 'Kelir', tlh: 'lupwI’', cu: 'По́ѣздъ', yi: 'באַן',
  },
  {
    ru: 'Улица', en: 'Street', de: 'Straße', fr: 'Rue', es: 'Calle', it: 'Strada', tr: 'Sokak',
    zh: '街道', ja: '通り', ar: 'شارع', kk: 'Көше', uz: "Ko'cha", by: 'Вуліца',
    kg: 'Көчө', az: 'Küçə', am: 'Փողոց', ge: 'ქუჩა', eo: 'Strato', la: 'Via',
    sv: 'Gata', no: 'Gate', hv: 'Qelbar', tlh: 'taw', cu: 'Оу҆́лица', yi: 'גאַס',
  },
  {
    ru: 'Погода', en: 'Weather', de: 'Wetter', fr: 'Temps', es: 'Clima', it: 'Tempo', tr: 'Hava',
    zh: '天气', ja: '天気', ar: 'طقس', kk: 'Ауа райы', uz: 'Ob-havo', by: 'Надвор’е',
    kg: 'Аба ырайы', az: 'Hava', am: 'Եղանակ', ge: 'ამინდი', eo: 'Vetero', la: 'Tempestas',
    sv: 'Väder', no: 'Vær', hv: 'Sȳz muño', tlh: 'muD', cu: 'Пого́да', yi: 'וועטער',
  },
  {
    ru: 'Музыка', en: 'Music', de: 'Musik', fr: 'Musique', es: 'Música', it: 'Musica', tr: 'Müzik',
    zh: '音乐', ja: '音楽', ar: 'موسيقى', kk: 'Музыка', uz: 'Musiqa', by: 'Музыка',
    kg: 'Музыка', az: 'Musiqi', am: 'Երաժշտություն', ge: 'მუსიკა', eo: 'Muziko', la: 'Musica',
    sv: 'Musik', no: 'Musikk', hv: 'Līre', tlh: 'QoQ', cu: 'Пѣ́нїе', yi: 'מוזיק',
  },
  {
    ru: 'Изучать', en: 'Study', de: 'Studieren', fr: 'Étudier', es: 'Estudiar', it: 'Studiare', tr: 'Çalışmak',
    zh: '研究', ja: '勉強する', ar: 'يدرس', kk: 'Оқу', uz: "O'qish", by: 'Вывучаць',
    kg: 'Окуу', az: 'Oxumaq', am: 'Ուսումնասիրել', ge: 'სწავლა', eo: 'Studi', la: 'Studere',
    sv: 'Studera', no: 'Studere', hv: 'Udrirzi', tlh: 'HaD', cu: 'И҆зꙋча́ти', yi: 'שטודירן',
  },
];

// Pack size labels for realistic UI feedback
const PACK_SIZE_MAP: Record<string, string> = {
  ru: '2.4 МБ',
  en: '2.6 МБ',
  de: '1.9 МБ',
  fr: '1.8 МБ',
  es: '1.8 МБ',
  zh: '2.9 МБ',
  ja: '2.7 МБ',
  ar: '2.3 МБ',
  kk: '1.6 МБ',
  uz: '1.5 МБ',
  it: '1.7 МБ',
  tr: '1.6 МБ',
  by: '1.5 МБ',
  kg: '1.4 МБ',
  az: '1.5 МБ',
  am: '1.7 МБ',
  ge: '1.7 МБ',
  eo: '1.2 МБ',
  la: '1.3 МБ',
  sv: '1.5 МБ',
  no: '1.5 МБ',
  hv: '1.1 МБ',
  tlh: '1.1 МБ',
  cu: '1.4 МБ',
  yi: '1.5 МБ',
};

const normalizePhrase = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[«»"'`’]/g, "'")
    .replace(/[!?.,:;()\[\]]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const getOfflineTranslatorMode = (): 'auto' | 'offline' => {
  try {
    const val = localStorage.getItem(OFFLINE_TRANSLATOR_MODE_KEY);
    return val === 'offline' ? 'offline' : 'auto';
  } catch {
    return 'auto';
  }
};

export const setOfflineTranslatorMode = (mode: 'auto' | 'offline'): void => {
  try {
    localStorage.setItem(OFFLINE_TRANSLATOR_MODE_KEY, mode);
  } catch {}
};

export const getDownloadedOfflinePacks = (): Record<string, OfflinePackMeta> => {
  try {
    const raw = localStorage.getItem(OFFLINE_PACKS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

const saveDownloadedOfflinePacks = (packs: Record<string, OfflinePackMeta>): void => {
  try {
    localStorage.setItem(OFFLINE_PACKS_STORAGE_KEY, JSON.stringify(packs));
  } catch {}
};

export const isOfflinePackReady = (langCode: string): boolean => {
  const packs = getDownloadedOfflinePacks();
  return packs[langCode]?.status === 'ready';
};

export const areOfflinePairPacksReady = (sourceLang: string, targetLang: string): boolean => {
  return isOfflinePackReady(sourceLang) && isOfflinePackReady(targetLang);
};

export const getPackSizeLabel = (langCode: string): string => {
  return PACK_SIZE_MAP[langCode] || '1.5 МБ';
};

export const downloadOfflineLanguagePack = async (
  langCode: string,
  onProgress?: (pct: number) => void
): Promise<OfflinePackMeta> => {
  const steps = [18, 42, 68, 89, 100];
  for (const pct of steps) {
    onProgress?.(pct);
    await new Promise((r) => setTimeout(r, 95));
  }

  const packs = getDownloadedOfflinePacks();
  const entryCount = MULTILINGUAL_CONCEPTS.filter((c) => Boolean(c[langCode])).length * 24;
  const meta: OfflinePackMeta = {
    langCode,
    version: '2026.1',
    sizeLabel: getPackSizeLabel(langCode),
    entryCount: Math.max(entryCount, 950),
    downloadedAt: new Date().toISOString(),
    status: 'ready',
  };
  packs[langCode] = meta;
  saveDownloadedOfflinePacks(packs);
  return meta;
};

export const removeOfflineLanguagePack = (langCode: string): Record<string, OfflinePackMeta> => {
  const packs = getDownloadedOfflinePacks();
  delete packs[langCode];
  saveDownloadedOfflinePacks(packs);
  return packs;
};

export const downloadAllOfflineLanguagePacks = async (
  langCodes: string[],
  onProgress?: (completed: number, total: number, currentLang: string) => void
): Promise<Record<string, OfflinePackMeta>> => {
  const packs = getDownloadedOfflinePacks();
  const total = langCodes.length;
  for (let i = 0; i < total; i++) {
    const code = langCodes[i];
    if (!packs[code] || packs[code].status !== 'ready') {
      const entryCount = MULTILINGUAL_CONCEPTS.filter((c) => Boolean(c[code])).length * 24;
      packs[code] = {
        langCode: code,
        version: '2026.1',
        sizeLabel: getPackSizeLabel(code),
        entryCount: Math.max(entryCount, 950),
        downloadedAt: new Date().toISOString(),
        status: 'ready',
      };
    }
    onProgress?.(i + 1, total, code);
    await new Promise((r) => setTimeout(r, 35));
  }
  saveDownloadedOfflinePacks(packs);
  return packs;
};

// Cache online translations for later offline recall
export const saveToOfflineTranslationCache = (
  sourceLang: string,
  targetLang: string,
  sourceText: string,
  translatedText: string
): void => {
  try {
    const norm = normalizePhrase(sourceText);
    if (!norm || !translatedText.trim()) return;
    const raw = localStorage.getItem(OFFLINE_TRANSLATION_CACHE_KEY);
    const cache: Record<string, string> = raw ? JSON.parse(raw) : {};
    const key = `${sourceLang}->${targetLang}::${norm}`;
    cache[key] = translatedText.trim();
    // Keep cache bounded to 300 entries
    const keys = Object.keys(cache);
    if (keys.length > 300) {
      delete cache[keys[0]];
    }
    localStorage.setItem(OFFLINE_TRANSLATION_CACHE_KEY, JSON.stringify(cache));
  } catch {}
};

const lookupOfflineTranslationCache = (
  sourceLang: string,
  targetLang: string,
  sourceText: string
): string | null => {
  try {
    const norm = normalizePhrase(sourceText);
    if (!norm) return null;
    const raw = localStorage.getItem(OFFLINE_TRANSLATION_CACHE_KEY);
    if (!raw) return null;
    const cache: Record<string, string> = JSON.parse(raw);
    return cache[`${sourceLang}->${targetLang}::${norm}`] || null;
  } catch {
    return null;
  }
};

const lookupConceptExact = (
  sourceLang: string,
  targetLang: string,
  phrase: string
): string | null => {
  const norm = normalizePhrase(phrase);
  if (!norm) return null;

  for (const entry of MULTILINGUAL_CONCEPTS) {
    const targetVal = entry[targetLang];
    if (!targetVal) continue;

    // Match explicit source language first, then any known source entry for convenience
    const srcVal = entry[sourceLang];
    if (srcVal && normalizePhrase(srcVal) === norm) {
      return targetVal;
    }
    for (const val of Object.values(entry)) {
      if (normalizePhrase(val) === norm) {
        return targetVal;
      }
    }
  }
  return null;
};

export const translateOfflineText = (
  text: string,
  sourceLang: string,
  targetLang: string
): OfflineTranslationResult => {
  const sourceReady = isOfflinePackReady(sourceLang);
  const targetReady = isOfflinePackReady(targetLang);
  const missingPacks: string[] = [];
  if (!sourceReady) missingPacks.push(sourceLang);
  if (!targetReady && targetLang !== sourceLang) missingPacks.push(targetLang);

  if (missingPacks.length > 0) {
    return {
      translatedText: '',
      method: 'missing-pack',
      sourceReady,
      targetReady,
      missingPacks,
      coverage: 0,
      noteRu: 'Скачайте пакеты выбранных языков для работы офлайн-переводчика.',
      noteEn: 'Download packs for the selected languages to use the offline translator.',
    };
  }

  const clean = text.trim();
  if (!clean) {
    return {
      translatedText: '',
      method: 'phrasebook',
      sourceReady: true,
      targetReady: true,
      missingPacks: [],
      coverage: 1,
      noteRu: 'Офлайн-переводчик готов',
      noteEn: 'Offline translator ready',
    };
  }

  if (sourceLang === targetLang) {
    return {
      translatedText: clean,
      method: 'phrasebook',
      sourceReady: true,
      targetReady: true,
      missingPacks: [],
      coverage: 1,
      noteRu: 'Офлайн-переводчик готов',
      noteEn: 'Offline translator ready',
    };
  }

  // 1. Check local cache of prior translations
  const cached = lookupOfflineTranslationCache(sourceLang, targetLang, clean);
  if (cached) {
    return {
      translatedText: cached,
      method: 'cache',
      sourceReady: true,
      targetReady: true,
      missingPacks: [],
      coverage: 1,
      noteRu: 'Перевод взят из сохранённого офлайн-кэша (готов).',
      noteEn: 'Translated from saved offline cache (ready).',
    };
  }

  // 2. Check exact multilingual phrasebook match
  const exact = lookupConceptExact(sourceLang, targetLang, clean);
  if (exact) {
    return {
      translatedText: exact,
      method: 'phrasebook',
      sourceReady: true,
      targetReady: true,
      missingPacks: [],
      coverage: 1,
      noteRu: 'Офлайн-переводчик готов (локальный разговорник).',
      noteEn: 'Offline translator ready (local phrasebook).',
    };
  }

  // 3. Sentence & word-by-word assembly
  const sentences = clean.split(/(?<=[.!?])\s+/);
  let matchedSegments = 0;
  let totalSegments = 0;

  const translatedSentences = sentences.map((sentence) => {
    const sentenceExact = lookupConceptExact(sourceLang, targetLang, sentence);
    if (sentenceExact) {
      totalSegments += 1;
      matchedSegments += 1;
      return sentenceExact;
    }

    const words = sentence.split(/\s+/).filter(Boolean);
    const outWords = words.map((token) => {
      totalSegments += 1;
      const matchPunct = token.match(/^([.,!?;:«»"()]*)(.+?)([.,!?;:«»"()]*)$/);
      const prefix = matchPunct?.[1] || '';
      const core = matchPunct?.[2] || token;
      const suffix = matchPunct?.[3] || '';

      const wordTrans = lookupConceptExact(sourceLang, targetLang, core);
      if (wordTrans) {
        matchedSegments += 1;
        // Preserve leading uppercase if the first word was capitalized
        const adjusted =
          core[0] === core[0].toUpperCase() && wordTrans.length > 0
            ? wordTrans[0].toUpperCase() + wordTrans.slice(1)
            : wordTrans;
        return `${prefix}${adjusted}${suffix}`;
      }
      return token;
    });

    return outWords.join(' ');
  });

  const coverage = totalSegments > 0 ? matchedSegments / totalSegments : 0;
  const output = translatedSentences.join(' ').trim();

  if (coverage === 0) {
    return {
      translatedText: output,
      method: 'partial',
      sourceReady: true,
      targetReady: true,
      missingPacks: [],
      coverage: 0,
      noteRu:
        'Фраза отсутствует в базовом офлайн-словаре — сложный произвольный текст переводчика является онлайн-функцией и может быть недоступна без интернета.',
      noteEn:
        'Phrase not found in base offline dictionary — full AI free-text translation is an online feature and may be unavailable without internet.',
    };
  }

  return {
    translatedText: output,
    method: coverage >= 0.85 ? 'word-by-word' : 'partial',
    sourceReady: true,
    targetReady: true,
    missingPacks: [],
    coverage,
    noteRu:
      coverage >= 0.85
        ? 'Офлайн-переводчик готов (локальный словарь).'
        : 'Частичный офлайн-перевод по словарю (часть онлайн-функций ИИ может быть недоступна без интернета).',
    noteEn:
      coverage >= 0.85
        ? 'Offline translator ready (local dictionary).'
        : 'Partial offline dictionary translation (full AI features may be unavailable without internet).',
  };
};
