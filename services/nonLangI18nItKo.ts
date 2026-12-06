import { DifficultyCurriculum } from './cisAndBetaCurriculumData';

// Authentic Italian (IT) & Korean (KO) curricula for Non-Language & Beta Non-Language courses
export const NON_LANG_I18N_IT_KO: Record<string, Record<string, DifficultyCurriculum>> = {
  it: {
    math: {
      easy: [
        { original: 'Calcola: 24 + 37 = ?', target: '61', bank: ['61', '59', '63', '71', '51'] },
        { original: 'Calcola il prodotto: 7 × 8 = ?', target: '56', bank: ['56', '54', '64', '48', '58'] },
        { original: 'Trova x: x - 15 = 45', target: '60', bank: ['60', '50', '30', '70', '65'] },
        { original: 'Qual è il perimetro di un quadrato con lato di 6 cm?', target: '24 cm', bank: ['24', 'cm', '36', '12', '18'] },
        { original: 'Riduci la frazione 12/16 ai minimi termini:', target: '3/4', bank: ['3/4', '2/3', '4/5', '6/8', '1/2'] }
      ],
      medium: [
        { original: 'Risolvi l’equazione lineare:\n3x + 14 = 5x - 8', target: 'x = 11', bank: ['x', '=', '11', '12', '7', '-11'] },
        { original: 'In un triangolo rettangolo i cateti misurano 6 cm e 8 cm. Ipotenusa:', target: '10 cm', bank: ['10', 'cm', '14', '12', '100'] },
        { original: 'Un articolo da 4000 € è scontato del 15%. Qual è il prezzo finale?', target: '3400 €', bank: ['3400', '€', '3600', '600', '3200'] },
        { original: 'Semplifica l’espressione: (2a + 3b)² - 12ab', target: '4a² + 9b²', bank: ['4a²', '+', '9b²', '-12ab', '4a'] },
        { original: 'Risolvi l’equazione di secondo grado: x² - 7x + 12 = 0.', target: 'x₁ = 3, x₂ = 4', bank: ['x₁', '=', '3,', 'x₂', '4', '-3'] }
      ],
      hard: [
        { original: 'Olimpiade:\nRisolvi 2^(2x+1) - 9 × 2^x + 4 = 0:', target: 'x₁ = -1, x₂ = 2', bank: ['x₁', '=', '-1,', 'x₂', '2', '1', '-2'] },
        { original: 'Analisi:\nCalcola la derivata di f(x) = ln(x² + 4x + 5) in x = 0:', target: "f'(0) = 4/5", bank: ["f'(0)", '=', '4/5', '2/5', '1/5'] },
        { original: 'Trigonometria:\nsin²(x) - 3sin(x)cos(x) + 2cos²(x) = 0. Valori di tan(x):', target: 'tan(x) = 1 o 2', bank: ['tan(x)', '=', '1', 'o', '2', '0'] },
        { original: 'Geometria 3D:\nNel cubo unitario, distanza tra le rette sghembe AB₁ e BC₁:', target: '1/√3', bank: ['1/√3', '√3/2', '√2/2', '1/2'] },
        { original: 'Probabilità:\nUrna con 5 palline bianche e 7 nere. Estratte 3, probabilità di 2 bianche:', target: '7/22', bank: ['7/22', '5/22', '3/11', '1/2'] }
      ]
    },
    chess: {
      easy: [
        { original: 'Quale pezzo degli scacchi si muove solo lungo le diagonali?', target: 'Alfiere', bank: ['Alfiere', 'Torre', 'Cavallo', 'Regina', 'Pedone'] },
        { original: 'Quale pezzo si muove a L e può saltare gli altri pezzi?', target: 'Cavallo', bank: ['Cavallo', 'Torre', 'Re', 'Alfiere'] },
        { original: 'Mossa in cui il re avanza di due case e la torre gli passa accanto:', target: 'Arrocco', bank: ['Arrocco', 'Scacco', 'Scacco matto', 'Stallo'] },
        { original: 'Quanti punti vale solitamente la Regina?', target: '9 punti', bank: ['9', 'punti', '5', '3', '10'] },
        { original: 'Situazione in cui il re è sotto scacco senza alcuna difesa legale:', target: 'Scacco matto', bank: ['Scacco', 'matto', 'Stallo', 'Patta'] }
      ],
      medium: [
        { original: 'Un cavallo attacca contemporaneamente re e regina avversari:', target: 'Forchetta reale', bank: ['Forchetta', 'reale', 'inchiodatura', 'infilata'] },
        { original: 'Un pezzo a lungo raggio blocca un pezzo avversario davanti al proprio re:', target: 'Inchiodatura assoluta', bank: ['Inchiodatura', 'assoluta', 'deviazione', 'attrazione'] },
        { original: 'Un pedone bianco raggiunge l’ottava traversa. In cosa si promuove di solito?', target: 'In Regina', bank: ['In', 'Regina', 'Cavallo', 'Torre', 'Alfiere'] },
        { original: 'Su quale traversa le torri sono generalmente più pericolose?', target: 'Sulla 7ª traversa', bank: ['Sulla', '7ª', 'traversa', '8ª', '1ª'] },
        { original: 'Posizione in cui ogni mossa legale peggiora la posizione del giocatore:', target: 'Zugzwang', bank: ['Zugzwang', 'Zeitnot', 'Finale', 'Apertura'] }
      ],
      hard: [
        { original: 'Il re nero in h8 è chiuso dai propri pezzi e il cavallo dà matto in f7:', target: 'Matto affogato', bank: ['Matto', 'affogato', 'del corridoio', 'di Légal'] },
        { original: 'Quale mossa apre il classico sacrificio "Dono Greco" su h7?', target: 'Alfiere prende h7 scacco (Axh7+)', bank: ['Alfiere', 'prende', 'h7', 'scacco', '(Axh7+)'] },
        { original: 'Quando è permessa la cattura en passant?', target: 'Subito alla mossa immediatamente successiva', bank: ['Subito', 'alla', 'mossa', 'successiva', 'dopo'] },
        { original: 'Nei finali di pedoni, i re uno di fronte all’altro separati da una casa:', target: 'Opposizione dei re', bank: ['Opposizione', 'dei', 're', 'triangolazione'] },
        { original: 'Scacchi di scoperta alternati tra torre e alfiere sulla settima traversa:', target: 'Tattica del mulino', bank: ['Tattica', 'del', 'mulino', 'forchetta'] }
      ]
    },
    music: {
      easy: [
        { original: 'Quante note naturali compongono la scala diatonica (Do, Re, Mi, Fa, Sol, La, Si)?', target: '7 note', bank: ['7', 'note', '8', '12', '5'] },
        { original: 'Quale segno musicale alza una nota di un semitono?', target: 'Diesis', bank: ['Diesis', 'Bemolle', 'Bequadro'] },
        { original: 'Quale chiave si usa per le note acute della mano destra al pianoforte?', target: 'Chiave di violino (Sol)', bank: ['Chiave', 'di', 'violino', '(Sol)', 'basso'] },
        { original: 'Quale figura musicale dura il doppio di una semiminima?', target: 'Minima', bank: ['Minima', 'Semibreve', 'Croma'] },
        { original: 'Quale indicazione dinamica significa suonare con suono dolce e leggero?', target: 'Piano (p)', bank: ['Piano', '(p)', 'Forte', '(f)'] }
      ],
      medium: [
        { original: 'L’intervallo di 2 toni tra I e III grado nel modo maggiore si chiama:', target: 'Terza maggiore', bank: ['Terza', 'maggiore', 'minore', 'Quarta'] },
        { original: 'Accordo formato da tre note sovrapposte per terze:', target: 'Triade', bank: ['Triade', 'Settima', 'Arpeggio'] },
        { original: 'Come si chiama la triade costruita sul quinto grado della scala maggiore?', target: 'Dominante', bank: ['Dominante', 'Tonica', 'Sottodominante'] },
        { original: 'Quale modo corrisponde a una scala maggiore con il 7° grado abbassato?', target: 'Modo misolidio', bank: ['Modo', 'misolidio', 'dorico', 'lidio'] },
        { original: 'Quale indicazione di tempo significa "molto veloce e vivace"?', target: 'Presto', bank: ['Presto', 'Andante', 'Adagio', 'Largo'] }
      ],
      hard: [
        { original: 'Risolvi G7 su una triade di tonica incompleta in Do maggiore:', target: 'Do-Do-Do-Mi con fondamentale triplicata', bank: ['Do-Do-Do-Mi', 'con', 'fondamentale', 'triplicata'] },
        { original: 'Quali intervalli dalla fondamentale formano l’accordo di settima dominante (C7)?', target: 'Terza maggiore, quinta giusta, settima minore', bank: ['Terza', 'maggiore,', 'quinta', 'giusta,', 'settima', 'minore'] },
        { original: 'Accordo diminuito di sensibile rivolto alla dominante (vii°7/V):', target: 'Dominante secondaria', bank: ['Dominante', 'secondaria', 'Sesta', 'napoletana'] },
        { original: 'Forma polifonica che sviluppa un soggetto tramite entrate imitative rigorose:', target: 'Fuga', bank: ['Fuga', 'Rondò', 'Sonata', 'Canone'] },
        { original: 'Su quale grado si costruisce la sesta napoletana?', target: 'Sul secondo grado abbassato (bII)', bank: ['Sul', 'secondo', 'grado', 'abbassato', '(bII)'] }
      ]
    },
    art: {
      easy: [
        { original: 'Nomina i tre colori primari tradizionali della pittura:', target: 'Rosso, blu, giallo', bank: ['Rosso,', 'blu,', 'giallo', 'Verde'] },
        { original: 'Quale colore si ottiene mescolando blu e giallo?', target: 'Verde', bank: ['Verde', 'Viola', 'Arancione', 'Marrone'] },
        { original: 'Quali strumenti si usano tradizionalmente per la calligrafia orientale a inchiostro?', target: 'Pennello e inchiostro', bank: ['Pennello', 'e', 'inchiostro', 'Matita'] },
        { original: 'Contrasto di luce e ombra usato per creare volume tridimensionale:', target: 'Chiaroscuro', bank: ['Chiaroscuro', 'Silhouette', 'Contorno'] },
        { original: 'Genere pittorico che raffigura fiori, frutta e oggetti inanimati:', target: 'Natura morta', bank: ['Natura', 'morta', 'Paesaggio', 'Ritratto'] }
      ],
      medium: [
        { original: 'In prospettiva, il punto sull’orizzonte dove convergono le linee parallele:', target: 'Punto di fuga', bank: ['Punto', 'di', 'fuga', 'orizzonte'] },
        { original: 'Colori opposti nel cerchio cromatico di Itten (es. rosso e verde):', target: 'Colori complementari', bank: ['Colori', 'complementari', 'analoghi'] },
        { original: 'Luce debole nella zona d’ombra riflessa da una superficie vicina:', target: 'Luce riflessa', bank: ['Luce', 'riflessa', 'Riflesso', 'Mezzatinta'] },
        { original: 'Nome tradizionale giapponese dell’arte calligrafica con pennello:', target: 'Shodo', bank: ['Shodo', 'Ukiyo-e', 'Origami'] },
        { original: 'La regola dei terzi approssima quale rapporto matematico classico?', target: 'Sezione aurea', bank: ['Sezione', 'aurea', 'Fibonacci'] }
      ],
      hard: [
        { original: 'Tecnica rinascimentale di Leonardo da Vinci dai passaggi morbidi senza contorni netti:', target: 'Sfumato', bank: ['Sfumato', 'Impasto', 'Grisaille', 'Affresco'] },
        { original: 'Contrasto tra tratti spessi discendenti e linee sottili in calligrafia:', target: 'Modulazione del tratto', bank: ['Modulazione', 'del', 'tratto', 'Kerning'] },
        { original: 'Quante teste misura la proporzione accademica classica di un adulto in piedi?', target: 'Da 7,5 a 8 teste', bank: ['Da', '7,5', 'a', '8', 'teste', '6'] },
        { original: 'Nella prospettiva aerea, come cambiano colore e contrasto dei monti lontani?', target: 'Tinta più blu e contrasto ridotto', bank: ['Tinta', 'più', 'blu', 'e', 'contrasto', 'ridotto'] },
        { original: 'Quale regola della pittura a olio evita screpolature tra gli strati?', target: 'Grasso su magro', bank: ['Grasso', 'su', 'magro', 'secco'] }
      ]
    },
    coding: {
      easy: [
        { original: 'Quale tipo di dato memorizza solo vero o falso?', target: 'Booleano (Boolean)', bank: ['Booleano', '(Boolean)', 'String', 'Number'] },
        { original: 'Quale parola chiave JavaScript dichiara una costante a blocco immutabile?', target: 'const', bank: ['const', 'let', 'var', 'def'] },
        { original: 'Quale ciclo è ideale per ripetere operazioni da 0 a N volte?', target: 'for', bank: ['for', 'while', 'if', 'switch'] },
        { original: 'Quale linguaggio leggero è integrato in motori come Roblox e Defold?', target: 'Lua', bank: ['Lua', 'Python', 'C++', 'Java'] },
        { original: 'Quale linguaggio di markup struttura le pagine web?', target: 'HTML', bank: ['HTML', 'CSS', 'JSON', 'SQL'] }
      ],
      medium: [
        { original: 'In Android, quale strumento usa build.gradle.kts per compilare APK/AAB?', target: 'Gradle', bank: ['Gradle', 'Maven', 'Webpack', 'Vite'] },
        { original: 'In Swift di Apple, quali costrutti aprono un Optional senza crash?', target: 'if let o guard let', bank: ['if', 'let', 'o', 'guard', 'force-unwrap'] },
        { original: 'Toolkit UI dichiarativo moderno di Google per Android in Kotlin:', target: 'Jetpack Compose', bank: ['Jetpack', 'Compose', 'Flutter', 'React'] },
        { original: 'Quale file .jks contiene le chiavi crittografiche di firma per Google Play?', target: 'KeyStore (.jks)', bank: ['KeyStore', '(.jks)', 'build.gradle'] },
        { original: 'Formato ufficiale di pubblicazione Google Play che sostituisce il .apk:', target: 'Android App Bundle (.aab)', bank: ['Android', 'App', 'Bundle', '(.aab)', '.apk'] }
      ],
      hard: [
        { original: 'In Android NDK, quale interfaccia consente a Kotlin/Java di chiamare C/C++?', target: 'JNI (Java Native Interface)', bank: ['JNI', '(Java', 'Native', 'Interface)', 'CMake'] },
        { original: 'Differenza fondamentale di memoria tra struct e class in Swift:', target: 'Struct è value type, Class è reference type', bank: ['Struct', 'è', 'value', 'type,', 'Class', 'reference'] },
        { original: 'Meccanismo asincrono leggero in Kotlin basato sulla parola suspend:', target: 'Kotlin Coroutines', bank: ['Kotlin', 'Coroutines', 'RxJava', 'Thread'] },
        { original: 'Comando Gradle da terminale Linux/macOS per compilare un APK release firmato:', target: './gradlew assembleRelease', bank: ['./gradlew', 'assembleRelease', 'build'] },
        { original: 'Strumento che riduce il bytecode inutilizzato e offusca con proguard-rules.pro:', target: 'R8 / ProGuard', bank: ['R8', '/', 'ProGuard', 'D8'] }
      ]
    },
    astronomy: {
      easy: [
        { original: 'Qual è il pianeta più vicino al Sole nel Sistema Solare?', target: 'Mercurio', bank: ['Mercurio', 'Venere', 'Marte', 'Terra'] },
        { original: 'Quale stella indica il polo nord celeste per l’orientamento?', target: 'Stella Polare', bank: ['Stella', 'Polare', 'Sirio', 'Vega'] },
        { original: 'Quanti pianeti principali compongono ufficialmente il Sistema Solare?', target: '8 pianeti', bank: ['8', 'pianeti', '9', '7'] },
        { original: 'Come si chiama la nostra galassia a spirale barrata?', target: 'Via Lattea', bank: ['Via', 'Lattea', 'Andromeda', 'Orione'] },
        { original: 'Qual è l’unico satellite naturale della Terra?', target: 'La Luna', bank: ['La', 'Luna', 'Fobos', 'Titano'] }
      ],
      medium: [
        { original: 'Quanto impiega circa la luce del Sole a raggiungere la Terra?', target: '8 minuti e 20 secondi', bank: ['8', 'minuti', 'e', '20', 'secondi'] },
        { original: 'Quale pianeta possiede il sistema di anelli di ghiaccio e roccia più vistoso?', target: 'Saturno', bank: ['Saturno', 'Giove', 'Urano', 'Nettuno'] },
        { original: 'Regione la cui gravità impedisce persino alla luce di sfuggire:', target: 'Buco nero', bank: ['Buco', 'nero', 'Stella di neutroni', 'Nebulosa'] },
        { original: 'Qual è la stella più luminosa del cielo notturno?', target: 'Sirio', bank: ['Sirio', 'Vega', 'Arturo', 'Aldebaran'] },
        { original: 'Telescopio spaziale a infrarossi lanciato alla fine del 2021:', target: 'James Webb (JWST)', bank: ['James', 'Webb', '(JWST)', 'Hubble'] }
      ],
      hard: [
        { original: 'Massa limite (~1,44 masse solari) oltre la quale una nana bianca collassa:', target: 'Limite di Chandrasekhar', bank: ['Limite', 'di', 'Chandrasekhar', 'Schwarzschild'] },
        { original: 'Nella 3ª legge di Kepler, il quadrato del periodo T è proporzionale a:', target: 'Al cubo del semiasse maggiore', bank: ['Al', 'cubo', 'del', 'semiasse', 'maggiore'] },
        { original: 'Cosa rivela lo spostamento verso il rosso (redshift) delle galassie lontane?', target: 'L’espansione accelerata dell’Universo', bank: ['L’espansione', 'accelerata', 'dell’Universo', 'contrazione'] },
        { original: 'Nel diagramma HR, dove si trovano le stelle che fondono idrogeno in elio?', target: 'Sequenza principale', bank: ['Sequenza', 'principale', 'Giganti rosse'] },
        { original: 'Raggio sferico che definisce l’orizzonte degli eventi di un buco nero:', target: 'Raggio di Schwarzschild', bank: ['Raggio', 'di', 'Schwarzschild', 'Chandrasekhar'] }
      ]
    },
    logic: {
      easy: [
        { original: 'Tutti i metalli conducono elettricità. Il rame è un metallo. Quindi...', target: 'Il rame conduce elettricità', bank: ['Il', 'rame', 'conduce', 'elettricità'] },
        { original: 'Quale valore restituisce "A E B" se A è vero e B è falso?', target: 'Falso', bank: ['Falso', 'Vero', 'Nullo'] },
        { original: 'Trova l’intruso logico: Mela, Pera, Banana, Carota.', target: 'Carota', bank: ['Carota', 'Mela', 'Pera', 'Banana'] },
        { original: 'La negazione di "Tutti gli studenti hanno superato l’esame" è:', target: 'Almeno uno studente è stato bocciato', bank: ['Almeno', 'uno', 'studente', 'è stato bocciato'] },
        { original: 'Completa la sequenza: 3, 6, 12, 24, ...', target: '48', bank: ['48', '36', '30', '52'] }
      ],
      medium: [
        { original: 'Da "Se piove, la strada è bagnata", quale contronominale è sempre vera?', target: 'Se la strada è asciutta, non piove', bank: ['Se', 'la', 'strada', 'è', 'asciutta,', 'non', 'piove'] },
        { original: 'Quale operatore è vero solo quando P e Q hanno valori diversi?', target: 'OR esclusivo (XOR)', bank: ['OR', 'esclusivo', '(XOR)', 'AND', 'NOR'] },
        { original: 'Tre scatole etichettate male: mele, arance, mista. Quanti frutti pescare?', target: 'Un frutto dalla scatola Mista', bank: ['Un', 'frutto', 'dalla', 'scatola', 'Mista'] },
        { original: 'Per le leggi di De Morgan, NON (A E B) equivale a:', target: 'NON A o NON B', bank: ['NON', 'A', 'o', 'B', 'e'] },
        { original: 'Ragionamento che parte da casi particolari verso una regola generale:', target: 'Induzione', bank: ['Induzione', 'Deduzione', 'Sofisma'] }
      ],
      hard: [
        { original: 'Come si trasforma l’implicazione A → B in forma normale congiuntiva?', target: 'NON A o B', bank: ['NON', 'A', 'o', 'B', 'e'] },
        { original: 'Il teorema di incompletezza di Gödel dimostra che ogni sistema aritmetico coerente ha:', target: 'Enunciati veri ma indimostrabili', bank: ['Enunciati', 'veri', 'ma', 'indimostrabili'] },
        { original: 'Il paradosso di Russell ("insieme degli insiemi che non contengono sé stessi") genera:', target: 'Una contraddizione logica', bank: ['Una', 'contraddizione', 'logica', 'tautologia'] },
        { original: 'Dedurre A da (A → B) e B commette la fallacia formale di:', target: 'Affermazione del conseguente', bank: ['Affermazione', 'del', 'conseguente', 'Modus'] },
        { original: 'Nella logica dei predicati, la negazione di "∀x P(x)" è:', target: '∃x NON P(x)', bank: ['∃x', 'NON', 'P(x)', '∀x'] }
      ]
    },
    physics: {
      easy: [
        { original: 'Quale grandezza fisica misura la rapidità con cui cambia la posizione?', target: 'Velocità', bank: ['Velocità', 'Massa', 'Volume', 'Densità'] },
        { original: 'Qual è l’unità di forza nel Sistema Internazionale (SI)?', target: 'Newton (N)', bank: ['Newton', '(N)', 'Joule', 'Watt', 'Pascal'] },
        { original: 'A quale temperatura congela l’acqua pura a pressione normale?', target: '0 °C', bank: ['0', '°C', '100', '-10', '32'] },
        { original: 'Quale forza attrae tutti i corpi verso il centro della Terra?', target: 'Gravità', bank: ['Gravità', 'Attrito', 'Spinta', 'Inerzia'] },
        { original: 'Quale strumento misura la corrente elettrica in ampere?', target: 'Amperometro', bank: ['Amperometro', 'Voltmetro', 'Ohmmetro'] }
      ],
      medium: [
        { original: 'Per la 2ª legge di Newton (F = m·a), quale forza accelera 5 kg a 4 m/s²?', target: '20 N', bank: ['20', 'N', '9', '1,25', '25'] },
        { original: 'Formula della legge di Ohm tra tensione U, corrente I e resistenza R:', target: 'U = I × R', bank: ['U', '=', 'I', '×', 'R', '/'] },
        { original: 'Un corpo immerso riceve una spinta verso l’alto pari al peso del fluido spostato:', target: 'Principio di Archimede', bank: ['Principio', 'di', 'Archimede', 'Pascal', 'Hooke'] },
        { original: 'Energia posseduta da un corpo di massa m in movimento a velocità v:', target: 'Energia cinetica', bank: ['Energia', 'cinetica', 'potenziale', 'termica'] },
        { original: 'Trasferimento di calore tramite spostamento di massa fluida calda:', target: 'Convezione', bank: ['Convezione', 'Conduzione', 'Irraggiamento'] }
      ],
      hard: [
        { original: 'Rendimento massimo di una macchina di Carnot tra 600 K e 300 K:', target: '50% (0,5)', bank: ['50%', '(0,5)', '25%', '75%'] },
        { original: 'Cosa stabilisce il principio di indeterminazione di Heisenberg?', target: 'Impossibile misurare insieme posizione e momento esatti', bank: ['Impossibile', 'misurare', 'insieme', 'posizione', 'e', 'momento'] },
        { original: 'In relatività ristretta, cosa accade a un orologio vicino alla velocità della luce?', target: 'Il tempo scorre più lentamente', bank: ['Il', 'tempo', 'scorre', 'più', 'lentamente'] },
        { original: 'Quale legge afferma che la corrente indotta si oppone alla variazione del flusso?', target: 'Legge di Lenz', bank: ['Legge', 'di', 'Lenz', 'Coulomb', 'Ampère'] },
        { original: 'Nell’effetto fotoelettrico, da cosa dipende l’energia cinetica massima degli elettroni?', target: 'Dalla frequenza della luce incidente', bank: ['Dalla', 'frequenza', 'della', 'luce', 'incidente'] }
      ]
    },
    finance: {
      easy: [
        { original: 'Quale regola raccomanda di mettere da parte i risparmi appena ricevi lo stipendio?', target: 'Paga prima te stesso', bank: ['Paga', 'prima', 'te', 'stesso', 'Spendi'] },
        { original: 'Come si chiama il rendimento pagato su un deposito bancario?', target: 'Tasso di interesse', bank: ['Tasso', 'di', 'interesse', 'Inflazione', 'Commissione'] },
        { original: 'Aumento generalizzato dei prezzi che riduce il potere d’acquisto:', target: 'Inflazione', bank: ['Inflazione', 'Deflazione', 'Stagnazione'] },
        { original: 'Denaro prestato da una banca da restituire con interessi:', target: 'Credito (prestito)', bank: ['Credito', '(prestito)', 'Deposito', 'Dividendo'] },
        { original: 'Piano organizzato di entrate e spese per un periodo:', target: 'Budget', bank: ['Budget', 'Bilancio', 'Audit'] }
      ],
      medium: [
        { original: 'Interessi calcolati sul capitale iniziale e sugli interessi maturati:', target: 'Interesse composto', bank: ['Interesse', 'composto', 'semplice', 'Sconto'] },
        { original: 'Ripartire il capitale tra azioni, obbligazioni e immobili per ridurre il rischio:', target: 'Diversificazione del portafoglio', bank: ['Diversificazione', 'del', 'portafoglio', 'Copertura'] },
        { original: 'Titolo di debito con cedole periodiche fisse fino alla scadenza:', target: 'Obbligazione', bank: ['Obbligazione', 'Azione', 'Opzione'] },
        { original: 'Quanti mesi di spese essenziali dovrebbe coprire un fondo di emergenza?', target: 'Da 3 a 6 mesi', bank: ['Da', '3', 'a', '6', 'mesi', '1'] },
        { original: 'Titolo che conferisce proprietà parziale di un’azienda e dividendi:', target: 'Azione', bank: ['Azione', 'Obbligazione', 'Deposito'] }
      ],
      hard: [
        { original: 'Nella teoria di Markowitz, cosa rappresenta la frontiera efficiente?', target: 'Massimo rendimento per un dato livello di rischio', bank: ['Massimo', 'rendimento', 'per', 'un', 'dato', 'livello', 'di', 'risco', 'rischio'] },
        { original: 'Strumento derivato che dà il diritto (non l’obbligo) di comprare o vendere:', target: 'Opzione (Call / Put)', bank: ['Opzione', '(Call', '/', 'Put)', 'Future'] },
        { original: 'Quale leva principale alza la banca centrale per frenare l’inflazione?', target: 'Aumento del tasso di riferimento', bank: ['Aumento', 'del', 'tasso', 'di', 'riferimento'] },
        { original: 'Come integra il Valore Attuale Netto (VAN) il valore temporale del denaro?', target: 'Attualizzando i flussi di cassa futuri', bank: ['Attualizzando', 'i', 'flussi', 'di', 'cassa', 'futuri'] },
        { original: 'Indicatore CAPM che misura la sensibilità di un titolo al mercato:', target: 'Coefficiente Beta', bank: ['Coefficiente', 'Beta', 'Alfa', 'Sharpe'] }
      ]
    }
  },
  ko: {
    math: {
      easy: [
        { original: '계산하세요: 24 + 37 = ?', target: '61', bank: ['61', '59', '63', '71', '51'] },
        { original: '곱셈을 계산하세요: 7 × 8 = ?', target: '56', bank: ['56', '54', '64', '48', '58'] },
        { original: 'x를 구하세요: x - 15 = 45', target: '60', bank: ['60', '50', '30', '70', '65'] },
        { original: '한 변의 길이가 6 cm인 정사각형의 둘레는?', target: '24 cm', bank: ['24', 'cm', '36', '12', '18'] },
        { original: '분수 12/16을 기약분수로 약분하세요:', target: '3/4', bank: ['3/4', '2/3', '4/5', '6/8', '1/2'] }
      ],
      medium: [
        { original: '일차방정식을 푸세요:\n3x + 14 = 5x - 8', target: 'x = 11', bank: ['x', '=', '11', '12', '7', '-11'] },
        { original: '직각삼각형의 두 변이 6 cm, 8 cm일 때 빗변의 길이는?', target: '10 cm', bank: ['10', 'cm', '14', '12', '100'] },
        { original: '4000원 상품이 15% 할인되었습니다. 새 가격은?', target: '3400원', bank: ['3400원', '3600원', '600원', '3200원'] },
        { original: '식을 간단히 하세요: (2a + 3b)² - 12ab', target: '4a² + 9b²', bank: ['4a²', '+', '9b²', '-12ab', '4a'] },
        { original: '이차방정식 x² - 7x + 12 = 0의 근을 구하세요:', target: 'x₁ = 3, x₂ = 4', bank: ['x₁', '=', '3,', 'x₂', '4', '-3'] }
      ],
      hard: [
        { original: '올림피아드:\n지수방정식 2^(2x+1) - 9 × 2^x + 4 = 0의 실근:', target: 'x₁ = -1, x₂ = 2', bank: ['x₁', '=', '-1,', 'x₂', '2', '1', '-2'] },
        { original: '미분:\nf(x) = ln(x² + 4x + 5)의 x = 0에서의 미분계수는?', target: "f'(0) = 4/5", bank: ["f'(0)", '=', '4/5', '2/5', '1/5'] },
        { original: '삼각함수:\nsin²(x) - 3sin(x)cos(x) + 2cos²(x) = 0일 때 tan(x):', target: 'tan(x) = 1 또는 2', bank: ['tan(x)', '=', '1', '또는', '2', '0'] },
        { original: '공간기하:\n단위 정육면체에서 꼬인 위치의 직선 AB₁과 BC₁ 사이 거리는?', target: '1/√3', bank: ['1/√3', '√3/2', '√2/2', '1/2'] },
        { original: '확률:\n흰 공 5개와 검은 공 7개 중 3개를 뽑을 때 흰 공이 2개일 확률:', target: '7/22', bank: ['7/22', '5/22', '3/11', '1/2'] }
      ]
    },
    chess: {
      easy: [
        { original: '체스에서 대각선으로만 원하는 칸만큼 이동하는 기물은?', target: '비숍', bank: ['비숍', '룩', '나이트', '퀸', '폰'] },
        { original: 'L자 모양으로 이동하며 다른 기물을 뛰어넘을 수 있는 유일한 기물:', target: '나이트', bank: ['나이트', '룩', '킹', '비숍'] },
        { original: '킹이 두 칸 이동하고 룩이 그 옆으로 건너가는 특수 수:', target: '캐슬링', bank: ['캐슬링', '체크', '체크메이트', '스테일메이트'] },
        { original: '체스에서 퀸의 표준 점수는 몇 점인가요?', target: '9점', bank: ['9점', '5점', '3점', '10점'] },
        { original: '킹이 체크 상태인데 합법적인 방어가 전혀 없는 상황:', target: '체크메이트', bank: ['체크메이트', '스테일메이트', '체크', '무승부'] }
      ],
      medium: [
        { original: '나이트가 상대 킹과 퀸을 동시에 공격하는 양수걸이 전술:', target: '로열 포크', bank: ['로열', '포크', '핀', '스큐어'] },
        { original: '장거리 기물이 상대 킹 앞의 기물을 묶어 움직이지 못하게 하는 전술:', target: '절대 핀', bank: ['절대', '핀', '디플렉션', '디코이'] },
        { original: '백 폰이 8번째 랭크에 도달하면 보통 어떤 기물로 프로모션하나요?', target: '퀸', bank: ['퀸', '나이트', '룩', '비숍'] },
        { original: '룩이 가장 위협적이고 활발해지는 랭크는 몇 번째인가요?', target: '7번째 랭크', bank: ['7번째', '랭크', '8번째', '1번째'] },
        { original: '어떤 합법적 수를 두어도 포지션이 악화되어 패배하는 상태:', target: '추크츠방 (Zugzwang)', bank: ['추크츠방', '(Zugzwang)', '시간 압박', '엔드게임'] }
      ],
      hard: [
        { original: 'h8의 흑 킹이 자기 기물에 갇힌 채 f7 나이트로 메이트당하는 수:', target: '스머더드 메이트 (질식 메이트)', bank: ['스머더드', '메이트', '백랭크 메이트'] },
        { original: '고전적인 "그리스인의 선물" h7 희생을 시작하는 첫 수는?', target: 'Bxh7+', bank: ['Bxh7+', 'Nf3', 'Qh5', 'Bg5'] },
        { original: '앙파상(En Passant) 규칙은 언제 실행할 수 있나요?', target: '바로 다음 수에 즉시', bank: ['바로', '다음', '수에', '즉시', '나중에'] },
        { original: '폰 엔드게임에서 두 킹이 한 칸을 사이에 두고 마주 보는 개념:', target: '오포지션 (Opposition)', bank: ['오포지션', '(Opposition)', '삼각법'] },
        { original: '7번째 랭크에서 룩과 비숍이 번갈아 디스커버드 체크를 거는 전술:', target: '풍차 전술 (Windmill)', bank: ['풍차', '전술', '(Windmill)', '영원 체크'] }
      ]
    },
    music: {
      easy: [
        { original: '온음계(도, 레, 미, 파, 솔, 라, 시)의 기본 음은 몇 개?', target: '7음', bank: ['7음', '8음', '12음', '5음'] },
        { original: '음높이를 반음 올리는 임시표는 무엇인가요?', target: '샵 (Sharp)', bank: ['샵 (Sharp)', '플랫 (Flat)', '내추럴'] },
        { original: '피아노 오른손 높은음 연주에 주로 쓰이는 음자리표는?', target: '높은음자리표', bank: ['높은음자리표', '낮은음자리표', '가온음자리표'] },
        { original: '4분음표보다 두 배 긴 음표는 무엇인가요?', target: '2분음표', bank: ['2분음표', '온음표', '8분음표'] },
        { original: '"여리게 연주하라"는 뜻의 이탈리아어 셈여림표는?', target: 'Piano (p)', bank: ['Piano', '(p)', 'Forte', '(f)'] }
      ],
      medium: [
        { original: '장음계 I음과 III음 사이 온음 2개 거리의 음정은?', target: '장3도', bank: ['장3도', '단3도', '완전4도', '완전5도'] },
        { original: '3도 간격으로 세 음을 쌓아 만든 화음:', target: '3화음 (Triad)', bank: ['3화음', '(Triad)', '7화음', '아르페지오'] },
        { original: '장음계의 제5음 위에 쌓은 화음의 명칭은?', target: '도미넌트 (딸림화음)', bank: ['도미넌트', '(딸림화음)', '토닉', '서브도미넌트'] },
        { original: '자연장음계에서 7번째 음을 반음 내린 선법은?', target: '믹솔리디안 선법', bank: ['믹솔리디안', '선법', '도리안', '리디안'] },
        { original: '"매우 빠르고 생기 있게"를 뜻하는 빠르기말은?', target: 'Presto', bank: ['Presto', 'Andante', 'Adagio', 'Largo'] }
      ],
      hard: [
        { original: '다장조에서 딸림7화음(G7)이 불완전 으뜸화음으로 해결된 구성음은?', target: '근음 3중복 C-C-C-E', bank: ['근음', '3중복', 'C-C-C-E', 'C-E-G'] },
        { original: '딸림7화음(C7)을 근음부터 이루는 음정 조합은?', target: '장3도, 완전5도, 단7도', bank: ['장3도,', '완전5도,', '단7도', '감7도'] },
        { original: '딸림화음으로 해결되는 부이끔7화음(vii°7/V)은?', target: '세컨더리 도미넌트', bank: ['세컨더리', '도미넌트', '나폴리 6화음'] },
        { original: '하나의 주제를 성부 간 엄격한 모방으로 전개하는 다성음악 형식:', target: '푸가 (Fugue)', bank: ['푸가', '(Fugue)', '론도', '소나타'] },
        { original: '나폴리 6화음은 음계의 몇 도 음 위에 만들어지나요?', target: '반음 내린 제2음 (bII)', bank: ['반음', '내린', '제2음', '(bII)'] }
      ]
    },
    art: {
      easy: [
        { original: '전통 회화에서 물감의 삼원색 세 가지는 무엇인가요?', target: '빨강, 파랑, 노랑', bank: ['빨강,', '파랑,', '노랑', '초록'] },
        { original: '파란색과 노란색 물감을 섞으면 어떤 색이 나오나요?', target: '초록색', bank: ['초록색', '보라색', '주황색', '갈색'] },
        { original: '동아시아 전통 먹 서예에 사용하는 핵심 도구는?', target: '붓과 먹', bank: ['붓과', '먹', '연필', '파스텔'] },
        { original: '빛과 그림자 대비로 입체감을 표현하는 회화 기법:', target: '키아로스쿠로 (명암법)', bank: ['키아로스쿠로', '(명암법)', '실루엣', '윤곽선'] },
        { original: '꽃, 과일, 그릇 등 움직이지 않는 사물을 그리는 장르:', target: '정물화', bank: ['정물화', '풍경화', '초상화'] }
      ],
      medium: [
        { original: '원근법에서 평행한 선들이 수평선 위 한 점에 모이는 곳:', target: '소실점', bank: ['소실점', '수평선', '천정'] },
        { original: '이텐의 색상환에서 정반대에 위치한 색(빨강과 초록 등):', target: '보색', bank: ['보색', '유사색', '단색'] },
        { original: '구의 어두운 면에 주변 밝은 표면에서 반사되어 닿는 희미한 빛:', target: '반사광', bank: ['반사광', '하이라이트', '중간톤'] },
        { original: '일본 전통 붓글씨 서예 예술의 이름은?', target: '쇼도 (서도)', bank: ['쇼도', '(서도)', '우키요에', '종이접기'] },
        { original: '삼분할 구도가 근사하는 고전적 수학 조화 비율은?', target: '황금비율', bank: ['황금비율', '피보나치', '대칭'] }
      ],
      hard: [
        { original: '레오나르도 다 빈치의 윤곽선 없이 연기처럼 부드럽게 번지는 기법:', target: '스푸마토 (Sfumato)', bank: ['스푸마토', '(Sfumato)', '임파스토', '프레스코'] },
        { original: '서예와 타이포그래피에서 굵은 획과 가는 획의 대비:', target: '획 굵기 변조', bank: ['획', '굵기', '변조', '커닝'] },
        { original: '고전 아카데미 인체 드로잉에서 성인 입상의 표준 비율은 몇 등신?', target: '7.5~8등신', bank: ['7.5~8등신', '6등신', '10등신'] },
        { original: '공기원근법에 의해 멀리 있는 산의 색감과 대비는 어떻게 변하나요?', target: '푸른빛이 돌고 대비가 낮아짐', bank: ['푸른빛이', '돌고', '대비가', '낮아짐'] },
        { original: '유화 물감이 마르며 갈라지는 것을 막는 기본 칠 원칙은?', target: '팻 오버 린 (Fat over lean)', bank: ['팻', '오버', '린', '(Fat over lean)'] }
      ]
    },
    coding: {
      easy: [
        { original: '참(true)과 거짓(false) 논리값만 저장하는 자료형은?', target: 'Boolean (불리언)', bank: ['Boolean', '(불리언)', 'String', 'Number'] },
        { original: 'JavaScript에서 재할당할 수 없는 블록 스코프 상수를 선언하는 키워드:', target: 'const', bank: ['const', 'let', 'var', 'def'] },
        { original: '0부터 N까지 정해진 횟수만큼 반복할 때 가장 적합한 루프:', target: 'for', bank: ['for', 'while', 'if', 'switch'] },
        { original: 'Roblox, Defold 게임 엔진에 내장되는 가벼운 스크립트 언어:', target: 'Lua', bank: ['Lua', 'Python', 'C++', 'Java'] },
        { original: '웹 페이지의 구조를 정의하는 표준 마크업 언어:', target: 'HTML', bank: ['HTML', 'CSS', 'JSON', 'SQL'] }
      ],
      medium: [
        { original: 'Android에서 build.gradle.kts로 APK/AAB를 빌드하는 도구:', target: 'Gradle', bank: ['Gradle', 'Maven', 'Webpack', 'Vite'] },
        { original: 'Apple Swift에서 Optional 값을 안전하게 언래핑하는 구문:', target: 'if let 또는 guard let', bank: ['if', 'let', '또는', 'guard', '강제 언래핑'] },
        { original: 'Google의 Kotlin 기반 최신 선언형 Android UI 툴킷:', target: 'Jetpack Compose', bank: ['Jetpack', 'Compose', 'Flutter', 'React'] },
        { original: 'Google Play 출시용 서명 암호키를 저장하는 .jks 파일:', target: 'KeyStore (.jks)', bank: ['KeyStore', '(.jks)', 'build.gradle'] },
        { original: '기존 .apk를 대체하는 Google Play 공식 배포 포맷:', target: 'Android App Bundle (.aab)', bank: ['Android', 'App', 'Bundle', '(.aab)', '.apk'] }
      ],
      hard: [
        { original: 'Android NDK에서 Kotlin/Java가 네이티브 C/C++ 함수를 호출하는 인터페이스:', target: 'JNI (Java Native Interface)', bank: ['JNI', '(Java', 'Native', 'Interface)', 'CMake'] },
        { original: 'Swift에서 struct와 class의 메모리 전달 방식 핵심 차이:', target: 'Struct는 값 타입, Class는 참조 타입', bank: ['Struct는', '값 타입,', 'Class는', '참조 타입'] },
        { original: 'Kotlin에서 suspend 키워드로 비차단 비동기를 처리하는 경량 메커니즘:', target: 'Kotlin 코루틴', bank: ['Kotlin', '코루틴', 'RxJava', 'Thread'] },
        { original: 'Linux/macOS 터미널에서 서명된 릴리스 APK를 빌드하는 Gradle 명령:', target: './gradlew assembleRelease', bank: ['./gradlew', 'assembleRelease', 'build'] },
        { original: 'proguard-rules.pro로 미사용 코드를 줄이고 난독화하는 도구:', target: 'R8 / ProGuard', bank: ['R8', '/', 'ProGuard', 'D8'] }
      ]
    },
    astronomy: {
      easy: [
        { original: '태양계에서 태양에 가장 가까운 행성은?', target: '수성', bank: ['수성', '금성', '화성', '지구'] },
        { original: '밤하늘에서 북쪽 방향을 알려주는 길잡이 별은?', target: '북극성', bank: ['북극성', '시리우스', '베가'] },
        { original: '태양계 공식 주요 행성은 총 몇 개인가요?', target: '8개 행성', bank: ['8개', '행성', '9개', '7개'] },
        { original: '우리가 속한 막대나선은하의 이름은?', target: '우리은하 (은하수)', bank: ['우리은하', '(은하수)', '안드로메다', '오리온'] },
        { original: '지구의 유일한 자연 위성은?', target: '달', bank: ['달', '포보스', '타이탄', '유로파'] }
      ],
      medium: [
        { original: '태양 빛이 지구에 도달하는 데 약 몇 분이 걸리나요?', target: '약 8분 20초', bank: ['약', '8분', '20초', '1분'] },
        { original: '가장 뚜렷한 얼음·암석 고리를 가진 행성은?', target: '토성', bank: ['토성', '목성', '천왕성', '해왕성'] },
        { original: '중력이 너무 강해 빛조차 빠져나오지 못하는 시공간 영역:', target: '블랙홀', bank: ['블랙홀', '중성자별', '성운'] },
        { original: '큰개자리에 있는 밤하늘에서 가장 밝은 별은?', target: '시리우스', bank: ['시리우스', '베가', '아크투루스'] },
        { original: '2021년 말 발사된 적외선 우주 망원경은?', target: '제임스 웹 (JWST)', bank: ['제임스', '웹', '(JWST)', '허블'] }
      ],
      hard: [
        { original: '백색왜성이 중력 붕괴를 일으키는 질량 한계(태양 질량의 약 1.44배):', target: '찬드라세카르 한계', bank: ['찬드라세카르', '한계', '슈바르츠실트'] },
        { original: '케플러 제3법칙에서 공전 주기 T의 제곱은 무엇에 비례하나요?', target: '궤도 긴반지름의 세제곱에 비례', bank: ['궤도', '긴반지름의', '세제곱에', '비례'] },
        { original: '먼 은하의 적색편이가 보여주는 우주의 상태는?', target: '우주의 가속 팽창', bank: ['우주의', '가속', '팽창', '수축'] },
        { original: 'H-R도에서 수소를 헬륨으로 핵융합하는 별들이 모인 띠:', target: '주계열', bank: ['주계열', '적색거성', '백색왜성'] },
        { original: '블랙홀의 사건의 지평선 크기를 결정하는 반지름:', target: '슈바르츠실트 반지름', bank: ['슈바르츠실트', '반지름', '찬드라세카르'] }
      ]
    },
    logic: {
      easy: [
        { original: '삼단논법: 모든 금속은 전기를 통한다. 구리는 금속이다. 따라서...', target: '구리는 전기를 통한다', bank: ['구리는', '전기를', '통한다', '통하지 않는다'] },
        { original: 'A가 참이고 B가 거짓일 때 "A AND B"의 결과는?', target: '거짓', bank: ['거짓', '참', '알 수 없음'] },
        { original: '논리적으로 성격이 다른 하나를 고르세요: 사과, 배, 바나나, 당근.', target: '당근', bank: ['당근', '사과', '배', '바나나'] },
        { original: '"모든 학생이 시험에 합격했다"의 부정 명제는?', target: '최소 한 명의 학생이 불합격했다', bank: ['최소', '한', '명의', '학생이', '불합격했다'] },
        { original: '수열을 완성하세요: 3, 6, 12, 24, ...', target: '48', bank: ['48', '36', '30', '52'] }
      ],
      medium: [
        { original: '"비가 오면 길이 젖는다"의 항상 참인 대우 명제는?', target: '길이 마르면 비가 오지 않았다', bank: ['길이', '마르면', '비가', '오지', '않았다'] },
        { original: 'P와 Q의 진리값이 서로 다를 때만 참이 되는 연산:', target: '배타적 논리합 (XOR)', bank: ['배타적', '논리합', '(XOR)', 'AND'] },
        { original: '잘못 붙은 사과·오렌지·혼합 상자 중 최소 몇 개를 꺼내 확인하나요?', target: '혼합 상자에서 과일 1개', bank: ['혼합', '상자에서', '과일', '1개'] },
        { original: '드 모르간의 법칙에 따라 NOT (A AND B)는 무엇과 같나요?', target: 'NOT A OR NOT B', bank: ['NOT', 'A', 'OR', 'B', 'AND'] },
        { original: '개별 관찰 사례로부터 일반 법칙을 이끌어내는 추론:', target: '귀납법', bank: ['귀납법', '연역법', '궤변'] }
      ],
      hard: [
        { original: '조건명제 A → B를 논리적으로 등가 변환하면?', target: 'NOT A OR B', bank: ['NOT', 'A', 'OR', 'B', 'AND'] },
        { original: '괴델의 불완전성 정리에 따르면 무모순 산술 체계에는 무엇이 존재하나요?', target: '참이지만 증명 불가능한 명제', bank: ['참이지만', '증명', '불가능한', '명제'] },
        { original: '자기 자신을 포함하지 않는 모든 집합의 집합(러셀의 역설)은 무엇을 낳나요?', target: '논리적 모순', bank: ['논리적', '모순', '항진명제', '공리'] },
        { original: '(A → B)와 B로부터 A를 추론하는 형식적 오류는?', target: '후건 긍정의 오류', bank: ['후건', '긍정의', '오류', '모더스'] },
        { original: '술어논리에서 "∀x P(x)"의 부정과 동치인 식은?', target: '∃x NOT P(x)', bank: ['∃x', 'NOT', 'P(x)', '∀x'] }
      ]
    },
    physics: {
      easy: [
        { original: '시간당 위치 변화의 빠르기를 나타내는 물리량은?', target: '속도', bank: ['속도', '질량', '부피', '밀도'] },
        { original: '국제단위계(SI)에서 힘의 단위는?', target: '뉴턴 (N)', bank: ['뉴턴', '(N)', '줄', '와트', '파스칼'] },
        { original: '표준 기압에서 순수한 물이 어는 온도는?', target: '0 °C', bank: ['0', '°C', '100', '-10', '32'] },
        { original: '모든 물체를 지구 중심으로 끌어당기는 힘은?', target: '중력', bank: ['중력', '마찰력', '부력', '관성'] },
        { original: '암페어 단위로 전류 세기를 측정하는 계기는?', target: '전류계', bank: ['전류계', '전압계', '저항계'] }
      ],
      medium: [
        { original: '뉴턴 제2법칙(F = m·a)에서 5 kg을 4 m/s²로 가속하는 힘은?', target: '20 N', bank: ['20', 'N', '9', '1.25', '25'] },
        { original: '전압 U, 전류 I, 저항 R을 잇는 옴의 법칙 공식:', target: 'U = I × R', bank: ['U', '=', 'I', '×', 'R', '/'] },
        { original: '유체 속 물체가 밀려난 유체 무게만큼 위쪽 힘을 받는 원리:', target: '아르키메데스 원리', bank: ['아르키메데스', '원리', '파스칼', '훅'] },
        { original: '질량 m이 속도 v로 움직일 때 가지는 에너지:', target: '운동 에너지', bank: ['운동', '에너지', '위치', '열'] },
        { original: '액체나 기체가 데워져 직접 이동하며 열을 전달하는 방식:', target: '대류', bank: ['대류', '전도', '복사'] }
      ],
      hard: [
        { original: '600 K와 300 K 열원 사이에서 작동하는 카르노 기관의 최대 효율:', target: '50% (0.5)', bank: ['50%', '(0.5)', '25%', '75%'] },
        { original: '하이젠베르크 불확정성 원리가 위치와 운동량에 대해 말하는 바:', target: '위치와 운동량을 동시에 정확히 측정 불가', bank: ['위치와', '운동량을', '동시에', '정확히', '측정 불가'] },
        { original: '특수상대성이론에서 빛의 속도에 가까워진 시계는 어떻게 되나요?', target: '시간이 더 느리게 흐른다', bank: ['시간이', '더', '느리게', '흐른다'] },
        { original: '유도 전류가 자신을 만든 자속 변화를 방해하는 방향으로 흐르는 법칙:', target: '렌츠의 법칙', bank: ['렌츠의', '법칙', '쿨롱', '앙페르'] },
        { original: '광전효과에서 방출되는 광전자의 최대 운동 에너지는 무엇에 의존하나요?', target: '입사광의 진동수', bank: ['입사광의', '진동수', '세기'] }
      ]
    },
    finance: {
      easy: [
        { original: '수입을 받자마자 지출 전에 내 몫의 저축부터 먼저 떼는 규칙:', target: '나 자신에게 먼저 지불하기', bank: ['나', '자신에게', '먼저', '지불하기'] },
        { original: '은행 예금에 대해 지급되는 정기 수익 비율:', target: '이자율 (금리)', bank: ['이자율', '(금리)', '인플레이션', '수수료'] },
        { original: '물가가 전반적으로 올라 화폐 구매력이 떨어지는 현상:', target: '인플레이션', bank: ['인플레이션', '디플레이션', '스태그네이션'] },
        { original: '이자를 붙여 갚기로 하고 은행에서 빌리는 돈:', target: '대출 (신용)', bank: ['대출', '(신용)', '예금', '배당'] },
        { original: '일정 기간의 수입과 지출을 체계적으로 세운 계획:', target: '예산', bank: ['예산', '대차대조표', '감사'] }
      ],
      medium: [
        { original: '원금뿐 아니라 누적 이자에도 이자가 붙는 계산 방식:', target: '복리', bank: ['복리', '단리', '할인'] },
        { original: '위험을 줄이기 위해 주식·채권·부동산에 자금을 나누어 투자하는 전략:', target: '포트폴리오 분산투자', bank: ['포트폴리오', '분산투자', '헤징'] },
        { original: '만기까지 정해진 쿠폰 이자를 지급하는 채무 증권:', target: '채권', bank: ['채권', '주식', '옵션'] },
        { original: '유동성 비상 자금은 최소 몇 개월 치 생활비를 준비해야 하나요?', target: '3~6개월 치', bank: ['3~6개월', '치', '1개월', '12개월'] },
        { original: '기업의 소유 지분과 배당 권리를 나타내는 증권:', target: '주식', bank: ['주식', '채권', '예금'] }
      ],
      hard: [
        { original: '마코위츠 현대 포트폴리오 이론에서 "효율적 투자선"의 의미:', target: '주어진 위험 수준에서 최대 기대수익', bank: ['주어진', '위험', '수준에서', '최대', '기대수익'] },
        { original: '정해진 가격에 매수·매도할 권리(의무 아님)를 주는 파생상품:', target: '옵션 (Call / Put)', bank: ['옵션', '(Call', '/', 'Put)', '선물'] },
        { original: '중앙은행이 인플레이션을 잡기 위해 주로 올리는 핵심 정책 수단:', target: '기준금리 인상', bank: ['기준금리', '인상', '인하'] },
        { original: '순현재가치(NPV)는 화폐의 시간 가치를 어떻게 반영하나요?', target: '미래 현금흐름을 현재가치로 할인', bank: ['미래', '현금흐름을', '현재가치로', '할인'] },
        { original: 'CAPM에서 시장 전체 움직임에 대한 주식의 민감도 계수:', target: '베타 계수 (Beta)', bank: ['베타', '계수', '(Beta)', '알파'] }
      ]
    }
  }
};
