import type { MathTopic } from './mathExerciseService';

const TOPIC_LABELS_I18N: Record<string, Record<MathTopic, string>> = {
  ru: {
    arithmetic: 'Арифметика и вычисления',
    algebra: 'Алгебра и уравнения',
    geometry: 'Геометрия и пространственные задачи',
    analysis: 'Математический анализ и функции'
  },
  en: {
    arithmetic: 'Arithmetic & Calculations',
    algebra: 'Algebra & Equations',
    geometry: 'Geometry & Spatial Problems',
    analysis: 'Calculus & Functions'
  },
  de: {
    arithmetic: 'Arithmetik & Rechnen',
    algebra: 'Algebra & Gleichungen',
    geometry: 'Geometrie & Raumaufgaben',
    analysis: 'Analysis & Funktionen'
  },
  fr: {
    arithmetic: 'Arithmétique & Calculs',
    algebra: 'Algèbre & Équations',
    geometry: 'Géométrie & Espace',
    analysis: 'Analyse & Fonctions'
  },
  es: {
    arithmetic: 'Aritmética y Cálculo',
    algebra: 'Álgebra y Ecuaciones',
    geometry: 'Geometría y Espacio',
    analysis: 'Análisis y Funciones'
  },
  zh: {
    arithmetic: '算术与计算',
    algebra: '代数与方程',
    geometry: '几何与空间问题',
    analysis: '微积分与函数'
  },
  ja: {
    arithmetic: '算数・計算',
    algebra: '代数・方程式',
    geometry: '幾何・空間図形',
    analysis: '解析・関数'
  },
  ar: {
    arithmetic: 'الحساب والعمليات',
    algebra: 'الجبر والمعادلات',
    geometry: 'الهندسة والمسائل الفراغية',
    analysis: 'التفاضل والدوال'
  },
  tr: {
    arithmetic: 'Aritmetik ve Hesaplama',
    algebra: 'Cebir ve Denklemler',
    geometry: 'Geometri ve Uzay',
    analysis: 'Analiz ve Fonksiyonlar'
  },
  kk: {
    arithmetic: 'Арифметика және есептеу',
    algebra: 'Алгебра және теңдеулер',
    geometry: 'Геометрия және стереометрия',
    analysis: 'Математикалық талдау және функциялар'
  },
  pt: {
    arithmetic: 'Aritmética e Cálculos',
    algebra: 'Álgebra e Equações',
    geometry: 'Geometria e Espaço',
    analysis: 'Análise e Funções'
  },
  it: {
    arithmetic: 'Aritmetica e Calcoli',
    algebra: 'Algebra ed Equazioni',
    geometry: 'Geometria e Spazio',
    analysis: 'Analisi e Funzioni'
  },
  ko: {
    arithmetic: '산수 및 계산',
    algebra: '대수 및 방정식',
    geometry: '기하 및 공간 도형',
    analysis: '해석학 및 함수'
  }
};

const HARD_WRAPPER_I18N: Record<string, { hard: string; grade: string; prompt: string; task: string }> = {
  ru: {
    hard: 'Сложный уровень',
    grade: 'класс',
    prompt: 'Условие многошаговой задачи: внимательно выполните все преобразования по порядку действий.',
    task: 'Задание'
  },
  en: {
    hard: 'Hard Level',
    grade: 'Grade',
    prompt: 'Multi-step problem: carefully complete all transformations in order of operations.',
    task: 'Task'
  },
  de: {
    hard: 'Schweres Niveau',
    grade: 'Klasse',
    prompt: 'Mehrschrittige Aufgabe: Führe alle Umformungen sorgfältig Schritt für Schritt aus.',
    task: 'Aufgabe'
  },
  fr: {
    hard: 'Niveau Difficile',
    grade: 'Classe',
    prompt: 'Problème multi-étapes : effectuez soigneusement chaque transformation dans l’ordre.',
    task: 'Exercice'
  },
  es: {
    hard: 'Nivel Difícil',
    grade: 'Grado',
    prompt: 'Problema de varios pasos: realiza con cuidado cada transformación en orden.',
    task: 'Ejercicio'
  },
  zh: {
    hard: '高难级别',
    grade: '年级',
    prompt: '多步骤综合题：请按运算顺序仔细完成每一步推导与计算。',
    task: '题目'
  },
  ja: {
    hard: '上級レベル',
    grade: '学年',
    prompt: '多段階問題：演算の順序に従って丁寧に式を変形してください。',
    task: '問題'
  },
  ar: {
    hard: 'المستوى الصعب',
    grade: 'الصف',
    prompt: 'مسألة متعددة الخطوات: نفّذ جميع التحويلات بدقة وفق ترتيب العمليات.',
    task: 'المسألة'
  },
  tr: {
    hard: 'Zor Seviye',
    grade: 'Sınıf',
    prompt: 'Çok adımlı problem: tüm işlemleri işlem önceliğine göre dikkatle çözün.',
    task: 'Görev'
  },
  kk: {
    hard: 'Күрделі деңгей',
    grade: 'сынып',
    prompt: 'Көпқадамды есеп: амалдар ретін сақтай отырып барлық түрлендіруді мұқият орындаңыз.',
    task: 'Тапсырма'
  },
  pt: {
    hard: 'Nível Difícil',
    grade: 'Ano',
    prompt: 'Problema multi-etapas: execute com atenção todas as transformações em ordem.',
    task: 'Tarefa'
  },
  it: {
    hard: 'Livello Difficile',
    grade: 'Classe',
    prompt: 'Problema a più passaggi: esegui con cura tutte le trasformazioni in ordine.',
    task: 'Esercizio'
  },
  ko: {
    hard: '어려움 단계',
    grade: '학년',
    prompt: '다단계 문제: 연산 순서에 따라 모든 식을 차근차근 풀이하세요.',
    task: '문제'
  }
};

// Phrase pairs [Russian source phrase, translations per language]
const PHRASE_MAP: Array<[string, Record<string, string>]> = [
  ['Правильная четырёхугольная пирамида: сторона основания 6, апофема 5. Бок. S =', {
    en: 'Regular square pyramid: base side 6, slant height 5. Lateral S =',
    de: 'Regelmäßige quadratische Pyramide: Grundseite 6, Seitenhöhe 5. Mantelfläche S =',
    fr: 'Pyramide carrée régulière : côté de base 6, apothème 5. Aire latérale S =',
    es: 'Pirámide cuadrangular regular: lado base 6, apotema 5. Área lateral S =',
    zh: '正四棱锥：底边长 6，斜高 5，侧面积 S =',
    ja: '正四角錐：底辺6、斜高5の側面積 S =',
    ar: 'هرم رباعي منتظم: ضلع القاعدة 6، الارتفاع الجانبي 5. المساحة الجانبية S =',
    tr: 'Düzgün kare piramit: taban kenarı 6, yan yüz yüksekliği 5. Yanal S =',
    kk: 'Дұрыс төртбұрышты пирамида: табан қабырғасы 6, апофемасы 5. Бүйір S =',
    pt: 'Pirâmide quadrada regular: lado da base 6, apótema 5. Área lateral S =',
    it: 'Piramide quadrata regolare: lato base 6, apotema 5. Area laterale S =',
    ko: '정사각뿔: 밑변 6, 옆높이 5일 때 옆넓이 S ='
  }],
  ['Среднее арифметическое четырёх чисел', {
    en: 'Arithmetic mean of four numbers',
    de: 'Arithmetisches Mittel von vier Zahlen',
    fr: 'Moyenne arithmétique de quatre nombres',
    es: 'Media aritmética de cuatro números',
    zh: '四个数的算术平均数',
    ja: '4つの数の相加平均',
    ar: 'المتوسط الحسابي لأربعة أعداد',
    tr: 'Dört sayının aritmetik ortalaması',
    kk: 'Төрт санның арифметикалық ортасы',
    pt: 'Média aritmética de quatro números',
    it: 'Media aritmetica di quattro numeri',
    ko: '네 수의 산술평균'
  }],
  ['Среднее арифметическое чисел', {
    en: 'Arithmetic mean of numbers',
    de: 'Arithmetisches Mittel der Zahlen',
    fr: 'Moyenne arithmétique des nombres',
    es: 'Media aritmética de los números',
    zh: '以下数字的算术平均数',
    ja: '数の相加平均',
    ar: 'المتوسط الحسابي للأعداد',
    tr: 'Sayıların aritmetik ortalaması',
    kk: 'Сандардың арифметикалық ортасы',
    pt: 'Média aritmética dos números',
    it: 'Media aritmetica dei numeri',
    ko: '숫자들의 산술평균'
  }],
  ['Площадь полной поверхности', {
    en: 'Total surface area',
    de: 'Gesamtoberfläche',
    fr: 'Aire totale de la surface',
    es: 'Área total de la superficie',
    zh: '总表面积',
    ja: '全表面積',
    ar: 'المساحة الكلية للسطح',
    tr: 'Toplam yüzey alanı',
    kk: 'Толық бетінің ауданы',
    pt: 'Área total da superfície',
    it: 'Area totale della superficie',
    ko: '겉넓이'
  }],
  ['Площадь поверхности', {
    en: 'Surface area',
    de: 'Oberflächeninhalt',
    fr: 'Aire de la surface',
    es: 'Área de superficie',
    zh: '表面积',
    ja: '表面積',
    ar: 'مساحة السطح',
    tr: 'Yüzey alanı',
    kk: 'Бетінің ауданы',
    pt: 'Área de superfície',
    it: 'Area superficiale',
    ko: '겉넓이'
  }],
  ['В прямоугольном треугольнике', {
    en: 'In a right triangle',
    de: 'In einem rechtwinkligen Dreieck',
    fr: 'Dans un triangle rectangle',
    es: 'En un triángulo rectángulo',
    zh: '在直角三角形中',
    ja: '直角三角形において',
    ar: 'في مثلث قائم الزاوية',
    tr: 'Bir dik üçgende',
    kk: 'Тік бұрышты үшбұрышта',
    pt: 'Em um triângulo retângulo',
    it: 'In un triangolo rettangolo',
    ko: '직각삼각형에서'
  }],
  ['Прямоугольный треугольник:', {
    en: 'Right triangle:',
    de: 'Rechtwinkliges Dreieck:',
    fr: 'Triangle rectangle :',
    es: 'Triángulo rectángulo:',
    zh: '直角三角形：',
    ja: '直角三角形：',
    ar: 'مثلث قائم الزاوية:',
    tr: 'Dik üçgen:',
    kk: 'Тік бұрышты үшбұрыш:',
    pt: 'Triângulo retângulo:',
    it: 'Triangolo rettangolo:',
    ko: '직각삼각형:'
  }],
  ['Равнобедренный треугольник:', {
    en: 'Isosceles triangle:',
    de: 'Gleichschenkliges Dreieck:',
    fr: 'Triangle isocèle :',
    es: 'Triángulo isósceles:',
    zh: '等腰三角形：',
    ja: '二等辺三角形：',
    ar: 'مثلث متساوي الساقين:',
    tr: 'İkizkenar üçgen:',
    kk: 'Тең бүйірлі үшбұрыш:',
    pt: 'Triângulo isósceles:',
    it: 'Triangolo isoscele:',
    ko: '이등변삼각형:'
  }],
  ['Треугольник со сторонами', {
    en: 'Triangle with sides',
    de: 'Dreieck mit den Seiten',
    fr: 'Triangle de côtés',
    es: 'Triángulo de lados',
    zh: '三角形三边为',
    ja: '辺の長さが次の三角形',
    ar: 'مثلث أطوال أضلاعه',
    tr: 'Kenar uzunlukları verilen üçgen',
    kk: 'Қабырғалары берілген үшбұрыш',
    pt: 'Triângulo com lados',
    it: 'Triangolo di lati',
    ko: '변의 길이가 다음과 같은 삼각형'
  }],
  ['В треугольнике углы', {
    en: 'In a triangle, angles are',
    de: 'Im Dreieck sind die Winkel',
    fr: 'Dans un triangle, les angles sont',
    es: 'En un triángulo, los ángulos miden',
    zh: '三角形的两个角分别为',
    ja: '三角形の内角が',
    ar: 'في مثلث زاويتان هما',
    tr: 'Bir üçgende iki açı',
    kk: 'Үшбұрыштың бұрыштары',
    pt: 'Em um triângulo, os ângulos são',
    it: 'In un triangolo gli angoli sono',
    ko: '삼각형의 두 각이'
  }],
  ['Прямоугольник со сторонами', {
    en: 'Rectangle with sides',
    de: 'Rechteck mit den Seiten',
    fr: 'Rectangle de côtés',
    es: 'Rectángulo de lados',
    zh: '矩形边长为',
    ja: '長方形の2辺が',
    ar: 'مستطيل بعداه',
    tr: 'Kenarları verilen dikdörtgen',
    kk: 'Қабырғалары берілген тіктөртбұрыш',
    pt: 'Retângulo com lados',
    it: 'Rettangolo di lati',
    ko: '두 변이 다음과 같은 직사각형'
  }],
  ['Прямая пропорциональность:', {
    en: 'Direct proportion:',
    de: 'Direkte Proportionalität:',
    fr: 'Proportionnalité directe :',
    es: 'Proporción directa:',
    zh: '正比例关系：',
    ja: '正比例：',
    ar: 'التناسب الطردي:',
    tr: 'Doğru orantı:',
    kk: 'Тура пропорционалдық:',
    pt: 'Proporção direta:',
    it: 'Proporzione diretta:',
    ko: '정비례:'
  }],
  ['Прямая пропорциональность', {
    en: 'Direct proportion',
    de: 'Direkte Proportionalität',
    fr: 'Proportionnalité directe',
    es: 'Proporción directa',
    zh: '正比例',
    ja: '正比例',
    ar: 'تناسب طردي',
    tr: 'Doğru orantı',
    kk: 'Тура пропорционалдық',
    pt: 'Proporção direta',
    it: 'Proporzione diretta',
    ko: '정비례'
  }],
  ['Обратная пропорциональность', {
    en: 'Inverse proportion',
    de: 'Indirekte Proportionalität',
    fr: 'Proportionnalité inverse',
    es: 'Proporción inversa',
    zh: '反比例',
    ja: '反比例',
    ar: 'تناسب عكسي',
    tr: 'Ters orantı',
    kk: 'Кері пропорционалдық',
    pt: 'Proporção inversa',
    it: 'Proporzione inversa',
    ko: '반비례'
  }],
  ['Скалярное произведение векторов', {
    en: 'Dot product of vectors',
    de: 'Skalarprodukt der Vektoren',
    fr: 'Produit scalaire des vecteurs',
    es: 'Producto escalar de vectores',
    zh: '向量的点积',
    ja: 'ベクトルの内積',
    ar: 'الضرب القياسي للمتجهين',
    tr: 'Vektörlerin iç çarpımı',
    kk: 'Векторлардың скаляр көбейтіндісі',
    pt: 'Produto escalar dos vetores',
    it: 'Prodotto scalare dei vettori',
    ko: '벡터의 내적'
  }],
  ['точка локального максимума (при x < 0), найдите', {
    en: 'local maximum point (for x < 0), find',
    de: 'lokales Maximum (für x < 0), finde',
    fr: 'point de maximum local (pour x < 0), trouvez',
    es: 'punto de máximo local (para x < 0), halla',
    zh: '局部极大值点（当 x < 0），求',
    ja: '極大点（x < 0 のとき）を求めよ：',
    ar: 'نقطة عظمى محلية (عند x < 0)، أوجد',
    tr: 'yerel maksimum noktası (x < 0 için), bulunuz',
    kk: 'жергілікті максимум нүктесі (x < 0 болғанда), табыңыз',
    pt: 'ponto de máximo local (para x < 0), ache',
    it: 'punto di massimo relativo (per x < 0), trova',
    ko: '극댓점(x < 0)을 구하시오:'
  }],
  ['точка локального минимума (x > 0)', {
    en: 'local minimum point (x > 0)',
    de: 'lokales Minimum (x > 0)',
    fr: 'point de minimum local (x > 0)',
    es: 'punto de mínimo local (x > 0)',
    zh: '局部极小值点 (x > 0)',
    ja: '極小点 (x > 0)',
    ar: 'نقطة صغرى محلية (x > 0)',
    tr: 'yerel minimum noktası (x > 0)',
    kk: 'жергілікті минимум нүктесі (x > 0)',
    pt: 'ponto de mínimo local (x > 0)',
    it: 'punto di minimo relativo (x > 0)',
    ko: '극솟점 (x > 0)'
  }],
  ['значение второй производной', {
    en: 'value of the second derivative',
    de: 'Wert der zweiten Ableitung',
    fr: 'valeur de la dérivée seconde',
    es: 'valor de la segunda derivada',
    zh: '二阶导数的值',
    ja: '第2次導関数の値',
    ar: 'قيمة المشتقة الثانية',
    tr: 'ikinci türevin değeri',
    kk: 'екінші туындының мәні',
    pt: 'valor da segunda derivada',
    it: 'valore della derivata seconda',
    ko: '이계도함수 값'
  }],
  ['Вторая производная', {
    en: 'Second derivative',
    de: 'Zweite Ableitung',
    fr: 'Dérivée seconde',
    es: 'Segunda derivada',
    zh: '二阶导数',
    ja: '第2次導関数',
    ar: 'المشتقة الثانية',
    tr: 'İkinci türev',
    kk: 'Екінші туынды',
    pt: 'Segunda derivada',
    it: 'Derivata seconda',
    ko: '이계도함수'
  }],
  ['значение производной', {
    en: 'derivative value',
    de: 'Ableitungswert',
    fr: 'valeur de la dérivée',
    es: 'valor de la derivada',
    zh: '导数值',
    ja: '微分係数',
    ar: 'قيمة المشتقة',
    tr: 'türev değeri',
    kk: 'туынды мәні',
    pt: 'valor da derivada',
    it: 'valore della derivata',
    ko: '미분계수'
  }],
  ['Площадь под параболой', {
    en: 'Area under parabola',
    de: 'Fläche unter der Parabel',
    fr: 'Aire sous la parabole',
    es: 'Área bajo la parábola',
    zh: '抛物线下方的面积',
    ja: '放物線の下の面積',
    ar: 'المساحة تحت القطع المكافئ',
    tr: 'Parabol altındaki alan',
    kk: 'Парабола астындағы аудан',
    pt: 'Área sob a parábola',
    it: 'Area sotto la parabola',
    ko: '포물선 아래 넓이'
  }],
  ['Площадь между', {
    en: 'Area between',
    de: 'Fläche zwischen',
    fr: 'Aire entre',
    es: 'Área entre',
    zh: '曲线围成的面积：',
    ja: '囲まれる面積：',
    ar: 'المساحة بين',
    tr: 'Arasındaki alan',
    kk: 'Арасындағы аудан',
    pt: 'Área entre',
    it: 'Area tra',
    ko: '두 곡선 사이의 넓이'
  }],
  ['Определённый интеграл', {
    en: 'Definite integral',
    de: 'Bestimmtes Integral',
    fr: 'Intégrale définie',
    es: 'Integral definida',
    zh: '定积分',
    ja: '定積分',
    ar: 'التكامل المحدود',
    tr: 'Belirli integral',
    kk: 'Анықталған интеграл',
    pt: 'Integral definida',
    it: 'Integrale definito',
    ko: '정적분'
  }],
  ['Интеграл', {
    en: 'Integral',
    de: 'Integral',
    fr: 'Intégrale',
    es: 'Integral',
    zh: '积分',
    ja: '積分',
    ar: 'التكامل',
    tr: 'İntegral',
    kk: 'Интеграл',
    pt: 'Integral',
    it: 'Integrale',
    ko: '적분'
  }],
  ['Критическая точка', {
    en: 'Critical point',
    de: 'Kritischer Punkt',
    fr: 'Point critique',
    es: 'Punto crítico',
    zh: '临界点（驻点）',
    ja: '臨界点（極値候補）',
    ar: 'النقطة الحرجة',
    tr: 'Kritik nokta',
    kk: 'Сын нүктесі',
    pt: 'Ponto crítico',
    it: 'Punto critico',
    ko: '임계점'
  }],
  ['Касательная к', {
    en: 'Tangent line to',
    de: 'Tangente an',
    fr: 'Tangente à',
    es: 'Tangente a',
    zh: '切线方程于',
    ja: '接線：',
    ar: 'المماس للمنحنى',
    tr: 'Teğet doğrusu:',
    kk: 'Жанама:',
    pt: 'Tangente a',
    it: 'Tangente a',
    ko: '접선:'
  }],
  ['в точке x₀ = 3: угловой коэффициент k =', {
    en: 'at x₀ = 3: slope k =',
    de: 'bei x₀ = 3: Steigung k =',
    fr: 'en x₀ = 3 : pente k =',
    es: 'en x₀ = 3: pendiente k =',
    zh: '在 x₀ = 3 处的斜率 k =',
    ja: 'x₀ = 3 における傾き k =',
    ar: 'عند x₀ = 3: الميل k =',
    tr: 'x₀ = 3 noktasında eğim k =',
    kk: 'x₀ = 3 нүктесінде бұрыштық коэффициент k =',
    pt: 'em x₀ = 3: inclinação k =',
    it: 'in x₀ = 3: coefficiente angolare k =',
    ko: 'x₀ = 3에서의 기울기 k ='
  }],
  ['угловой коэффициент k =', {
    en: 'slope k =',
    de: 'Steigung k =',
    fr: 'pente k =',
    es: 'pendiente k =',
    zh: '斜率 k =',
    ja: '傾き k =',
    ar: 'الميل k =',
    tr: 'eğim k =',
    kk: 'бұрыштық коэффициент k =',
    pt: 'inclinação k =',
    it: 'coefficiente angolare k =',
    ko: '기울기 k ='
  }],
  ['точка максимума x =', {
    en: 'maximum point x =',
    de: 'Maximum bei x =',
    fr: 'point de maximum x =',
    es: 'punto máximo x =',
    zh: '最大值点 x =',
    ja: '最大点 x =',
    ar: 'نقطة العظمى x =',
    tr: 'maksimum noktası x =',
    kk: 'максимум нүктесі x =',
    pt: 'ponto de máximo x =',
    it: 'punto di massimo x =',
    ko: '최댓값 지점 x ='
  }],
  ['минимум при x =', {
    en: 'minimum at x =',
    de: 'Minimum bei x =',
    fr: 'minimum en x =',
    es: 'mínimo en x =',
    zh: '最小值出现在 x =',
    ja: '最小値は x =',
    ar: 'القيمة الصغرى عند x =',
    tr: 'minimum değeri x =',
    kk: 'минимум мәні x =',
    pt: 'mínimo em x =',
    it: 'minimo per x =',
    ko: '최솟값 지점 x ='
  }],
  ['арифм. прогрессии', {
    en: 'of arithmetic progression',
    de: 'der arithmetischen Folge',
    fr: 'de la suite arithmétique',
    es: 'de la progresión aritmética',
    zh: '等差数列',
    ja: '等差数列',
    ar: 'للمتتالية الحسابية',
    tr: 'aritmetik dizinin',
    kk: 'арифметикалық прогрессияның',
    pt: 'da progressão aritmética',
    it: 'della progressione aritmetica',
    ko: '등차수열의'
  }],
  ['Арифм. прогрессия:', {
    en: 'Arithmetic progression:',
    de: 'Arithmetische Folge:',
    fr: 'Suite arithmétique :',
    es: 'Progresión aritmética:',
    zh: '等差数列：',
    ja: '等差数列：',
    ar: 'متتالية حسابية:',
    tr: 'Aritmetik dizi:',
    kk: 'Арифметикалық прогрессия:',
    pt: 'Progressão aritmética:',
    it: 'Progressione aritmetica:',
    ko: '등차수열:'
  }],
  ['Геом. прогрессия:', {
    en: 'Geometric progression:',
    de: 'Geometrische Folge:',
    fr: 'Suite géométrique :',
    es: 'Progresión geométrica:',
    zh: '等比数列：',
    ja: '等比数列：',
    ar: 'متتالية هندسية:',
    tr: 'Geometrik dizi:',
    kk: 'Геометриялық прогрессия:',
    pt: 'Progressão geométrica:',
    it: 'Progressione geometrica:',
    ko: '등비수열:'
  }],
  ['Прогрессия:', {
    en: 'Sequence:',
    de: 'Folge:',
    fr: 'Suite :',
    es: 'Progresión:',
    zh: '数列：',
    ja: '数列：',
    ar: 'متتالية:',
    tr: 'Dizi:',
    kk: 'Прогрессия:',
    pt: 'Sequência:',
    it: 'Progressione:',
    ko: '수열:'
  }],
  ['Сочетания', {
    en: 'Combinations',
    de: 'Kombinationen',
    fr: 'Combinaisons',
    es: 'Combinaciones',
    zh: '组合数',
    ja: '組合せ',
    ar: 'التوافيق',
    tr: 'Kombinasyon',
    kk: 'Теру саны',
    pt: 'Combinações',
    it: 'Combinazioni',
    ko: '조합'
  }],
  ['Числовой ряд:', {
    en: 'Number sequence:',
    de: 'Zahlenreihe:',
    fr: 'Suite numérique :',
    es: 'Serie numérica:',
    zh: '数列：',
    ja: '数列：',
    ar: 'متسلسلة عددية:',
    tr: 'Sayı dizisi:',
    kk: 'Сандар қатары:',
    pt: 'Sequência numérica:',
    it: 'Sequenza numerica:',
    ko: '수열:'
  }],
  ['Закономерность', {
    en: 'Pattern',
    de: 'Musterfolge',
    fr: 'Suite logique',
    es: 'Patrón',
    zh: '规律数列',
    ja: '規則性',
    ar: 'النمط',
    tr: 'Örüntü',
    kk: 'Заңдылық',
    pt: 'Padrão',
    it: 'Sequenza logica',
    ko: '규칙 찾기'
  }],
  ['Бросок кубика: P(выпадет число 6) = 1/?', {
    en: 'Rolling a die: P(rolling 6) = 1/?',
    de: 'Würfelwurf: P(eine 6 würfeln) = 1/?',
    fr: 'Lancer de dé : P(obtenir 6) = 1/?',
    es: 'Lanzar un dado: P(sacar 6) = 1/?',
    zh: '掷骰子：P(掷出 6) = 1/?',
    ja: 'サイコロ：P(6が出る) = 1/?',
    ar: 'رمي حجر نرد: احتمال ظهور 6 = 1/؟',
    tr: 'Zar atışı: P(6 gelmesi) = 1/?',
    kk: 'Сүйек лақтыру: P(6 түсуі) = 1/?',
    pt: 'Lançar um dado: P(sair 6) = 1/?',
    it: 'Lancio del dado: P(esca 6) = 1/?',
    ko: '주사위 던지기: P(6이 나올 확률) = 1/?'
  }],
  ['Бросок 3 монет: сколько всего равновозможных исходов?', {
    en: 'Flipping 3 coins: how many total equally likely outcomes?',
    de: 'Wurf von 3 Münzen: Wie viele gleichwahrscheinliche Ergebnisse gibt es?',
    fr: 'Lancer de 3 pièces : combien d’issues équiprobables au total ?',
    es: 'Lanzar 3 monedas: ¿cuántos resultados equiprobables hay?',
    zh: '抛 3 枚硬币：共有多少种等可能结果？',
    ja: '硬貨3枚投げ：同様に確からしい結果は全部で何通り？',
    ar: 'رمي 3 عملات: كم عدد النتائج الممكنة بالتساوي؟',
    tr: '3 madeni para atışı: toplam kaç olası sonuç vardır?',
    kk: '3 тиын лақтыру: барлығы неше тең мүмкіндікті нәтиже бар?',
    pt: 'Lançar 3 moedas: quantos resultados possíveis existem?',
    it: 'Lancio di 3 monete: quanti esiti equiprobabili ci sono?',
    ko: '동전 3개 던지기: 가능한 모든 경우의 수는?'
  }],
  ['В колоде 36 карт. Карт каждой масти = ?', {
    en: 'A deck has 36 cards. Cards per suit = ?',
    de: 'Ein Kartenspiel hat 36 Karten. Karten pro Farbe = ?',
    fr: 'Un jeu a 36 cartes. Cartes par couleur = ?',
    es: 'Una baraja tiene 36 cartas. ¿Cartas por palo = ?',
    zh: '一副 36 张牌中每种花色有几张？',
    ja: '36枚のトランプで各スート（マーク）は何枚？',
    ar: 'مجموعة فيها 36 بطاقة. عدد البطاقات لكل نوع = ؟',
    tr: '36 kartlık destede her renkten kaç kart vardır?',
    kk: '36 картадан тұратын жинақта әр түрден неше карта бар?',
    pt: 'Um baralho tem 36 cartas. Cartas por naipe = ?',
    it: 'Un mazzo ha 36 carte. Carte per seme = ?',
    ko: '36장 카드 덱에서 각 무늬별 카드 수는?'
  }],
  ['В урне 6 белых и 9 синих шаров. P(белый) = ?', {
    en: 'An urn has 6 white and 9 blue balls. P(white) = ?',
    de: 'Urne mit 6 weißen und 9 blauen Kugeln. P(weiß) = ?',
    fr: 'Une urne contient 6 boules blanches et 9 bleues. P(blanche) = ?',
    es: 'En una urna hay 6 bolas blancas y 9 azules. P(blanca) = ?',
    zh: '袋中有 6 个白球和 9 个蓝球，P(白球) = ?',
    ja: '白玉6個と青玉9個の袋から引くとき P(白) = ?',
    ar: 'صندوق فيه 6 كرات بيضاء و9 زرقاء. P(بيضاء) = ؟',
    tr: 'Kutuda 6 beyaz ve 9 mavi top var. P(beyaz) = ?',
    kk: 'Жәшікте 6 ақ және 9 көк шар бар. P(ақ) = ?',
    pt: 'Uma urna tem 6 bolas brancas e 9 azuis. P(branca) = ?',
    it: 'Un’urna ha 6 palline bianche e 9 blu. P(bianca) = ?',
    ko: '주머니에 흰 공 6개, 파란 공 9개가 있을 때 P(흰 공) = ?'
  }],
  ['под 10% годовых на 2 года:', {
    en: 'at 10% annual interest for 2 years:',
    de: 'zu 10 % Jahreszins für 2 Jahre:',
    fr: 'à 10 % par an pendant 2 ans :',
    es: 'al 10 % anual durante 2 años:',
    zh: '年利率 10%，存 2 年：',
    ja: '年利10%で2年間：',
    ar: 'بفائدة سنوية 10% لمدة سنتين:',
    tr: 'yıllık %10 faizle 2 yıl:',
    kk: 'жылдық 10% мөлшерлемемен 2 жылға:',
    pt: 'a 10% ao ano por 2 anos:',
    it: 'al 10% annuo per 2 anni:',
    ko: '연 10% 복리로 2년 후:'
  }],
  ['под 20% годовых на 2 года:', {
    en: 'at 20% annual interest for 2 years:',
    de: 'zu 20 % Jahreszins für 2 Jahre:',
    fr: 'à 20 % par an pendant 2 ans :',
    es: 'al 20 % anual durante 2 años:',
    zh: '年利率 20%，存 2 年：',
    ja: '年利20%で2年間：',
    ar: 'بفائدة سنوية 20% لمدة سنتين:',
    tr: 'yıllık %20 faizle 2 yıl:',
    kk: 'жылдық 20% мөлшерлемемен 2 жылға:',
    pt: 'a 20% ao ano por 2 anos:',
    it: 'al 20% annuo per 2 anni:',
    ko: '연 20% 복리로 2년 후:'
  }],
  ['под 10% на 1 год:', {
    en: 'at 10% for 1 year:',
    de: 'zu 10 % für 1 Jahr:',
    fr: 'à 10 % pour 1 an :',
    es: 'al 10 % por 1 año:',
    zh: '年利率 10%，1 年后：',
    ja: '年利10%で1年間：',
    ar: 'بفائدة 10% لمدة سنة:',
    tr: 'yıllık %10 ile 1 yıl:',
    kk: '10%-бен 1 жылға:',
    pt: 'a 10% por 1 ano:',
    it: 'al 10% per 1 anno:',
    ko: '10% 이율로 1년 후:'
  }],
  ['Вклад ', {
    en: 'Deposit $',
    de: 'Einlage ',
    fr: 'Dépôt ',
    es: 'Depósito $',
    zh: '存款 ',
    ja: '預金 ',
    ar: 'إيداع ',
    tr: 'Mevduat ',
    kk: 'Салым ',
    pt: 'Depósito ',
    it: 'Deposito ',
    ko: '예금 '
  }],
  ['₽', {
    en: '', de: '€', fr: '€', es: '', zh: '元', ja: '円', ar: '$', tr: 'TL', kk: '₸', pt: 'R$', it: '€', ko: '원'
  }],
  ['% от ', {
    en: '% of ', de: '% von ', fr: '% de ', es: '% de ', zh: '% 的 ', ja: '%（基準 ', ar: '% من ', tr: '% / ', kk: '% — ', pt: '% de ', it: '% di ', ko: '% 의 '
  }],
  ['Смежный угол к углу', {
    en: 'Supplementary angle to',
    de: 'Nebenwinkel zu',
    fr: 'Angle supplémentaire de',
    es: 'Ángulo suplementario a',
    zh: '补角：与角',
    ja: '補角：角',
    ar: 'الزاوية المكملة للزاوية',
    tr: 'Bütünler açısı:',
    kk: 'Бұрышқа сыбайлас бұрыш:',
    pt: 'Ângulo suplementar a',
    it: 'Angolo supplementare a',
    ko: '보각: 각도'
  }],
  ['Из развёрнутого угла 180° провели два луча с углами', {
    en: 'From a straight angle 180°, two rays form angles',
    de: 'Von einem gestreckten Winkel 180° gehen zwei Strahlen ab mit',
    fr: 'Sur un angle plat de 180°, deux demi-droites forment',
    es: 'De un ángulo llano 180° salen dos rayos con ángulos',
    zh: '从 180° 平角中分出两个角：',
    ja: '平角 180° から2つの角を引いた角度',
    ar: 'من زاوية مستقيمة 180° رُسم شعاعان بزاويتين',
    tr: '180° doğru açıdan iki ışın çiziliyor:',
    kk: '180° жазыңқы бұрыштан екі сәуле жүргізілді:',
    pt: 'De um ângulo raso 180° saem dois raios com ângulos',
    it: 'Da un angolo piatto 180° escono due semirette con angoli',
    ko: '평각 180°에서 두 반직선을 그었을 때 각'
  }],
  ['Остаток = ?°', {
    en: 'Remaining = ?°', de: 'Restwinkel = ?°', fr: 'Reste = ?°', es: 'Resto = ?°', zh: '剩余角 = ?°', ja: '残りの角 = ?°', ar: 'المتبقي = ؟°', tr: 'Kalan = ?°', kk: 'Қалдығы = ?°', pt: 'Restante = ?°', it: 'Resto = ?°', ko: '나머지 = ?°'
  }],
  ['Вписанный угол опирается на дугу', {
    en: 'Inscribed angle subtends arc',
    de: 'Umfangswinkel über Bogen',
    fr: 'Angle inscrit interceptant l’arc',
    es: 'Ángulo inscrito sobre arco',
    zh: '圆周角所对弧为',
    ja: '円周角が対する弧は',
    ar: 'زاوية محيطية تقابل قوساً',
    tr: 'Çevre açının gördüğü yay',
    kk: 'Іштей сызылған бұрыш тірелетін доға',
    pt: 'Ângulo inscrito sobre o arco',
    it: 'Angolo alla circonferenza sull’arco',
    ko: '원주각이 마주보는 호의 각도'
  }],
  ['Его величина = ?°', {
    en: 'Its measure = ?°', de: 'Sein Maß = ?°', fr: 'Sa mesure = ?°', es: 'Su medida = ?°', zh: '该角大小 = ?°', ja: '角度 = ?°', ar: 'قياسها = ؟°', tr: 'Ölçüsü = ?°', kk: 'Бұрыш шамасы = ?°', pt: 'Sua medida = ?°', it: 'Sua misura = ?°', ko: '크기 = ?°'
  }],
  ['Длина вектора', {
    en: 'Magnitude of vector', de: 'Betrag des Vektors', fr: 'Norme du vecteur', es: 'Módulo del vector', zh: '向量长度', ja: 'ベクトルの大きさ', ar: 'طول المتجه', tr: 'Vektörün uzunluğu', kk: 'Вектор ұзындығы', pt: 'Módulo do vetor', it: 'Modulo del vettore', ko: '벡터의 크기'
  }],
  ['Найдите дискриминант', {
    en: 'Find discriminant', de: 'Finde Diskriminante', fr: 'Calculez le discriminant', es: 'Halla el discriminante', zh: '求判别式', ja: '判別式を求めよ', ar: 'أوجد المميز', tr: 'Diskriminantı bul', kk: 'Дискриминантты табыңыз', pt: 'Encontre o discriminante', it: 'Trova il discriminante', ko: '판별식을 구하시오'
  }],
  ['найдите дискриминант', {
    en: 'find discriminant', de: 'berechne die Diskriminante', fr: 'calculez le discriminant', es: 'halla el discriminante', zh: '求判别式', ja: '判別式を求めよ', ar: 'أوجد المميز', tr: 'diskriminantı bul', kk: 'дискриминантты табыңыз', pt: 'encontre o discriminante', it: 'trova il discriminante', ko: '판별식을 구하시오'
  }],
  ['найдите', {
    en: 'find', de: 'berechne', fr: 'calculez', es: 'halla', zh: '求', ja: '求めよ', ar: 'أوجد', tr: 'bul', kk: 'табыңыз', pt: 'encontre', it: 'trova', ko: '구하시오'
  }],
  ['Найдите', {
    en: 'Find', de: 'Berechne', fr: 'Calculez', es: 'Halla', zh: '求', ja: '求めよ', ar: 'أوجد', tr: 'Bul', kk: 'Табыңыз', pt: 'Encontre', it: 'Trova', ko: '구하시오'
  }],
  ['сумма корней', {
    en: 'sum of roots', de: 'Summe der Wurzeln', fr: 'somme des racines', es: 'suma de raíces', zh: '两根之和', ja: '解の和', ar: 'مجموع الجذرين', tr: 'kökler toplamı', kk: 'түбірлер қосындысы', pt: 'soma das raízes', it: 'somma delle radici', ko: '두 근의 합'
  }],
  ['Сумма длин всех 12 рёбер = ?', {
    en: 'Sum of all 12 edges = ?', de: 'Summe aller 12 Kanten = ?', fr: 'Somme des 12 arêtes = ?', es: 'Suma de las 12 aristas = ?', zh: '12 条棱长总和 = ?', ja: '12本の辺の長さの合計 = ?', ar: 'مجموع أطوال الأحرف الـ12 = ؟', tr: '12 ayrıtın toplam uzunluğu = ?', kk: 'Барлық 12 қырының қосындысы = ?', pt: 'Soma das 12 arestas = ?', it: 'Somma dei 12 spigoli = ?', ko: '12개 모서리 길이의 합 = ?'
  }],
  ['Сколько граней у правильного тетраэдра?', {
    en: 'How many faces does a regular tetrahedron have?', de: 'Wie viele Flächen hat ein reguläres Tetraeder?', fr: 'Combien de faces a un tétraèdre régulier ?', es: '¿Cuántas caras tiene un tetraedro regular?', zh: '正四面体有几个面？', ja: '正四面体の面はいくつ？', ar: 'كم وجهاً لرباعي الأوجه المنتظم؟', tr: 'Düzgün dörtyüzlünün kaç yüzü vardır?', kk: 'Дұрыс тетраэдрде неше жақ бар?', pt: 'Quantas faces tem um tetraedro regular?', it: 'Quante facce ha un tetraedro regolare?', ko: '정사면체의 면은 몇 개인가요?'
  }],
  ['Сколько вершин у куба?', {
    en: 'How many vertices does a cube have?', de: 'Wie viele Ecken hat ein Würfel?', fr: 'Combien de sommets a un cube ?', es: '¿Cuántos vértices tiene un cubo?', zh: '正方体有几个顶点？', ja: '立方体の頂点はいくつ？', ar: 'كم رأساً للمكعب؟', tr: 'Küpün kaç köşesi vardır?', kk: 'Кубта неше төбе бар?', pt: 'Quantos vértices tem um cubo?', it: 'Quanti vertici ha un cubo?', ko: '정육면체의 꼭짓점은 몇 개인가요?'
  }],
  ['при некотором сдвиге, либо решите', {
    en: 'with shift, or evaluate', de: 'oder berechne', fr: 'ou calculez', es: 'o calcula', zh: '或计算', ja: 'または計算せよ：', ar: 'أو احسب', tr: 'veya hesapla', kk: 'немесе есептеңіз', pt: 'ou calcule', it: 'o calcola', ko: '또는 계산하시오:'
  }],
  ['высоту конуса h = ?', {
    en: 'cone height h = ?', de: 'Kegelhöhe h = ?', fr: 'hauteur du cône h = ?', es: 'altura del cono h = ?', zh: '圆锥的高 h = ?', ja: '円錐の高さ h = ?', ar: 'ارتفاع المخروط h = ؟', tr: 'koni yüksekliği h = ?', kk: 'конус биіктігі h = ?', pt: 'altura do cone h = ?', it: 'altezza del cono h = ?', ko: '원뿔의 높이 h = ?'
  }],
  ['Вершина параболы', {
    en: 'Vertex of parabola', de: 'Scheitelpunkt der Parabel', fr: 'Sommet de la parabole', es: 'Vértice de la parábola', zh: '抛物线顶点', ja: '放物線の頂点', ar: 'رأس القطع المكافئ', tr: 'Parabolün tepe noktası', kk: 'Парабола төбесі', pt: 'Vértice da parábola', it: 'Vertice della parabola', ko: '포물선의 꼭짓점'
  }],
  ['Парабола', {
    en: 'Parabola', de: 'Parabel', fr: 'Parabole', es: 'Parábola', zh: '抛物线', ja: '放物線', ar: 'قطع مكافئ', tr: 'Parabol', kk: 'Парабола', pt: 'Parábola', it: 'Parabola', ko: '포물선'
  }],
  ['наименьшее значение функции', {
    en: 'minimum value of function', de: 'kleinster Funktionswert', fr: 'valeur minimale de la fonction', es: 'valor mínimo de la función', zh: '函数最小值', ja: '関数の最小値', ar: 'أصغر قيمة للدالة', tr: 'fonksiyonun en küçük değeri', kk: 'функцияның ең кіші мәні', pt: 'valor mínimo da função', it: 'valore minimo della funzione', ko: '함수의 최솟값'
  }],
  ['абсцисса вершины', {
    en: 'vertex x-coordinate', de: 'x-Koordinate des Scheitelpunkts', fr: 'abscisse du sommet', es: 'abscisa del vértice', zh: '顶点横坐标', ja: '頂点の x 座標', ar: 'الإحداثي السيني للرأس', tr: 'tepe noktası apsisi', kk: 'төбесінің абсциссасы', pt: 'abscissa do vértice', it: 'ascissa del vertice', ko: '꼭짓점의 x좌표'
  }],
  ['координата', {
    en: 'coordinate', de: 'Koordinate', fr: 'coordonnée', es: 'coordenada', zh: '坐标', ja: '座標', ar: 'إحداثي', tr: 'koordinatı', kk: 'координатасы', pt: 'coordenada', it: 'coordinata', ko: '좌표'
  }],
  ['Линейная функция', {
    en: 'Linear function', de: 'Lineare Funktion', fr: 'Fonction affine', es: 'Función lineal', zh: '一次函数', ja: '一次関数', ar: 'الدالة الخطية', tr: 'Doğrusal fonksiyon', kk: 'Сызықтық функция', pt: 'Função afim', it: 'Funzione lineare', ko: '일차함수'
  }],
  ['Угловой коэффициент', {
    en: 'Slope', de: 'Steigung', fr: 'Coefficient directeur', es: 'Pendiente', zh: '斜率', ja: '傾き', ar: 'الميل', tr: 'Eğim', kk: 'Бұрыштық коэффициент', pt: 'Coeficiente angular', it: 'Coefficiente angolare', ko: '기울기'
  }],
  ['Значение при', {
    en: 'Value at', de: 'Wert bei', fr: 'Valeur pour', es: 'Valor en', zh: '当 … 时的值', ja: 'の値（条件', ar: 'القيمة عند', tr: 'Değeri:', kk: 'Мәні:', pt: 'Valor em', it: 'Valore per', ko: '함숫값:'
  }],
  ['значение', {
    en: 'value', de: 'Wert', fr: 'valeur', es: 'valor', zh: '值', ja: '値', ar: 'قيمة', tr: 'değeri', kk: 'мәні', pt: 'valor', it: 'valore', ko: '값'
  }],
  ['пересекает ось X в точке с абсциссой', {
    en: 'crosses the X-axis at', de: 'schneidet die X-Achse bei', fr: 'coupe l’axe X en', es: 'corta el eje X en', zh: '与 X 轴交点的横坐标为', ja: 'X軸との交点の x 座標は', ar: 'يقطع محور السينات عند', tr: 'X eksenini kestiği apsis', kk: 'X осін қиятын нүкте абсциссасы', pt: 'corta o eixo X em', it: 'interseca l’asse X in', ko: 'x축과 만나는 점의 x좌표'
  }],
  ['График', {
    en: 'Graph of', de: 'Der Graph von', fr: 'Le graphe de', es: 'La gráfica de', zh: '函数图像', ja: 'グラフ', ar: 'منحنى', tr: 'Grafiği:', kk: 'Графигі', pt: 'Gráfico de', it: 'Grafico di', ko: '그래프'
  }],
  ['Нули функции', {
    en: 'Zeros of function', de: 'Nullstellen von', fr: 'Zéros de la fonction', es: 'Ceros de la función', zh: '函数零点', ja: '関数の零点', ar: 'أصفار الدالة', tr: 'Fonksiyonun sıfırları', kk: 'Функция нөлдері', pt: 'Zeros da função', it: 'Zeri della funzione', ko: '함수의 영점'
  }],
  ['положительный ноль', {
    en: 'positive root', de: 'positive Nullstelle', fr: 'racine positive', es: 'raíz positiva', zh: '正根', ja: '正の解', ar: 'الجذر الموجب', tr: 'pozitif kök', kk: 'оң нөлі', pt: 'raiz positiva', it: 'radice positiva', ko: '양의 근'
  }],
  ['Средняя скорость:', {
    en: 'Average speed:', de: 'Durchschnittsgeschwindigkeit:', fr: 'Vitesse moyenne :', es: 'Velocidad media:', zh: '平均速度：', ja: '平均の速さ：', ar: 'السرعة المتوسطة:', tr: 'Ortalama hız:', kk: 'Орташа жылдамдық:', pt: 'Velocidade média:', it: 'Velocità media:', ko: '평균 속력:'
  }],
  ['Скорость', {
    en: 'Speed', de: 'Geschwindigkeit', fr: 'Vitesse', es: 'Velocidad', zh: '速度', ja: '速さ', ar: 'السرعة', tr: 'Hız', kk: 'Жылдамдық', pt: 'Velocidade', it: 'Velocità', ko: '속력'
  }],
  ['со скоростью', {
    en: 'at', de: 'mit', fr: 'à', es: 'a', zh: '速度为', ja: '速さ', ar: 'بسرعة', tr: 'hızla', kk: 'жылдамдықпен', pt: 'a', it: 'a', ko: '속력으로'
  }],
  ['Всего км = ?', {
    en: 'Total km = ?', de: 'Gesamt km = ?', fr: 'Total km = ?', es: 'Total km = ?', zh: '总路程 km = ?', ja: '合計 km = ?', ar: 'المسافة الكلية كم = ؟', tr: 'Toplam km = ?', kk: 'Барлығы км = ?', pt: 'Total km = ?', it: 'Totale km = ?', ko: '총 거리 km = ?'
  }],
  ['путь', {
    en: 'distance', de: 'Strecke', fr: 'distance', es: 'distancia', zh: '路程', ja: '道のり', ar: 'مسافة', tr: 'yol', kk: 'жол', pt: 'distância', it: 'percorso', ko: '이동 거리'
  }],
  ['Путь:', {
    en: 'Distance:', de: 'Strecke:', fr: 'Trajet :', es: 'Recorrido:', zh: '行程：', ja: '道のり：', ar: 'المسار:', tr: 'Yol:', kk: 'Жол:', pt: 'Percurso:', it: 'Tragitto:', ko: '이동 거리:'
  }],
  ['за ', {
    en: 'in ', de: 'in ', fr: 'en ', es: 'en ', zh: '用时 ', ja: 'で ', ar: 'خلال ', tr: 'sürede ', kk: 'ішінде ', pt: 'em ', it: 'in ', ko: '동안 '
  }],
  ['всего.', {
    en: 'total.', de: 'gesamt.', fr: 'au total.', es: 'en total.', zh: '总计。', ja: '合計。', ar: 'إجمالاً.', tr: 'toplam.', kk: 'барлығы.', pt: 'no total.', it: 'in totale.', ko: '전체.'
  }],
  ['км/ч', {
    en: 'km/h', de: 'km/h', fr: 'km/h', es: 'km/h', zh: 'km/h', ja: 'km/h', ar: 'كم/س', tr: 'km/sa', kk: 'км/сағ', pt: 'km/h', it: 'km/h', ko: 'km/h'
  }],
  ['км', {
    en: 'km', de: 'km', fr: 'km', es: 'km', zh: 'km', ja: 'km', ar: 'كم', tr: 'km', kk: 'км', pt: 'km', it: 'km', ko: 'km'
  }],
  ['ч ', {
    en: 'h ', de: 'Std ', fr: 'h ', es: 'h ', zh: '小时 ', ja: '時間 ', ar: 'س ', tr: 'sa ', kk: 'сағ ', pt: 'h ', it: 'h ', ko: '시간 '
  }],
  ['v_ср', {
    en: 'v_avg', de: 'v_mittel', fr: 'v_moy', es: 'v_med', zh: 'v_均', ja: 'v_平均', ar: 'ع_م', tr: 'v_ort', kk: 'v_орт', pt: 'v_méd', it: 'v_media', ko: 'v_평균'
  }],
  ['Функция', {
    en: 'Function', de: 'Funktion', fr: 'Fonction', es: 'Función', zh: '函数', ja: '関数', ar: 'الدالة', tr: 'Fonksiyon', kk: 'Функция', pt: 'Função', it: 'Funzione', ko: '함수'
  }],
  ['Правило', {
    en: 'Rule', de: 'Regel', fr: 'Règle', es: 'Regla', zh: '规则', ja: '規則', ar: 'القاعدة', tr: 'Kural', kk: 'Ереже', pt: 'Regra', it: 'Regola', ko: '규칙'
  }],
  ['Предел', {
    en: 'Limit', de: 'Grenzwert', fr: 'Limite', es: 'Límite', zh: '极限', ja: '極限', ar: 'النهاية', tr: 'Limit', kk: 'Шек', pt: 'Limite', it: 'Limite', ko: '극한'
  }],
  ['Система:', {
    en: 'System:', de: 'System:', fr: 'Système :', es: 'Sistema:', zh: '方程组：', ja: '連立方程式：', ar: 'نظام:', tr: 'Sistem:', kk: 'Жүйе:', pt: 'Sistema:', it: 'Sistema:', ko: '연립방정식:'
  }],
  ['Квадрат со стороной', {
    en: 'Square with side', de: 'Quadrat mit Seite', fr: 'Carré de côté', es: 'Cuadrado de lado', zh: '边长为 … 的正方形：', ja: '一辺が … の正方形：', ar: 'مربع ضلعه', tr: 'Kenarı verilen kare:', kk: 'Қабырғасы берілген шаршы:', pt: 'Quadrado de lado', it: 'Quadrato di lato', ko: '한 변이 다음과 같은 정사각형:'
  }],
  ['Прямоугольник', {
    en: 'Rectangle', de: 'Rechteck', fr: 'Rectangle', es: 'Rectángulo', zh: '矩形', ja: '長方形', ar: 'مستطيل', tr: 'Dikdörtgen', kk: 'Тіктөртбұрыш', pt: 'Retângulo', it: 'Rettangolo', ko: '직사각형'
  }],
  ['Куб со стороной', {
    en: 'Cube with edge', de: 'Würfel mit Kante', fr: 'Cube de côté', es: 'Cubo de arista', zh: '棱长为 … 的立方体：', ja: '一辺が … の立方体：', ar: 'مكعب ضلعه', tr: 'Kenarı verilen küp:', kk: 'Қыры берілген куб:', pt: 'Cubo de aresta', it: 'Cubo di spigolo', ko: '모서리가 다음과 같은 정육면체:'
  }],
  ['Куб с ребром', {
    en: 'Cube with edge', de: 'Würfel mit Kante', fr: 'Cube d’arête', es: 'Cubo de arista', zh: '棱长为 … 的立方体：', ja: '一辺が … の立方体：', ar: 'مكعب حرفه', tr: 'Ayrıtı verilen küp:', kk: 'Қыры берілген куб:', pt: 'Cubo de aresta', it: 'Cubo di spigolo', ko: '모서리 길이가 다음과 같은 정육면체:'
  }],
  ['Параллелепипед', {
    en: 'Rectangular prism', de: 'Quader', fr: 'Parallélépipède', es: 'Paralelepípedo', zh: '长方体', ja: '直方体', ar: 'متوازي مستطيلات', tr: 'Dikdörtgenler prizması', kk: 'Параллелепипед', pt: 'Paralelepípedo', it: 'Parallelepipedo', ko: '직육면체'
  }],
  ['Окружность с радиусом', {
    en: 'Circle with radius', de: 'Kreis mit Radius', fr: 'Cercle de rayon', es: 'Círculo de radio', zh: '半径为 … 的圆：', ja: '半径 … の円：', ar: 'دائرة نصف قطرها', tr: 'Yarıçapı verilen çember:', kk: 'Радиусы берілген шеңбер:', pt: 'Círculo com raio', it: 'Cerchio di raggio', ko: '반지름이 다음과 같은 원:'
  }],
  ['Круг диаметром', {
    en: 'Circle with diameter', de: 'Kreis mit Durchmesser', fr: 'Disque de diamètre', es: 'Círculo de diámetro', zh: '直径为 … 的圆：', ja: '直径 … の円：', ar: 'دائرة قطرها', tr: 'Çapı verilen daire:', kk: 'Диаметрі берілген дөңгелек:', pt: 'Círculo de diâmetro', it: 'Cerchio di diametro', ko: '지름이 다음과 같은 원:'
  }],
  ['Круг с радиусом', {
    en: 'Disk with radius', de: 'Kreis mit Radius', fr: 'Disque de rayon', es: 'Círculo de radio', zh: '半径为 … 的圆：', ja: '半径 … の円：', ar: 'قرص نصف قطره', tr: 'Yarıçapı verilen daire:', kk: 'Радиусы берілген дөңгелек:', pt: 'Círculo com raio', it: 'Cerchio di raggio', ko: '반지름이 다음과 같은 원:'
  }],
  ['Сечение шара', {
    en: 'Sphere cross-section', de: 'Kugelschnitt', fr: 'Section de sphère', es: 'Sección de esfera', zh: '球截面', ja: '球の断面', ar: 'مقطع كرة', tr: 'Küre kesiti', kk: 'Шар қимасы', pt: 'Secção da esfera', it: 'Sezione della sfera', ko: '구의 단면'
  }],
  ['на расстоянии', {
    en: 'at distance', de: 'im Abstand', fr: 'à distance', es: 'a distancia', zh: '在距离', ja: '中心からの距離', ar: 'على بعد', tr: 'uzaklıkta', kk: 'қашықтықта', pt: 'à distância', it: 'a distanza', ko: '거리'
  }],
  ['от центра', {
    en: 'from center', de: 'vom Zentrum', fr: 'du centre', es: 'del centro', zh: '处', ja: 'の断面', ar: 'من المركز', tr: 'merkezden', kk: 'орталықтан', pt: 'do centro', it: 'dal centro', ko: '중심에서'
  }],
  ['радиус сечения r = ?', {
    en: 'section radius r = ?', de: 'Schnittradius r = ?', fr: 'rayon de section r = ?', es: 'radio de sección r = ?', zh: '截面半径 r = ?', ja: '断面の半径 r = ?', ar: 'نصف قطر المقطع r = ؟', tr: 'kesit yarıçapı r = ?', kk: 'қима радиусы r = ?', pt: 'raio da secção r = ?', it: 'raggio della sezione r = ?', ko: '단면 반지름 r = ?'
  }],
  ['площадь сечения', {
    en: 'section area', de: 'Schnittfläche', fr: 'aire de section', es: 'área de sección', zh: '截面面积', ja: '断面積', ar: 'مساحة المقطع', tr: 'kesit alanı', kk: 'қима ауданы', pt: 'área da secção', it: 'area della sezione', ko: '단면 넓이'
  }],
  ['площадь сферы', {
    en: 'sphere area', de: 'Kugeloberfläche', fr: 'aire de la sphère', es: 'área de la esfera', zh: '球面面积', ja: '球の表面積', ar: 'مساحة الكرة', tr: 'küre yüzeyi', kk: 'сфера ауданы', pt: 'área da esfera', it: 'area della sfera', ko: '구의 겉넓이'
  }],
  ['объём шара', {
    en: 'sphere volume', de: 'Kugelvolumen', fr: 'volume de la sphère', es: 'volumen de la esfera', zh: '球体积', ja: '球の体積', ar: 'حجم الكرة', tr: 'küre hacmi', kk: 'шар көлемі', pt: 'volume da esfera', it: 'volume della sfera', ko: '구의 부피'
  }],
  ['Шар радиуса', {
    en: 'Sphere of radius', de: 'Kugel mit Radius', fr: 'Sphère de rayon', es: 'Esfera de radio', zh: '半径为 … 的球：', ja: '半径 … の球：', ar: 'كرة نصف قطرها', tr: 'Yarıçapı verilen küre:', kk: 'Радиусы берілген шар:', pt: 'Esfera de raio', it: 'Sfera di raggio', ko: '반지름이 다음과 같은 구:'
  }],
  ['Шар ', {
    en: 'Sphere ', de: 'Kugel ', fr: 'Sphère ', es: 'Esfera ', zh: '球 ', ja: '球 ', ar: 'كرة ', tr: 'Küre ', kk: 'Шар ', pt: 'Esfera ', it: 'Sfera ', ko: '구 '
  }],
  ['Цилиндр:', {
    en: 'Cylinder:', de: 'Zylinder:', fr: 'Cylindre :', es: 'Cilindro:', zh: '圆柱体：', ja: '円柱：', ar: 'أسطوانة:', tr: 'Silindir:', kk: 'Цилиндр:', pt: 'Cilindro:', it: 'Cilindro:', ko: '원기둥:'
  }],
  ['Конус:', {
    en: 'Cone:', de: 'Kegel:', fr: 'Cône :', es: 'Cono:', zh: '圆锥体：', ja: '円錐：', ar: 'مخروط:', tr: 'Koni:', kk: 'Конус:', pt: 'Cone:', it: 'Cono:', ko: '원뿔:'
  }],
  ['Трапеция: основания', {
    en: 'Trapezoid: bases', de: 'Trapez: Grundseiten', fr: 'Trapèze : bases', es: 'Trapecio: bases', zh: '梯形：上下底', ja: '台形：上底・下底', ar: 'شبه منحرف: القاعدتان', tr: 'Yamuk: tabanlar', kk: 'Трапеция: табандары', pt: 'Trapézio: bases', it: 'Trapezio: basi', ko: '사다리꼴: 윗변·아랫변'
  }],
  ['Теорема Пифагора: катеты', {
    en: 'Pythagorean theorem: legs', de: 'Satz des Pythagoras: Katheten', fr: 'Théorème de Pythagore : cathètes', es: 'Teorema de Pitágoras: catetos', zh: '勾股定理：直角边', ja: 'ピタゴラスの定理：直角辺', ar: 'نظرية فيثاغورس: الضلعان', tr: 'Pisagor teoremi: dik kenarlar', kk: 'Пифагор теоремасы: катеттер', pt: 'Teorema de Pitágoras: catetos', it: 'Teorema di Pitagora: cateti', ko: '피타고라스 정리: 두 직각변'
  }],
  ['Гипотенуза', {
    en: 'Hypotenuse', de: 'Hypotenuse', fr: 'Hypoténuse', es: 'Hipotenusa', zh: '斜边', ja: '斜辺', ar: 'الوتر', tr: 'Hipotenüs', kk: 'Гипотенуза', pt: 'Hipotenusa', it: 'Ipotenusa', ko: '빗변'
  }],
  ['гипотенуза', {
    en: 'hypotenuse', de: 'Hypotenuse', fr: 'hypoténuse', es: 'hipotenusa', zh: '斜边', ja: '斜辺', ar: 'الوتر', tr: 'hipotenüs', kk: 'гипотенуза', pt: 'hipotenusa', it: 'ipotenusa', ko: '빗변'
  }],
  ['Второй катет = ?', {
    en: 'Second leg = ?', de: 'Zweite Kathete = ?', fr: 'Deuxième cathète = ?', es: 'Segundo cateto = ?', zh: '另一条直角边 = ?', ja: 'もう1つの辺 = ?', ar: 'الضلع الثاني = ؟', tr: 'İkinci dik kenar = ?', kk: 'Екінші катет = ?', pt: 'Segundo cateto = ?', it: 'Secondo cateto = ?', ko: '나머지 변 = ?'
  }],
  ['катет ', {
    en: 'leg ', de: 'Kathete ', fr: 'cathète ', es: 'cateto ', zh: '直角边 ', ja: '辺 ', ar: 'ضلع ', tr: 'dik kenar ', kk: 'катет ', pt: 'cateto ', it: 'cateto ', ko: '직각변 '
  }],
  ['Образующая', {
    en: 'Slant height', de: 'Mantellinie', fr: 'Génératrice', es: 'Generatriz', zh: '母线', ja: '母線', ar: 'الراسم', tr: 'Ana doğru', kk: 'Жасаушы', pt: 'Geratriz', it: 'Apotema', ko: '모선'
  }],
  ['Периметр', {
    en: 'Perimeter', de: 'Umfang', fr: 'Périmètre', es: 'Perímetro', zh: '周长', ja: '周囲の長さ', ar: 'المحيط', tr: 'Çevre', kk: 'Периметр', pt: 'Perímetro', it: 'Perimetro', ko: '둘레'
  }],
  ['Площадь', {
    en: 'Area', de: 'Fläche', fr: 'Aire', es: 'Área', zh: '面积', ja: '面積', ar: 'المساحة', tr: 'Alan', kk: 'Аудан', pt: 'Área', it: 'Area', ko: '넓이'
  }],
  ['площадь', {
    en: 'area', de: 'Fläche', fr: 'aire', es: 'área', zh: '面积', ja: '面積', ar: 'مساحة', tr: 'alan', kk: 'аудан', pt: 'área', it: 'area', ko: '넓이'
  }],
  ['Объём', {
    en: 'Volume', de: 'Volumen', fr: 'Volume', es: 'Volumen', zh: '体积', ja: '体積', ar: 'الحجم', tr: 'Hacim', kk: 'Көлем', pt: 'Volume', it: 'Volume', ko: '부피'
  }],
  ['объём', {
    en: 'volume', de: 'Volumen', fr: 'volume', es: 'volumen', zh: '体积', ja: '体積', ar: 'حجم', tr: 'hacim', kk: 'көлем', pt: 'volume', it: 'volume', ko: '부피'
  }],
  ['Диаметр', {
    en: 'Diameter', de: 'Durchmesser', fr: 'Diamètre', es: 'Diámetro', zh: '直径', ja: '直径', ar: 'القطر', tr: 'Çap', kk: 'Диаметр', pt: 'Diâmetro', it: 'Diametro', ko: '지름'
  }],
  ['радиус', {
    en: 'radius', de: 'Radius', fr: 'rayon', es: 'radio', zh: '半径', ja: '半径', ar: 'نصف القطر', tr: 'yarıçap', kk: 'радиус', pt: 'raio', it: 'raggio', ko: '반지름'
  }],
  ['высота', {
    en: 'height', de: 'Höhe', fr: 'hauteur', es: 'altura', zh: '高', ja: '高さ', ar: 'الارتفاع', tr: 'yükseklik', kk: 'биіктік', pt: 'altura', it: 'altezza', ko: '높이'
  }],
  ['Сумма S + P = ?', {
    en: 'Sum Area + Perimeter = ?', de: 'Summe Fläche + Umfang = ?', fr: 'Somme Aire + Périmètre = ?', es: 'Suma Área + Perímetro = ?', zh: '面积与周长之和 S + P = ?', ja: '面積と周囲の和 S + P = ?', ar: 'مجموع المساحة والمحيط = ؟', tr: 'Alan + Çevre toplamı = ?', kk: 'S + P қосындысы = ?', pt: 'Soma Área + Perímetro = ?', it: 'Somma Area + Perimetro = ?', ko: '넓이 + 둘레 합 = ?'
  }],
  ['Сумма S_', {
    en: 'Sum S_', de: 'Summe S_', fr: 'Somme S_', es: 'Suma S_', zh: '求和 S_', ja: '和 S_', ar: 'مجموع S_', tr: 'Toplam S_', kk: 'Қосындысы S_', pt: 'Soma S_', it: 'Somma S_', ko: '합 S_'
  }],
  ['угол при вершине', {
    en: 'vertex angle', de: 'Spitzenwinkel', fr: 'angle au sommet', es: 'ángulo del vértice', zh: '顶角为', ja: '頂角が', ar: 'زاوية الرأس', tr: 'tepe açısı', kk: 'төбесіндегі бұрыш', pt: 'ângulo do vértice', it: 'angolo al vertice', ko: '꼭지각'
  }],
  ['Угол при основании = ?°', {
    en: 'Base angle = ?°', de: 'Basiswinkel = ?°', fr: 'Angle à la base = ?°', es: 'Ángulo base = ?°', zh: '底角 = ?°', ja: '底角 = ?°', ar: 'زاوية القاعدة = ؟°', tr: 'Taban açısı = ?°', kk: 'Табанындағы бұрыш = ?°', pt: 'Ângulo da base = ?°', it: 'Angolo alla base = ?°', ko: '밑각 = ?°'
  }],
  ['Третий угол = ?°', {
    en: 'Third angle = ?°', de: 'Dritter Winkel = ?°', fr: 'Troisième angle = ?°', es: 'Tercer ángulo = ?°', zh: '第三个角 = ?°', ja: '3つ目の角 = ?°', ar: 'الزاوية الثالثة = ؟°', tr: 'Üçüncü açı = ?°', kk: 'Үшінші бұрыш = ?°', pt: 'Terceiro ângulo = ?°', it: 'Terzo angolo = ?°', ko: '나머지 한 각 = ?°'
  }],
  ['равен', {
    en: 'equals', de: 'beträgt', fr: 'vaut', es: 'mide', zh: '等于', ja: 'は', ar: 'تساوي', tr: 'eşittir', kk: 'тең', pt: 'vale', it: 'vale', ko: '크기는'
  }],
  ['равно', {
    en: 'equals', de: 'ist gleich', fr: 'vaut', es: 'es igual a', zh: '等于', ja: 'の値は', ar: 'يساوي', tr: 'eşittir', kk: 'тең', pt: 'é igual a', it: 'vale', ko: '값은'
  }],
  ['диагональ', {
    en: 'diagonal', de: 'Diagonale', fr: 'diagonale', es: 'diagonal', zh: '对角线', ja: '対角線', ar: 'القطر', tr: 'köşegen', kk: 'диагональ', pt: 'diagonal', it: 'diagonale', ko: '대각선'
  }],
  ['При π ≈ 3', {
    en: 'With π ≈ 3', de: 'Mit π ≈ 3', fr: 'Avec π ≈ 3', es: 'Con π ≈ 3', zh: '取 π ≈ 3，', ja: 'π ≈ 3 のとき', ar: 'عند π ≈ 3', tr: 'π ≈ 3 için', kk: 'π ≈ 3 болғанда', pt: 'Com π ≈ 3', it: 'Con π ≈ 3', ko: 'π ≈ 3 일 때'
  }],
  ['При ', {
    en: 'When ', de: 'Für ', fr: 'Pour ', es: 'Para ', zh: '当 ', ja: '次のとき：', ar: 'عند ', tr: 'İçin: ', kk: 'Мәнінде: ', pt: 'Quando ', it: 'Con ', ko: '일 때 '
  }],
  ['при ', {
    en: 'for ', de: 'für ', fr: 'pour ', es: 'para ', zh: '当 ', ja: '（条件 ', ar: 'عند ', tr: 'için ', kk: 'кезінде ', pt: 'para ', it: 'per ', ko: '일 때 '
  }],
  ['см', {
    en: 'cm', de: 'cm', fr: 'cm', es: 'cm', zh: 'cm', ja: 'cm', ar: 'سم', tr: 'cm', kk: 'см', pt: 'cm', it: 'cm', ko: 'cm'
  }],
  [' и ', {
    en: ' and ', de: ' und ', fr: ' et ', es: ' y ', zh: ' 和 ', ja: ' と ', ar: ' و ', tr: ' ve ', kk: ' және ', pt: ' e ', it: ' e ', ko: ' 및 '
  }]
];

export const localizeMathTopicLabel = (topic: MathTopic, lang: string = 'ru'): string => {
  const norm = lang === 'zs' ? 'zh' : lang;
  return (TOPIC_LABELS_I18N[norm] || TOPIC_LABELS_I18N.en)[topic];
};

export const localizeMathQuestionText = (question: string, lang: string = 'ru'): string => {
  if (!lang || lang === 'ru') return question;
  const norm = lang === 'zs' ? 'zh' : lang;
  const targetLang = HARD_WRAPPER_I18N[norm] ? norm : 'en';
  let result = question;
  for (const [ruPhrase, map] of PHRASE_MAP) {
    if (result.includes(ruPhrase)) {
      const replacement = map[targetLang] !== undefined ? map[targetLang] : map.en;
      result = result.split(ruPhrase).join(replacement);
    }
  }
  return result;
};

export const formatHardMathWrapper = (grade: number, topic: MathTopic, question: string, lang: string = 'ru'): string => {
  const norm = lang === 'zs' ? 'zh' : lang;
  const bundle = HARD_WRAPPER_I18N[norm] || HARD_WRAPPER_I18N.en;
  const topicLabel = localizeMathTopicLabel(topic, norm);
  return `📐 [${bundle.hard} • ${grade} ${bundle.grade} • ${topicLabel}]\n${bundle.prompt}\n${bundle.task}: ${question}`;
};
