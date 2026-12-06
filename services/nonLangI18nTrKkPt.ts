import { DifficultyCurriculum } from './cisAndBetaCurriculumData';

// Authentic Turkish (TR), Kazakh (KK), and Portuguese (PT) curricula for Non-Language & Beta Non-Language courses
export const NON_LANG_I18N_TR_KK_PT: Record<string, Record<string, DifficultyCurriculum>> = {
  tr: {
    math: {
      easy: [
        { original: 'Hesapla: 24 + 37 = ?', target: '61', bank: ['61', '59', '63', '71', '51'] },
        { original: 'Çarpımı bul: 7 × 8 = ?', target: '56', bank: ['56', '54', '64', '48', '58'] },
        { original: 'x değerini bul: x - 15 = 45', target: '60', bank: ['60', '50', '30', '70', '65'] },
        { original: 'Bir kenarı 6 cm olan karenin çevresi kaç cm olur?', target: '24 cm', bank: ['24', 'cm', '36', '12', '18'] },
        { original: '12/16 kesrini en sade haline getir:', target: '3/4', bank: ['3/4', '2/3', '4/5', '6/8', '1/2'] }
      ],
      medium: [
        { original: 'Doğrusal denklemi çöz:\n3x + 14 = 5x - 8\nx değerini bul:', target: 'x = 11', bank: ['x', '=', '11', '12', '7', '-11'] },
        { original: 'Bir dik üçgende dik kenarlar 6 cm ve 8 cm ise hipotenüs kaç cm’dir?', target: '10 cm', bank: ['10', 'cm', '14', '12', '100'] },
        { original: '4000 TL fiyatlı ürüne %15 indirim yapılırsa yeni fiyatı ne olur?', target: '3400 TL', bank: ['3400', 'TL', '3600', '600', '3200'] },
        { original: 'Cebirsel ifadeyi sadeleştir:\n(2a + 3b)² - 12ab', target: '4a² + 9b²', bank: ['4a²', '+', '9b²', '-12ab', '4a'] },
        { original: 'İkinci dereceden denklemi çöz: x² - 7x + 12 = 0.', target: 'x₁ = 3, x₂ = 4', bank: ['x₁', '=', '3,', 'x₂', '4', '-3'] }
      ],
      hard: [
        { original: 'Olimpiyat sorusu:\n2^(2x+1) - 9 × 2^x + 4 = 0 üstel denkleminin gerçek kökleri:', target: 'x₁ = -1, x₂ = 2', bank: ['x₁', '=', '-1,', 'x₂', '2', '1', '-2'] },
        { original: 'Türev:\nf(x) = ln(x² + 4x + 5) fonksiyonunun x = 0 noktasındaki türevi:', target: "f'(0) = 4/5", bank: ["f'(0)", '=', '4/5', '2/5', '1/5'] },
        { original: 'Trigonometri:\nsin²(x) - 3sin(x)cos(x) + 2cos²(x) = 0 ise tan(x) değerleri:', target: 'tan(x) = 1 veya 2', bank: ['tan(x)', '=', '1', 'veya', '2', '0'] },
        { original: 'Uzay geometri:\nBirim küpte AB₁ ve BC₁ aykırı doğruları arasındaki uzaklık:', target: '1/√3', bank: ['1/√3', '√3/2', '√2/2', '1/2'] },
        { original: 'Olasılık:\n5 beyaz ve 7 siyah toptan 3’ü seçiliyor. Tam 2 beyaz olma olasılığı:', target: '7/22', bank: ['7/22', '5/22', '3/11', '1/2'] }
      ]
    },
    chess: {
      easy: [
        { original: 'Satrançta sadece çapraz yönde istediği kadar giden taş hangisidir?', target: 'Fil', bank: ['Fil', 'Kale', 'At', 'Vezir', 'Piyon'] },
        { original: 'L şeklinde ilerleyip diğer taşların üzerinden atlayabilen tek taş:', target: 'At', bank: ['At', 'Kale', 'Şah', 'Fil', 'Vezir'] },
        { original: 'Şahın iki kare kayıp kalenin yanına geçtiği özel hamle:', target: 'Rok', bank: ['Rok', 'Şah', 'Mat', 'Pat'] },
        { original: 'Satrançta Vezirin standart puan değeri kaçtır?', target: '9 puan', bank: ['9', 'puan', '5', '3', '10'] },
        { original: 'Şah tehdit altındayken hiçbir yasal savunmanın kalmadığı durum:', target: 'Şah mat', bank: ['Şah', 'mat', 'Pat', 'Beraberlik'] }
      ],
      medium: [
        { original: 'At aynı anda rakip şah ve vezire saldırırsa bu çifte saldırıya ne denir?', target: 'Kraliyet çatalı', bank: ['Kraliyet', 'çatalı', 'açmaz', 'şiş', 'keşif'] },
        { original: 'Uzak menzilli taş rakip şahın önündeki taşı kilitlediğinde bu taktik:', target: 'Mutlak açmaz', bank: ['Mutlak', 'açmaz', 'saptırma', 'çekme'] },
        { original: 'Beyaz piyon 8. yataya ulaşınca genelde hangi taşa terfi ettirilir?', target: 'Vezire', bank: ['Vezire', 'At', 'Kale', 'Fil'] },
        { original: 'Kaleler satranç tahtasında en çok hangi yatayda tehlikelidir?', target: '7. yatayda', bank: ['7.', 'yatayda', '8.', '1.'] },
        { original: 'Her yasal hamlenin oyuncunun konumunu bozup kaybettirdiği durum:', target: 'Zugzwang', bank: ['Zugzwang', 'Zaman sıkışması', 'Oyun sonu'] }
      ],
      hard: [
        { original: 'h8’deki siyah şah kendi taşlarıyla sıkışıkken f7’de atla verilen mat:', target: 'Boğmaca matı', bank: ['Boğmaca', 'matı', 'Arka yatay', 'Aptal matı'] },
        { original: 'Klasik h7 fedası "Yunan Hediyesi" hangi hamle ile başlar?', target: 'Fil h7 alır şah (Fxh7+)', bank: ['Fil', 'h7', 'alır', 'şah', '(Fxh7+)', 'Af3'] },
        { original: 'Geçerken alma (En Passant) kuralı ne zaman uygulanabilir?', target: 'Hemen bir sonraki hamlede', bank: ['Hemen', 'bir', 'sonraki', 'hamlede', 'sonra'] },
        { original: 'Piyon oyun sonunda iki şahın aralarında bir kare varken karşı karşıya durması:', target: 'Karşıtlık (Muhalefet)', bank: ['Karşıtlık', '(Muhalefet)', 'Üçgenleme', 'Kare kuralı'] },
        { original: '7. yatayda kale ve filin dönüşümlü açarak şah çektiği taktik:', target: 'Yel değirmeni taktiği', bank: ['Yel', 'değirmeni', 'taktiği', 'çatal'] }
      ]
    },
    music: {
      easy: [
        { original: 'Diyatonik dizide (Do, Re, Mi, Fa, Sol, La, Si) kaç temel nota vardır?', target: '7 nota', bank: ['7', 'nota', '8', '12', '5'] },
        { original: 'Bir notayı yarım ses tizleştiren (yükselten) müzik işareti:', target: 'Diyez', bank: ['Diyez', 'Bemol', 'Naturel', 'Puandorg'] },
        { original: 'Piyanoda sağ elin çaldığı tiz notalar için en sık hangi anahtar kullanılır?', target: 'Sol anahtarı', bank: ['Sol', 'anahtarı', 'Fa', 'Do'] },
        { original: 'Dörtlük notanın iki katı süreye sahip nota hangisidir?', target: 'İkilik nota', bank: ['İkilik', 'nota', 'Birlik', 'Sekizlik'] },
        { original: 'İtalyanca hangi gürlük terimi yumuşak ve hafif çalınacağını belirtir?', target: 'Piano (p)', bank: ['Piano', '(p)', 'Forte', '(f)'] }
      ],
      medium: [
        { original: 'Majör dizide I ve III. dereceler arası 2 tam seslik aralık nedir?', target: 'Büyük üçlü', bank: ['Büyük', 'üçlü', 'Küçük', 'Tam dörtlü'] },
        { original: 'Üçer ses aralıkla üst üste kurulan üç notalı akor:', target: 'Üçsesli akor (Triad)', bank: ['Üçsesli', 'akor', '(Triad)', 'Yedili'] },
        { original: 'Majör dizinin 5. derecesi üzerine kurulan akorun adı:', target: 'Dominant (Çeken)', bank: ['Dominant', '(Çeken)', 'Tonik', 'Subdominant'] },
        { original: 'Doğal majör dizinin 7. derecesini yarım ses pesleştiren mod:', target: 'Miksolidyen mod', bank: ['Miksolidyen', 'mod', 'Doryen', 'Lidyen'] },
        { original: 'Hangi İtalyanca tempo terimi "çok hızlı ve canlı" anlamına gelir?', target: 'Presto', bank: ['Presto', 'Andante', 'Adagio', 'Largo'] }
      ],
      hard: [
        { original: 'Do majörde dominant yedili akor (G7) eksik tonik üçlüsüne nasıl çözülür?', target: 'Üçlenmiş köklü C-C-C-E', bank: ['Üçlenmiş', 'köklü', 'C-C-C-E', 'C-E-G'] },
        { original: 'Dominant yedili akor (C7) kök sesten itibaren hangi aralıkları içerir?', target: 'Büyük üçlü, tam beşli, küçük yedili', bank: ['Büyük', 'üçlü,', 'tam', 'beşli,', 'küçük', 'yedili'] },
        { original: 'Dominanta giden yeden yedili akorun (vii°7/V) işlevi:', target: 'İkincil dominant', bank: ['İkincil', 'dominant', 'Napoliten', 'altılı'] },
        { original: 'Tek bir ana temayı taklitçi ses girişleriyle geliştiren polifonik form:', target: 'Füg', bank: ['Füg', 'Rondo', 'Sonat', 'Kanon'] },
        { original: 'Napoliten altılı akor dizinin hangi derecesi üzerine kurulur?', target: 'Pesleştirilmiş ikinci derece (bII)', bank: ['Pesleştirilmiş', 'ikinci', 'derece', '(bII)'] }
      ]
    },
    art: {
      easy: [
        { original: 'Klasik resim sanatındaki üç geleneksel ana pigment rengini say:', target: 'Kırmızı, mavi, sarı', bank: ['Kırmızı,', 'mavi,', 'sarı', 'Yeşil', 'Siyah'] },
        { original: 'Mavi ve sarı pigmentlerin karışımından hangi renk elde edilir?', target: 'Yeşil', bank: ['Yeşil', 'Mor', 'Turuncu', 'Kahverengi'] },
        { original: 'Geleneksel Doğu Asya mürekkep kaligrafisinde hangi araçlar kullanılır?', target: 'Fırça ve mürekkep', bank: ['Fırça', 've', 'mürekkep', 'Kalem', 'Pastel'] },
        { original: 'Resimde hacim vermek için kullanılan ışık-gölge zıtlığı tekniği:', target: 'Chiaroscuro (ışık-gölge)', bank: ['Chiaroscuro', '(ışık-gölge)', 'Siluet', 'Kontur'] },
        { original: 'Çiçekler, meyveler ve cansız nesneleri betimleyen resim türü:', target: 'Natürmort (Ölü doğa)', bank: ['Natürmort', '(Ölü doğa)', 'Manzara', 'Portre'] }
      ],
      medium: [
        { original: 'Perspektifte paralel çizgilerin ufukta birleştiği nokta:', target: 'Kaçış noktası', bank: ['Kaçış', 'noktası', 'Ufuk', 'çizgisi'] },
        { original: 'Itten renk çemberinde tam karşılıklı duran renkler (kırmızı ve yeşil):', target: 'Tamamlayıcı renkler', bank: ['Tamamlayıcı', 'renkler', 'Benzer', 'Tek renkli'] },
        { original: 'Bir kürenin gölge tarafına yan yüzeyden yansıyan hafif ışık:', target: 'Yansıyan ışık (Refle)', bank: ['Yansıyan', 'ışık', '(Refle)', 'Parıltı'] },
        { original: 'Geleneksel Japon fırça ve mürekkep kaligrafisi sanatı:', target: 'Shodo', bank: ['Shodo', 'Ukiyo-e', 'Origami', 'Ikebana'] },
        { original: 'Üçte bir kuralı hangi klasik matematiksel uyum oranına yaklaşır?', target: 'Altın oran', bank: ['Altın', 'oran', 'Fibonacci', 'Simetri'] }
      ],
      hard: [
        { original: 'Leonardo da Vinci’nin keskin çizgileri yumuşatan dumanlı geçiş tekniği:', target: 'Sfumato', bank: ['Sfumato', 'Impasto', 'Grisaille', 'Fresk'] },
        { original: 'Kaligrafide kalın inişler ile ince çizgiler arasındaki kalınlık zıtlığı:', target: 'Çizgi modülasyonu', bank: ['Çizgi', 'modülasyonu', 'Kerning', 'Satır aralığı'] },
        { original: 'Klasik akademik insan figüründe ayaktaki yetişkin kaç baş boyundadır?', target: '7.5 ila 8 baş', bank: ['7.5', 'ila', '8', 'baş', '6', '10'] },
        { original: 'Hava perspektifinde uzaktaki dağların rengi ve kontrastı nasıl değişir?', target: 'Renk soğuyup mavileşir, kontrast düşer', bank: ['Renk', 'soğuyup', 'mavileşir,', 'kontrast', 'düşer'] },
        { original: 'Yağlı boyada katmanların çatlamasını önleyen temel uygulama kuralı:', target: 'Yağsız üstüne yağlı', bank: ['Yağsız', 'üstüne', 'yağlı', 'Kuru', 'ıslak'] }
      ]
    },
    coding: {
      easy: [
        { original: 'Yalnızca doğru (true) veya yanlış (false) değerlerini tutan veri tipi:', target: 'Boolean', bank: ['Boolean', 'String', 'Number', 'Array', 'Object'] },
        { original: 'JavaScript’te değişmeyen blok kapsamlı sabit tanımlayan anahtar kelime:', target: 'const', bank: ['const', 'let', 'var', 'def'] },
        { original: '0’dan N’ye kadar belirli sayıda tekrar için en uygun döngü:', target: 'for', bank: ['for', 'while', 'if', 'switch'] },
        { original: 'Roblox ve Defold oyun motorlarına gömülen hafif betik dili:', target: 'Lua', bank: ['Lua', 'Python', 'C++', 'Java'] },
        { original: 'Web sayfalarının yapısını oluşturan işaretleme dili:', target: 'HTML', bank: ['HTML', 'CSS', 'JSON', 'SQL'] }
      ],
      medium: [
        { original: 'Android’de build.gradle.kts ile APK/AAB derleyen otomasyon aracı:', target: 'Gradle', bank: ['Gradle', 'Maven', 'Webpack', 'Vite'] },
        { original: 'Apple Swift dilinde Optional değeri çökmeden güvenli açma yapıları:', target: 'if let veya guard let', bank: ['if', 'let', 'veya', 'guard', 'force-unwrap'] },
        { original: 'Google’ın Kotlin ile yazılan modern bildirimsel Android UI aracı:', target: 'Jetpack Compose', bank: ['Jetpack', 'Compose', 'Flutter', 'React'] },
        { original: 'Google Play için sürüm imzalama anahtarlarını saklayan .jks dosyası:', target: 'KeyStore (.jks)', bank: ['KeyStore', '(.jks)', 'build.gradle', 'AndroidManifest'] },
        { original: 'Google Play’de .apk yerine kullanılan resmi yayın formatı:', target: 'Android App Bundle (.aab)', bank: ['Android', 'App', 'Bundle', '(.aab)', '.apk'] }
      ],
      hard: [
        { original: 'Android NDK’da Kotlin/Java’nın C/C++ fonksiyonlarını çağırdığı arayüz:', target: 'JNI (Java Native Interface)', bank: ['JNI', '(Java', 'Native', 'Interface)', 'CMake'] },
        { original: 'Swift’te struct ve class arasındaki bellek aktarım farkı nedir?', target: 'Struct değer tipi, Class referans tipidir', bank: ['Struct', 'değer', 'tipi,', 'Class', 'referans', 'tipidir'] },
        { original: 'Kotlin’de suspend anahtar kelimesini kullanan hafif asenkron yapı:', target: 'Kotlin Coroutines', bank: ['Kotlin', 'Coroutines', 'RxJava', 'Thread'] },
        { original: 'Linux/macOS terminalinde imzalı release APK üreten Gradle komutu:', target: './gradlew assembleRelease', bank: ['./gradlew', 'assembleRelease', 'build', 'assembleDebug'] },
        { original: 'proguard-rules.pro ile kullanılmayan kodu silip gizleyen araç:', target: 'R8 / ProGuard', bank: ['R8', '/', 'ProGuard', 'D8', 'Lint'] }
      ]
    },
    astronomy: {
      easy: [
        { original: 'Güneş Sisteminde Güneş’e en yakın gezegen hangisidir?', target: 'Merkür', bank: ['Merkür', 'Venüs', 'Mars', 'Dünya'] },
        { original: 'Kuzey yönünü gösteren parlak yön bulma yıldızı:', target: 'Kutup Yıldızı (Polaris)', bank: ['Kutup', 'Yıldızı', '(Polaris)', 'Sirius', 'Vega'] },
        { original: 'Güneş Sisteminde resmen kaç büyük gezegen vardır?', target: '8 gezegen', bank: ['8', 'gezegen', '9', '7', '10'] },
        { original: 'İçinde bulunduğumuz çubuklu sarmal gökadanın adı nedir?', target: 'Samanyolu Galaksisi', bank: ['Samanyolu', 'Galaksisi', 'Andromeda', 'Orion'] },
        { original: 'Dünya’nın tek doğal uydusu nedir?', target: 'Ay', bank: ['Ay', 'Phobos', 'Titan', 'Europa'] }
      ],
      medium: [
        { original: 'Güneş ışığının Dünya’ya ulaşması yaklaşık ne kadar sürer?', target: '8 dakika 20 saniye', bank: ['8', 'dakika', '20', 'saniye', '1'] },
        { original: 'En belirgin buz ve kaya halkalarına sahip gezegen hangisidir?', target: 'Satürn', bank: ['Satürn', 'Jüpiter', 'Uranüs', 'Neptün'] },
        { original: 'Kütle çekimi ışığın bile kaçmasına izin vermeyen uzay bölgesi:', target: 'Kara delik', bank: ['Kara', 'delik', 'Nötron yıldızı', 'Bulutsu'] },
        { original: 'Büyük Köpek takımyıldızındaki gece gökyüzünün en parlak yıldızı:', target: 'Sirius', bank: ['Sirius', 'Vega', 'Arcturus', 'Aldebaran'] },
        { original: '2021 sonunda fırlatılan kızılötesi uzay teleskobu:', target: 'James Webb (JWST)', bank: ['James', 'Webb', '(JWST)', 'Hubble'] }
      ],
      hard: [
        { original: 'Bir beyaz cücenin çökmesine yol açan (~1.44 güneş kütlesi) kütle sınırı:', target: 'Chandrasekhar limiti', bank: ['Chandrasekhar', 'limiti', 'Schwarzschild', 'yarıçapı'] },
        { original: 'Kepler’in 3. yasasına göre yörünge periyodu T’nin karesi ne ile orantılıdır?', target: 'Yarı büyük eksenin küpüyle orantılıdır', bank: ['Yarı', 'büyük', 'eksenin', 'küpüyle', 'orantılıdır'] },
        { original: 'Uzak galaksilerdeki kırmızıya kayma (redshift) neyi kanıtlar?', target: 'Evrenin hızlanarak genişlemesini', bank: ['Evrenin', 'hızlanarak', 'genişlemesini', 'büzülmesini'] },
        { original: 'HR diyagramında hidrojeni helyuma dönüştüren yıldızların bulunduğu kuşak:', target: 'Ana kol', bank: ['Ana', 'kol', 'Kırmızı devler', 'Beyaz cüceler'] },
        { original: 'Bir kara deliğin olay ufkunu tanımlayan küresel yarıçap:', target: 'Schwarzschild yarıçapı', bank: ['Schwarzschild', 'yarıçapı', 'Chandrasekhar', 'Eddington'] }
      ]
    },
    logic: {
      easy: [
        { original: 'Tüm metaller elektriği iletir. Bakır bir metaldir. O halde...', target: 'Bakır elektriği iletir', bank: ['Bakır', 'elektriği', 'iletir', 'iletmez'] },
        { original: 'A doğru ve B yanlış iken "A VE B" önermesinin değeri:', target: 'Yanlış', bank: ['Yanlış', 'Doğru', 'Bilinmiyor'] },
        { original: 'Mantığa uymayanı bul: Elma, Armut, Muz, Havuç.', target: 'Havuç', bank: ['Havuç', 'Elma', 'Armut', 'Muz'] },
        { original: '"Tüm öğrenciler sınavı geçti" önermesinin değili:', target: 'En az bir öğrenci kaldı', bank: ['En', 'az', 'bir', 'öğrenci', 'kaldı'] },
        { original: 'Diziyi tamamla: 3, 6, 12, 24, ...', target: '48', bank: ['48', '36', '30', '52'] }
      ],
      medium: [
        { original: '"Yağmur yağarsa yol ıslanır" önermesinin her zaman doğru karşıt tersi:', target: 'Yol kuruysa yağmur yağmamıştır', bank: ['Yol', 'kuruysa', 'yağmur', 'yağmamıştır'] },
        { original: 'Yalnızca P ve Q farklı değerlerdeyken doğru sonuç veren kapı:', target: 'Özel VEYA (XOR)', bank: ['Özel', 'VEYA', '(XOR)', 'AND', 'NOR'] },
        { original: 'Yanlış etiketli elma, portakal ve karışık kutularından en az kaç meyve çekilir?', target: 'Karışık kutudan bir meyve', bank: ['Karışık', 'kutudan', 'bir', 'meyve', 'üç'] },
        { original: 'De Morgan yasalarına göre DEĞİL (A VE B) eşdeğeri nedir?', target: 'DEĞİL A veya DEĞİL B', bank: ['DEĞİL', 'A', 'veya', 'B', 've'] },
        { original: 'Özel gözlemlerden genel bir kurala ulaşan akıl yürütme yöntemi:', target: 'Tümevarım', bank: ['Tümevarım', 'Tümdengelim', 'Safsata'] }
      ],
      hard: [
        { original: 'A → B koşullu önermesi mantıksal olarak neye eşdeğerdir?', target: 'DEĞİL A veya B', bank: ['DEĞİL', 'A', 'veya', 'B', 've'] },
        { original: 'Gödel’in eksiklik teoremi tutarlı her aritmetik sistemde ne olduğunu söyler?', target: 'Doğru fakat kanıtlanamaz önermeler', bank: ['Doğru', 'fakat', 'kanıtlanamaz', 'önermeler', 'yanlış'] },
        { original: 'Kendisini içermeyen tüm kümelerin kümesi (Russell paradoksu) ne doğurur?', target: 'Mantıksal çelişki', bank: ['Mantıksal', 'çelişki', 'Totoloji', 'Aksiyom'] },
        { original: '(A → B) ve B bilgisinden A sonucunu çıkarmak hangi biçimsel hatadır?', target: 'Sonucu doğrulama safsatası', bank: ['Sonucu', 'doğrulama', 'safsatası', 'Modus'] },
        { original: 'Niceleme mantığında "∀x P(x)" ifadesinin değili:', target: '∃x DEĞİL P(x)', bank: ['∃x', 'DEĞİL', 'P(x)', '∀x'] }
      ]
    },
    physics: {
      easy: [
        { original: 'Bir cismin konumunun zamana göre değişim hızını ölçen nicelik:', target: 'Hız', bank: ['Hız', 'Kütle', 'Hacim', 'Yoğunluk'] },
        { original: 'Uluslararası Birim Sisteminde (SI) kuvvet birimi nedir?', target: 'Newton (N)', bank: ['Newton', '(N)', 'Joule', 'Watt', 'Pascal'] },
        { original: 'Normal basınçta saf su kaç derecede donar?', target: '0 °C', bank: ['0', '°C', '100', '-10', '32'] },
        { original: 'Tüm kütleli cisimleri Dünya’nın merkezine çeken kuvvet:', target: 'Yer çekimi', bank: ['Yer', 'çekimi', 'Sürtünme', 'Kaldırma'] },
        { original: 'Elektrik akım şiddetini amper cinsinden ölçen alet:', target: 'Ampermetre', bank: ['Ampermetre', 'Voltmetre', 'Ohmmetre'] }
      ],
      medium: [
        { original: 'Newton’un 2. yasası (F = m·a): 5 kg kütleye 4 m/s² ivme veren kuvvet:', target: '20 N', bank: ['20', 'N', '9', '1.25', '25'] },
        { original: 'Gerilim U, akım I ve direnç R arasındaki Ohm yasası formülü:', target: 'U = I × R', bank: ['U', '=', 'I', '×', 'R', '/'] },
        { original: 'Sıvıya batan cisme taşan sıvı ağırlığı kadar etkiyen yukarı kuvvet:', target: 'Arşimet prensibi', bank: ['Arşimet', 'prensibi', 'Pascal', 'Hooke'] },
        { original: 'm kütleli ve v hızıyla hareket eden cismin sahip olduğu enerji:', target: 'Kinetik enerji', bank: ['Kinetik', 'enerji', 'Potansiyel', 'Termal'] },
        { original: 'Isının akışkan madde hareketiyle aktarılması yöntemi:', target: 'Konveksiyon (Taşınım)', bank: ['Konveksiyon', '(Taşınım)', 'İletim', 'Işıma'] }
      ],
      hard: [
        { original: '600 K ve 300 K kaynaklar arasında çalışan Carnot makinesinin maksimum verimi:', target: '%50 (0.5)', bank: ['%50', '(0.5)', '%25', '%75'] },
        { original: 'Heisenberg belirsizlik ilkesi konum ve momentum için ne belirtir?', target: 'Konum ve momentum aynı anda kesin ölçülemez', bank: ['Konum', 've', 'momentum', 'aynı', 'anda', 'kesin', 'ölçülemez'] },
        { original: 'Özel görelilikte ışık hızına yaklaşan bir saate ne olur?', target: 'Zaman daha yavaş akar', bank: ['Zaman', 'daha', 'yavaş', 'akar', 'hızlı'] },
        { original: 'İndüksiyon akımının kendisini oluşturan akı değişimine karşı koyması:', target: 'Lenz yasası', bank: ['Lenz', 'yasası', 'Coulomb', 'Ampère'] },
        { original: 'Fotoelektrik olayda kopan elektronların maksimum kinetik enerjisi neye bağlıdır?', target: 'Gelen ışığın frekansına', bank: ['Gelen', 'ışığın', 'frekansına', 'şiddetine'] }
      ]
    },
    finance: {
      easy: [
        { original: 'Geliri alır almaz harcamadan önce kendine birikim ayırma kuralı:', target: 'Önce kendine öde', bank: ['Önce', 'kendine', 'öde', 'Hepsini', 'harca'] },
        { original: 'Banka mevduatından elde edilen düzenli getiri oranı:', target: 'Faiz oranı', bank: ['Faiz', 'oranı', 'Enflasyon', 'Komisyon'] },
        { original: 'Paranın alım gücünü düşüren genel fiyat artışı:', target: 'Enflasyon', bank: ['Enflasyon', 'Deflasyon', 'Durgunluk'] },
        { original: 'Belirli sürede faiziyle geri ödenmek üzere bankadan alınan para:', target: 'Kredi', bank: ['Kredi', 'Mevduat', 'Temettü', 'Hisse'] },
        { original: 'Belirli bir dönemdeki gelir ve gider planı:', target: 'Bütçe', bank: ['Bütçe', 'Bilanço', 'Denetim', 'Rapor'] }
      ],
      medium: [
        { original: 'Hem ana para hem de birikmiş faizler üzerinden işleyen faiz:', target: 'Bileşik faiz', bank: ['Bileşik', 'faiz', 'Basit', 'İskonto'] },
        { original: 'Riski azaltmak için parayı hisse, tahvil ve gayrimenkule bölme:', target: 'Portföy çeşitlendirmesi', bank: ['Portföy', 'çeşitlendirmesi', 'Hedging', 'Spekülasyon'] },
        { original: 'Vade sonuna kadar sabit kupon ödeyen borçlanma senedi:', target: 'Tahvil', bank: ['Tahvil', 'Hisse', 'Opsiyon', 'Bono'] },
        { original: 'Acil durum fonu kaç aylık temel harcamayı karşılamalıdır?', target: '3 ila 6 ay', bank: ['3', 'ila', '6', 'ay', '1'] },
        { original: 'Şirket ortaklığı ve temettü hakkı veren kıymetli evrak:', target: 'Hisse senedi', bank: ['Hisse', 'senedi', 'Tahvil', 'Mevduat'] }
      ],
      hard: [
        { original: 'Markowitz portföy teorisinde "Etkin Sınır" neyi ifade eder?', target: 'Belirli bir risk düzeyinde maksimum getiri', bank: ['Belirli', 'bir', 'risk', 'düzeyinde', 'maksimum', 'getiri'] },
        { original: 'Belirli fiyattan alma/satma hakkı tanıyan (zorunluluk olmayan) türev araç:', target: 'Opsiyon (Call / Put)', bank: ['Opsiyon', '(Call', '/', 'Put)', 'Vadeli'] },
        { original: 'Merkez bankası enflasyonu dizginlemek için hangi ana aracı artırır?', target: 'Politika faizini yükseltme', bank: ['Politika', 'faizini', 'yükseltme', 'İndirme'] },
        { original: 'Net Bugünkü Değer (NPV) paranın zaman değerini nasıl hesaba katar?', target: 'Gelecek nakit akışlarını iskonto ederek', bank: ['Gelecek', 'nakit', 'akışlarını', 'iskonto', 'ederek'] },
        { original: 'CAPM modelinde hissenin piyasa duyarlılığını ölçen katsayı:', target: 'Beta katsayısı', bank: ['Beta', 'katsayısı', 'Alfa', 'Sharpe'] }
      ]
    }
  },
  kk: {
    math: {
      easy: [
        { original: 'Есептеңіз: 24 + 37 = ?', target: '61', bank: ['61', '59', '63', '71', '51'] },
        { original: 'Көбейтіндіні табыңыз: 7 × 8 = ?', target: '56', bank: ['56', '54', '64', '48', '58'] },
        { original: 'x мәнін табыңыз: x - 15 = 45', target: '60', bank: ['60', '50', '30', '70', '65'] },
        { original: 'Қабырғасы 6 см шаршының периметрі нешеге тең?', target: '24 см', bank: ['24', 'см', '36', '12', '18'] },
        { original: '12/16 бөлшегін қысқартыңыз:', target: '3/4', bank: ['3/4', '2/3', '4/5', '6/8', '1/2'] }
      ],
      medium: [
        { original: 'Сызықтық теңдеуді шешіңіз:\n3x + 14 = 5x - 8', target: 'x = 11', bank: ['x', '=', '11', '12', '7', '-11'] },
        { original: 'Тік бұрышты үшбұрыштың катеттері 6 см және 8 см. Гипотенузасы:', target: '10 см', bank: ['10', 'см', '14', '12', '100'] },
        { original: 'Бағасы 4000 теңге тауар 15% арзандады. Жаңа бағасы қанша?', target: '3400 теңге', bank: ['3400', 'теңге', '3600', '600', '3200'] },
        { original: 'Өрнекті ықшамдаңыз:\n(2a + 3b)² - 12ab', target: '4a² + 9b²', bank: ['4a²', '+', '9b²', '-12ab', '4a'] },
        { original: 'Квадрат теңдеуді шешіңіз: x² - 7x + 12 = 0.', target: 'x₁ = 3, x₂ = 4', bank: ['x₁', '=', '3,', 'x₂', '4', '-3'] }
      ],
      hard: [
        { original: 'Олимпиада есебі:\n2^(2x+1) - 9 × 2^x + 4 = 0 көрсеткіштік теңдеуінің түбірлері:', target: 'x₁ = -1, x₂ = 2', bank: ['x₁', '=', '-1,', 'x₂', '2', '1', '-2'] },
        { original: 'Туынды:\nf(x) = ln(x² + 4x + 5) функциясының x = 0 нүктесіндегі туындысы:', target: "f'(0) = 4/5", bank: ["f'(0)", '=', '4/5', '2/5', '1/5'] },
        { original: 'Тригонометрия:\nsin²(x) - 3sin(x)cos(x) + 2cos²(x) = 0, tan(x) мәндері:', target: 'tan(x) = 1 немесе 2', bank: ['tan(x)', '=', '1', 'немесе', '2', '0'] },
        { original: 'Стереометрия:\nБірлік кубтағы AB₁ мен BC₁ айқас түзулерінің арақашықтығы:', target: '1/√3', bank: ['1/√3', '√3/2', '√2/2', '1/2'] },
        { original: 'Ықтималдық:\n5 ақ және 7 қара шардан 3 шар алынды. Дәл 2 ақ шар шығу ықтималдығы:', target: '7/22', bank: ['7/22', '5/22', '3/11', '1/2'] }
      ]
    },
    chess: {
      easy: [
        { original: 'Шахматта тек диагональ бойынша қалаған шаршыға жүретін фигура:', target: 'Піл', bank: ['Піл', 'Тура', 'Ат', 'Уәзір', 'Пешка'] },
        { original: 'Г әрпі тәрізді жүріп, басқа фигуралардан секіріп өтетін жалғыз фигура:', target: 'Ат', bank: ['Ат', 'Тура', 'Патша', 'Піл'] },
        { original: 'Патша екі шаршыға жылжып, тура оның жанынан өтетін жүріс:', target: 'Рокировка', bank: ['Рокировка', 'Шах', 'Мат', 'Пат'] },
        { original: 'Шахматта Уәзірдің стандартты құны неше ұпай?', target: '9 ұпай', bank: ['9', 'ұпай', '5', '3', '10'] },
        { original: 'Патшаға шабуыл жасалып, қорғануға заңды жүріс қалмаған күй:', target: 'Мат', bank: ['Мат', 'Пат', 'Шах', 'Тең ойын'] }
      ],
      medium: [
        { original: 'Ат бірден қарсыластың патшасы мен уәзіріне шабуыл жасауы қалай аталады?', target: 'Патшалық шанышқы (вилка)', bank: ['Патшалық', 'шанышқы', '(вилка)', 'байлау', 'ашық шах'] },
        { original: 'Алыс жүретін фигура патша алдындағы фигураны қозғалтпай тастауы:', target: 'Абсолютті байлау', bank: ['Абсолютті', 'байлау', 'алаңдату', 'шанышқы'] },
        { original: 'Ақ пешка 8-горизонтальға жеткенде әдетте қай фигураға айналады?', target: 'Уәзірге', bank: ['Уәзірге', 'Атқа', 'Тураға', 'Пілге'] },
        { original: 'Туралар қай горизонтальда ең қауіпті саналады?', target: '7-горизонтальда', bank: ['7-горизонтальда', '8-де', '1-де'] },
        { original: 'Кез келген заңды жүріс позицияны нашарлататын жағдай:', target: 'Цугцванг', bank: ['Цугцванг', 'Цейтнот', 'Эндшпиль'] }
      ],
      hard: [
        { original: 'h8 шаршысындағы қара патша өз фигураларымен қоршалып, f7-дегі атпен мат алса:', target: 'Тұншыққан мат', bank: ['Тұншыққан', 'мат', 'Соңғы қатар', 'Эполетті мат'] },
        { original: 'Классикалық h7 "Грек сыйы" құрбандығы қай жүрістен басталады?', target: 'Піл h7 алады шах (Bxh7+)', bank: ['Піл', 'h7', 'алады', 'шах', '(Bxh7+)'] },
        { original: 'Жол бойы алу (En Passant) ережесін қашан қолдануға болады?', target: 'Тек келесі жауап жүрісте бірден', bank: ['Тек', 'келесі', 'жауап', 'жүрісте', 'бірден'] },
        { original: 'Пешкалық эндшпильде екі патша бір шаршы арқылы қарама-қарсы тұруы:', target: 'Патшалар оппозициясы', bank: ['Патшалар', 'оппозициясы', 'үшбұрыш', 'шаршы ережесі'] },
        { original: '7-горизонтальда тура мен пілдің кезектескен ашық шахтары:', target: 'Диірмен тактикасы', bank: ['Диірмен', 'тактикасы', 'Мәңгі шах', 'Шанышқы'] }
      ]
    },
    music: {
      easy: [
        { original: 'Диатоникалық гаммада (До, Ре, Ми, Фа, Соль, Ля, Си) неше негізгі нота бар?', target: '7 нота', bank: ['7', 'нота', '8', '12', '5'] },
        { original: 'Дыбысты жарты тонға жоғарылататын музыкалық белгі:', target: 'Диез', bank: ['Диез', 'Бемоль', 'Бекар', 'Фермата'] },
        { original: 'Фортепианода оң қолдың жоғарғы дыбыстары үшін қандай кілт қолданылады?', target: 'Скрипка кілті (Соль)', bank: ['Скрипка', 'кілті', '(Соль)', 'Бас кілті'] },
        { original: 'Төрттік нотадан екі есе ұзақ созылатын нота:', target: 'Жартылық нота', bank: ['Жартылық', 'нота', 'Бүтін', 'Сегіздік'] },
        { original: 'Италиялық қай белгі "ақырын, жұмсақ ойнау" дегенді білдіреді?', target: 'Piano (p)', bank: ['Piano', '(p)', 'Forte', '(f)'] }
      ],
      medium: [
        { original: 'Мажордағы I мен III басқыштар арасындағы 2 тондық интервал:', target: 'Үлкен терция', bank: ['Үлкен', 'терция', 'Кіші', 'Таза кварта'] },
        { original: 'Терция бойынша орналасқан үш дыбысты аккорд:', target: 'Үшдыбыстылық', bank: ['Үшдыбыстылық', 'Септаккорд', 'Арпеджио'] },
        { original: 'Мажор гаммасының V басқышында құрылған аккорд:', target: 'Доминанта', bank: ['Доминанта', 'Тоника', 'Субдоминанта'] },
        { original: '7-басқышы төмендетілген табиғи мажор лады:', target: 'Миксолидиялық лад', bank: ['Миксолидиялық', 'лад', 'Дориялық', 'Лидиялық'] },
        { original: '"Өте жылдам әрі сергек" екпіні қалай аталады?', target: 'Presto', bank: ['Presto', 'Andante', 'Adagio', 'Largo'] }
      ],
      hard: [
        { original: 'До мажорда доминантсептаккорд (G7) толық емес тоникаға қалай шешіледі?', target: 'Үш еселенген прима C-C-C-E', bank: ['Үш', 'еселенген', 'прима', 'C-C-C-E', 'C-E-G'] },
        { original: 'Кіші мажорлық септаккорд (C7) қандай интервалдардан тұрады?', target: 'Үлкен терция, таза квинта, кіші септима', bank: ['Үлкен', 'терция,', 'таза', 'квинта,', 'кіші', 'септима'] },
        { original: 'Доминантаға бағытталған кіріспе септаккорд (vii°7/V):', target: 'Қосалқы доминанта', bank: ['Қосалқы', 'доминанта', 'Неаполитан', 'секстаккорды'] },
        { original: 'Бір тақырыпты дауыстарда еліктеу арқылы дамытатын полифониялық форма:', target: 'Фуга', bank: ['Фуга', 'Рондо', 'Соната', 'Канон'] },
        { original: 'Неаполитан секстаккорды қай басқышта құрылады?', target: 'Төмендетілген екінші басқышта (bII)', bank: ['Төмендетілген', 'екінші', 'басқышта', '(bII)'] }
      ]
    },
    art: {
      easy: [
        { original: 'Кескіндемедегі үш дәстүрлі негізгі пигмент түсін атаңыз:', target: 'Қызыл, көк, сары', bank: ['Қызыл,', 'көк,', 'сары', 'Жасыл', 'Қара'] },
        { original: 'Көк пен сары бояуды араластырғанда қандай түс шығады?', target: 'Жасыл', bank: ['Жасыл', 'Күлгін', 'Қызғылт сары', 'Қоңыр'] },
        { original: 'Шығыс Азия тушь каллиграфиясында дәстүрлі қандай құрал қолданылады?', target: 'Қылқалам мен тушь', bank: ['Қылқалам', 'мен', 'тушь', 'Қарындаш'] },
        { original: 'Көлем беру үшін жарық пен көлеңкенің алмасуын қолданатын тәсіл:', target: 'Жарық-көлеңке (Chiaroscuro)', bank: ['Жарық-көлеңке', '(Chiaroscuro)', 'Силуэт', 'Контур'] },
        { original: 'Гүлдер, жемістер мен ыдыстарды бейнелейтін жанр:', target: 'Натюрморт', bank: ['Натюрморт', 'Пейзаж', 'Портрет'] }
      ],
      medium: [
        { original: 'Перспективада параллель сызықтар көкжиекте қиылысатын нүкте:', target: 'Тоғысу (жоғалу) нүктесі', bank: ['Тоғысу', 'нүктесі', 'Көкжиек', 'Зенит'] },
        { original: 'Иттен түс шеңберінде қарама-қарсы тұрған түстер (қызыл мен жасыл):', target: 'Қосымша (комплементар) түстер', bank: ['Қосымша', 'түстер', 'Жақын', 'Монохром'] },
        { original: 'Шардың көлеңке жағына көрші беттен түсетін әлсіз жарық:', target: 'Рефлекс', bank: ['Рефлекс', 'Жылт', 'Жартылай көлеңке'] },
        { original: 'Жапонның дәстүрлі қылқаламмен жазу өнері:', target: 'Сёдо (Shodo)', bank: ['Сёдо', '(Shodo)', 'Укиё-э', 'Оригами'] },
        { original: 'Үштен бір ережесі қай классикалық үйлесім пропорциясына жақын?', target: 'Алтын қима', bank: ['Алтын', 'қима', 'Фибоначчи', 'Симметрия'] }
      ],
      hard: [
        { original: 'Леонардо да Винчидің айқын контурсыз жұмсақ өту техникасы:', target: 'Сфумато', bank: ['Сфумато', 'Импасто', 'Гризайль', 'Фреска'] },
        { original: 'Каллиграфиядағы жуан және жіңішке штрихтар арасындағы айырмашылық:', target: 'Штрих модуляциясы', bank: ['Штрих', 'модуляциясы', 'Кернинг', 'Интерлиньяж'] },
        { original: 'Классикалық академиялық суретте ересек адам бойы неше бас өлшеміне тең?', target: '7.5–8 бас', bank: ['7.5–8', 'бас', '6', '10'] },
        { original: 'Ауа перспективасында алыстағы таулардың түсі мен контрасты қалай өзгереді?', target: 'Түсі көгілдірленіп, контраст азаяды', bank: ['Түсі', 'көгілдірленіп,', 'контраст', 'азаяды'] },
        { original: 'Майлы бояудың жарылуын болдырмау үшін қабаттарды жағу ережесі:', target: 'Арық үстіне майлы (Fat over lean)', bank: ['Арық', 'үстіне', 'майлы', '(Fat over lean)'] }
      ]
    },
    coding: {
      easy: [
        { original: 'Тек ақиқат (true) және жалған (false) мәндерін сақтайтын деректер типі:', target: 'Boolean (Логикалық)', bank: ['Boolean', '(Логикалық)', 'String', 'Number', 'Array'] },
        { original: 'JavaScript тілінде өзгермейтін тұрақтыны жариялайтын кілт сөз:', target: 'const', bank: ['const', 'let', 'var', 'def'] },
        { original: '0-ден N-ге дейін нақты рет қайталауға ең қолайлы цикл:', target: 'for', bank: ['for', 'while', 'if', 'switch'] },
        { original: 'Roblox және Defold ойын қозғалтқыштарына ендірілетін жеңіл тіл:', target: 'Lua', bank: ['Lua', 'Python', 'C++', 'Java'] },
        { original: 'Веб-беттердің құрылымын белгілейтін стандартты тіл:', target: 'HTML', bank: ['HTML', 'CSS', 'JSON', 'SQL'] }
      ],
      medium: [
        { original: 'Android жобасында build.gradle.kts арқылы APK/AAB жинайтын құрал:', target: 'Gradle', bank: ['Gradle', 'Maven', 'Webpack', 'Vite'] },
        { original: 'Swift тілінде Optional мәнді апатсыз қауіпсіз ашатын конструкция:', target: 'if let немесе guard let', bank: ['if', 'let', 'немесе', 'guard', 'force-unwrap'] },
        { original: 'Google компаниясының Kotlin тіліндегі заманауи декларативті UI құралы:', target: 'Jetpack Compose', bank: ['Jetpack', 'Compose', 'Flutter', 'React'] },
        { original: 'Google Play релиздерін цифрлық қолтаңбалау кілттерін сақтайтын файл:', target: 'KeyStore (.jks)', bank: ['KeyStore', '(.jks)', 'build.gradle', 'AndroidManifest'] },
        { original: 'Google Play-де ескі .apk орнына қолданылатын ресми жариялау форматы:', target: 'Android App Bundle (.aab)', bank: ['Android', 'App', 'Bundle', '(.aab)', '.apk'] }
      ],
      hard: [
        { original: 'Android NDK ортасында Kotlin/Java коды C/C++ функцияларын шақыратын интерфейс:', target: 'JNI (Java Native Interface)', bank: ['JNI', '(Java', 'Native', 'Interface)', 'CMake'] },
        { original: 'Swift тілінде struct пен class арасындағы жадтық айырмашылық:', target: 'Struct — мән типі, Class — сілтеме типі', bank: ['Struct —', 'мән типі,', 'Class —', 'сілтеме типі'] },
        { original: 'Kotlin тілінде suspend сөзін қолданатын асинхронды механизм:', target: 'Kotlin Coroutines', bank: ['Kotlin', 'Coroutines', 'RxJava', 'Thread'] },
        { original: 'Терминалда қолтаңбаланған release APK жинайтын Gradle командасы:', target: './gradlew assembleRelease', bank: ['./gradlew', 'assembleRelease', 'build', 'assembleDebug'] },
        { original: 'proguard-rules.pro көмегімен артық кодты қысқартып шифрлайтын құрал:', target: 'R8 / ProGuard', bank: ['R8', '/', 'ProGuard', 'D8', 'Lint'] }
      ]
    },
    astronomy: {
      easy: [
        { original: 'Күн жүйесіндегі Күнге ең жақын ғаламшар:', target: 'Меркурий', bank: ['Меркурий', 'Шолпан', 'Марс', 'Жер'] },
        { original: 'Солтүстік бағытты көрсететін жарық бағдар жұлдыз:', target: 'Темірқазық (Полярная)', bank: ['Темірқазық', 'Сириус', 'Вега'] },
        { original: 'Күн жүйесінде ресми түрде неше негізгі ғаламшар бар?', target: '8 ғаламшар', bank: ['8', 'ғаламшар', '9', '7', '10'] },
        { original: 'Біздің шиыршықты галактикамыз қалай аталады?', target: 'Құс жолы', bank: ['Құс', 'жолы', 'Андромеда', 'Орион'] },
        { original: 'Жердің жалғыз табиғи серігі:', target: 'Ай', bank: ['Ай', 'Фобос', 'Титан', 'Еуропа'] }
      ],
      medium: [
        { original: 'Күн сәулесі Жерге шамамен қанша уақытта жетеді?', target: '8 минут 20 секунд', bank: ['8', 'минут', '20', 'секунд', '1'] },
        { original: 'Ең айқын мұз бен тас сақиналары бар алып ғаламшар:', target: 'Сатурн (Қоңырқай)', bank: ['Сатурн', 'Юпитер', 'Уран', 'Нептун'] },
        { original: 'Тартылыс күші жарықты да жібермейтін ғарыш аймағы:', target: 'Қара құрдым', bank: ['Қара', 'құрдым', 'Нейтронды жұлдыз', 'Тұмандық'] },
        { original: 'Түнгі аспандағы ең жарық жұлдыз:', target: 'Сириус (Сүмбіле)', bank: ['Сириус', 'Вега', 'Арктур'] },
        { original: '2021 жылдың соңында ұшырылған инфрақызыл ғарыш телескопы:', target: 'Джеймс Уэбб (JWST)', bank: ['Джеймс', 'Уэбб', '(JWST)', 'Хаббл'] }
      ],
      hard: [
        { original: 'Ақ ергежейлі жұлдыздың гравитациялық күйреу шегі (~1.44 күн массасы):', target: 'Чандрасекар шегі', bank: ['Чандрасекар', 'шегі', 'Шварцшильд', 'радиусы'] },
        { original: 'Кеплердің 3-заңы бойынша айналу периодының квадраты неге пропорционал?', target: 'Үлкен жарты осьтің кубына', bank: ['Үлкен', 'жарты', 'осьтің', 'кубына', 'шаршысына'] },
        { original: 'Алыстағы галактикалар спектріндегі қызыл ығысу нені дәлелдейді?', target: 'Ғаламның үдемелі кеңеюін', bank: ['Ғаламның', 'үдемелі', 'кеңеюін', 'сығылуын'] },
        { original: 'ГР диаграммасында сутегіні гелийге айналдыратын жұлдыздар жолағы:', target: 'Басты тізбек', bank: ['Басты', 'тізбек', 'Қызыл алыптар', 'Ақ ергежейлілер'] },
        { original: 'Қара құрдымның оқиға көкжиегін анықтайтын радиус:', target: 'Шварцшильд радиусы', bank: ['Шварцшильд', 'радиусы', 'Чандрасекар', 'Эддингтон'] }
      ]
    },
    logic: {
      easy: [
        { original: 'Силлогизм: Барлық металдар ток өткізеді. Мыс — металл. Демек...', target: 'Мыс ток өткізеді', bank: ['Мыс', 'ток', 'өткізеді', 'өткізбейді'] },
        { original: 'Егер A ақиқат, ал B жалған болса, «A ЖӘНЕ B» мәні:', target: 'Жалған', bank: ['Жалған', 'Ақиқат', 'Белгісіз'] },
        { original: 'Артық сөзді табыңыз: Алма, Алмұрт, Банан, Сәбіз.', target: 'Сәбіз', bank: ['Сәбіз', 'Алма', 'Алмұрт', 'Банан'] },
        { original: '«Барлық студент емтиханды тапсырды» пікірінің терістеуі:', target: 'Кемінде бір студент тапсырмады', bank: ['Кемінде', 'бір', 'студент', 'тапсырмады'] },
        { original: 'Тізбекті жалғастырыңыз: 3, 6, 12, 24, ...', target: '48', bank: ['48', '36', '30', '52'] }
      ],
      medium: [
        { original: '«Жаңбыр жауса, жол су болады» пікіріне баламалы контрапозиция:', target: 'Жол құрғақ болса, жаңбыр жаумаған', bank: ['Жол', 'құрғақ', 'болса,', 'жаңбыр', 'жаумаған'] },
        { original: 'Тек P мен Q әртүрлі мән қабылдағанда ақиқат болатын оператор:', target: 'Айрықша НЕМЕСЕ (XOR)', bank: ['Айрықша', 'НЕМЕСЕ', '(XOR)', 'AND', 'NOR'] },
        { original: 'Қате таңбаланған алма, апельсин, аралас жәшіктерінен ең кемі неше жеміс алу керек?', target: 'Аралас жәшіктен 1 жеміс', bank: ['Аралас', 'жәшіктен', '1', 'жеміс', '3'] },
        { original: 'Де Морган заңы бойынша ЕМЕС (A ЖӘНЕ B) неге тең?', target: 'ЕМЕС A немесе ЕМЕС B', bank: ['ЕМЕС', 'A', 'немесе', 'B', 'және'] },
        { original: 'Жеке бақылаулардан жалпы заңдылық шығару әдісі:', target: 'Индукция', bank: ['Индукция', 'Дедукция', 'Софизм'] }
      ],
      hard: [
        { original: 'A → B импликациясы конъюнктивті қалыпқа қалай түрленеді?', target: 'ЕМЕС A немесе B', bank: ['ЕМЕС', 'A', 'немесе', 'B', 'және'] },
        { original: 'Гёдельдің толымсыздық теоремасы кез келген үйлесімді жүйеде не барын дәлелдейді?', target: 'Ақиқат, бірақ дәлелденбейтін тұжырымдар', bank: ['Ақиқат,', 'бірақ', 'дәлелденбейтін', 'тұжырымдар', 'жалған'] },
        { original: 'Рассел парадоксы («өзіне кірмейтін барлық жиындар жиыны») неге әкеледі?', target: 'Логикалық қайшылыққа', bank: ['Логикалық', 'қайшылыққа', 'Тавтология', 'Аксиома'] },
        { original: '(A → B) және B-ден A-ны шығару қандай формалды қате?', target: 'Салдарды растау қателігі', bank: ['Салдарды', 'растау', 'қателігі', 'Modus'] },
        { original: 'Предикаттар логикасында «∀x P(x)» терістеуі:', target: '∃x ЕМЕС P(x)', bank: ['∃x', 'ЕМЕС', 'P(x)', '∀x'] }
      ]
    },
    physics: {
      easy: [
        { original: 'Дененің орын ауыстыру шапшаңдығын сипаттайтын физикалық шама:', target: 'Жылдамдық', bank: ['Жылдамдық', 'Масса', 'Көлем', 'Тығыздық'] },
        { original: 'ХБЖ (СИ) жүйесіндегі күштің өлшем бірлігі:', target: 'Ньютон (Н)', bank: ['Ньютон', '(Н)', 'Джоуль', 'Ватт', 'Паскаль'] },
        { original: 'Қалыпты қысымда таза су неше градуста қатады?', target: '0 °C', bank: ['0', '°C', '100', '-10', '32'] },
        { original: 'Барлық денелерді Жер центріне тартатын күш:', target: 'Ауырлық күші (Гравитация)', bank: ['Ауырлық', 'күші', '(Гравитация)', 'Үйкеліс'] },
        { original: 'Электр тогының күшін ампермен өлшейтін аспап:', target: 'Амперметр', bank: ['Амперметр', 'Вольтметр', 'Омметр'] }
      ],
      medium: [
        { original: 'Ньютонның 2-заңы (F = m·a): 5 кг денеге 4 м/с² үдеу беретін күш:', target: '20 Н', bank: ['20', 'Н', '9', '1.25', '25'] },
        { original: 'Кернеу U, ток күші I және кедергі R арасындағы Ом заңы:', target: 'U = I × R', bank: ['U', '=', 'I', '×', 'R', '/'] },
        { original: 'Сұйыққа батырылған денеге ығыстырылған сұйық салмағына тең итеруші күш әсер етеді:', target: 'Архимед заңы', bank: ['Архимед', 'заңы', 'Паскаль', 'Гук'] },
        { original: 'Массасы m, жылдамдығы v қозғалыстағы дене энергиясы:', target: 'Кинетикалық энергия', bank: ['Кинетикалық', 'энергия', 'Потенциалдық', 'Жылулық'] },
        { original: 'Сұйық пен газ ағыны арқылы жылу алмасу түрі:', target: 'Конвекция', bank: ['Конвекция', 'Жылуөткізгіштік', 'Сәулелену'] }
      ],
      hard: [
        { original: '600 K және 300 K арасындағы Карно жылу машинасының ең жоғары ПӘК:', target: '50% (0.5)', bank: ['50%', '(0.5)', '25%', '75%'] },
        { original: 'Гейзенбергтің анықталмағандық принципі бойынша:', target: 'Координата мен импульсті бір мезетте дәл өлшеу мүмкін емес', bank: ['Координата', 'мен', 'импульсті', 'бір', 'мезетте', 'дәл', 'өлшеу', 'мүмкін', 'емес'] },
        { original: 'Жарық жылдамдығына жақындаған кемедегі сағат уақыты қалай өтеді?', target: 'Уақыт баяу өтеді', bank: ['Уақыт', 'баяу', 'өтеді', 'жылдам'] },
        { original: 'Индукциялық ток өзін тудырған магнит ағынының өзгерісіне қарсы бағытталады:', target: 'Ленц заңы', bank: ['Ленц', 'заңы', 'Кулон', 'Ампер'] },
        { original: 'Фотоэффектіде ұшып шыққан электрондардың максимал кинетикалық энергиясы неге тәуелді?', target: 'Түскен жарықтың жиілігіне', bank: ['Түскен', 'жарықтың', 'жиілігіне', 'қарқындылығына'] }
      ]
    },
    finance: {
      easy: [
        { original: 'Табыс түскен бойда ең алдымен өзіңе жинақ алып қалу ережесі:', target: 'Алдымен өзіңе төле', bank: ['Алдымен', 'өзіңе', 'төле', 'Бәрін', 'жұмса'] },
        { original: 'Банк депозиті бойынша төленетін тұрақты табыс пайызы:', target: 'Пайыздық мөлшерлеме', bank: ['Пайыздық', 'мөлшерлеме', 'Инфляция', 'Комиссия'] },
        { original: 'Ақшаның сатып алу қабілетін төмендететін жалпы баға өсімі:', target: 'Инфляция', bank: ['Инфляция', 'Дефляция', 'Тоқырау'] },
        { original: 'Банктен пайызбен қайтару шартымен уақытша алынатын қаражат:', target: 'Несие (Кредит)', bank: ['Несие', '(Кредит)', 'Депозит', 'Дивиденд'] },
        { original: 'Белгілі бір кезеңге арналған кірістер мен шығыстар жоспары:', target: 'Бюджет', bank: ['Бюджет', 'Баланс', 'Аудит', 'Есеп'] }
      ],
      medium: [
        { original: 'Бастапқы сомаға да, жиналған пайыздарға да есептелетін пайыз:', target: 'Күрделі пайыз', bank: ['Күрделі', 'пайыз', 'Қарапайым', 'Дисконт'] },
        { original: 'Тәуекелді азайту үшін капиталды акция, облигация, жылжымайтын мүлікке бөлу:', target: 'Портфельді әртараптандыру', bank: ['Портфельді', 'әртараптандыру', 'Хеджирлеу'] },
        { original: 'Өтеу мерзіміне дейін тұрақты купон төлейтін борыштық бағалы қағаз:', target: 'Облигация', bank: ['Облигация', 'Акция', 'Опцион', 'Вексель'] },
        { original: 'Төтенше жағдай қоры неше айлық негізгі шығынды жабуы тиіс?', target: '3-тен 6 айға дейін', bank: ['3-тен', '6', 'айға', 'дейін', '1'] },
        { original: 'Компаниядағы үлес пен дивиденд алу құқығын беретін құжат:', target: 'Акция', bank: ['Акция', 'Облигация', 'Депозит', 'Чек'] }
      ],
      hard: [
        { original: 'Марковицтің портфельдік теориясында «Тиімді шекара» нені көрсетеді?', target: 'Берілген тәуекел деңгейіндегі ең жоғары табысты', bank: ['Берілген', 'тәуекел', 'деңгейіндегі', 'ең', 'жоғары', 'табысты'] },
        { original: 'Белгіленген бағамен сатып алу/сату құқығын (міндеттеме емес) беретін туынды құрал:', target: 'Опцион (Call / Put)', bank: ['Опцион', '(Call', '/', 'Put)', 'Фьючерс'] },
        { original: 'Орталық банк инфляцияны тежеу үшін қай негізгі көрсеткішті көтереді?', target: 'Негізгі базалық мөлшерлемені көтеру', bank: ['Негізгі', 'базалық', 'мөлшерлемені', 'көтеру', 'төмендету'] },
        { original: 'Таза келтірілген құн (NPV) ақшаның уақыттық құнын қалай ескереді?', target: 'Болашақ ақша ағындарын дисконттау арқылы', bank: ['Болашақ', 'ақша', 'ағындарын', 'дисконттау', 'арқылы'] },
        { original: 'CAPM моделінде акцияның нарыққа сезімталдығын өлшейтін коэффициент:', target: 'Бета-коэффициент', bank: ['Бета-коэффициент', 'Альфа', 'Шарп'] }
      ]
    }
  },
  pt: {
    math: {
      easy: [
        { original: 'Resolva: 24 + 37 = ?', target: '61', bank: ['61', '59', '63', '71', '51'] },
        { original: 'Calcule o produto: 7 × 8 = ?', target: '56', bank: ['56', '54', '64', '48', '58'] },
        { original: 'Encontre x: x - 15 = 45', target: '60', bank: ['60', '50', '30', '70', '65'] },
        { original: 'Qual é o perímetro de um quadrado com lado de 6 cm?', target: '24 cm', bank: ['24', 'cm', '36', '12', '18'] },
        { original: 'Simplifique a fração 12/16 ao máximo:', target: '3/4', bank: ['3/4', '2/3', '4/5', '6/8', '1/2'] }
      ],
      medium: [
        { original: 'Resolva a equação linear:\n3x + 14 = 5x - 8', target: 'x = 11', bank: ['x', '=', '11', '12', '7', '-11'] },
        { original: 'Num triângulo retângulo de catetos 6 cm e 8 cm, qual é a hipotenusa?', target: '10 cm', bank: ['10', 'cm', '14', '12', '100'] },
        { original: 'Um produto de R$4000 recebe 15% de desconto. Qual o novo preço?', target: 'R$3400', bank: ['R$3400', 'R$3600', 'R$600', 'R$3200'] },
        { original: 'Simplifique a expressão: (2a + 3b)² - 12ab', target: '4a² + 9b²', bank: ['4a²', '+', '9b²', '-12ab', '4a'] },
        { original: 'Resolva a equação quadrática: x² - 7x + 12 = 0.', target: 'x₁ = 3, x₂ = 4', bank: ['x₁', '=', '3,', 'x₂', '4', '-3'] }
      ],
      hard: [
        { original: 'Olimpíada:\nResolva 2^(2x+1) - 9 × 2^x + 4 = 0:', target: 'x₁ = -1, x₂ = 2', bank: ['x₁', '=', '-1,', 'x₂', '2', '1', '-2'] },
        { original: 'Cálculo:\nQual é a derivada de f(x) = ln(x² + 4x + 5) em x = 0?', target: "f'(0) = 4/5", bank: ["f'(0)", '=', '4/5', '2/5', '1/5'] },
        { original: 'Trigonometria:\nsin²(x) - 3sin(x)cos(x) + 2cos²(x) = 0. Valores de tan(x):', target: 'tan(x) = 1 ou 2', bank: ['tan(x)', '=', '1', 'ou', '2', '0'] },
        { original: 'Geometria 3D:\nNo cubo unitário, distância entre as retas reversas AB₁ e BC₁:', target: '1/√3', bank: ['1/√3', '√3/2', '√2/2', '1/2'] },
        { original: 'Probabilidade:\nDe 5 bolas brancas e 7 pretas, sacam-se 3. Probabilidade de 2 brancas:', target: '7/22', bank: ['7/22', '5/22', '3/11', '1/2'] }
      ]
    },
    chess: {
      easy: [
        { original: 'Qual peça de xadrez se move apenas pelas diagonais?', target: 'Bispo', bank: ['Bispo', 'Torre', 'Cavalo', 'Dama', 'Peão'] },
        { original: 'Qual peça se move em L e pode pular outras peças?', target: 'Cavalo', bank: ['Cavalo', 'Torre', 'Rei', 'Bispo'] },
        { original: 'Como se chama o lance onde o rei anda duas casas e a torre passa ao lado?', target: 'Roque', bank: ['Roque', 'Xeque', 'Xeque-mate', 'Afogamento'] },
        { original: 'Quantos pontos vale normalmente a Dama?', target: '9 pontos', bank: ['9', 'pontos', '5', '3', '10'] },
        { original: 'Quando o rei está em xeque sem defesa legal possível:', target: 'Xeque-mate', bank: ['Xeque-mate', 'Afogamento', 'Xeque', 'Empate'] }
      ],
      medium: [
        { original: 'Um cavalo ataca simultaneamente rei e dama adversários. Como se chama?', target: 'Garfo real', bank: ['Garfo', 'real', 'cravada', 'espeto'] },
        { original: 'Uma peça de longo alcance imobiliza outra diante do rei adversário:', target: 'Cravada absoluta', bank: ['Cravada', 'absoluta', 'desvio', 'atração'] },
        { original: 'Quando um peão branco chega à 8ª fila, promove-se geralmente em:', target: 'Dama', bank: ['Dama', 'Cavalo', 'Torre', 'Bispo'] },
        { original: 'Em qual fila as torres brancas costumam ser mais perigosas?', target: 'Na 7ª fila', bank: ['Na', '7ª', 'fila', '8ª', '1ª'] },
        { original: 'Posição em que qualquer lance legal piora a situação do jogador:', target: 'Zugzwang', bank: ['Zugzwang', 'Aperto de tempo', 'Final'] }
      ],
      hard: [
        { original: 'O rei preto em h8 preso pelas próprias peças leva mate de cavalo em f7:', target: 'Mate sufocado', bank: ['Mate', 'sufocado', 'do corredor', 'das dragonas'] },
        { original: 'Qual lance inicia o clássico sacrifício "Presente Grego" em h7?', target: 'Bispo toma h7 xeque (Bxh7+)', bank: ['Bispo', 'toma', 'h7', 'xeque', '(Bxh7+)'] },
        { original: 'Quando um peão pode executar a captura en passant?', target: 'Imediatamente no lance seguinte', bank: ['Imediatamente', 'no', 'lance', 'seguinte', 'depois'] },
        { original: 'Em finais de peões, reis frente a frente separados por uma casa:', target: 'Oposição dos reis', bank: ['Oposição', 'dos', 'reis', 'triangulação'] },
        { original: 'Xeques descobertos alternados de torre e bispo na 7ª fila:', target: 'Tática do moinho', bank: ['Tática', 'do', 'moinho', 'garfo'] }
      ]
    },
    music: {
      easy: [
        { original: 'Quantas notas naturais existem na escala diatônica (Dó, Ré, Mi, Fá, Sol, Lá, Si)?', target: '7 notas', bank: ['7', 'notas', '8', '12', '5'] },
        { original: 'Qual sinal musical eleva a altura de uma nota em um semitom?', target: 'Sustenido', bank: ['Sustenido', 'Bemol', 'Bequadro'] },
        { original: 'Qual clave é usada para notas agudas da mão direita no piano?', target: 'Clave de Sol', bank: ['Clave', 'de', 'Sol', 'Fá', 'Dó'] },
        { original: 'Qual figura rítmica dura o dobro de uma semínima?', target: 'Mínima', bank: ['Mínima', 'Semibreve', 'Colcheia'] },
        { original: 'Qual indicação dinâmica italiana significa tocar suavemente?', target: 'Piano (p)', bank: ['Piano', '(p)', 'Forte', '(f)'] }
      ],
      medium: [
        { original: 'O intervalo de 2 tons entre os graus I e III no modo maior chama-se:', target: 'Terça maior', bank: ['Terça', 'maior', 'menor', 'Quarta', 'Quinta'] },
        { original: 'Acorde de três notas empilhadas em terças:', target: 'Tríade', bank: ['Tríade', 'Sétima', 'Arpejo'] },
        { original: 'Nome da tríade construída sobre o quinto grau da escala maior:', target: 'Dominante', bank: ['Dominante', 'Tônica', 'Subdominante'] },
        { original: 'Qual modo equivale à escala maior natural com o 7º grau rebaixado?', target: 'Modo mixolídio', bank: ['Modo', 'mixolídio', 'dórico', 'lídio'] },
        { original: 'Qual indicação de andamento significa "muito rápido e vivo"?', target: 'Presto', bank: ['Presto', 'Andante', 'Adagio', 'Largo'] }
      ],
      hard: [
        { original: 'Resolva o acorde G7 para uma tônica incompleta em Dó maior:', target: 'Dó-Dó-Dó-Mi com fundamental triplicada', bank: ['Dó-Dó-Dó-Mi', 'com', 'fundamental', 'triplicada'] },
        { original: 'Quais intervalos a partir da fundamental formam o acorde C7?', target: 'Terça maior, quinta justa, sétima menor', bank: ['Terça', 'maior,', 'quinta', 'justa,', 'sétima', 'menor'] },
        { original: 'Acorde diminuto sensível direcionado à dominante (vii°7/V):', target: 'Dominante secundária', bank: ['Dominante', 'secundária', 'Sexta', 'napolitana'] },
        { original: 'Forma polifônica que desenvolve um tema por entradas imitativas estritas:', target: 'Fuga', bank: ['Fuga', 'Rondó', 'Sonata', 'Cânone'] },
        { original: 'Sobre qual grau se constrói o acorde de sexta napolitana?', target: 'Sobre o segundo grau rebaixado (bII)', bank: ['Sobre', 'o', 'segundo', 'grau', 'rebaixado', '(bII)'] }
      ]
    },
    art: {
      easy: [
        { original: 'Quais são as três cores primárias tradicionais da pintura?', target: 'Vermelho, azul, amarelo', bank: ['Vermelho,', 'azul,', 'amarelo', 'Verde'] },
        { original: 'Que cor surge ao misturar azul e amarelo?', target: 'Verde', bank: ['Verde', 'Roxo', 'Laranja', 'Marrom'] },
        { original: 'Quais ferramentas são tradicionais na caligrafia oriental a tinta?', target: 'Pincel e tinta', bank: ['Pincel', 'e', 'tinta', 'Lápis'] },
        { original: 'Técnica de contraste entre luz e sombra para criar volume 3D:', target: 'Claro-escuro (Chiaroscuro)', bank: ['Claro-escuro', '(Chiaroscuro)', 'Silhueta'] },
        { original: 'Gênero artístico que retrata flores, frutas e objetos inanimados:', target: 'Natureza-morta', bank: ['Natureza-morta', 'Paisagem', 'Retrato'] }
      ],
      medium: [
        { original: 'Na perspectiva, o ponto do horizonte onde linhas paralelas convergem:', target: 'Ponto de fuga', bank: ['Ponto', 'de', 'fuga', 'horizonte'] },
        { original: 'Cores em lados opostos do círculo cromático de Itten (vermelho e verde):', target: 'Cores complementares', bank: ['Cores', 'complementares', 'análogas'] },
        { original: 'Luz suave na zona de sombra refletida por uma superfície vizinha:', target: 'Luz refletida', bank: ['Luz', 'refletida', 'Brilho', 'Meio-tom'] },
        { original: 'Arte tradicional japonesa da caligrafia com pincel e tinta:', target: 'Shodo', bank: ['Shodo', 'Ukiyo-e', 'Origami'] },
        { original: 'A regra dos terços aproxima qual proporção matemática clássica?', target: 'Proporção áurea', bank: ['Proporção', 'áurea', 'Fibonacci'] }
      ],
      hard: [
        { original: 'Técnica de Leonardo da Vinci de transições suaves sem contornos rígidos:', target: 'Sfumato', bank: ['Sfumato', 'Impasto', 'Grisaille', 'Afresco'] },
        { original: 'Contraste entre traços grossos e finos na caligrafia:', target: 'Modulação do traço', bank: ['Modulação', 'do', 'traço', 'Kerning'] },
        { original: 'Quantas cabeças mede a proporção acadêmica clássica de um adulto em pé?', target: '7,5 a 8 cabeças', bank: ['7,5', 'a', '8', 'cabeças', '6'] },
        { original: 'Na perspectiva aérea, como mudam a cor e o contraste de montanhas distantes?', target: 'Tom mais azulado e menor contraste', bank: ['Tom', 'mais', 'azulado', 'e', 'menor', 'contraste'] },
        { original: 'Qual regra na pintura a óleo evita que camadas rachem ao secar?', target: 'Gordo sobre magro', bank: ['Gordo', 'sobre', 'magro', 'seco'] }
      ]
    },
    coding: {
      easy: [
        { original: 'Qual tipo de dado guarda apenas verdadeiro ou falso?', target: 'Booleano (Boolean)', bank: ['Booleano', '(Boolean)', 'String', 'Number'] },
        { original: 'Qual palavra-chave em JavaScript declara constante de bloco imutável?', target: 'const', bank: ['const', 'let', 'var', 'def'] },
        { original: 'Qual laço é ideal para repetir um bloco de 0 a N vezes?', target: 'for', bank: ['for', 'while', 'if', 'switch'] },
        { original: 'Qual linguagem leve é usada em motores como Roblox e Defold?', target: 'Lua', bank: ['Lua', 'Python', 'C++', 'Java'] },
        { original: 'Qual linguagem de marcação estrutura páginas da web?', target: 'HTML', bank: ['HTML', 'CSS', 'JSON', 'SQL'] }
      ],
      medium: [
        { original: 'No Android, qual ferramenta usa build.gradle.kts para gerar APK/AAB?', target: 'Gradle', bank: ['Gradle', 'Maven', 'Webpack', 'Vite'] },
        { original: 'Em Swift da Apple, quais estruturas desempacotam Optional com segurança?', target: 'if let ou guard let', bank: ['if', 'let', 'ou', 'guard', 'force-unwrap'] },
        { original: 'Toolkit declarativo moderno do Google para UI Android em Kotlin:', target: 'Jetpack Compose', bank: ['Jetpack', 'Compose', 'Flutter', 'React'] },
        { original: 'Qual arquivo .jks armazena chaves de assinatura para a Google Play?', target: 'KeyStore (.jks)', bank: ['KeyStore', '(.jks)', 'build.gradle'] },
        { original: 'Formato oficial da Google Play que substituiu o .apk monolítico:', target: 'Android App Bundle (.aab)', bank: ['Android', 'App', 'Bundle', '(.aab)', '.apk'] }
      ],
      hard: [
        { original: 'No Android NDK, qual interface permite Kotlin/Java chamar C/C++?', target: 'JNI (Java Native Interface)', bank: ['JNI', '(Java', 'Native', 'Interface)', 'CMake'] },
        { original: 'Qual a diferença de memória entre struct e class em Swift?', target: 'Struct é tipo valor, Class é tipo referência', bank: ['Struct', 'é', 'tipo', 'valor,', 'Class', 'referência'] },
        { original: 'Mecanismo assíncrono leve em Kotlin que usa a palavra suspend:', target: 'Kotlin Coroutines', bank: ['Kotlin', 'Coroutines', 'RxJava', 'Thread'] },
        { original: 'Comando Gradle no terminal Linux/macOS para compilar APK release assinado:', target: './gradlew assembleRelease', bank: ['./gradlew', 'assembleRelease', 'build'] },
        { original: 'Ferramenta que remove código morto e ofusca via proguard-rules.pro:', target: 'R8 / ProGuard', bank: ['R8', '/', 'ProGuard', 'D8'] }
      ]
    },
    astronomy: {
      easy: [
        { original: 'Qual planeta é o mais próximo do Sol no Sistema Solar?', target: 'Mercúrio', bank: ['Mercúrio', 'Vênus', 'Marte', 'Terra'] },
        { original: 'Qual estrela marca o polo norte celeste para orientação?', target: 'Estrela Polar', bank: ['Estrela', 'Polar', 'Sirius', 'Vega'] },
        { original: 'Quantos planetas principais existem oficialmente no Sistema Solar?', target: '8 planetas', bank: ['8', 'planetas', '9', '7'] },
        { original: 'Qual é o nome da nossa galáxia espiral barrada?', target: 'Via Láctea', bank: ['Via', 'Láctea', 'Andrômeda', 'Órion'] },
        { original: 'Qual é o único satélite natural da Terra?', target: 'A Lua', bank: ['A', 'Lua', 'Fobos', 'Titã'] }
      ],
      medium: [
        { original: 'Quanto tempo leva aproximadamente para a luz do Sol chegar à Terra?', target: '8 minutos e 20 segundos', bank: ['8', 'minutos', 'e', '20', 'segundos'] },
        { original: 'Qual planeta possui os anéis de gelo e rocha mais visíveis?', target: 'Saturno', bank: ['Saturno', 'Júpiter', 'Urano', 'Netuno'] },
        { original: 'Região cuja gravidade impede até a luz de escapar:', target: 'Buraco negro', bank: ['Buraco', 'negro', 'Estrela de nêutrons', 'Nebulosa'] },
        { original: 'Qual é a estrela mais brilhante do céu noturno?', target: 'Sirius', bank: ['Sirius', 'Vega', 'Arcturus', 'Aldebaran'] },
        { original: 'Telescópio espacial infravermelho lançado no fim de 2021:', target: 'James Webb (JWST)', bank: ['James', 'Webb', '(JWST)', 'Hubble'] }
      ],
      hard: [
        { original: 'Qual massa limite (~1,44 massas solares) provoca o colapso de uma anã branca?', target: 'Limite de Chandrasekhar', bank: ['Limite', 'de', 'Chandrasekhar', 'Schwarzschild'] },
        { original: 'Na 3ª lei de Kepler, o quadrado do período T é proporcional a:', target: 'Ao cubo do semieixo maior', bank: ['Ao', 'cubo', 'do', 'semieixo', 'maior'] },
        { original: 'O que revela o desvio para o vermelho (redshift) de galáxias distantes?', target: 'A expansão acelerada do Universo', bank: ['A', 'expansão', 'acelerada', 'do', 'Universo'] },
        { original: 'No diagrama HR, onde ficam estrelas que fundem hidrogênio em hélio?', target: 'Sequência principal', bank: ['Sequência', 'principal', 'Gigantes vermelhas'] },
        { original: 'Raio esférico que define o horizonte de eventos de um buraco negro:', target: 'Raio de Schwarzschild', bank: ['Raio', 'de', 'Schwarzschild', 'Chandrasekhar'] }
      ]
    },
    logic: {
      easy: [
        { original: 'Todos os metais conduzem eletricidade. O cobre é um metal. Logo...', target: 'O cobre conduz eletricidade', bank: ['O', 'cobre', 'conduz', 'eletricidade'] },
        { original: 'Qual valor resulta de "A E B" se A é verdadeiro e B é falso?', target: 'Falso', bank: ['Falso', 'Verdadeiro', 'Nulo'] },
        { original: 'Encontre o intruso lógico: Maçã, Pera, Banana, Cenoura.', target: 'Cenoura', bank: ['Cenoura', 'Maçã', 'Pera', 'Banana'] },
        { original: 'A negação de "Todos os alunos passaram" é:', target: 'Pelo menos um aluno reprovou', bank: ['Pelo', 'menos', 'um', 'aluno', 'reprovou'] },
        { original: 'Complete a sequência: 3, 6, 12, 24, ...', target: '48', bank: ['48', '36', '30', '52'] }
      ],
      medium: [
        { original: 'De "Se chover, a rua molha", qual contrapositiva é sempre verdadeira?', target: 'Se a rua está seca, não choveu', bank: ['Se', 'a', 'rua', 'está', 'seca,', 'não', 'choveu'] },
        { original: 'Qual operador lógico é verdadeiro apenas quando P e Q diferem?', target: 'OU exclusivo (XOR)', bank: ['OU', 'exclusivo', '(XOR)', 'AND', 'NOR'] },
        { original: 'Três caixas rotuladas errado: maçãs, laranjas e mista. Quantas frutas tirar?', target: 'Uma fruta da caixa Mista', bank: ['Uma', 'fruta', 'da', 'caixa', 'Mista'] },
        { original: 'Pelas leis de De Morgan, NÃO (A E B) equivale a:', target: 'NÃO A ou NÃO B', bank: ['NÃO', 'A', 'ou', 'B', 'e'] },
        { original: 'Raciocínio que parte de casos particulares para uma regra geral:', target: 'Indução', bank: ['Indução', 'Dedução', 'Falácia'] }
      ],
      hard: [
        { original: 'Como reescrever A → B em forma normal conjuntiva?', target: 'NÃO A ou B', bank: ['NÃO', 'A', 'ou', 'B', 'e'] },
        { original: 'O teorema da incompletude de Gödel mostra que sistemas aritméticos consistentes têm:', target: 'Enunciados verdadeiros porém indemonstráveis', bank: ['Enunciados', 'verdadeiros', 'porém', 'indemonstráveis'] },
        { original: 'O paradoxo de Russell ("conjunto dos conjuntos que não contêm a si mesmos") gera:', target: 'Uma contradição lógica', bank: ['Uma', 'contradição', 'lógica', 'tautologia'] },
        { original: 'Concluir A a partir de (A → B) e B é a falácia de:', target: 'Afirmação do consequente', bank: ['Afirmação', 'do', 'consequente', 'Modus'] },
        { original: 'Em lógica de predicados, a negação de "∀x P(x)" é:', target: '∃x NÃO P(x)', bank: ['∃x', 'NÃO', 'P(x)', '∀x'] }
      ]
    },
    physics: {
      easy: [
        { original: 'Qual grandeza mede o quão rápido a posição muda no tempo?', target: 'Velocidade', bank: ['Velocidade', 'Massa', 'Volume', 'Densidade'] },
        { original: 'Qual é a unidade de força no Sistema Internacional (SI)?', target: 'Newton (N)', bank: ['Newton', '(N)', 'Joule', 'Watt', 'Pascal'] },
        { original: 'A que temperatura a água pura congela sob pressão normal?', target: '0 °C', bank: ['0', '°C', '100', '-10', '32'] },
        { original: 'Qual força atrai corpos para o centro da Terra?', target: 'Gravidade', bank: ['Gravidade', 'Atrito', 'Empuxo', 'Inércia'] },
        { original: 'Qual instrumento mede a corrente elétrica em amperes?', target: 'Amperímetro', bank: ['Amperímetro', 'Voltímetro', 'Ohmímetro'] }
      ],
      medium: [
        { original: 'Pela 2ª lei de Newton (F = m·a), que força acelera 5 kg a 4 m/s²?', target: '20 N', bank: ['20', 'N', '9', '1,25', '25'] },
        { original: 'Fórmula da lei de Ohm ligando tensão U, corrente I e resistência R:', target: 'U = I × R', bank: ['U', '=', 'I', '×', 'R', '/'] },
        { original: 'Todo corpo imerso recebe empuxo igual ao peso do fluido deslocado:', target: 'Princípio de Arquimedes', bank: ['Princípio', 'de', 'Arquimedes', 'Pascal', 'Hooke'] },
        { original: 'Energia associada a um corpo de massa m em movimento com velocidade v:', target: 'Energia cinética', bank: ['Energia', 'cinética', 'potencial', 'térmica'] },
        { original: 'Transferência de calor pelo movimento de fluidos aquecidos:', target: 'Convecção', bank: ['Convecção', 'Condução', 'Radiação'] }
      ],
      hard: [
        { original: 'Rendimento máximo de uma máquina de Carnot entre 600 K e 300 K:', target: '50% (0,5)', bank: ['50%', '(0,5)', '25%', '75%'] },
        { original: 'O princípio da incerteza de Heisenberg afirma sobre posição e momento:', target: 'Impossível medir posição e momento juntos com precisão exata', bank: ['Impossível', 'medir', 'posição', 'e', 'momento', 'juntos'] },
        { original: 'Na relatividade especial, o que ocorre com um relógio perto da velocidade da luz?', target: 'O tempo passa mais devagar', bank: ['O', 'tempo', 'passa', 'mais', 'devagar'] },
        { original: 'Qual lei diz que a corrente induzida se opõe à variação que a gerou?', target: 'Lei de Lenz', bank: ['Lei', 'de', 'Lenz', 'Coulomb', 'Ampère'] },
        { original: 'No efeito fotoelétrico, do que depende a energia cinética máxima dos elétrons?', target: 'Da frequência da luz incidente', bank: ['Da', 'frequência', 'da', 'luz', 'incidente'] }
      ]
    },
    finance: {
      easy: [
        { original: 'Qual regra recomenda separar sua poupança antes de pagar contas?', target: 'Pague-se primeiro', bank: ['Pague-se', 'primeiro', 'Gaste', 'tudo'] },
        { original: 'Como se chama o rendimento pago sobre depósitos bancários?', target: 'Taxa de juros', bank: ['Taxa', 'de', 'juros', 'Inflação', 'Tarifa'] },
        { original: 'Aumento generalizado de preços que corrói o poder de compra:', target: 'Inflação', bank: ['Inflação', 'Deflação', 'Estagnação'] },
        { original: 'Dinheiro emprestado pelo banco para devolução com juros:', target: 'Crédito (empréstimo)', bank: ['Crédito', '(empréstimo)', 'Depósito', 'Dividendo'] },
        { original: 'Plano organizado de receitas e despesas:', target: 'Orçamento', bank: ['Orçamento', 'Balanço', 'Auditoria'] }
      ],
      medium: [
        { original: 'Juros calculados sobre o capital inicial e sobre juros acumulados:', target: 'Juros compostos', bank: ['Juros', 'compostos', 'simples', 'Desconto'] },
        { original: 'Distribuir investimentos em ações, títulos e imóveis para reduzir risco:', target: 'Diversificação de carteira', bank: ['Diversificação', 'de', 'carteira', 'Hedge'] },
        { original: 'Título de dívida que paga cupons fixos até o vencimento:', target: 'Título de renda fixa (Obrigação)', bank: ['Título', 'de', 'renda', 'fixa', 'Ação'] },
        { original: 'Quantos meses de gastos uma reserva de emergência deve cobrir?', target: '3 a 6 meses', bank: ['3', 'a', '6', 'meses', '1'] },
        { original: 'Valor mobiliário que dá fração de propriedade e dividendos de uma empresa:', target: 'Ação', bank: ['Ação', 'Título', 'Poupança'] }
      ],
      hard: [
        { original: 'Na teoria de Markowitz, o que representa a fronteira eficiente?', target: 'Retorno máximo para determinado nível de risco', bank: ['Retorno', 'máximo', 'para', 'determinado', 'nível', 'de', 'risco'] },
        { original: 'Derivativo que dá o direito (sem obrigação) de comprar/vender a preço fixo:', target: 'Opção (Call / Put)', bank: ['Opção', '(Call', '/', 'Put)', 'Futuro'] },
        { original: 'Qual instrumento principal o banco central eleva contra a inflação?', target: 'Aumento da taxa básica de juros', bank: ['Aumento', 'da', 'taxa', 'básica', 'de', 'juros'] },
        { original: 'Como o Valor Presente Líquido (VPL) considera o valor do dinheiro no tempo?', target: 'Descontando fluxos de caixa futuros', bank: ['Descontando', 'fluxos', 'de', 'caixa', 'futuros'] },
        { original: 'Coeficiente do modelo CAPM que mede a sensibilidade de uma ação ao mercado:', target: 'Coeficiente Beta', bank: ['Coeficiente', 'Beta', 'Alfa', 'Sharpe'] }
      ]
    }
  }
};
