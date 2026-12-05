import { callServerGemini, MODEL_FREE } from './geminiService';

const TEXT_CACHE_STORAGE_KEY = 'dw_feedback_text_cache_v2';
const NAME_CACHE_STORAGE_KEY = 'dw_feedback_name_cache_v2';

export const ADMIN_TITLE_TRANSLATIONS: Record<string, string> = {
  ru: 'Администратор DuoWindo6601',
  en: 'DuoWindo6601 Administrator',
  de: 'DuoWindo6601-Administrator',
  fr: 'Administrateur DuoWindo6601',
  es: 'Administrador de DuoWindo6601',
  ja: 'DuoWindo6601 管理者',
  zh: 'DuoWindo6601 管理员',
  ar: 'مسؤول DuoWindo6601',
  pt: 'Administrador DuoWindo6601',
  it: 'Amministratore DuoWindo6601',
  tr: 'DuoWindo6601 Yöneticisi',
  ko: 'DuoWindo6601 관리자',
  hi: 'DuoWindo6601 प्रशासक',
  pl: 'Administrator DuoWindo6601',
  id: 'Administrator DuoWindo6601',
  bn: 'DuoWindo6601 প্রশাসক',
  th: 'ผู้ดูแลระบบ DuoWindo6601',
  vi: 'Quản trị viên DuoWindo6601',
  kk: 'DuoWindo6601 Әкімшісі',
  uz: 'DuoWindo6601 Administratori',
  hy: 'DuoWindo6601 Ադմինիստրատոր',
  ka: 'DuoWindo6601 ადმინისტრატორი',
  az: 'DuoWindo6601 Administratoru'
};

export const FULL_NAME_DICTIONARY: Record<string, Record<string, string>> = {
  'Мария С.': { ru: 'Мария С.', en: 'Maria S.', de: 'Maria S.', fr: 'Marie S.', es: 'María S.', pt: 'Maria S.', it: 'Maria S.', tr: 'Maria S.', pl: 'Maria S.', id: 'Maria S.', vi: 'Maria S.', uz: 'Mariya S.', az: 'Mariya S.', ja: 'マリア S.', zh: '玛丽亚 S.', ar: 'ماريا س.', ko: '마리아 S.', hi: 'मारिया S.', bn: 'মারিয়া S.', th: 'มาเรีย S.', kk: 'Мария С.', hy: 'Մարիա Ս.', ka: 'მარია ს.' },
  'Игорь Н.': { ru: 'Игорь Н.', en: 'Igor N.', de: 'Igor N.', fr: 'Igor N.', es: 'Ígor N.', pt: 'Igor N.', it: 'Igor N.', tr: 'İgor N.', pl: 'Igor N.', id: 'Igor N.', vi: 'Igor N.', uz: 'Igor N.', az: 'İqor N.', ja: 'イーゴリ N.', zh: '伊戈尔 N.', ar: 'إيغور ن.', ko: '이고르 N.', hi: 'इगोर N.', bn: 'ইগর N.', th: 'อีกอร์ N.', kk: 'Игорь Н.', hy: 'Իգոր Ն.', ka: 'იგორ ნ.' },
  'София П.': { ru: 'София П.', en: 'Sophia P.', de: 'Sophia P.', fr: 'Sophie P.', es: 'Sofía P.', pt: 'Sofia P.', it: 'Sofia P.', tr: 'Sofya P.', pl: 'Zofia P.', id: 'Sophia P.', vi: 'Sophia P.', uz: 'Sofiya P.', az: 'Sofiya P.', ja: 'ソフィア P.', zh: '索菲亚 P.', ar: 'صوفيا ب.', ko: '소피아 P.', hi: 'सोफ़िया P.', bn: 'সোফিয়া P.', th: 'โซเฟีย P.', kk: 'София П.', hy: 'Սոֆյա Պ.', ka: 'სოფია პ.' },
  'Максим Р.': { ru: 'Максим Р.', en: 'Maxim R.', de: 'Maxim R.', fr: 'Maxime R.', es: 'Máximo R.', pt: 'Máximo R.', it: 'Massimo R.', tr: 'Maksim R.', pl: 'Maksym R.', id: 'Maxim R.', vi: 'Maxim R.', uz: 'Maksim R.', az: 'Maksim R.', ja: 'マキシム R.', zh: '马克西姆 R.', ar: 'مكسيم ر.', ko: '막심 R.', hi: 'मैक्सिम R.', bn: 'ম্যাক্সিম R.', th: 'แม็กซิม R.', kk: 'Максим Р.', hy: 'Մաքսիմ Ռ.', ka: 'მაქსიმ რ.' },
  'Анастасия Б.': { ru: 'Анастасия Б.', en: 'Anastasia B.', de: 'Anastasia B.', fr: 'Anastasia B.', es: 'Anastasia B.', pt: 'Anastásia B.', it: 'Anastasia B.', tr: 'Anastasiya B.', pl: 'Anastazja B.', id: 'Anastasia B.', vi: 'Anastasia B.', uz: 'Anastasiya B.', az: 'Anastasiya B.', ja: 'アナスタシア B.', zh: '阿纳斯塔西娅 B.', ar: 'أناستاسيا ب.', ko: '아나스타시아 B.', hi: 'अनास्तासिया B.', bn: 'আনাস্তাসিয়া B.', th: 'อนาสตาเซีย B.', kk: 'Анастасия Б.', hy: 'Անաստասիա Բ.', ka: 'ანასტასია ბ.' },
  'Владимир Т.': { ru: 'Владимир Т.', en: 'Vladimir T.', de: 'Wladimir T.', fr: 'Vladimir T.', es: 'Vladímir T.', pt: 'Vladimir T.', it: 'Vladimir T.', tr: 'Vladimir T.', pl: 'Władimir T.', id: 'Vladimir T.', vi: 'Vladimir T.', uz: 'Vladimir T.', az: 'Vladimir T.', ja: 'ウラジーミル T.', zh: '弗拉基米尔 T.', ar: 'فلاديمير ت.', ko: '블라디미르 T.', hi: 'व्लादिमीर T.', bn: 'ভ্লাদিমির T.', th: 'วลาดิมีร์ T.', kk: 'Владимир Т.', hy: 'Վլադիմիր Տ.', ka: 'ვლადიმირ ტ.' },
  'Ольга И.': { ru: 'Ольга И.', en: 'Olga I.', de: 'Olga I.', fr: 'Olga I.', es: 'Olga I.', pt: 'Olga I.', it: 'Olga I.', tr: 'Olga İ.', pl: 'Olga I.', id: 'Olga I.', vi: 'Olga I.', uz: 'Olga I.', az: 'Olqa İ.', ja: 'オリガ I.', zh: '奥尔加 I.', ar: 'أولغا إ.', ko: '올가 I.', hi: 'ओल्गा I.', bn: 'ওলগা I.', th: 'โอลก้า I.', kk: 'Ольга И.', hy: 'Օլգա Ի.', ka: 'ოლგა ი.' },
  'Роман Е.': { ru: 'Роман Е.', en: 'Roman E.', de: 'Roman E.', fr: 'Romain E.', es: 'Román E.', pt: 'Romano E.', it: 'Romano E.', tr: 'Roman E.', pl: 'Roman E.', id: 'Roman E.', vi: 'Roman E.', uz: 'Roman E.', az: 'Roman E.', ja: 'ロマン E.', zh: '罗曼 E.', ar: 'رومان ي.', ko: '로만 E.', hi: 'रोमन E.', bn: 'রোমান E.', th: 'โรมัน E.', kk: 'Роман Е.', hy: 'Ռոման Ե.', ka: 'რომან ე.' },
  'Виктория Г.': { ru: 'Виктория Г.', en: 'Victoria G.', de: 'Viktoria G.', fr: 'Victoria G.', es: 'Victoria G.', pt: 'Vitória G.', it: 'Vittoria G.', tr: 'Viktorya G.', pl: 'Wiktoria G.', id: 'Victoria G.', vi: 'Victoria G.', uz: 'Viktoriya G.', az: 'Viktoriya Q.', ja: 'ヴィクトリア G.', zh: '维多利亚 G.', ar: 'فيكتوريا غ.', ko: '빅토리아 G.', hi: 'विक्टोरिया G.', bn: 'ভিক্টোরিয়া G.', th: 'วิกตอเรีย G.', kk: 'Виктория Г.', hy: 'Վիկտորիա Գ.', ka: 'ვიქტორია გ.' },
  'Артём Д.': { ru: 'Артём Д.', en: 'Artyom D.', de: 'Artjom D.', fr: 'Artyom D.', es: 'Artiom D.', pt: 'Artyom D.', it: 'Artyom D.', tr: 'Artyom D.', pl: 'Artiom D.', id: 'Artyom D.', vi: 'Artyom D.', uz: 'Artyom D.', az: 'Artyom D.', ja: 'アルチョム D.', zh: '阿尔乔姆 D.', ar: 'أرتيوم د.', ko: '아르툠 D.', hi: 'आर्ट्योम D.', bn: 'আর্টিওম D.', th: 'อาร์ตอม D.', kk: 'Артём Д.', hy: 'Արտյոմ Դ.', ka: 'არტიომ დ.' },
  'Екатерина Л.': { ru: 'Екатерина Л.', en: 'Ekaterina L.', de: 'Katharina L.', fr: 'Catherine L.', es: 'Catalina L.', pt: 'Catarina L.', it: 'Caterina L.', tr: 'Yekaterina L.', pl: 'Katarzyna L.', id: 'Ekaterina L.', vi: 'Ekaterina L.', uz: 'Yekaterina L.', az: 'Yekaterina L.', ja: 'エカテリーナ L.', zh: '叶卡捷琳娜 L.', ar: 'يكاترينا ل.', ko: '예카테리나 L.', hi: 'येकातेरिना L.', bn: 'একাটেরিনা L.', th: 'เยคาเตรินา L.', kk: 'Екатерина Л.', hy: 'Եկատերինա Լ.', ka: 'ეკატერინა ლ.' },
  'Денис М.': { ru: 'Денис М.', en: 'Denis M.', de: 'Denis M.', fr: 'Denis M.', es: 'Denís M.', pt: 'Dinis M.', it: 'Denis M.', tr: 'Denis M.', pl: 'Denis M.', id: 'Denis M.', vi: 'Denis M.', uz: 'Denis M.', az: 'Denis M.', ja: 'デニス M.', zh: '丹尼斯 M.', ar: 'دينيس م.', ko: '데니스 M.', hi: 'डेनिस M.', bn: 'ডেনিস M.', th: 'เดนิส M.', kk: 'Денис М.', hy: 'Դենիս Մ.', ka: 'დენის მ.' },
  'Константин П.': { ru: 'Константин П.', en: 'Konstantin P.', de: 'Konstantin P.', fr: 'Constantin P.', es: 'Constantino P.', pt: 'Constantino P.', it: 'Costantino P.', tr: 'Konstantin P.', pl: 'Konstantyn P.', id: 'Konstantin P.', vi: 'Konstantin P.', uz: 'Konstantin P.', az: 'Konstantin P.', ja: 'コンスタンチン P.', zh: '康斯坦丁 P.', ar: 'قسطنطين ب.', ko: '콘스탄틴 P.', hi: 'कॉन्स्टेंटिन P.', bn: 'কনস্টান্টিন P.', th: 'คอนสแตนติน P.', kk: 'Константин П.', hy: 'Կոնստանտին Պ.', ka: 'კონსტანტინ პ.' },
  'Анна Т.': { ru: 'Анна Т.', en: 'Anna T.', de: 'Anna T.', fr: 'Anne T.', es: 'Ana T.', pt: 'Ana T.', it: 'Anna T.', tr: 'Anna T.', pl: 'Anna T.', id: 'Anna T.', vi: 'Anna T.', uz: 'Anna T.', az: 'Anna T.', ja: 'アンナ T.', zh: '安娜 T.', ar: 'آنا ت.', ko: '안나 T.', hi: 'अन्ना T.', bn: 'আন্না T.', th: 'แอนนา T.', kk: 'Анна Т.', hy: 'Աննա Տ.', ka: 'ანა ტ.' },
  'Михаил С.': { ru: 'Михаил С.', en: 'Mikhail S.', de: 'Michail S.', fr: 'Michel S.', es: 'Mijaíl S.', pt: 'Miguel S.', it: 'Michele S.', tr: 'Mihail S.', pl: 'Michał S.', id: 'Mikhail S.', vi: 'Mikhail S.', uz: 'Mixail S.', az: 'Mixail S.', ja: 'ミハイル S.', zh: '米哈伊尔 S.', ar: 'ميخائيل س.', ko: '미하일 S.', hi: 'मिखाइल S.', bn: 'মিখাইল S.', th: 'มิคาอิล S.', kk: 'Михаил С.', hy: 'Միխայիլ Ս.', ka: 'მიხეილ ს.' },
  'Сергей К.': { ru: 'Сергей К.', en: 'Sergey K.', de: 'Sergej K.', fr: 'Serge K.', es: 'Serguéi K.', pt: 'Sérgio K.', it: 'Sergio K.', tr: 'Sergey K.', pl: 'Siergiej K.', id: 'Sergey K.', vi: 'Sergey K.', uz: 'Sergey K.', az: 'Sergey K.', ja: 'セルゲイ K.', zh: '谢尔盖 K.', ar: 'سيرغي ك.', ko: '세르게이 K.', hi: 'सर्गेई K.', bn: 'সার্গেই K.', th: 'เซอร์เกย์ K.', kk: 'Сергей К.', hy: 'Սերգեյ Կ.', ka: 'სერგეი კ.' },
  'Азамат К.': { ru: 'Азамат К.', en: 'Azamat K.', de: 'Asamat K.', fr: 'Azamat K.', es: 'Azamat K.', pt: 'Azamat K.', it: 'Azamat K.', tr: 'Azamat K.', pl: 'Azamat K.', id: 'Azamat K.', vi: 'Azamat K.', uz: 'Azamat K.', az: 'Azamat K.', ja: 'アザマト K.', zh: '阿扎马特 K.', ar: 'أزامات ك.', ko: '아자마트 K.', hi: 'अज़मत K.', bn: 'আজামত K.', th: 'อาซามัต K.', kk: 'Азамат Қ.', hy: 'Ազամատ Կ.', ka: 'აზამატ კ.' },
  'Айпери М.': { ru: 'Айпери М.', en: 'Aiperi M.', de: 'Aiperi M.', fr: 'Aïperi M.', es: 'Aiperi M.', pt: 'Aiperi M.', it: 'Aiperi M.', tr: 'Ayperi M.', pl: 'Aiperi M.', id: 'Aiperi M.', vi: 'Aiperi M.', uz: 'Ayperi M.', az: 'Ayperi M.', ja: 'アイペリ M.', zh: '艾佩里 M.', ar: 'أيبيري م.', ko: '아이페리 M.', hi: 'आइपेरी M.', bn: 'আইপেরি M.', th: 'ไอเปรี M.', kk: 'Айпері М.', hy: 'Այպերի Մ.', ka: 'აიპერი მ.' },
  'Нурсултан Ж.': { ru: 'Нурсултан Ж.', en: 'Nursultan Zh.', de: 'Nursultan Sch.', fr: 'Noursoultan J.', es: 'Nursultán Zh.', pt: 'Nursultan J.', it: 'Nursultan Zh.', tr: 'Nursultan J.', pl: 'Nursułtan Ż.', id: 'Nursultan Zh.', vi: 'Nursultan Zh.', uz: 'Nursulton J.', az: 'Nursultan J.', ja: 'ヌルスルタン Zh.', zh: '努尔苏丹 Zh.', ar: 'نورسلطان ج.', ko: '누르술탄 J.', hi: 'नूरसुल्तान J.', bn: 'নুরসুলতান J.', th: 'นูร์ซุลตัน J.', kk: 'Нұрсұлтан Ж.', hy: 'Նուրսուլթան Ժ.', ka: 'ნურსულთან ჟ.' },
  'Зарина В.': { ru: 'Зарина В.', en: 'Zarina V.', de: 'Sarina W.', fr: 'Zarina V.', es: 'Zarina V.', pt: 'Zarina V.', it: 'Zarina V.', tr: 'Zarina V.', pl: 'Zarina W.', id: 'Zarina V.', vi: 'Zarina V.', uz: 'Zarina V.', az: 'Zarina V.', ja: 'ザリナ V.', zh: '扎丽娜 V.', ar: 'زارينا ف.', ko: '자리나 V.', hi: 'ज़रीना V.', bn: 'জারিনা V.', th: 'ซารีนา V.', kk: 'Зарина В.', hy: 'Զարինա Վ.', ka: 'ზარინა ვ.' },
  'Тимур А.': { ru: 'Тимур А.', en: 'Timur A.', de: 'Timur A.', fr: 'Timour A.', es: 'Timur A.', pt: 'Timur A.', it: 'Timur A.', tr: 'Timur A.', pl: 'Timur A.', id: 'Timur A.', vi: 'Timur A.', uz: 'Temur A.', az: 'Teymur A.', ja: 'ティムール A.', zh: '帖木儿 A.', ar: 'تيمور أ.', ko: '티무르 A.', hi: 'तिमूर A.', bn: 'তিমুর A.', th: 'ตีมูร์ A.', kk: 'Темір А.', hy: 'Թիմուր Ա.', ka: 'თემურ ა.' },
  'Данияр С.': { ru: 'Данияр С.', en: 'Daniyar S.', de: 'Danijar S.', fr: 'Daniyar S.', es: 'Daniyar S.', pt: 'Daniyar S.', it: 'Daniyar S.', tr: 'Daniyar S.', pl: 'Daniyar S.', id: 'Daniyar S.', vi: 'Daniyar S.', uz: 'Daniyor S.', az: 'Daniyar S.', ja: 'ダニヤル S.', zh: '达尼亚尔 S.', ar: 'دانيار س.', ko: '다니야르 S.', hi: 'दानियार S.', bn: 'দানিয়াল S.', th: 'ดานิยาร์ S.', kk: 'Данияр С.', hy: 'Դանիյար Ս.', ka: 'დანიარ ს.' },
  'Армен К.': { ru: 'Армен К.', en: 'Armen K.', de: 'Armen K.', fr: 'Armen K.', es: 'Armen K.', pt: 'Armen K.', it: 'Armen K.', tr: 'Armen K.', pl: 'Armen K.', id: 'Armen K.', vi: 'Armen K.', uz: 'Armen K.', az: 'Armen K.', ja: 'アルメン K.', zh: '阿尔门 K.', ar: 'أرمين ك.', ko: '아르멘 K.', hi: 'आर्मेन K.', bn: 'আর্মেন K.', th: 'อาร์เมน K.', kk: 'Армен К.', hy: 'Արմեն Կ.', ka: 'არმენ კ.' },
  'Гульнара Т.': { ru: 'Гульнара Т.', en: 'Gulnara T.', de: 'Gulnara T.', fr: 'Goulnara T.', es: 'Gulnara T.', pt: 'Gulnara T.', it: 'Gulnara T.', tr: 'Gülnara T.', pl: 'Gulnara T.', id: 'Gulnara T.', vi: 'Gulnara T.', uz: 'Gulnora T.', az: 'Gülnarə T.', ja: 'グルナラ T.', zh: '古丽娜拉 T.', ar: 'غولنارا ت.', ko: '굴나라 T.', hi: 'गुलनारा T.', bn: 'গুলনারা T.', th: 'กูลนารา T.', kk: 'Гүлнара Т.', hy: 'Գուլնարա Տ.', ka: 'გულნარა ტ.' },
  'Alexander W.': { ru: 'Александр В.', en: 'Alexander W.', de: 'Alexander W.', fr: 'Alexandre W.', es: 'Alejandro W.', pt: 'Alexandre W.', it: 'Alessandro W.', tr: 'Aleksandr W.', pl: 'Aleksander W.', id: 'Alexander W.', vi: 'Alexander W.', uz: 'Aleksandr W.', az: 'Aleksandr W.', ja: 'アレクサンダー W.', zh: '亚历山大 W.', ar: 'ألكسندر و.', ko: '알렉산더 W.', hi: 'अलेक्जेंडर W.', bn: 'আলেকজান্ডার W.', th: 'อเล็กซานเดอร์ W.', kk: 'Александр В.', hy: 'Ալեքսանդր Վ.', ka: 'ალექსანდრ ვ.' },
  'Sophie M.': { ru: 'Софи М.', en: 'Sophie M.', de: 'Sophie M.', fr: 'Sophie M.', es: 'Sofía M.', pt: 'Sofia M.', it: 'Sofia M.', tr: 'Sofi M.', pl: 'Zofia M.', id: 'Sophie M.', vi: 'Sophie M.', uz: 'Sofi M.', az: 'Sofi M.', ja: 'ソフィー M.', zh: '索菲 M.', ar: 'سوفي م.', ko: '소피 M.', hi: 'सोफ़ी M.', bn: 'সোফি M.', th: 'โซฟี M.', kk: 'Софи М.', hy: 'Սոֆի Մ.', ka: 'სოფი მ.' },
  'Lucas B.': { ru: 'Лукас Б.', en: 'Lucas B.', de: 'Lukas B.', fr: 'Lucas B.', es: 'Lucas B.', pt: 'Lucas B.', it: 'Luca B.', tr: 'Lukas B.', pl: 'Łukasz B.', id: 'Lucas B.', vi: 'Lucas B.', uz: 'Lukas B.', az: 'Lukas B.', ja: 'ルーカス B.', zh: '卢卡斯 B.', ar: 'لوكاس ب.', ko: '루카스 B.', hi: 'लूकस B.', bn: 'লুকাস B.', th: 'ลูคัส B.', kk: 'Лукас Б.', hy: 'Լուկաս Բ.', ka: 'ლუკას ბ.' },
  'Emma K.': { ru: 'Эмма К.', en: 'Emma K.', de: 'Emma K.', fr: 'Emma K.', es: 'Emma K.', pt: 'Ema K.', it: 'Emma K.', tr: 'Emma K.', pl: 'Emma K.', id: 'Emma K.', vi: 'Emma K.', uz: 'Emma K.', az: 'Emma K.', ja: 'エマ K.', zh: '艾玛 K.', ar: 'إيما ك.', ko: '엠마 K.', hi: 'एम्मा K.', bn: 'এমা K.', th: 'เอ็มม่า K.', kk: 'Эмма К.', hy: 'Էմմա Կ.', ka: 'ემა კ.' },
  'Carlos R.': { ru: 'Карлос Р.', en: 'Carlos R.', de: 'Carlos R.', fr: 'Carlos R.', es: 'Carlos R.', pt: 'Carlos R.', it: 'Carlo R.', tr: 'Karlos R.', pl: 'Karol R.', id: 'Carlos R.', vi: 'Carlos R.', uz: 'Karlos R.', az: 'Karlos R.', ja: 'カルロス R.', zh: '卡洛斯 R.', ar: 'كارلوس ر.', ko: '카를로스 R.', hi: 'कार्लोस R.', bn: 'কার্লোস R.', th: 'คาร์ลอส R.', kk: 'Карлос Р.', hy: 'Կառլոս Ռ.', ka: 'კარლოს რ.' },
  'Kenji T.': { ru: 'Кэндзи Т.', en: 'Kenji T.', de: 'Kenji T.', fr: 'Kenji T.', es: 'Kenji T.', pt: 'Kenji T.', it: 'Kenji T.', tr: 'Kenji T.', pl: 'Kenji T.', id: 'Kenji T.', vi: 'Kenji T.', uz: 'Kenji T.', az: 'Kenji T.', ja: 'ケンジ T.', zh: '健二 T.', ar: 'كينجي ت.', ko: '겐지 T.', hi: 'केंजी T.', bn: 'কেনজি T.', th: 'เคนจิ T.', kk: 'Кэндзи Т.', hy: 'Կենջի Տ.', ka: 'კენჯი ტ.' },
  'Mei L.': { ru: 'Мэй Л.', en: 'Mei L.', de: 'Mei L.', fr: 'Mei L.', es: 'Mei L.', pt: 'Mei L.', it: 'Mei L.', tr: 'Mey L.', pl: 'Mei L.', id: 'Mei L.', vi: 'Mei L.', uz: 'Mey L.', az: 'Mey L.', ja: 'メイ L.', zh: '美 L.', ar: 'مي ل.', ko: '메이 L.', hi: 'मेई L.', bn: 'মেই L.', th: 'เหม่ย L.', kk: 'Мэй Л.', hy: 'Մեյ Լ.', ka: 'მეი ლ.' },
  'Amira H.': { ru: 'Амира Х.', en: 'Amira H.', de: 'Amira H.', fr: 'Amira H.', es: 'Amira H.', pt: 'Amira H.', it: 'Amira H.', tr: 'Emira H.', pl: 'Amira H.', id: 'Amira H.', vi: 'Amira H.', uz: 'Amira H.', az: 'Əmirə H.', ja: 'アミラ H.', zh: '阿米拉 H.', ar: 'أميرة ح.', ko: '아미라 H.', hi: 'अमीरा H.', bn: 'আমিরা H.', th: 'อามีรา H.', kk: 'Амира Х.', hy: 'Ամիրա Հ.', ka: 'ამირა ჰ.' },
  'Пользователь': { ru: 'Пользователь', en: 'User', de: 'Benutzer', fr: 'Utilisateur', es: 'Usuario', ja: 'ユーザー', zh: '用户', ar: 'مستخدم', pt: 'Usuário', it: 'Utente', tr: 'Kullanıcı', ko: '사용자', hi: 'उपयोगकर्ता', pl: 'Użytkownik', id: 'Pengguna', bn: 'ব্যবহারকারী', th: 'ผู้ใช้', vi: 'Người dùng', kk: 'Пайдаланушы', uz: 'Foydalanuvchi', hy: 'Օգտատեր', ka: 'მომხმარებელი', az: 'İstifadəçi' },
  'Гость': { ru: 'Гость', en: 'Guest', de: 'Gast', fr: 'Invité', es: 'Invitado', ja: 'ゲスト', zh: '访客', ar: 'ضيف', pt: 'Convidado', it: 'Ospite', tr: 'Misafir', ko: '게스트', hi: 'अतिथि', pl: 'Gość', id: 'Tamu', bn: 'অতিথি', th: 'ผู้เยี่ยมชม', vi: 'Khách', kk: 'Қонақ', uz: 'Mehmon', hy: 'Հյուր', ka: 'სტუმარი', az: 'Qonaq' }
};

export const COURSE_NAME_TRANSLATIONS: Record<string, Record<string, string>> = {
  'Общий отзыв о DuoWindo6601': {
    ru: 'Общий отзыв о DuoWindo6601', en: 'General DuoWindo6601 Review', de: 'Allgemeine DuoWindo6601-Bewertung',
    fr: 'Avis général sur DuoWindo6601', es: 'Reseña general de DuoWindo6601', ja: 'DuoWindo6601 総合レビュー',
    zh: 'DuoWindo6601 综合评价', ar: 'تقييم عام حول DuoWindo6601', pt: 'Avaliação geral do DuoWindo6601',
    it: 'Recensione generale DuoWindo6601', tr: 'Genel DuoWindo6601 İncelemesi', ko: 'DuoWindo6601 전체 리뷰',
    hi: 'DuoWindo6601 सामान्य समीक्षा', pl: 'Ogólna opinia o DuoWindo6601', id: 'Ulasan Umum DuoWindo6601',
    bn: 'DuoWindo6601 সাধারণ পর্যালোচনা', th: 'รีวิวทั่วไปของ DuoWindo6601', vi: 'Đánh giá chung về DuoWindo6601',
    kk: 'DuoWindo6601 туралы жалпы пікір', uz: 'DuoWindo6601 haqida umumiy fikr', hy: 'DuoWindo6601 ընդհանուր կարծիք',
    ka: 'DuoWindo6601 ზოგადი მიმოხილვა', az: 'DuoWindo6601 ümumi rəy'
  },
  'Казахский язык': {
    ru: 'Казахский язык', en: 'Kazakh Language', de: 'Kasachisch', fr: 'Kazakh', es: 'Idioma kazajo',
    ja: 'カザフ語', zh: '哈萨克语', ar: 'اللغة الكازاخية', pt: 'Cazaque', it: 'Kazako', tr: 'Kazakça',
    ko: '카자흐어', hi: 'कज़ाख़ भाषा', pl: 'Język kazachski', id: 'Bahasa Kazakh', bn: 'কাজাখ ভাষা',
    th: 'ภาษาคาซัค', vi: 'Tiếng Kazakh', kk: 'Қазақ тілі', uz: 'Qozoq tili', hy: 'Ղազախերեն', ka: 'ყაზახური ენა', az: 'Qazax dili'
  },
  'Узбекский язык': {
    ru: 'Узбекский язык', en: 'Uzbek Language', de: 'Usbekisch', fr: 'Ouzbek', es: 'Idioma uzbeko',
    ja: 'ウズベク語', zh: '乌兹别克语', ar: 'اللغة الأوزبكية', pt: 'Uzbeque', it: 'Uzbeco', tr: 'Özbekçe',
    ko: '우즈베크어', hi: 'उज़्बेक भाषा', pl: 'Język uzbecki', id: 'Bahasa Uzbek', bn: 'উজবেক ভাষা',
    th: 'ภาษาอุซเบก', vi: 'Tiếng Uzbek', kk: 'Өзбек тілі', uz: 'Oʻzbek tili', hy: 'Ուզբեկերեն', ka: 'უზბეკური ენა', az: 'Özbək dili'
  },
  'Армянский язык': {
    ru: 'Армянский язык', en: 'Armenian Language', de: 'Armenisch', fr: 'Arménien', es: 'Idioma armenio',
    ja: 'アルメニア語', zh: '亚美尼亚语', ar: 'اللغة الأرمنية', pt: 'Armênio', it: 'Armeno', tr: 'Ermenice',
    ko: '아르메니아어', hi: 'आर्मेनियाई भाषा', pl: 'Język ormiański', id: 'Bahasa Armenia', bn: 'আর্মেনীয় ভাষা',
    th: 'ภาษาอาร์เมเนีย', vi: 'Tiếng Armenia', kk: 'Армян тілі', uz: 'Arman tili', hy: 'Հայերեն', ka: 'სომხური ენა', az: 'Erməni dili'
  },
  'Грузинский язык': {
    ru: 'Грузинский язык', en: 'Georgian Language', de: 'Georgisch', fr: 'Géorgien', es: 'Idioma georgiano',
    ja: 'ジョージア語', zh: '格鲁吉亚语', ar: 'اللغة الجورجية', pt: 'Georgiano', it: 'Georgiano', tr: 'Gürcüce',
    ko: '조지아어', hi: 'जॉर्जियाई भाषा', pl: 'Język gruziński', id: 'Bahasa Georgia', bn: 'জর্জীয় ভাষা',
    th: 'ภาษาจอร์เจีย', vi: 'Tiếng Georgia', kk: 'Грузин тілі', uz: 'Gruzin tili', hy: 'Վրացերեն', ka: 'ქართული ენა', az: 'Gürcü dili'
  },
  'Азербайджанский язык': {
    ru: 'Азербайджанский язык', en: 'Azerbaijani Language', de: 'Aserbaidschanisch', fr: 'Azéri', es: 'Idioma azerbaiyano',
    ja: 'アゼルバイジャン語', zh: '阿塞拜疆语', ar: 'اللغة الأذربيجانية', pt: 'Azerbaijano', it: 'Azero', tr: 'Azerice',
    ko: '아제르바이잔어', hi: 'अज़रबैजानी भाषा', pl: 'Język azerski', id: 'Bahasa Azerbaijan', bn: 'আজারবাইজানি ভাষা',
    th: 'ภาษาอาเซอร์ไบจาน', vi: 'Tiếng Azerbaijan', kk: 'Әзірбайжан тілі', uz: 'Ozarbayjon tili', hy: 'Ադրբեջաներեն', ka: 'აზერბაიჯანული ენა', az: 'Azərbaycan dili'
  },
  'Английский язык': {
    ru: 'Английский язык', en: 'English Language', de: 'Englisch', fr: 'Anglais', es: 'Idioma inglés',
    ja: '英語', zh: '英语', ar: 'اللغة الإنجليزية', pt: 'Inglês', it: 'Inglese', tr: 'İngilizce',
    ko: '영어', hi: 'अंग्रेज़ी', pl: 'Język angielski', id: 'Bahasa Inggris', bn: 'ইংরেজি',
    th: 'ภาษาอังกฤษ', vi: 'Tiếng Anh', kk: 'Ағылшын тілі', uz: 'Ingliz tili', hy: 'Անգլերեն', ka: 'ინგლისური ენა', az: 'İngilis dili'
  },
  'Немецкий язык': {
    ru: 'Немецкий язык', en: 'German Language', de: 'Deutsch', fr: 'Allemand', es: 'Idioma alemán',
    ja: 'ドイツ語', zh: '德语', ar: 'اللغة الألمانية', pt: 'Alemão', it: 'Tedesco', tr: 'Almanca',
    ko: '독일어', hi: 'जर्मन', pl: 'Język niemiecki', id: 'Bahasa Jerman', bn: 'জার্মান',
    th: 'ภาษาเยอรมัน', vi: 'Tiếng Đức', kk: 'Неміс тілі', uz: 'Nemis tili', hy: 'Գերմաներեն', ka: 'გერმანული ენა', az: 'Alman dili'
  },
  'Французский язык': {
    ru: 'Французский язык', en: 'French Language', de: 'Französisch', fr: 'Français', es: 'Idioma francés',
    ja: 'フランス語', zh: '法语', ar: 'اللغة الفرنسية', pt: 'Francês', it: 'Francese', tr: 'Fransızca',
    ko: '프랑스어', hi: 'फ़्रेंच', pl: 'Język francuski', id: 'Bahasa Prancis', bn: 'ফরাসি',
    th: 'ภาษาฝรั่งเศส', vi: 'Tiếng Pháp', kk: 'Француз тілі', uz: 'Fransuz tili', hy: 'Ֆրանսերեն', ka: 'ფრანგული ენა', az: 'Fransız dili'
  },
  'Испанский язык': {
    ru: 'Испанский язык', en: 'Spanish Language', de: 'Spanisch', fr: 'Espagnol', es: 'Idioma español',
    ja: 'スペイン語', zh: '西班牙语', ar: 'اللغة الإسبانية', pt: 'Espanhol', it: 'Spagnolo', tr: 'İspanyolca',
    ko: '스페인어', hi: 'स्पेनिश', pl: 'Język hiszpański', id: 'Bahasa Spanyol', bn: 'স্প্যানিশ',
    th: 'ภาษาสเปน', vi: 'Tiếng Tây Ban Nha', kk: 'Испан тілі', uz: 'Ispan tili', hy: 'Իսպաներեն', ka: 'ესპანური ენა', az: 'İspan dili'
  },
  'Японский язык': {
    ru: 'Японский язык', en: 'Japanese Language', de: 'Japanisch', fr: 'Japonais', es: 'Idioma japonés',
    ja: '日本語', zh: '日语', ar: 'اللغة اليابانية', pt: 'Japonês', it: 'Giapponese', tr: 'Japonca',
    ko: '일본어', hi: 'जापानी', pl: 'Język japoński', id: 'Bahasa Jepang', bn: 'জাপানি',
    th: 'ภาษาญี่ปุ่น', vi: 'Tiếng Nhật', kk: 'Жапон тілі', uz: 'Yapon tili', hy: 'Ճապոներեն', ka: 'იაპონური ენა', az: 'Yapon dili'
  },
  'Китайский язык': {
    ru: 'Китайский язык', en: 'Chinese Language', de: 'Chinesisch', fr: 'Chinois', es: 'Idioma chino',
    ja: '中国語', zh: '汉语', ar: 'اللغة الصينية', pt: 'Chinês', it: 'Cinese', tr: 'Çince',
    ko: '중국어', hi: 'चीनी', pl: 'Język chiński', id: 'Bahasa Tionghoa', bn: 'চীনা',
    th: 'ภาษาจีน', vi: 'Tiếng Trung', kk: 'Қытай тілі', uz: 'Xitoy tili', hy: 'Չինարեն', ka: 'ჩინური ენა', az: 'Çin dili'
  },
  'Арабский язык': {
    ru: 'Арабский язык', en: 'Arabic Language', de: 'Arabisch', fr: 'Arabe', es: 'Idioma árabe',
    ja: 'アラビア語', zh: '阿拉伯语', ar: 'اللغة العربية', pt: 'Árabe', it: 'Arabo', tr: 'Arapça',
    ko: '아랍어', hi: 'अरबी', pl: 'Język arabski', id: 'Bahasa Arab', bn: 'আরবি',
    th: 'ภาษาอาหรับ', vi: 'Tiếng Ả Rập', kk: 'Араб тілі', uz: 'Arab tili', hy: 'Արաբերեն', ka: 'არაბული ენა', az: 'Ərəb dili'
  },
  'Корейский язык': {
    ru: 'Корейский язык', en: 'Korean Language', de: 'Koreanisch', fr: 'Coréen', es: 'Idioma coreano',
    ja: '韓国語', zh: '韩语', ar: 'اللغة الكورية', pt: 'Coreano', it: 'Coreano', tr: 'Korece',
    ko: '한국어', hi: 'कोरियाई', pl: 'Język koreański', id: 'Bahasa Korea', bn: 'কোরীয়',
    th: 'ภาษาเกาหลี', vi: 'Tiếng Hàn', kk: 'Корей тілі', uz: 'Koreys tili', hy: 'Կորեերեն', ka: 'კორეული ენა', az: 'Koreya dili'
  },
  'Польский язык': {
    ru: 'Польский язык', en: 'Polish Language', de: 'Polnisch', fr: 'Polonais', es: 'Idioma polaco',
    ja: 'ポーランド語', zh: '波兰语', ar: 'اللغة البولندية', pt: 'Polonês', it: 'Polacco', tr: 'Lehçe',
    ko: '폴란드어', hi: 'पोलिश', pl: 'Język polski', id: 'Bahasa Polandia', bn: 'পোলিশ',
    th: 'ภาษาโปแลนด์', vi: 'Tiếng Ba Lan', kk: 'Поляк тілі', uz: 'Polyak tili', hy: 'Լեհերեն', ka: 'პოლონური ენა', az: 'Polyak dili'
  },
  'Шахматы (Предмет / Игра, не язык)': {
    ru: 'Шахматы (Предмет / Игра, не язык)', en: 'Chess (Subject / Game, non-language)',
    de: 'Schach (Fach / Spiel, keine Sprache)', fr: 'Échecs (Matière / Jeu)', es: 'Ajedrez (Asignatura / Juego)',
    ja: 'チェス（教科・ゲーム）', zh: '国际象棋（学科/游戏）', ar: 'الشطرنج (مادة / لعبة)',
    pt: 'Xadrez (Disciplina / Jogo)', it: 'Scacchi (Materia / Gioco)', tr: 'Satranç (Ders / Oyun)',
    ko: '체스 (과목 / 게임)', hi: 'शतरंज (विषय / खेल)', pl: 'Szachy (Przedmiot / Gra)',
    id: 'Catur (Pelajaran / Gim)', bn: 'দাবা (বিষয় / খেলা)', th: 'หมากรุก (วิชา / เกม)', vi: 'Cờ vua (Môn học / Trò chơi)',
    kk: 'Шахмат (Пән / Ойын)', uz: 'Shaxmat (Fan / Oʻyin)', hy: 'Շախմատ (Առարկա / Խաղ)', ka: 'ჭადრაკი (საგანი / თამაში)', az: 'Şahmat (Fənn / Oyun)'
  },
  'Математика': {
    ru: 'Математика', en: 'Mathematics', de: 'Mathematik', fr: 'Mathématiques', es: 'Matemáticas',
    ja: '数学', zh: '数学', ar: 'الرياضيات', pt: 'Matemática', it: 'Matematica', tr: 'Matematik',
    ko: '수학', hi: 'गणित', pl: 'Matematyka', id: 'Matematika', bn: 'গণিত', th: 'คณิตศาสตร์', vi: 'Toán học',
    kk: 'Математика', uz: 'Matematika', hy: 'Մաթեմատիկա', ka: 'მათემატიკა', az: 'Riyaziyyat'
  },
  'Музыка': {
    ru: 'Музыка', en: 'Music', de: 'Musik', fr: 'Musique', es: 'Música',
    ja: '音楽', zh: '音乐', ar: 'الموسيقى', pt: 'Música', it: 'Musica', tr: 'Müzik',
    ko: '음악', hi: 'संगीत', pl: 'Muzyka', id: 'Musik', bn: 'সংগীত', th: 'ดนตรี', vi: 'Âm nhạc',
    kk: 'Музыка', uz: 'Musiqa', hy: 'Երաժշտություն', ka: 'მუსიკა', az: 'Musiqi'
  },
  'Рисование и Каллиграфия (Курс не является языком • Творчество)': {
    ru: 'Рисование и Каллиграфия (Курс не является языком • Творчество)', en: 'Art & Calligraphy (Not a Language • Creative Studio)',
    de: 'Zeichnen & Kalligraphie (Keine Sprache • Kreativität)', fr: 'Dessin & Calligraphie (Hors langue • Créativité)',
    es: 'Dibujo y Caligrafía (No es idioma • Creatividad)', ja: '絵画と書道（非言語コース・アート）',
    zh: '绘画与书法（非语言课程・艺术创作）', ar: 'الرسم والخط (دورة غير لغوية • إبداع)',
    pt: 'Desenho e Caligrafia (Não é idioma)', it: 'Disegno e Calligrafia (Non è una lingua)',
    tr: 'Çizim ve Kaligrafi (Dil dışı kurs)', ko: '드로잉 및 캘리그라피 (비언어 코스)',
    hi: 'चित्रकला और सुलेख (गैर-भाषा पाठ्यक्रम)', pl: 'Rysunek i Kaligrafia (Kurs niejęzykowy)',
    id: 'Menggambar & Kaligrafi (Bukan Bahasa)', bn: 'চিত্রকলা ও ক্যালিগ্রাফি (অ-ভাষা কোর্স)',
    th: 'วาดภาพและคัดลายมือ (ไม่ใช่หลักสูตรภาษา)', vi: 'Vẽ & Thư pháp (Không phải ngôn ngữ)',
    kk: 'Сурет салу және Каллиграфия (Тілдік емес курс)', uz: 'Rasm va Xattotlik (Til kursi emas)',
    hy: 'Նկարչություն և Գեղագրություն (Ոչ լեզվական)', ka: 'ხატვა და კალიგრაფია (არაენობრივი კურსი)', az: 'Rəsm və Xəttatlıq (Dil kursu deyil)'
  },
  'Программирование': {
    ru: 'Программирование', en: 'Programming', de: 'Programmierung', fr: 'Programmation', es: 'Programación',
    ja: 'プログラミング', zh: '编程', ar: 'البرمجة', pt: 'Programação', it: 'Programmazione', tr: 'Programlama',
    ko: '프로그래밍', hi: 'प्रोग्रामिंग', pl: 'Programowanie', id: 'Pemrograman', bn: 'প্রোগ্রামিং',
    th: 'การเขียนโปรแกรม', vi: 'Lập trình', kk: 'Бағдарламалау', uz: 'Dasturlash', hy: 'Ծրագրավորում', ka: 'პროგრამირება', az: 'Proqramlaşdırma'
  },
  'Логика и Головоломки': {
    ru: 'Логика и Головоломки', en: 'Logic & Puzzles', de: 'Logik & Rätsel', fr: 'Logique et Énigmes', es: 'Lógica y Acertijos',
    ja: 'ロジック＆パズル', zh: '逻辑与谜题', ar: 'المنطق والألغاز', pt: 'Lógica e Quebra-Cabeças', it: 'Logica ed Enigmi', tr: 'Mantık ve Bulmacalar',
    ko: '논리 및 퍼즐', hi: 'तर्क और पहेलियाँ', pl: 'Logika i Łamigłówki', id: 'Logika & Teka-Teki', bn: 'যুক্তি ও ধাঁধা',
    th: 'ตรรกะและปริศนา', vi: 'Logic & Câu đố', kk: 'Логика және Жұмбақтар', uz: 'Mantiq va Boshqotirmalar', hy: 'Տրամաբանություն', ka: 'ლოგიკა და თავსატეხები', az: 'Məntiq və Tapmacalar'
  },
  'Физика и Опыты': {
    ru: 'Физика и Опыты', en: 'Physics & Experiments', de: 'Physik & Experimente', fr: 'Physique et Expériences', es: 'Física y Experimentos',
    ja: '物理と実験', zh: '物理与实验', ar: 'الفيزياء والتجارب', pt: 'Física e Experimentos', it: 'Fisica ed Esperimenti', tr: 'Fizik ve Deneyler',
    ko: '물리학 및 실험', hi: 'भौतिकी और प्रयोग', pl: 'Fizyka i Doświadczenia', id: 'Fisika & Eksperimen', bn: 'পদার্থবিজ্ঞান ও পরীক্ষা',
    th: 'ฟิสิกส์และการทดลอง', vi: 'Vật lý & Thí nghiệm', kk: 'Физика және Тәжірибелер', uz: 'Fizika va Tajribalar', hy: 'Ֆիզիկա', ka: 'ფიზიკა და ცდები', az: 'Fizika və Təcrübələr'
  },
  'Астрономия и Космос': {
    ru: 'Астрономия и Космос', en: 'Astronomy & Space', de: 'Astronomie & Weltraum', fr: 'Astronomie et Espace', es: 'Astronomía y Espacio',
    ja: '天文学と宇宙', zh: '天文学与太空', ar: 'علم الفلك والفضاء', pt: 'Astronomia e Espaço', it: 'Astronomia e Spazio', tr: 'Astronomi ve Uzay',
    ko: '천문학 및 우주', hi: 'खगोल विज्ञान और अंतरिक्ष', pl: 'Astronomia i Kosmos', id: 'Astronomi & Antariksa', bn: 'জ্যোতির্বিজ্ঞান ও মহাকাশ',
    th: 'ดาราศาสตร์และอวกาศ', vi: 'Thiên văn & Vũ trụ', kk: 'Астрономия және Ғарыш', uz: 'Astronomiya va Koinot', hy: 'Աստղագիտություն', ka: 'ასტრონომია და კოსმოსი', az: 'Astronomiya və Kosmos'
  },
  'Финансовая грамотность': {
    ru: 'Финансовая грамотность', en: 'Financial Literacy', de: 'Finanzbildung', fr: 'Éducation financière', es: 'Educación financiera',
    ja: '金融リテラシー', zh: '金融素养', ar: 'الثقافة المالية', pt: 'Educação Financeira', it: 'Educazione Finanziaria', tr: 'Finansal Okuryazarlık',
    ko: '금융 이해력', hi: 'वित्तीय साक्षरता', pl: 'Edukacja finansowa', id: 'Literasi Keuangan', bn: 'আর্থিক সাক্ষরতা',
    th: 'ความรู้ทางการเงิน', vi: 'Kiến thức tài chính', kk: 'Қаржылық сауаттылық', uz: 'Moliyaviy savodxonlik', hy: 'Ֆինանսական գրագիտություն', ka: 'ფინანსური წიგნიერება', az: 'Maliyyə savadlılığı'
  },
  'Приложение DuoWindo6601 PWA': {
    ru: 'Приложение DuoWindo6601 PWA', en: 'DuoWindo6601 PWA App', de: 'DuoWindo6601 PWA-App',
    fr: 'Application DuoWindo6601 PWA', es: 'Aplicación DuoWindo6601 PWA', ja: 'DuoWindo6601 PWAアプリ',
    zh: 'DuoWindo6601 PWA 应用', ar: 'تطبيق DuoWindo6601 PWA', pt: 'Aplicativo DuoWindo6601 PWA',
    it: 'App DuoWindo6601 PWA', tr: 'DuoWindo6601 PWA Uygulaması', ko: 'DuoWindo6601 PWA 앱',
    hi: 'DuoWindo6601 PWA ऐप', pl: 'Aplikacja DuoWindo6601 PWA', id: 'Aplikasi DuoWindo6601 PWA',
    bn: 'DuoWindo6601 PWA অ্যাপ', th: 'แอป DuoWindo6601 PWA', vi: 'Ứng dụng DuoWindo6601 PWA',
    kk: 'DuoWindo6601 PWA Қосымшасы', uz: 'DuoWindo6601 PWA Ilovasi', hy: 'DuoWindo6601 PWA Հավելված',
    ka: 'DuoWindo6601 PWA აპლიკაცია', az: 'DuoWindo6601 PWA Tətbiqi'
  }
};

const CYR_TO_LAT: Record<string, string> = {
  'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo', 'ж': 'zh',
  'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o',
  'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'kh', 'ц': 'ts',
  'ч': 'ch', 'ш': 'sh', 'щ': 'shch', 'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya',
  'ә': 'a', 'ғ': 'gh', 'қ': 'q', 'ң': 'ng', 'ө': 'o', 'ұ': 'u', 'ү': 'u', 'һ': 'h', 'і': 'i'
};

const LAT_DIGRAPH_TO_CYR: [RegExp, string][] = [
  [/shch/gi, 'щ'], [/zh/gi, 'ж'], [/kh/gi, 'х'], [/ts/gi, 'ц'], [/ch/gi, 'ч'],
  [/sh/gi, 'ш'], [/yu/gi, 'ю'], [/ya/gi, 'я'], [/yo/gi, 'ё'], [/ph/gi, 'ф'], [/th/gi, 'т']
];

const LAT_TO_CYR: Record<string, string> = {
  'a': 'а', 'b': 'б', 'c': 'к', 'd': 'д', 'e': 'е', 'f': 'ф', 'g': 'г', 'h': 'х',
  'i': 'и', 'j': 'дж', 'k': 'к', 'l': 'л', 'm': 'м', 'n': 'н', 'o': 'о', 'p': 'п',
  'q': 'к', 'r': 'р', 's': 'с', 't': 'т', 'u': 'у', 'v': 'в', 'w': 'в', 'x': 'кс',
  'y': 'и', 'z': 'з'
};

const LAT_SYLLABLE_TO_KATAKANA: Record<string, string> = {
  ka: 'カ', ki: 'キ', ku: 'ク', ke: 'ケ', ko: 'コ',
  sa: 'サ', si: 'シ', shi: 'シ', su: 'ス', se: 'セ', so: 'ソ',
  ta: 'タ', ti: 'チ', chi: 'チ', tu: 'ツ', tsu: 'ツ', te: 'テ', to: 'ト',
  na: 'ナ', ni: 'ニ', nu: 'ヌ', ne: 'ネ', no: 'ノ',
  ha: 'ハ', hi: 'ヒ', hu: 'フ', fu: 'フ', he: 'ヘ', ho: 'ホ',
  ma: 'マ', mi: 'ミ', mu: 'ム', me: 'メ', mo: 'モ',
  ya: 'ヤ', yu: 'ユ', yo: 'ヨ',
  ra: 'ラ', ri: 'リ', ru: 'ル', re: 'レ', ro: 'ロ',
  wa: 'ワ', wi: 'ウィ', we: 'ウェ', wo: 'ウォ',
  ga: 'ガ', gi: 'ギ', gu: 'グ', ge: 'ゲ', go: 'ゴ',
  za: 'ザ', zi: 'ジ', ji: 'ジ', zu: 'ズ', ze: 'ゼ', zo: 'ゾ',
  da: 'ダ', di: 'ディ', du: 'ドゥ', de: 'デ', do: 'ド',
  ba: 'バ', bi: 'ビ', bu: 'ブ', be: 'ベ', bo: 'ボ',
  pa: 'パ', pi: 'ピ', pu: 'プ', pe: 'ペ', po: 'ポ',
  va: 'ヴァ', vi: 'ヴィ', vu: 'ヴ', ve: 'ヴェ', vo: 'ヴォ',
  fa: 'ファ', fi: 'フィ', fe: 'フェ', fo: 'フォ',
  ja: 'ジャ', ju: 'ジュ', jo: 'ジョ',
  sha: 'シャ', shu: 'シュ', sho: 'ショ',
  cha: 'チャ', chu: 'チュ', cho: 'チョ',
  a: 'ア', i: 'イ', u: 'ウ', e: 'エ', o: 'オ',
  k: 'ク', s: 'ス', t: 'ト', n: 'ン', h: 'フ', m: 'ム', r: 'ル',
  g: 'グ', z: 'ズ', d: 'ド', b: 'ブ', p: 'プ', v: 'ヴ', f: 'フ', l: 'ル', w: 'ウ', y: 'イ'
};

const LAT_TO_ARABIC: Record<string, string> = {
  a: 'ا', b: 'ب', c: 'ك', d: 'د', e: 'ي', f: 'ف', g: 'غ', h: 'ه', i: 'ي',
  j: 'ج', k: 'ك', l: 'ل', m: 'م', n: 'ن', o: 'و', p: 'ب', q: 'ق', r: 'ر',
  s: 'س', t: 'ت', u: 'و', v: 'ف', w: 'و', x: 'كس', y: 'ي', z: 'ز'
};

const LAT_TO_ARMENIAN: Record<string, string> = {
  a: 'ա', b: 'բ', c: 'կ', d: 'դ', e: 'ե', f: 'ֆ', g: 'գ', h: 'հ', i: 'ի',
  j: 'ջ', k: 'կ', l: 'լ', m: 'մ', n: 'ն', o: 'ո', p: 'պ', q: 'ք', r: 'ր',
  s: 'ս', t: 'տ', u: 'ու', v: 'վ', w: 'վ', x: 'քս', y: 'յ', z: 'զ'
};

const LAT_TO_GEORGIAN: Record<string, string> = {
  a: 'ა', b: 'ბ', c: 'კ', d: 'დ', e: 'ე', f: 'ფ', g: 'გ', h: 'ჰ', i: 'ი',
  j: 'ჯ', k: 'კ', l: 'ლ', m: 'მ', n: 'ნ', o: 'ო', p: 'პ', q: 'ქ', r: 'რ',
  s: 'ს', t: 'ტ', u: 'უ', v: 'ვ', w: 'ვ', x: 'ქს', y: 'ი', z: 'ზ'
};

const LAT_TO_HINDI: Record<string, string> = {
  a: 'अ', b: 'ब', c: 'क', d: 'द', e: 'ए', f: 'फ', g: 'ग', h: 'ह', i: 'इ',
  j: 'ज', k: 'क', l: 'ल', m: 'म', n: 'न', o: 'ओ', p: 'प', q: 'क', r: 'र',
  s: 'स', t: 'त', u: 'उ', v: 'व', w: 'व', x: 'क्स', y: 'य', z: 'ज़'
};

const LAT_TO_BENGALI: Record<string, string> = {
  a: 'অ', b: 'ব', c: 'ক', d: 'দ', e: 'এ', f: 'ফ', g: 'গ', h: 'হ', i: 'ই',
  j: 'জ', k: 'ক', l: 'ল', m: 'ম', n: 'ন', o: 'ও', p: 'প', q: 'ক', r: 'র',
  s: 'স', t: 'ত', u: 'উ', v: 'ভ', w: 'ও', x: 'ক্স', y: 'য়', z: 'জ'
};

const LAT_TO_THAI: Record<string, string> = {
  a: 'อา', b: 'บ', c: 'ค', d: 'ด', e: 'เอ', f: 'ฟ', g: 'ก', h: 'ฮ', i: 'อิ',
  j: 'จ', k: 'ค', l: 'ล', m: 'ม', n: 'น', o: 'โอ', p: 'พ', q: 'ค', r: 'ร',
  s: 'ซ', t: 'ท', u: 'อุ', v: 'ว', w: 'ว', x: 'กซ', y: 'ย', z: 'ซ'
};

const LAT_SYLLABLE_TO_HANGUL: Record<string, string> = {
  ma: '마', mi: '미', mu: '무', me: '메', mo: '모',
  na: '나', ni: '니', nu: '누', ne: '네', no: '노',
  da: '다', di: '디', du: '두', de: '데', do: '도',
  ra: '라', ri: '리', ru: '루', re: '레', ro: '로',
  la: '라', li: '리', lu: '루', le: '레', lo: '로',
  sa: '사', si: '시', su: '수', se: '세', so: '소',
  ka: '카', ki: '키', ku: '쿠', ke: '케', ko: '코',
  ta: '타', ti: '티', tu: '투', te: '테', to: '토',
  pa: '파', pi: '피', pu: '푸', pe: '페', po: '포',
  ha: '하', hi: '히', hu: '후', he: '헤', ho: '호',
  ja: '자', ji: '지', ju: '주', je: '제', jo: '조',
  ba: '바', bi: '비', bu: '부', be: '베', bo: '보',
  ga: '가', gi: '기', gu: '구', ge: '게', go: '고',
  va: '바', vi: '비', vu: '부', ve: '베', vo: '보',
  ya: '야', yu: '유', yo: '요', ye: '예',
  a: '아', e: '에', i: '이', o: '오', u: '우',
  m: '므', n: '느', r: '르', l: '르', s: '스', k: '크', t: '트', p: '프', d: '드', b: '브', g: '그', z: '즈'
};

const LAT_SYLLABLE_TO_HANZI: Record<string, string> = {
  ma: '玛', mi: '米', mu: '穆', me: '梅', mo: '莫',
  na: '娜', ni: '妮', nu: '努', ne: '内', no: '诺',
  da: '达', di: '迪', du: '杜', de: '德', do: '多',
  ra: '拉', ri: '里', ru: '鲁', re: '雷', ro: '罗',
  la: '拉', li: '莉', lu: '卢', le: '莱', lo: '洛',
  sa: '萨', si: '西', su: '苏', se: '塞', so: '索',
  ka: '卡', ki: '基', ku: '库', ke: '克', ko: '科',
  ta: '塔', ti: '蒂', tu: '图', te: '特', to: '托',
  pa: '帕', pi: '皮', pu: '普', pe: '佩', po: '波',
  ha: '哈', hi: '希', hu: '胡', he: '赫', ho: '霍',
  ba: '巴', bi: '比', bu: '布', be: '贝', bo: '博',
  ga: '加', gi: '吉', gu: '古', ge: '格', go: '戈',
  va: '瓦', vi: '维', vu: '武', ve: '韦', vo: '沃',
  ya: '亚', yu: '尤', yo: '约', ye: '叶',
  a: '阿', e: '埃', i: '伊', o: '奥', u: '乌',
  m: '姆', n: '恩', r: '尔', l: '尔', s: '斯', k: '克', t: '特', p: '普', d: '德', b: '布', g: '格', z: '兹'
};

function preserveCase(orig: string, mapped: string): string {
  if (!mapped) return mapped;
  if (orig === orig.toUpperCase() && orig !== orig.toLowerCase()) {
    return mapped.charAt(0).toUpperCase() + mapped.slice(1);
  }
  return mapped;
}

export function cyrillicToLatin(text: string): string {
  let out = '';
  for (const ch of text) {
    const low = ch.toLowerCase();
    if (low in CYR_TO_LAT) {
      out += preserveCase(ch, CYR_TO_LAT[low]);
    } else {
      out += ch;
    }
  }
  return out;
}

export function latinToCyrillic(text: string): string {
  let s = text;
  for (const [rx, rep] of LAT_DIGRAPH_TO_CYR) {
    s = s.replace(rx, (m) => preserveCase(m[0], rep));
  }
  let out = '';
  for (const ch of s) {
    const low = ch.toLowerCase();
    if (low in LAT_TO_CYR) {
      out += preserveCase(ch, LAT_TO_CYR[low]);
    } else {
      out += ch;
    }
  }
  return out;
}

function latinToKatakana(text: string): string {
  const lower = text.toLowerCase();
  let i = 0;
  let out = '';
  while (i < lower.length) {
    if (!/[a-z]/.test(lower[i])) {
      out += text[i];
      i += 1;
      continue;
    }
    const three = lower.slice(i, i + 3);
    const two = lower.slice(i, i + 2);
    const one = lower[i];
    if (LAT_SYLLABLE_TO_KATAKANA[three]) {
      out += LAT_SYLLABLE_TO_KATAKANA[three];
      i += 3;
    } else if (LAT_SYLLABLE_TO_KATAKANA[two]) {
      out += LAT_SYLLABLE_TO_KATAKANA[two];
      i += 2;
    } else if (LAT_SYLLABLE_TO_KATAKANA[one]) {
      out += LAT_SYLLABLE_TO_KATAKANA[one];
      i += 1;
    } else {
      i += 1;
    }
  }
  return out;
}

function mapLatinByCharTable(text: string, table: Record<string, string>, capitalizeArmenian: boolean = false): string {
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const low = ch.toLowerCase();
    if (table[low]) {
      const mapped = table[low];
      out += capitalizeArmenian && ch !== low ? mapped.toUpperCase() : mapped;
    } else {
      out += ch;
    }
  }
  return out;
}

function latinBySyllableTable(text: string, table: Record<string, string>): string {
  const lower = text.toLowerCase();
  let i = 0;
  let out = '';
  while (i < lower.length) {
    if (!/[a-z]/.test(lower[i])) {
      out += text[i];
      i += 1;
      continue;
    }
    const two = lower.slice(i, i + 2);
    const one = lower[i];
    if (table[two]) {
      out += table[two];
      i += 2;
    } else if (table[one]) {
      out += table[one];
      i += 1;
    } else {
      out += text[i];
      i += 1;
    }
  }
  return out;
}

/**
 * Deterministic author name transliteration/adaptation for ANY user-submitted or custom name
 * when it is not yet in the curated dictionary or AI name cache.
 */
export function transliterateNameForTarget(name: string, targetLang: string): string {
  const clean = (name || '').trim();
  if (!clean) return clean;

  const hasCyrillic = /[\u0400-\u04FF]/.test(clean);
  const latinized = hasCyrillic ? cyrillicToLatin(clean) : clean;

  if (targetLang === 'ru' || targetLang === 'kk') {
    return hasCyrillic ? clean : latinToCyrillic(clean);
  }
  if (targetLang === 'ja') {
    return latinized.replace(/\b([A-Za-z]{2,})\b/g, (word) => latinToKatakana(word));
  }
  if (targetLang === 'ko') {
    return latinized.replace(/\b([A-Za-z]{2,})\b/g, (word) => latinBySyllableTable(word, LAT_SYLLABLE_TO_HANGUL));
  }
  if (targetLang === 'zh') {
    return latinized.replace(/\b([A-Za-z]{2,})\b/g, (word) => latinBySyllableTable(word, LAT_SYLLABLE_TO_HANZI));
  }
  if (targetLang === 'ar') {
    return latinized.replace(/\b([A-Za-z]+)\b/g, (word) => mapLatinByCharTable(word, LAT_TO_ARABIC));
  }
  if (targetLang === 'hy') {
    return latinized.replace(/\b([A-Za-z]+)\b/g, (word) => mapLatinByCharTable(word, LAT_TO_ARMENIAN, true));
  }
  if (targetLang === 'ka') {
    return latinized.replace(/\b([A-Za-z]+)\b/g, (word) => mapLatinByCharTable(word, LAT_TO_GEORGIAN));
  }
  if (targetLang === 'hi') {
    return latinized.replace(/\b([A-Za-z]{2,})\b/g, (word) => mapLatinByCharTable(word, LAT_TO_HINDI));
  }
  if (targetLang === 'bn') {
    return latinized.replace(/\b([A-Za-z]{2,})\b/g, (word) => mapLatinByCharTable(word, LAT_TO_BENGALI));
  }
  if (targetLang === 'th') {
    return latinized.replace(/\b([A-Za-z]{2,})\b/g, (word) => mapLatinByCharTable(word, LAT_TO_THAI));
  }
  // Latin-script languages (en, de, fr, es, pt, it, tr, pl, id, uz, az, vi)
  return latinized;
}

export function loadStoredTranslationCache(): Record<string, string> {
  try {
    if (typeof localStorage === 'undefined') return {};
    const raw = localStorage.getItem(TEXT_CACHE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveStoredTranslationCache(cache: Record<string, string>): void {
  try {
    if (typeof localStorage === 'undefined') return;
    // Keep cache bounded cleanly to the latest 400 entries
    const entries = Object.entries(cache);
    const trimmed = entries.length > 400 ? Object.fromEntries(entries.slice(-400)) : cache;
    localStorage.setItem(TEXT_CACHE_STORAGE_KEY, JSON.stringify(trimmed));
  } catch {}
}

export function loadStoredNameCache(): Record<string, string> {
  try {
    if (typeof localStorage === 'undefined') return {};
    const raw = localStorage.getItem(NAME_CACHE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveStoredNameCache(cache: Record<string, string>): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const entries = Object.entries(cache);
    const trimmed = entries.length > 400 ? Object.fromEntries(entries.slice(-400)) : cache;
    localStorage.setItem(NAME_CACHE_STORAGE_KEY, JSON.stringify(trimmed));
  } catch {}
}

export function getNameCacheKey(name: string, targetLang: string): string {
  return `${name.trim()}__${targetLang}`;
}

export function getTextCacheKey(text: string, targetLang: string): string {
  return `${text.trim()}__${targetLang}`;
}

/**
 * Translates an author's name into targetLang using:
 * 1) Admin title dictionary if admin
 * 2) Exact dictionary (all 32 built-in names across languages)
 * 3) AI cached translations (`nameCache`)
 * 4) Deterministic transliterator (`transliterateNameForTarget`)
 */
export function resolveTranslatedAuthorName(
  name: string,
  targetLang: string,
  isAdmin?: boolean,
  nameCache?: Record<string, string>
): string {
  const clean = (name || '').trim();
  if (!clean) return ADMIN_TITLE_TRANSLATIONS[targetLang] || clean;

  if (
    isAdmin ||
    clean.includes('Администратор') ||
    clean.includes('Administrator') ||
    clean.includes('Админ DuoWindo6601') ||
    clean.includes('مسؤول') ||
    clean.includes('管理者') ||
    clean.includes('管理员')
  ) {
    return ADMIN_TITLE_TRANSLATIONS[targetLang] || ADMIN_TITLE_TRANSLATIONS['en'] || ADMIN_TITLE_TRANSLATIONS['ru'];
  }

  // Exact match on key OR reverse match against any language variant in FULL_NAME_DICTIONARY
  if (FULL_NAME_DICTIONARY[clean]?.[targetLang]) {
    return FULL_NAME_DICTIONARY[clean][targetLang];
  }
  for (const variants of Object.values(FULL_NAME_DICTIONARY)) {
    if (Object.values(variants).includes(clean) && variants[targetLang]) {
      return variants[targetLang];
    }
  }

  const cKey = getNameCacheKey(clean, targetLang);
  if (nameCache?.[cKey]) {
    return nameCache[cKey];
  }

  return transliterateNameForTarget(clean, targetLang);
}

/**
 * Smart offline dictionary/phrase translator for DuoWindo6601 review strings,
 * course names, and common expressions when AI batch translation is offline or pending.
 */
export function translateTextOfflineFallback(
  text: string,
  targetLang: string,
  textCache?: Record<string, string>
): string {
  const clean = (text || '').trim();
  if (!clean) return text;

  if (COURSE_NAME_TRANSLATIONS[clean]?.[targetLang]) {
    return COURSE_NAME_TRANSLATIONS[clean][targetLang];
  }

  const cKey = getTextCacheKey(clean, targetLang);
  if (textCache?.[cKey]) {
    return textCache[cKey];
  }

  // Phrase-level clean dictionary substitutions across all 23+ supported languages
  const phrasePairs: Record<string, Record<string, string>> = {
    'отличное приложение': {
      en: 'great app', de: 'tolle App', fr: 'excellente application', es: 'excelente aplicación', ja: '素晴らしいアプリ', zh: '很棒的应用', ar: 'تطبيق رائع',
      pt: 'ótimo aplicativo', it: 'ottima app', tr: 'harika uygulama', ko: '훌륭한 앱', hi: 'बेहतरीन ऐप', pl: 'świetna aplikacja', id: 'aplikasi hebat',
      bn: 'চমৎকার অ্যাপ', th: 'แอปยอดเยี่ยม', vi: 'ứng dụng tuyệt vời', kk: 'керемет қосымша', uz: 'ajoyib ilova', hy: 'հրաշալի հավելված', ka: 'შესანიშნავი აპლიკაცია', az: 'əla tətbiq'
    },
    'работают отлично': {
      en: 'work great', de: 'funktionieren großartig', fr: 'fonctionnent parfaitement', es: 'funcionan genial', ja: '完璧に動作します', zh: '运行非常流畅', ar: 'تعمل بشكل ممتاز',
      pt: 'funcionam perfeitamente', it: 'funzionano benissimo', tr: 'harika çalışıyor', ko: '완벽하게 작동해요', hi: 'बहुत अच्छा काम करते हैं', pl: 'działają świetnie', id: 'bekerja dengan baik',
      bn: 'দারুণ কাজ করে', th: 'ทำงานได้ดีเยี่ยม', vi: 'hoạt động rất tốt', kk: 'өте жақсы жұмыс істейді', uz: 'ajoyib ishlaydi', hy: 'աշխատում են հիանալի', ka: 'შესანიშნავად მუშაობს', az: 'əla işləyir'
    },
    'очень удобно': {
      en: 'very convenient', de: 'sehr praktisch', fr: 'très pratique', es: 'muy práctico', ja: 'とても便利です', zh: '非常方便', ar: 'مريح جداً',
      pt: 'muito prático', it: 'molto comodo', tr: 'çok kullanışlı', ko: '매우 편리해요', hi: 'बहुत सुविधाजनक', pl: 'bardzo wygodne', id: 'sangat praktis',
      bn: 'খুবই সুবিধাজনক', th: 'สะดวกมาก', vi: 'rất tiện lợi', kk: 'өте ыңғайлы', uz: 'juda qulay', hy: 'շատ հարմար է', ka: 'ძალიან მოსახერხებელია', az: 'çox rahatdır'
    },
    'спасибо за отзыв': {
      en: 'thank you for the review', de: 'vielen Dank für die Bewertung', fr: 'merci pour votre avis', es: 'gracias por tu reseña', ja: 'レビューありがとうございます', zh: '感谢您的评价', ar: 'شكراً لتقييمك',
      pt: 'obrigado pela avaliação', it: 'grazie per la recensione', tr: 'yorumunuz için teşekkürler', ko: '리뷰 감사합니다', hi: 'समीक्षा के लिए धन्यवाद', pl: 'dziękujemy za opinię', id: 'terima kasih atas ulasannya',
      bn: 'মতামতের জন্য ধন্যবাদ', th: 'ขอบคุณสำหรับรีวิว', vi: 'cảm ơn đánh giá của bạn', kk: 'пікіріңіз үшін рахмет', uz: 'fikringiz uchun rahmat', hy: 'շնորհակալություն կարծիքի համար', ka: 'მადლობა შეფასებისთვის', az: 'rəyiniz üçün təşəkkürlər'
    },
    'приятного обучения': {
      en: 'happy learning', de: 'viel Spaß beim Lernen', fr: 'bon apprentissage', es: 'feliz aprendizaje', ja: '楽しく学習しましょう', zh: '祝学习愉快', ar: 'تعلّم ممتع',
      pt: 'bons estudos', it: 'buono studio', tr: 'iyi öğrenmeler', ko: '즐거운 학습 되세요', hi: 'सीखने का आनंद लें', pl: 'miłej nauki', id: 'selamat belajar',
      bn: 'আনন্দের সাথে শিখুন', th: 'ขอให้สนุกกับการเรียน', vi: 'chúc bạn học tốt', kk: 'сәтті оқу тілейміз', uz: 'maroqli ta’lim tilaymiz', hy: 'հաճելի ուսուցում', ka: 'სასიამოვნო სწავლას გისურვებთ', az: 'xoş öyrənmələr'
    },
    'рисование и каллиграфия': {
      en: 'Art & Calligraphy', de: 'Zeichnen & Kalligraphie', fr: 'Dessin & Calligraphie', es: 'Dibujo y Caligrafía', ja: '絵画と書道', zh: '绘画与书法', ar: 'الرسم والخط',
      pt: 'Desenho e Caligrafia', it: 'Disegno e Calligrafia', tr: 'Çizim ve Kaligrafi', ko: '드로잉 및 캘리그라피', hi: 'चित्रकला और सुलेख', pl: 'Rysunek i Kaligrafia', id: 'Menggambar & Kaligrafi',
      bn: 'চিত্রকলা ও ক্যালিগ্রাফি', th: 'วาดภาพและคัดลายมือ', vi: 'Vẽ & Thư pháp', kk: 'Сурет салу және Каллиграфия', uz: 'Rasm va Xattotlik', hy: 'Նկարչություն և Գեղագրություն', ka: 'ხატვა და კალიგრაფია', az: 'Rəsm və Xəttatlıq'
    },
    'сложный уровень': {
      en: 'Hard level', de: 'Schweres Niveau', fr: 'Niveau difficile', es: 'Nivel difícil', ja: '上級レベル', zh: '困难难度', ar: 'المستوى الصعب',
      pt: 'Nível difícil', it: 'Livello difficile', tr: 'Zor seviye', ko: '어려움 난이도', hi: 'कठिन स्तर', pl: 'Poziom trudny', id: 'Tingkat sulit',
      bn: 'কঠিন স্তর', th: 'ระดับยาก', vi: 'Cấp độ khó', kk: 'Күрделі деңгей', uz: 'Qiyin daraja', hy: 'Դժվար մակարդակ', ka: 'რთული დონე', az: 'Çətin səviyyə'
    },
    'средний уровень': {
      en: 'Medium level', de: 'Mittleres Niveau', fr: 'Niveau moyen', es: 'Nivel medio', ja: '中級レベル', zh: '中等难度', ar: 'المستوى المتوسط',
      pt: 'Nível médio', it: 'Livello medio', tr: 'Orta seviye', ko: '보통 난이도', hi: 'मध्यम स्तर', pl: 'Poziom średni', id: 'Tingkat sedang',
      bn: 'মাঝারি স্তর', th: 'ระดับปานกลาง', vi: 'Cấp độ trung bình', kk: 'Орташа деңгей', uz: 'Oʻrta daraja', hy: 'Միջին մակարդակ', ka: 'საშუალო დონე', az: 'Orta səviyyə'
    },
    'лёгкий уровень': {
      en: 'Easy level', de: 'Leichtes Niveau', fr: 'Niveau facile', es: 'Nivel fácil', ja: '初級レベル', zh: '简单难度', ar: 'المستوى السهل',
      pt: 'Nível fácil', it: 'Livello facile', tr: 'Kolay seviye', ko: '쉬움 난이도', hi: 'आसान स्तर', pl: 'Poziom łatwy', id: 'Tingkat mudah',
      bn: 'সহজ স্তর', th: 'ระดับง่าย', vi: 'Cấp độ dễ', kk: 'Жеңіл деңгей', uz: 'Oson daraja', hy: 'Հեշտ մակարդակ', ka: 'მარტივი დონე', az: 'Asan səviyyə'
    },
    'курс': {
      en: 'course', de: 'Kurs', fr: 'cours', es: 'curso', ja: 'コース', zh: '课程', ar: 'دورة',
      pt: 'curso', it: 'corso', tr: 'kurs', ko: '코스', hi: 'कोर्स', pl: 'kurs', id: 'kursus',
      bn: 'কোর্স', th: 'คอร์ส', vi: 'khóa học', kk: 'курс', uz: 'kurs', hy: 'դասընթաց', ka: 'კურსი', az: 'kurs'
    },
    'отзыв': {
      en: 'review', de: 'Bewertung', fr: 'avis', es: 'reseña', ja: 'レビュー', zh: '评价', ar: 'تقييم',
      pt: 'avaliação', it: 'recensione', tr: 'yorum', ko: '리뷰', hi: 'समीक्षा', pl: 'opinia', id: 'ulasan',
      bn: 'পর্যালোচনা', th: 'รีวิว', vi: 'đánh giá', kk: 'пікір', uz: 'fikr', hy: 'կարծիք', ka: 'შეფასება', az: 'rəy'
    }
  };

  let transformed = clean;
  let matchedAny = false;
  for (const [src, targets] of Object.entries(phrasePairs)) {
    if (targets[targetLang]) {
      const rx = new RegExp(src, 'gi');
      if (rx.test(transformed)) {
        transformed = transformed.replace(rx, targets[targetLang]);
        matchedAny = true;
      }
    }
  }
  if (matchedAny) return transformed;

  return clean;
}

export interface FeedbackBatchTranslateRequest {
  texts: string[];
  names: string[];
  targetLang: string;
  targetLangName: string;
}

export interface FeedbackBatchTranslateResult {
  texts: Record<string, string>;
  names: Record<string, string>;
}

function extractJsonSafe(raw: string): any {
  const stripped = (raw || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  if (!stripped) return undefined;
  try {
    return JSON.parse(stripped);
  } catch {
    const start = stripped.indexOf('{');
    const end = stripped.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(stripped.slice(start, end + 1));
      } catch {
        return undefined;
      }
    }
  }
  return undefined;
}

/**
 * Batch-translates arbitrary user reviews, admin comments, course titles, categories,
 * and author names into `targetLang` using Gemini on the server, falling back cleanly
 * to local transliteration / phrase glossary on error.
 */
export async function translateFeedbackBatchWithAI(
  req: FeedbackBatchTranslateRequest
): Promise<FeedbackBatchTranslateResult> {
  const uniqueTexts = Array.from(new Set(req.texts.map((t) => t.trim()).filter(Boolean))).slice(0, 24);
  const uniqueNames = Array.from(new Set(req.names.map((n) => n.trim()).filter(Boolean))).slice(0, 24);

  const fallbackResult: FeedbackBatchTranslateResult = { texts: {}, names: {} };
  for (const t of uniqueTexts) {
    fallbackResult.texts[t] = translateTextOfflineFallback(t, req.targetLang);
  }
  for (const n of uniqueNames) {
    fallbackResult.names[n] = resolveTranslatedAuthorName(n, req.targetLang);
  }

  if (uniqueTexts.length === 0 && uniqueNames.length === 0) {
    return fallbackResult;
  }

  const prompt = `Translate the following user reviews, admin replies, course titles, and author names into ${req.targetLangName} (ISO language code: "${req.targetLang}").
Rules:
1. Keep brand names "DuoWindo6601" and emojis unchanged.
2. For author names ("names" array), naturally localize or transliterate each person's name and initial into the ${req.targetLangName} alphabet/script.
3. Preserve meaning accurately and naturally in ${req.targetLangName}.
4. Return ONLY valid JSON with arrays in the exact same order and length as input:
{
  "translatedTexts": ["..."],
  "translatedNames": ["..."]
}

Input "texts": ${JSON.stringify(uniqueTexts)}
Input "names": ${JSON.stringify(uniqueNames)}`;

  try {
    const res = await callServerGemini({
      model: MODEL_FREE,
      prompt,
      config: { responseMimeType: 'application/json', temperature: 0.2 }
    });

    const parsed =
      (res?.data && typeof res.data === 'object' ? res.data : undefined) ||
      extractJsonSafe(res?.text || res?.candidates?.[0]?.content?.parts?.[0]?.text || '');

    if (!parsed || typeof parsed !== 'object') {
      return fallbackResult;
    }

    const out: FeedbackBatchTranslateResult = { texts: {}, names: {} };
    const tArr = Array.isArray(parsed.translatedTexts) ? parsed.translatedTexts : [];
    const nArr = Array.isArray(parsed.translatedNames) ? parsed.translatedNames : [];

    uniqueTexts.forEach((orig, idx) => {
      const candidate = typeof tArr[idx] === 'string' && tArr[idx].trim() ? tArr[idx].trim() : fallbackResult.texts[orig];
      out.texts[orig] = candidate;
    });

    uniqueNames.forEach((orig, idx) => {
      const candidate = typeof nArr[idx] === 'string' && nArr[idx].trim() ? nArr[idx].trim() : fallbackResult.names[orig];
      out.names[orig] = candidate;
    });

    return out;
  } catch (err) {
    console.warn('Batch feedback translation using offline fallback:', err);
    return fallbackResult;
  }
}
