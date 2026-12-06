import { DifficultyCurriculum } from './cisAndBetaCurriculumData';

// Authentic French & Spanish curricula for Non-Language & Beta Non-Language courses
export const NON_LANG_I18N_FR_ES: Record<string, Record<string, DifficultyCurriculum>> = {
  fr: {
    math: {
      easy: [
        { original: 'Calculez : 24 + 37 = ?', target: '61', bank: ['61', '59', '63', '71', '51'] },
        { original: 'Calculez le produit : 7 × 8 = ?', target: '56', bank: ['56', '54', '64', '48', '58'] },
        { original: 'Trouvez x : x - 15 = 45. Que vaut x ?', target: '60', bank: ['60', '50', '30', '70', '65'] },
        { original: 'Quel est le périmètre d’un carré de côté 6 cm ?', target: '24 cm', bank: ['24', 'cm', '36', '12', '18'] },
        { original: 'Simplifiez la fraction 12/16 au maximum :', target: '3/4', bank: ['3/4', '2/3', '4/5', '6/8', '1/2'] }
      ],
      medium: [
        { original: 'Résolvez l’équation linéaire :\n3x + 14 = 5x - 8\nTrouvez x :', target: 'x = 11', bank: ['x', '=', '11', '12', '7', '-11'] },
        { original: 'Dans un triangle rectangle, les cathètes mesurent 6 cm et 8 cm.\nCalculez l’hypoténuse :', target: '10 cm', bank: ['10', 'cm', '14', '12', '100'] },
        { original: 'Un article à 4000 € bénéficie d’une remise de 15%.\nQuel est le nouveau prix ?', target: '3400 €', bank: ['3400', '€', '3600', '600', '3200'] },
        { original: 'Simplifiez l’expression algébrique :\n(2a + 3b)² - 12ab', target: '4a² + 9b²', bank: ['4a²', '+', '9b²', '-12ab', '4a', '9b'] },
        { original: 'Résolvez l’équation du second degré : x² - 7x + 12 = 0.', target: 'x₁ = 3, x₂ = 4', bank: ['x₁', '=', '3,', 'x₂', '4', '-3', '-4'] }
      ],
      hard: [
        { original: 'Olympiade :\nRésolvez l’équation exponentielle : 2^(2x+1) - 9 × 2^x + 4 = 0.\nTrouvez toutes les racines réelles :', target: 'x₁ = -1, x₂ = 2', bank: ['x₁', '=', '-1,', 'x₂', '2', '1', '-2', '0'] },
        { original: 'Analyse :\nCalculez la dérivée de f(x) = ln(x² + 4x + 5) en x = 0 :', target: "f'(0) = 4/5", bank: ["f'(0)", '=', '4/5', '2/5', '1/5', '4'] },
        { original: 'Trigonométrie :\nRésolvez : sin²(x) - 3sin(x)cos(x) + 2cos²(x) = 0.\nQuelles sont les valeurs de tan(x) ?', target: 'tan(x) = 1 ou tan(x) = 2', bank: ['tan(x)', '=', '1', 'ou', '2', '0', '-1'] },
        { original: 'Géométrie 3D :\nDans un cube unité ABCDA₁B₁C₁D₁, calculez la distance entre AB₁ et BC₁ :', target: '1/√3', bank: ['1/√3', '√3/2', '√2/2', '1/2', '1'] },
        { original: 'Probabilités :\nUne urne contient 5 boules blanches et 7 noires. On en tire 3.\nProbabilité d’avoir exactement 2 blanches :', target: '7/22', bank: ['7/22', '5/22', '3/11', '1/2', '7/44'] }
      ]
    },
    chess: {
      easy: [
        { original: 'Quelle pièce d’échecs se déplace et capture uniquement en diagonale ?', target: 'Fou', bank: ['Fou', 'Tour', 'Cavalier', 'Dame', 'Pion'] },
        { original: 'Quelle pièce se déplace en L et peut sauter par-dessus les autres ?', target: 'Cavalier', bank: ['Cavalier', 'Tour', 'Roi', 'Fou', 'Dame'] },
        { original: 'Comment appelle-t-on le coup où le roi bouge de deux cases et la tour le rejoint ?', target: 'Roque', bank: ['Roque', 'Échec', 'Échec et mat', 'Pat', 'Prise'] },
        { original: 'Combien de points vaut habituellement la Dame aux échecs ?', target: '9 points', bank: ['9', 'points', '5', '3', '10'] },
        { original: 'Quelle est la situation où le roi est attaqué sans aucune parade légale ?', target: 'Échec et mat', bank: ['Échec', 'et', 'mat', 'Pat', 'Nulle'] }
      ],
      medium: [
        { original: 'Un cavalier attaque simultanément le roi et la dame adverses.\nComment appelle-t-on cette double attaque ?', target: 'Fourchette royale', bank: ['Fourchette', 'royale', 'clouage', 'enfilade', 'découverte'] },
        { original: 'Une pièce à longue portée bloque une pièce adverse devant son roi.\nQuelle est cette tactique ?', target: 'Clouage absolu', bank: ['Clouage', 'absolu', 'déviation', 'attraction', 'mat'] },
        { original: 'Un pion blanc atteint la 8e rangée.\nEn quelle pièce le promeut-on généralement ?', target: 'En Dame', bank: ['En', 'Dame', 'Cavalier', 'Tour', 'Fou'] },
        { original: 'Sur quelle rangée les tours blanches sont-elles les plus redoutables ?', target: 'Sur la 7e rangée', bank: ['Sur', 'la', '7e', 'rangée', '8e', '1re'] },
        { original: 'Position où tout coup légal affaiblit la position du joueur au trait :', target: 'Zugzwang', bank: ['Zugzwang', 'Zeitnot', 'Finale', 'Ouverture', 'Milieu'] }
      ],
      hard: [
        { original: 'Tactique de grand maître :\nLe roi noir en h8 est bloqué par ses propres pièces et le cavalier mate en f7.\nQuel est ce mat ?', target: 'Mat étouffé', bank: ['Mat', 'étouffé', 'du couloir', 'des épaulettes', 'de Légal'] },
        { original: 'Sacrifice classique du "Cadeau grec" sur h7 suivi de Cg5+.\nQuel coup lance l’attaque ?', target: 'Fou prend h7 échec (Fxh7+)', bank: ['Fou', 'prend', 'h7', 'échec', '(Fxh7+)', 'Cf3'] },
        { original: 'Règle de la prise en passant :\nQuand un pion peut-il capturer en passant ?', target: 'Immédiatement au coup suivant', bank: ['Immédiatement', 'au', 'coup', 'suivant', 'plus', 'tard'] },
        { original: 'Finale de pions :\nLes deux rois se font face séparés par une seule case.\nQuel est ce concept ?', target: 'Opposition des rois', bank: ['Opposition', 'des', 'rois', 'triangulation', 'règle', 'du carré'] },
        { original: 'Échecs à la découverte alternés entre une tour et un fou sur la 7e rangée :', target: 'Tactique du moulinet', bank: ['Tactique', 'du', 'moulinet', 'fourchette', 'perpétuel'] }
      ]
    },
    music: {
      easy: [
        { original: 'Combien de notes naturelles compte une gamme diatonique (Do, Ré, Mi, Fa, Sol, La, Si) ?', target: '7 notes', bank: ['7', 'notes', '8', '12', '5'] },
        { original: 'Quel symbole musical hausse la hauteur d’une note d’un demi-ton ?', target: 'Dièse', bank: ['Dièse', 'Bémol', 'Bécarre', 'Point', 'Clé'] },
        { original: 'Quelle clé est utilisée pour les notes aiguës jouées par la main droite au piano ?', target: 'Clé de sol', bank: ['Clé', 'de', 'sol', 'fa', 'ut'] },
        { original: 'Quelle figure de note dure deux fois plus longtemps qu’une noire ?', target: 'Blanche', bank: ['Blanche', 'Ronde', 'Croche', 'Double-croche'] },
        { original: 'Quelle indication dynamique italienne demande de jouer doucement ?', target: 'Piano (p)', bank: ['Piano', '(p)', 'Forte', '(f)', 'Crescendo'] }
      ],
      medium: [
        { original: 'L’intervalle entre les degrés I et III en majeur couvre 2 tons.\nNommez cet intervalle :', target: 'Tierce majeure', bank: ['Tierce', 'majeure', 'mineure', 'Quarte', 'Quinte'] },
        { original: 'Un accord de trois sons superposés en tierces s’appelle :', target: 'Accord parfait (triade)', bank: ['Accord', 'parfait', '(triade)', 'septième', 'arpège'] },
        { original: 'Comment appelle-t-on l’accord construit sur le 5e degré d’une gamme majeure ?', target: 'Dominante', bank: ['Dominante', 'Tonique', 'Sous-dominante', 'Sensible'] },
        { original: 'Quel mode correspond à une gamme majeure avec un 7e degré abaissé ?', target: 'Mode mixolydien', bank: ['Mode', 'mixolydien', 'dorien', 'lydien', 'phrygien'] },
        { original: 'Quelle indication de tempo signifie « très rapide et vif » ?', target: 'Presto', bank: ['Presto', 'Andante', 'Adagio', 'Largo', 'Moderato'] }
      ],
      hard: [
        { original: 'Harmonie :\nRésolvez l’accord de septième de dominante (Sol7) sur une tonique incomplète en Do majeur :', target: 'Do-Do-Do-Mi avec fondamentale triplée', bank: ['Do-Do-Do-Mi', 'avec', 'fondamentale', 'triplée', 'Do-Mi-Sol', 'Fa-La-Do'] },
        { original: 'Accords de septième :\nQuels intervalles forment un accord de septième de dominante (C7) ?', target: 'Tierce majeure, quinte juste, septième mineure', bank: ['Tierce', 'majeure,', 'quinte', 'juste,', 'septième', 'mineure'] },
        { original: 'Harmonie classique :\nQuel accord joue le rôle de sensible diminuée vers la dominante (vii°7/V) ?', target: 'Dominante secondaire', bank: ['Dominante', 'secondaire', 'Sixte', 'napolitaine', 'altérée'] },
        { original: 'Contrepoint :\nQuelle forme polyphonique développe un thème par entrées imitatives strictes ?', target: 'Fugue', bank: ['Fugue', 'Rondo', 'Sonate', 'Invention', 'Canon'] },
        { original: 'Harmonie napolitaine :\nSur quel degré se construit l’accord de sixte napolitaine ?', target: 'Sur le deuxième degré abaissé (bII)', bank: ['Sur', 'le', 'deuxième', 'degré', 'abaissé', '(bII)', 'quatrième'] }
      ]
    },
    art: {
      easy: [
        { original: 'Citez les trois couleurs primaires traditionnelles en peinture :', target: 'Rouge, bleu, jaune', bank: ['Rouge,', 'bleu,', 'jaune', 'Vert', 'Noir', 'Blanc'] },
        { original: 'Quelle couleur obtient-on en mélangeant du bleu et du jaune ?', target: 'Vert', bank: ['Vert', 'Violet', 'Orange', 'Marron'] },
        { original: 'Quels outils servent traditionnellement à la calligraphie à l’encre ?', target: 'Pinceau et encre', bank: ['Pinceau', 'et', 'encre', 'Crayon', 'Pastel'] },
        { original: 'Comment appelle-t-on le jeu d’ombres et de lumières créant le volume ?', target: 'Clair-obscur', bank: ['Clair-obscur', 'Silhouette', 'Contour', 'Aplat'] },
        { original: 'Genre pictural représentant des fleurs, fruits et objets immobiles :', target: 'Nature morte', bank: ['Nature', 'morte', 'Paysage', 'Portrait', 'Marine'] }
      ],
      medium: [
        { original: 'Perspective :\nLe point sur l’horizon où convergent les lignes parallèles fuyantes est le :', target: 'Point de fuite', bank: ['Point', 'de', 'fuite', 'ligne', 'zénith'] },
        { original: 'Cercle chromatique d’Itten :\nDeux couleurs opposées (rouge et vert) sont appelées :', target: 'Couleurs complémentaires', bank: ['Couleurs', 'complémentaires', 'analogues', 'monochromes'] },
        { original: 'Modelé d’une sphère :\nLa lueur dans l’ombre renvoyée par une surface voisine s’appelle :', target: 'Reflet lumineux', bank: ['Reflet', 'lumineux', 'Éclat', 'Demi-teinte', 'Ombre'] },
        { original: 'Calligraphie japonaise :\nNommez l’art traditionnel japonais du pinceau et de l’encre :', target: 'Shodo', bank: ['Shodo', 'Ukiyo-e', 'Origami', 'Ikebana'] },
        { original: 'Composition :\nLa règle des tiers approche quelle proportion mathématique classique ?', target: 'Nombre d’or', bank: ['Nombre', 'd’or', 'Fibonacci', 'Symétrie'] }
      ],
      hard: [
        { original: 'Renaissance :\nTechnique de Léonard de Vinci aux transitions douces et sans contours durs :', target: 'Sfumato', bank: ['Sfumato', 'Impasto', 'Grisaille', 'Glacis', 'Fresque'] },
        { original: 'Calligraphie :\nContraste entre pleins épais et déliés fins dans un tracé typographique :', target: 'Modulation du trait', bank: ['Modulation', 'du', 'trait', 'Crénage', 'Interlignage'] },
        { original: 'Anatomie artistique :\nCombien de hauteurs de tête mesure la silhouette humaine académique ?', target: '7,5 à 8 têtes', bank: ['7,5', 'à', '8', 'têtes', '6', '10'] },
        { original: 'Perspective atmosphérique :\nComment évoluent la teinte et le contraste des montagnes lointaines ?', target: 'Teinte plus bleutée et contraste atténué', bank: ['Teinte', 'plus', 'bleutée', 'et', 'contraste', 'atténué', 'vif'] },
        { original: 'Peinture à l’huile :\nQuelle règle de superposition évite le craquellement des couches ?', target: 'Gras sur maigre', bank: ['Gras', 'sur', 'maigre', 'sec', 'humide'] }
      ]
    },
    coding: {
      easy: [
        { original: 'Quel type de données stocke uniquement vrai ou faux ?', target: 'Booléen (Boolean)', bank: ['Booléen', '(Boolean)', 'String', 'Number', 'Array'] },
        { original: 'Quel mot-clé JavaScript déclare une constante de bloc non réassignable ?', target: 'const', bank: ['const', 'let', 'var', 'def', 'val'] },
        { original: 'Quelle boucle convient le mieux pour répéter une action de 0 à N ?', target: 'for', bank: ['for', 'while', 'if', 'switch', 'break'] },
        { original: 'Quel langage de script léger est intégré dans Roblox et Defold ?', target: 'Lua', bank: ['Lua', 'Python', 'C++', 'Java', 'PHP'] },
        { original: 'Quel format de balisage structure les pages web ?', target: 'HTML', bank: ['HTML', 'CSS', 'JSON', 'SQL', 'YAML'] }
      ],
      medium: [
        { original: 'Développement Android :\nQuel outil d’automatisation utilise build.gradle.kts pour générer l’APK/AAB ?', target: 'Gradle', bank: ['Gradle', 'Maven', 'Webpack', 'Vite', 'Cargo'] },
        { original: 'Swift d’Apple :\nQuelles syntaxes déballent un Optional sans provoquer de plantage ?', target: 'if let ou guard let', bank: ['if', 'let', 'ou', 'guard', 'force-unwrap'] },
        { original: 'Boîte à outils UI déclarative moderne de Google pour Android en Kotlin :', target: 'Jetpack Compose', bank: ['Jetpack', 'Compose', 'Flutter', 'React', 'UIKit'] },
        { original: 'Signature Android :\nQuel fichier .jks contient les clés cryptographiques pour Google Play ?', target: 'KeyStore (.jks)', bank: ['KeyStore', '(.jks)', 'build.gradle', 'AndroidManifest'] },
        { original: 'Format de publication Google Play remplaçant l’APK monolithique :', target: 'Android App Bundle (.aab)', bank: ['Android', 'App', 'Bundle', '(.aab)', '.apk'] }
      ],
      hard: [
        { original: 'Android NDK :\nQuelle interface permet à Kotlin/Java d’appeler des fonctions natives C/C++ ?', target: 'JNI (Java Native Interface)', bank: ['JNI', '(Java', 'Native', 'Interface)', 'CMake'] },
        { original: 'Mémoire Swift :\nDifférence fondamentale entre struct et class lors de la copie :', target: 'Struct est type valeur, Class est type référence', bank: ['Struct', 'est', 'type', 'valeur,', 'Class', 'référence'] },
        { original: 'Concurrence Kotlin :\nQuel mécanisme asynchrone léger repose sur le mot-clé suspend ?', target: 'Coroutines Kotlin', bank: ['Coroutines', 'Kotlin', 'RxJava', 'Thread', 'Future'] },
        { original: 'Ligne de commande :\nQuelle commande Gradle compile un APK release signé sous Linux/macOS ?', target: './gradlew assembleRelease', bank: ['./gradlew', 'assembleRelease', 'build', 'assembleDebug'] },
        { original: 'Optimisation Android :\nQuel outil supprime le code mort et obfusque le bytecode via proguard-rules.pro ?', target: 'R8 / ProGuard', bank: ['R8', '/', 'ProGuard', 'D8', 'Lint'] }
      ]
    },
    astronomy: {
      easy: [
        { original: 'Quelle planète est la plus proche du Soleil dans le Système solaire ?', target: 'Mercure', bank: ['Mercure', 'Vénus', 'Mars', 'Terre'] },
        { original: 'Quelle étoile marque le pôle Nord céleste et aide à s’orienter ?', target: 'Étoile Polaire', bank: ['Étoile', 'Polaire', 'Sirius', 'Véga', 'Bételgeuse'] },
        { original: 'Combien de grandes planètes composent officiellement le Système solaire ?', target: '8 planètes', bank: ['8', 'planètes', '9', '7', '10'] },
        { original: 'Quel est le nom de notre galaxie spirale barrée ?', target: 'Voie lactée', bank: ['Voie', 'lactée', 'Andromède', 'Orion'] },
        { original: 'Quel astre est le satellite naturel unique de la Terre ?', target: 'La Lune', bank: ['La', 'Lune', 'Phobos', 'Titan', 'Europe'] }
      ],
      medium: [
        { original: 'Combien de minutes met environ la lumière du Soleil pour atteindre la Terre ?', target: '8 minutes 20 secondes', bank: ['8', 'minutes', '20', 'secondes', '1', '60'] },
        { original: 'Quelle planète possède le système d’anneaux de glace et de roches le plus visible ?', target: 'Saturne', bank: ['Saturne', 'Jupiter', 'Uranus', 'Neptune'] },
        { original: 'Région dont la gravité empêche même la lumière de s’échapper :', target: 'Trou noir', bank: ['Trou', 'noir', 'Étoile', 'à neutrons', 'Nébuleuse'] },
        { original: 'Quelle étoile brillante du Grand Chien est la plus lumineuse du ciel nocturne ?', target: 'Sirius', bank: ['Sirius', 'Véga', 'Arcturus', 'Aldébaran'] },
        { original: 'Quel télescope spatial lancé fin 2021 observe l’univers en infrarouge ?', target: 'James Webb (JWST)', bank: ['James', 'Webb', '(JWST)', 'Hubble', 'Kepler'] }
      ],
      hard: [
        { original: 'Astrophysique :\nQuelle masse limite (~1,44 masse solaire) marque l’effondrement d’une naine blanche ?', target: 'Limite de Chandrasekhar', bank: ['Limite', 'de', 'Chandrasekhar', 'Rayon', 'Schwarzschild'] },
        { original: 'Troisième loi de Kepler :\nQuel rapport entre période T et demi-grand axe a reste constant ?', target: 'Le carré de la période est proportionnel au cube du demi-grand axe', bank: ['Le', 'carré', 'de', 'la', 'période', 'est', 'proportionnel', 'au', 'cube', 'du', 'demi-grand', 'axe'] },
        { original: 'Cosmologie :\nQue révèle le décalage vers le rouge (redshift) des galaxies lointaines ?', target: 'L’expansion accélérée de l’Univers', bank: ['L’expansion', 'accélérée', 'de', 'l’Univers', 'contraction'] },
        { original: 'Diagramme HR :\nSur quelle bande se situent les étoiles fusionnant l’hydrogène en hélium ?', target: 'La séquence principale', bank: ['La', 'séquence', 'principale', 'Géantes', 'rouges', 'Naines'] },
        { original: 'Relativité générale :\nComment appelle-t-on le rayon sphérique définissant l’horizon d’un trou noir ?', target: 'Rayon de Schwarzschild', bank: ['Rayon', 'de', 'Schwarzschild', 'Chandrasekhar', 'Eddington'] }
      ]
    },
    logic: {
      easy: [
        { original: 'Complétez le syllogisme : Tous les métaux conduisent l’électricité. Le cuivre est un métal. Donc...', target: 'Le cuivre conduit l’électricité', bank: ['Le', 'cuivre', 'conduit', 'l’électricité', 'pas'] },
        { original: 'Quelle valeur logique donne « A ET B » si A est vrai et B est faux ?', target: 'Faux', bank: ['Faux', 'Vrai', 'Inconnu', 'Nul'] },
        { original: 'Trouvez l’intrus logique : Pomme, Poire, Banane, Carotte.', target: 'Carotte', bank: ['Carotte', 'Pomme', 'Poire', 'Banane'] },
        { original: 'L’inverse de l’affirmation « Tous les étudiants ont réussi l’examen » est :', target: 'Au moins un étudiant a échoué', bank: ['Au', 'moins', 'un', 'étudiant', 'a', 'échoué', 'aucun'] },
        { original: 'Complétez la suite : 3, 6, 12, 24, ...', target: '48', bank: ['48', '36', '30', '52'] }
      ],
      medium: [
        { original: 'De « Si il pleut, la route est mouillée », quelle implication reste toujours vraie ?', target: 'Si la route est sèche, il ne pleut pas', bank: ['Si', 'la', 'route', 'est', 'sèche,', 'il', 'ne', 'pleut', 'pas'] },
        { original: 'Quelle table de vérité est vraie uniquement lorsque P et Q diffèrent ?', target: 'Ou exclusif (XOR)', bank: ['Ou', 'exclusif', '(XOR)', 'AND', 'NOR'] },
        { original: 'Trois boîtes mal étiquetées contiennent pommes, oranges ou mélange.\nCombien de fruits piocher au minimum ?', target: 'Un fruit dans la boîte Mélange', bank: ['Un', 'fruit', 'dans', 'la', 'boîte', 'Mélange', 'Trois'] },
        { original: 'Selon les lois de De Morgan, la négation de (A ET B) équivaut à :', target: 'NON A ou NON B', bank: ['NON', 'A', 'ou', 'B', 'et'] },
        { original: 'Raisonnement passant de cas particuliers observés à une règle générale :', target: 'Induction', bank: ['Induction', 'Déduction', 'Sophisme', 'Tautologie'] }
      ],
      hard: [
        { original: 'Logique formelle :\nPar quoi remplace-t-on A → B pour simplifier en forme normale conjonctive ?', target: 'NON A ou B', bank: ['NON', 'A', 'ou', 'B', 'et', 'C'] },
        { original: 'Théorème d’incomplétude de Gödel :\nDans tout système arithmétique cohérent assez puissant, il existe :', target: 'Des énoncés vrais mais indémontrables', bank: ['Des', 'énoncés', 'vrais', 'mais', 'indémontrables', 'faux'] },
        { original: 'Paradoxe de Russell :\nL’ensemble de tous les ensembles ne s’appartenant pas eux-mêmes mène à :', target: 'Une contradiction logique', bank: ['Une', 'contradiction', 'logique', 'tautologie', 'axiome'] },
        { original: 'Sophisme formel :\nDéduire A à partir de (A → B) et B commet l’erreur d’ :', target: 'Affirmation du conséquent', bank: ['Affirmation', 'du', 'conséquent', 'Négation', 'Modus', 'ponens'] },
        { original: 'Calcul des prédicats :\nLa négation de « ∀x P(x) » (Pour tout x, P(x)) est équivalente à :', target: '∃x NON P(x)', bank: ['∃x', 'NON', 'P(x)', '∀x', 'Vrai'] }
      ]
    },
    physics: {
      easy: [
        { original: 'Quelle grandeur physique mesure la rapidité d’un corps dans le temps ?', target: 'Vitesse', bank: ['Vitesse', 'Masse', 'Volume', 'Densité'] },
        { original: 'Quelle est l’unité de mesure de la force dans le Système international (SI) ?', target: 'Newton (N)', bank: ['Newton', '(N)', 'Joule', 'Watt', 'Pascal'] },
        { original: 'À quelle température l’eau pure gèle-t-elle sous pression normale ?', target: '0 °C', bank: ['0', '°C', '100', '-10', '32'] },
        { original: 'Quelle force attire tous les corps massifs vers le centre de la Terre ?', target: 'Gravité', bank: ['Gravité', 'Frottement', 'Poussée', 'Inertie'] },
        { original: 'Quel appareil mesure l’intensité du courant électrique en ampères ?', target: 'Ampèremètre', bank: ['Ampèremètre', 'Voltmètre', 'Ohmmètre', 'Baromètre'] }
      ],
      medium: [
        { original: 'Selon la deuxième loi de Newton (F = m·a), quelle force accélère 5 kg à 4 m/s² ?', target: '20 N', bank: ['20', 'N', '9', '1,25', '25'] },
        { original: 'Formule reliant la tension U, le courant I et la résistance R selon la loi d’Ohm :', target: 'U = I × R', bank: ['U', '=', 'I', '×', 'R', '/'] },
        { original: 'Un corps plongé dans un fluide subit une poussée verticale égale au poids déplacé :', target: 'Poussée d’Archimède', bank: ['Poussée', 'd’Archimède', 'Loi', 'de', 'Pascal', 'Hooke'] },
        { original: 'Énergie possédée par un objet de masse m se déplaçant à vitesse v :', target: 'Énergie cinétique', bank: ['Énergie', 'cinétique', 'potentielle', 'thermique'] },
        { original: 'Transfert thermique par déplacement de matière chaude dans un liquide ou gaz :', target: 'Convection', bank: ['Convection', 'Conduction', 'Rayonnement', 'Réfraction'] }
      ],
      hard: [
        { original: 'Thermodynamique :\nRendement maximal d’un moteur de Carnot entre 600 K et 300 K :', target: '50 % (0,5)', bank: ['50', '%', '(0,5)', '25', '75', '100'] },
        { original: 'Mécanique quantique :\nRelation d’incertitude de Heisenberg entre position et quantité de mouvement :', target: 'Impossible de mesurer exactement position et impulsion ensemble', bank: ['Impossible', 'de', 'mesurer', 'exactement', 'position', 'et', 'impulsion', 'ensemble'] },
        { original: 'Relativité restreinte :\nQue se passe-t-il pour une horloge approchant la vitesse de la lumière ?', target: 'Le temps s’écoule plus lentement', bank: ['Le', 'temps', 's’écoule', 'plus', 'lentement', 'vite'] },
        { original: 'Électromagnétisme :\nQuel principe stipule que le courant induit s’oppose à la cause qui le produit ?', target: 'Loi de Lenz', bank: ['Loi', 'de', 'Lenz', 'Coulomb', 'Ampère', 'Gauss'] },
        { original: 'Effet photoélectrique :\nDe quoi dépend l’énergie cinétique maximale des électrons éjectés ?', target: 'De la fréquence du rayonnement incident', bank: ['De', 'la', 'fréquence', 'du', 'rayonnement', 'incident', 'intensité'] }
      ]
    },
    finance: {
      easy: [
        { original: 'Quelle règle budgétaire recommande de mettre de côté dès réception du salaire ?', target: 'Se payer en premier', bank: ['Se', 'payer', 'en', 'premier', 'Dépenser', 'tout'] },
        { original: 'Comment appelle-t-on le rendement versé sur un livret d’épargne ?', target: 'Taux d’intérêt', bank: ['Taux', 'd’intérêt', 'Inflation', 'Frais', 'Amende'] },
        { original: 'Hausse généralisée des prix réduisant le pouvoir d’achat de la monnaie :', target: 'Inflation', bank: ['Inflation', 'Déflation', 'Stagnation', 'Dévaluation'] },
        { original: 'Somme prêtée par une banque contre remboursement avec intérêts :', target: 'Crédit (prêt)', bank: ['Crédit', '(prêt)', 'Dépôt', 'Dividende', 'Action'] },
        { original: 'Plan détaillé prévoyant les revenus et les dépenses d’une période :', target: 'Budget', bank: ['Budget', 'Bilan', 'Audit', 'Rapport'] }
      ],
      medium: [
        { original: 'Intérêts calculés à la fois sur le capital initial et sur les intérêts accumulés :', target: 'Intérêts composés', bank: ['Intérêts', 'composés', 'simples', 'Escompte'] },
        { original: 'Répartition d’un capital entre actions, obligations et immobilier pour limiter le risque :', target: 'Diversification du portefeuille', bank: ['Diversification', 'du', 'portefeuille', 'Couverture', 'Spéculation'] },
        { original: 'Titre de dette versant des coupons fixes jusqu’à l’échéance :', target: 'Obligation', bank: ['Obligation', 'Action', 'Option', 'Billet'] },
        { original: 'Combien de mois de dépenses courantes doit couvrir un fonds d’urgence ?', target: '3 à 6 mois', bank: ['3', 'à', '6', 'mois', '1', '12'] },
        { original: 'Titre de propriété donnant droit à une part des bénéfices d’une entreprise :', target: 'Action', bank: ['Action', 'Obligation', 'Livret', 'Chèque'] }
      ],
      hard: [
        { original: 'Théorie de Markowitz :\nQue représente la frontière efficiente d’un portefeuille ?', target: 'Rendement maximal pour un risque donné', bank: ['Rendement', 'maximal', 'pour', 'un', 'risque', 'donné', 'minimal'] },
        { original: 'Produit dérivé donnant le droit (sans obligation) d’acheter ou vendre à un prix fixé :', target: 'Option (Call / Put)', bank: ['Option', '(Call', '/', 'Put)', 'Future', 'Swap'] },
        { original: 'Quel levier principal relève la banque centrale pour freiner l’inflation ?', target: 'Hausse du taux directeur', bank: ['Hausse', 'du', 'taux', 'directeur', 'Baisse', 'Émission'] },
        { original: 'Comment la Valeur Actuelle Nette (VAN) intègre-t-elle la valeur temps de l’argent ?', target: 'Actualisation des flux futurs', bank: ['Actualisation', 'des', 'flux', 'futurs', 'Addition'] },
        { original: 'Coefficient CAPM mesurant la sensibilité d’un actif aux mouvements du marché :', target: 'Coefficient Bêta', bank: ['Coefficient', 'Bêta', 'Alpha', 'Sharpe', 'Volatilité'] }
      ]
    }
  },
  es: {
    math: {
      easy: [
        { original: 'Resuelve: 24 + 37 = ?', target: '61', bank: ['61', '59', '63', '71', '51'] },
        { original: 'Calcula el producto: 7 × 8 = ?', target: '56', bank: ['56', '54', '64', '48', '58'] },
        { original: 'Halla x: x - 15 = 45. ¿Cuánto vale x?', target: '60', bank: ['60', '50', '30', '70', '65'] },
        { original: '¿Cuál es el perímetro de un cuadrado de lado 6 cm?', target: '24 cm', bank: ['24', 'cm', '36', '12', '18'] },
        { original: 'Simplifica la fracción 12/16 al máximo:', target: '3/4', bank: ['3/4', '2/3', '4/5', '6/8', '1/2'] }
      ],
      medium: [
        { original: 'Resuelve la ecuación lineal:\n3x + 14 = 5x - 8\nHalla x:', target: 'x = 11', bank: ['x', '=', '11', '12', '7', '-11'] },
        { original: 'En un triángulo rectángulo, los catetos miden 6 cm y 8 cm.\nCalcula la hipotenusa:', target: '10 cm', bank: ['10', 'cm', '14', '12', '100'] },
        { original: 'Un producto de $4000 tiene un descuento del 15%.\n¿Cuál es el precio final?', target: '$3400', bank: ['$3400', '$3600', '$600', '$3200', '$3500'] },
        { original: 'Simplifica la expresión algebraica:\n(2a + 3b)² - 12ab', target: '4a² + 9b²', bank: ['4a²', '+', '9b²', '-12ab', '4a', '9b'] },
        { original: 'Resuelve la ecuación cuadrática: x² - 7x + 12 = 0.', target: 'x₁ = 3, x₂ = 4', bank: ['x₁', '=', '3,', 'x₂', '4', '-3', '-4'] }
      ],
      hard: [
        { original: 'Olimpiada:\nResuelve la ecuación exponencial: 2^(2x+1) - 9 × 2^x + 4 = 0.\nHalla todas las raíces reales:', target: 'x₁ = -1, x₂ = 2', bank: ['x₁', '=', '-1,', 'x₂', '2', '1', '-2', '0'] },
        { original: 'Cálculo:\nHalla la derivada de f(x) = ln(x² + 4x + 5) en x = 0:', target: "f'(0) = 4/5", bank: ["f'(0)", '=', '4/5', '2/5', '1/5', '4'] },
        { original: 'Trigonometría:\nResuelve: sin²(x) - 3sin(x)cos(x) + 2cos²(x) = 0.\n¿Qué valores toma tan(x)?', target: 'tan(x) = 1 o tan(x) = 2', bank: ['tan(x)', '=', '1', 'o', '2', '0', '-1'] },
        { original: 'Geometría 3D:\nEn un cubo unitario ABCDA₁B₁C₁D₁, calcula la distancia entre AB₁ y BC₁:', target: '1/√3', bank: ['1/√3', '√3/2', '√2/2', '1/2', '1'] },
        { original: 'Probabilidad:\nUna urna tiene 5 bolas blancas y 7 negras. Se sacan 3.\nProbabilidad de obtener 2 blancas:', target: '7/22', bank: ['7/22', '5/22', '3/11', '1/2', '7/44'] }
      ]
    },
    chess: {
      easy: [
        { original: '¿Qué pieza de ajedrez se mueve y captura únicamente en diagonal?', target: 'Alfil', bank: ['Alfil', 'Torre', 'Caballo', 'Dama', 'Peón'] },
        { original: '¿Qué pieza se mueve en forma de L y puede saltar sobre otras piezas?', target: 'Caballo', bank: ['Caballo', 'Torre', 'Rey', 'Alfil', 'Dama'] },
        { original: '¿Cómo se llama la jugada donde el rey avanza dos casillas y la torre pasa a su lado?', target: 'Enroque', bank: ['Enroque', 'Jaque', 'Jaque mate', 'Ahogado'] },
        { original: '¿Cuántos puntos suele valer la Dama en ajedrez?', target: '9 puntos', bank: ['9', 'puntos', '5', '3', '10'] },
        { original: '¿Cómo se llama cuando el rey está amenazado y no tiene defensa legal?', target: 'Jaque mate', bank: ['Jaque', 'mate', 'Ahogado', 'Tablas'] }
      ],
      medium: [
        { original: 'Un caballo ataca al rey y a la dama al mismo tiempo.\n¿Cómo se llama este ataque doble?', target: 'Horquilla real', bank: ['Horquilla', 'real', 'clavada', 'rayos X', 'enfilada'] },
        { original: 'Una pieza de largo alcance inmoviliza a una pieza rival delante de su rey:', target: 'Clavada absoluta', bank: ['Clavada', 'absoluta', 'desviación', 'atracción', 'jaque'] },
        { original: 'Un peón blanco llega a la octava fila.\n¿En qué pieza conviene coronarlo normalmente?', target: 'En Dama', bank: ['En', 'Dama', 'Caballo', 'Torre', 'Alfil'] },
        { original: '¿En qué fila suelen ser más peligrosas y activas las torres?', target: 'En la séptima fila', bank: ['En', 'la', 'séptima', 'fila', 'octava', 'primera'] },
        { original: 'Posición en la que cualquier jugada legal empeora la situación del jugador:', target: 'Zugzwang', bank: ['Zugzwang', 'Apuro de tiempo', 'Final', 'Apertura'] }
      ],
      hard: [
        { original: 'El rey negro en h8 queda encerrado por sus propias piezas y el caballo da mate en f7.\n¿Qué mate es?', target: 'Mate de la coz', bank: ['Mate', 'de', 'la', 'coz', 'del pasillo', 'Légal'] },
        { original: 'Sacrificio clásico del "Regalo griego" en h7 seguido de Cg5+.\n¿Cuál es la jugada inicial?', target: 'Alfil por h7 jaque (Axh7+)', bank: ['Alfil', 'por', 'h7', 'jaque', '(Axh7+)', 'Cf3'] },
        { original: 'Regla de captura al paso:\n¿Cuándo puede un peón capturar al paso?', target: 'Inmediatamente en la jugada siguiente', bank: ['Inmediatamente', 'en', 'la', 'jugada', 'siguiente', 'después'] },
        { original: 'Final de peones:\nLos reyes están frente a frente separados por una casilla.\n¿Cómo se llama esto?', target: 'Oposición de reyes', bank: ['Oposición', 'de', 'reyes', 'triangulación', 'regla del cuadrado'] },
        { original: 'Jaques descubiertos alternos entre torre y alfil en la séptima fila:', target: 'Táctica del molino', bank: ['Táctica', 'del', 'molino', 'horquilla', 'perpetuo'] }
      ]
    },
    music: {
      easy: [
        { original: '¿Cuántas notas naturales forman la escala diatónica (Do, Re, Mi, Fa, Sol, La, Si)?', target: '7 notas', bank: ['7', 'notas', '8', '12', '5'] },
        { original: '¿Qué símbolo musical sube una nota un semitono?', target: 'Sostenido', bank: ['Sostenido', 'Bemol', 'Becuadro', 'Calderón'] },
        { original: '¿Qué clave se usa normalmente para notas agudas de la mano derecha en el piano?', target: 'Clave de sol', bank: ['Clave', 'de', 'sol', 'fa', 'do'] },
        { original: '¿Qué figura musical dura el doble que una negra?', target: 'Blanca', bank: ['Blanca', 'Redonda', 'Corchea', 'Semicorchea'] },
        { original: '¿Qué indicación italiana indica tocar suave?', target: 'Piano (p)', bank: ['Piano', '(p)', 'Forte', '(f)', 'Crescendo'] }
      ],
      medium: [
        { original: 'El intervalo entre los grados I y III en modo mayor mide 2 tonos.\n¿Qué intervalo es?', target: 'Tercera mayor', bank: ['Tercera', 'mayor', 'menor', 'Cuarta', 'Quinta'] },
        { original: 'Un acorde de tres sonidos superpuestos por terceras se llama:', target: 'Tríada', bank: ['Tríada', 'Séptima', 'Clúster', 'Arpegio'] },
        { original: '¿Cómo se llama la tríada construida sobre el quinto grado de la escala mayor?', target: 'Dominante', bank: ['Dominante', 'Tónica', 'Subdominante', 'Sensible'] },
        { original: '¿Qué modo equivale a una escala mayor natural con el séptimo grado rebajado?', target: 'Modo mixolidio', bank: ['Modo', 'mixolidio', 'dórico', 'lidio', 'frigio'] },
        { original: '¿Qué indicación de tempo significa «muy rápido y vivo»?', target: 'Presto', bank: ['Presto', 'Andante', 'Adagio', 'Largo', 'Moderato'] }
      ],
      hard: [
        { original: 'Resuelve el acorde de séptima de dominante (G7) a tónica incompleta en Do mayor:', target: 'Do-Do-Do-Mi con fundamental triplicada', bank: ['Do-Do-Do-Mi', 'con', 'fundamental', 'triplicada', 'Do-Mi-Sol', 'Fa-La-Do'] },
        { original: '¿Qué intervalos desde la tónica forman un acorde de séptima de dominante (C7)?', target: 'Tercera mayor, quinta justa, séptima menor', bank: ['Tercera', 'mayor,', 'quinta', 'juste,', 'justa,', 'séptima', 'menor'] },
        { original: '¿Qué acorde funciona como séptima sensible hacia la dominante (vii°7/V)?', target: 'Dominante secundaria', bank: ['Dominante', 'secundaria', 'Sexta', 'napolitana', 'alterada'] },
        { original: '¿Qué forma polifónica desarrolla un sujeto mediante entradas imitativas estrictas?', target: 'Fuga', bank: ['Fuga', 'Rondó', 'Sonata', 'Invención', 'Canon'] },
        { original: '¿Sobre qué grado se construye el acorde de sexta napolitana?', target: 'Sobre el segundo grado rebajado (bII)', bank: ['Sobre', 'el', 'segundo', 'grado', 'rebajado', '(bII)', 'cuarto'] }
      ]
    },
    art: {
      easy: [
        { original: 'Nombra los tres colores primarios tradicionales de la pintura:', target: 'Rojo, azul, amarillo', bank: ['Rojo,', 'azul,', 'amarillo', 'Verde', 'Negro'] },
        { original: '¿Qué color se obtiene al mezclar azul y amarillo?', target: 'Verde', bank: ['Verde', 'Violeta', 'Naranja', 'Marrón'] },
        { original: '¿Qué herramientas se usan tradicionalmente para caligrafía con tinta?', target: 'Pincel y tinta', bank: ['Pincel', 'y', 'tinta', 'Lápiz', 'Pastel'] },
        { original: '¿Cómo se llama el contraste entre luz y sombra para dar volumen 3D?', target: 'Claroscuro', bank: ['Claroscuro', 'Silueta', 'Contorno', 'Bosquejo'] },
        { original: 'Género artístico que representa flores, frutas y objetos cotidianos:', target: 'Bodegón (naturaleza muerta)', bank: ['Bodegón', '(naturaleza', 'muerta)', 'Paisaje', 'Retrato'] }
      ],
      medium: [
        { original: 'Perspectiva:\nEl punto del horizonte donde convergen las líneas paralelas se llama:', target: 'Punto de fuga', bank: ['Punto', 'de', 'fuga', 'horizonte', 'cenit'] },
        { original: 'Círculo de Itten:\nLos colores opuestos en el círculo cromático (rojo y verde) son:', target: 'Colores complementarios', bank: ['Colores', 'complementarios', 'análogos', 'monocromos'] },
        { original: 'Iluminación en una esfera:\nLa luz tenue en la sombra reflejada por una superficie vecina se llama:', target: 'Luz reflejada', bank: ['Luz', 'reflejada', 'Brillo', 'Penumbra', 'Sombra'] },
        { original: 'Caligrafía oriental:\nNombre tradicional japonés de la caligrafía artística con pincel:', target: 'Shodo', bank: ['Shodo', 'Ukiyo-e', 'Origami', 'Ikebana'] },
        { original: 'Composición:\nLa regla de los tercios aproxima qué proporción matemática clásica?', target: 'Proporción áurea', bank: ['Proporción', 'áurea', 'Fibonacci', 'Simetría'] }
      ],
      hard: [
        { original: 'Técnica de Leonardo da Vinci con transiciones suaves sin contornos duros:', target: 'Sfumato', bank: ['Sfumato', 'Impasto', 'Grisalla', 'Veladura', 'Fresco'] },
        { original: 'Contraste entre trazos gruesos descendentes y líneas finas en caligrafía:', target: 'Modulación del trazo', bank: ['Modulación', 'del', 'trazo', 'Kerning', 'Ligadura'] },
        { original: '¿Cuántas cabezas mide la proporción académica clásica de un adulto de pie?', target: 'De 7,5 a 8 cabezas', bank: ['De', '7,5', 'a', '8', 'cabezas', '6', '10'] },
        { original: 'Perspectiva aérea:\n¿Cómo cambian el color y el contraste de las montañas lejanas?', target: 'Tono más azulado y menor contraste', bank: ['Tono', 'más', 'azulado', 'y', 'menor', 'contraste', 'alto'] },
        { original: '¿Qué regla al pintar al óleo evita que las capas de pintura se agrieten?', target: 'Graso sobre magro', bank: ['Graso', 'sobre', 'magro', 'seco', 'húmedo'] }
      ]
    },
    coding: {
      easy: [
        { original: '¿Qué tipo de datos almacena valores lógicos verdadero o falso?', target: 'Booleano (Boolean)', bank: ['Booleano', '(Boolean)', 'String', 'Number', 'Array'] },
        { original: '¿Qué palabra clave de JavaScript declara una constante de bloque inmutable?', target: 'const', bank: ['const', 'let', 'var', 'def', 'val'] },
        { original: '¿Qué bucle es ideal para repetir instrucciones un número exacto de veces de 0 a N?', target: 'for', bank: ['for', 'while', 'if', 'switch', 'break'] },
        { original: '¿Qué lenguaje ligero de scripting se usa en videojuegos como Roblox y Defold?', target: 'Lua', bank: ['Lua', 'Python', 'C++', 'Java', 'PHP'] },
        { original: '¿Qué lenguaje de marcado define la estructura de las páginas web?', target: 'HTML', bank: ['HTML', 'CSS', 'JSON', 'SQL', 'YAML'] }
      ],
      medium: [
        { original: 'Android:\n¿Qué herramienta de compilación usa build.gradle.kts para generar APK y AAB?', target: 'Gradle', bank: ['Gradle', 'Maven', 'Webpack', 'Vite', 'Cargo'] },
        { original: 'Swift de Apple:\n¿Qué estructuras desempaquetan valores Optional de forma segura?', target: 'if let o guard let', bank: ['if', 'let', 'o', 'guard', 'force-unwrap'] },
        { original: 'Kit de interfaz declarativa moderno de Google para Android en Kotlin:', target: 'Jetpack Compose', bank: ['Jetpack', 'Compose', 'Flutter', 'React', 'UIKit'] },
        { original: 'Firma en Android:\n¿Qué archivo .jks guarda las claves criptográficas para Google Play?', target: 'KeyStore (.jks)', bank: ['KeyStore', '(.jks)', 'build.gradle', 'AndroidManifest'] },
        { original: 'Formato oficial de publicación en Google Play que sustituye al .apk:', target: 'Android App Bundle (.aab)', bank: ['Android', 'App', 'Bundle', '(.aab)', '.apk'] }
      ],
      hard: [
        { original: 'Android NDK:\n¿Qué interfaz permite que Kotlin o Java llamen funciones nativas en C/C++?', target: 'JNI (Java Native Interface)', bank: ['JNI', '(Java', 'Native', 'Interface)', 'CMake'] },
        { original: 'Memoria en Swift:\n¿Cuál es la diferencia esencial entre struct y class?', target: 'Struct es tipo valor, Class es tipo referencia', bank: ['Struct', 'es', 'tipo', 'valor,', 'Class', 'referencia'] },
        { original: 'Concurrencia en Kotlin:\n¿Qué mecanismo asíncrono ligero usa la palabra clave suspend?', target: 'Corrutinas de Kotlin', bank: ['Corrutinas', 'de', 'Kotlin', 'RxJava', 'Thread'] },
        { original: 'Terminal:\n¿Qué comando Gradle compila un APK de lanzamiento firmado en Linux/macOS?', target: './gradlew assembleRelease', bank: ['./gradlew', 'assembleRelease', 'build', 'assembleDebug'] },
        { original: 'Optimización Android:\n¿Qué herramienta elimina código sin uso y ofusca con proguard-rules.pro?', target: 'R8 / ProGuard', bank: ['R8', '/', 'ProGuard', 'D8', 'Lint'] }
      ]
    },
    astronomy: {
      easy: [
        { original: '¿Qué planeta es el más cercano al Sol en el Sistema Solar?', target: 'Mercurio', bank: ['Mercurio', 'Venus', 'Marte', 'Tierra'] },
        { original: '¿Qué estrella señala el polo norte celeste y ayuda a orientarse?', target: 'Estrella Polar', bank: ['Estrella', 'Polar', 'Sirio', 'Vega', 'Betelgeuse'] },
        { original: '¿Cuántos planetas principales componen el Sistema Solar?', target: '8 planetas', bank: ['8', 'planetas', '9', '7', '10'] },
        { original: '¿Cómo se llama nuestra galaxia espiral barrada?', target: 'Vía Láctea', bank: ['Vía', 'Láctea', 'Andrómeda', 'Orión'] },
        { original: '¿Cuál es el satélite natural único de la Tierra?', target: 'La Luna', bank: ['La', 'Luna', 'Fobos', 'Titán', 'Europa'] }
      ],
      medium: [
        { original: '¿Cuánto tarda aproximadamente la luz del Sol en llegar a la Tierra?', target: '8 minutos 20 segundos', bank: ['8', 'minutos', '20', 'segundos', '1', '60'] },
        { original: '¿Qué planeta tiene el sistema de anillos de hielo y roca más visible?', target: 'Saturno', bank: ['Saturno', 'Júpiter', 'Urano', 'Neptuno'] },
        { original: 'Región del espacio cuya gravedad no deja escapar ni la luz:', target: 'Agujero negro', bank: ['Agujero', 'negro', 'Estrella', 'de neutrones', 'Nebulosa'] },
        { original: '¿Qué estrella del Can Mayor es la más brillante del cielo nocturno?', target: 'Sirio', bank: ['Sirio', 'Vega', 'Arturo', 'Aldebarán'] },
        { original: '¿Qué telescopio espacial lanzado en 2021 observa en el espectro infrarrojo?', target: 'James Webb (JWST)', bank: ['James', 'Webb', '(JWST)', 'Hubble', 'Kepler'] }
      ],
      hard: [
        { original: '¿Qué masa límite (~1,44 masas solares) marca el colapso de una enana blanca?', target: 'Límite de Chandrasekhar', bank: ['Límite', 'de', 'Chandrasekhar', 'Radio', 'Schwarzschild'] },
        { original: 'Tercera ley de Kepler:\n¿Qué relación se cumple entre el período T y el semieje mayor a?', target: 'El cuadrado del período es proporcional al cubo del semieje mayor', bank: ['El', 'cuadrado', 'del', 'período', 'es', 'proporcional', 'al', 'cubo', 'del', 'semieje', 'mayor'] },
        { original: '¿Qué indica el corrimiento al rojo (redshift) de galaxias lejanas?', target: 'La expansión acelerada del Universo', bank: ['La', 'expansión', 'acelerada', 'del', 'Universo', 'contracción'] },
        { original: 'Diagrama HR:\n¿En qué franja están las estrellas que fusionan hidrógeno en helio?', target: 'La secuencia principal', bank: ['La', 'secuencia', 'principal', 'Gigantes', 'rojas', 'Enanas'] },
        { original: '¿Cómo se llama el radio esférico que define el horizonte de sucesos?', target: 'Radio de Schwarzschild', bank: ['Radio', 'de', 'Schwarzschild', 'Chandrasekhar', 'Eddington'] }
      ]
    },
    logic: {
      easy: [
        { original: 'Silogismo: Todos los metales conducen electricidad. El cobre es un metal. Luego...', target: 'El cobre conduce electricidad', bank: ['El', 'cobre', 'conduce', 'electricidad', 'no'] },
        { original: '¿Qué valor da «A Y B» cuando A es verdadero y B es falso?', target: 'Falso', bank: ['Falso', 'Verdadero', 'Desconocido', 'Nulo'] },
        { original: 'Encuentra el intruso lógico: Manzana, Pera, Plátano, Zanahoria.', target: 'Zanahoria', bank: ['Zanahoria', 'Manzana', 'Pera', 'Plátano'] },
        { original: 'La negación de «Todos los alumnos aprobaron el examen» es:', target: 'Al menos un alumno suspendió', bank: ['Al', 'menos', 'un', 'alumno', 'suspendió', 'todos'] },
        { original: 'Continúa la serie: 3, 6, 12, 24, ...', target: '48', bank: ['48', '36', '30', '52'] }
      ],
      medium: [
        { original: 'De «Si llueve, el suelo está mojado», ¿qué proposición contrarrecíproca siempre es cierta?', target: 'Si el suelo está seco, no llueve', bank: ['Si', 'el', 'suelo', 'está', 'seco,', 'no', 'llueve'] },
        { original: '¿Qué operador booleano es verdadero solo cuando P y Q tienen valores distintos?', target: 'O exclusivo (XOR)', bank: ['O', 'exclusivo', '(XOR)', 'AND', 'NOR'] },
        { original: 'Tres cajas mal etiquetadas contienen manzanas, naranjas o mezcla.\n¿Cuál es el mínimo a sacar?', target: 'Una fruta de la caja Mezcla', bank: ['Una', 'fruta', 'de', 'la', 'caja', 'Mezcla', 'Tres'] },
        { original: 'Según las leyes de De Morgan, la negación de (A Y B) equivale a:', target: 'NO A o NO B', bank: ['NO', 'A', 'o', 'B', 'y'] },
        { original: 'Razonamiento que va de casos particulares hacia una regla general:', target: 'Inducción', bank: ['Inducción', 'Deducción', 'Sofisma', 'Tautología'] }
      ],
      hard: [
        { original: '¿Cómo se expresa la implicación A → B en forma normal conjuntiva?', target: 'NO A o B', bank: ['NO', 'A', 'o', 'B', 'y', 'C'] },
        { original: 'Teorema de incompletitud de Gödel:\nEn todo sistema aritmético consistente hay:', target: 'Enunciados verdaderos pero indemostrables', bank: ['Enunciados', 'verdaderos', 'pero', 'indemostrables', 'falsos'] },
        { original: 'Paradoja de Russell:\nEl conjunto de todos los conjuntos que no se contienen a sí mismos provoca:', target: 'Una contradicción lógica', bank: ['Una', 'contradicción', 'lógica', 'tautología', 'axioma'] },
        { original: 'Falacia formal:\nConcluir A a partir de (A → B) y B se conoce como:', target: 'Afirmación del consecuente', bank: ['Afirmación', 'del', 'consecuente', 'Negación', 'Modus'] },
        { original: 'Lógica de predicados:\nLa negación de «∀x P(x)» (Para todo x, P(x)) equivale a:', target: '∃x NO P(x)', bank: ['∃x', 'NO', 'P(x)', '∀x', 'Verdad'] }
      ]
    },
    physics: {
      easy: [
        { original: '¿Qué magnitud física indica qué tan rápido cambia la posición con el tiempo?', target: 'Velocidad', bank: ['Velocidad', 'Masa', 'Volumen', 'Densidad'] },
        { original: '¿Cuál es la unidad de fuerza en el Sistema Internacional (SI)?', target: 'Newton (N)', bank: ['Newton', '(N)', 'Julio', 'Vatio', 'Pascal'] },
        { original: '¿A qué temperatura se congela el agua pura a presión normal?', target: '0 °C', bank: ['0', '°C', '100', '-10', '32'] },
        { original: '¿Qué fuerza atrae todos los objetos hacia el centro de la Tierra?', target: 'Gravedad', bank: ['Gravedad', 'Rozamiento', 'Empuje', 'Inercia'] },
        { original: '¿Qué instrumento mide la intensidad de la corriente eléctrica en amperios?', target: 'Amperímetro', bank: ['Amperímetro', 'Voltímetro', 'Óhmetro', 'Barómetro'] }
      ],
      medium: [
        { original: 'Según la segunda ley de Newton (F = m·a), ¿qué fuerza acelera 5 kg a 4 m/s²?', target: '20 N', bank: ['20', 'N', '9', '1,25', '25'] },
        { original: 'Fórmula de la ley de Ohm que relaciona voltaje U, corriente I y resistencia R:', target: 'U = I × R', bank: ['U', '=', 'I', '×', 'R', '/'] },
        { original: 'Todo cuerpo sumergido recibe un empuje vertical igual al peso del fluido desalojado:', target: 'Principio de Arquímedes', bank: ['Principio', 'de', 'Arquímedes', 'Pascal', 'Hooke'] },
        { original: 'Energía que posee un cuerpo de masa m que se mueve con velocidad v:', target: 'Energía cinética', bank: ['Energía', 'cinética', 'potencial', 'térmica'] },
        { original: 'Transferencia de calor mediante movimiento de fluido caliente en líquidos o gases:', target: 'Convección', bank: ['Convección', 'Conducción', 'Radiación', 'Refracción'] }
      ],
      hard: [
        { original: 'Rendimiento máximo de una máquina térmica ideal de Carnot entre 600 K y 300 K:', target: '50 % (0,5)', bank: ['50', '%', '(0,5)', '25', '75', '100'] },
        { original: 'Principio de incertidumbre de Heisenberg entre posición y momento lineal:', target: 'Imposible medir con exactitud posición y momento a la vez', bank: ['Imposible', 'medir', 'con', 'exactitud', 'posición', 'y', 'momento', 'a la vez'] },
        { original: 'Relatividad especial:\n¿Qué ocurre con el reloj de una nave que se acerca a la velocidad de la luz?', target: 'El tiempo transcurre más lento', bank: ['El', 'tiempo', 'transcurre', 'más', 'lento', 'rápido'] },
        { original: '¿Qué ley afirma que la corriente inducida se opone al cambio de flujo que la genera?', target: 'Ley de Lenz', bank: ['Ley', 'de', 'Lenz', 'Coulomb', 'Ampère', 'Gauss'] },
        { original: 'Efecto fotoeléctrico:\n¿De qué depende la energía cinética máxima de los electrones emitidos?', target: 'De la frecuencia de la luz incidente', bank: ['De', 'la', 'frecuencia', 'de', 'la', 'luz', 'incidente', 'intensidad'] }
      ]
    },
    finance: {
      easy: [
        { original: '¿Qué regla recomienda apartar ahorros apenas recibes tus ingresos?', target: 'Págate a ti mismo primero', bank: ['Págate', 'a', 'ti', 'mismo', 'primero', 'Gasta'] },
        { original: '¿Cómo se llama el rendimiento periódico generado por un depósito bancario?', target: 'Tasa de interés', bank: ['Tasa', 'de', 'interés', 'Inflación', 'Comisión'] },
        { original: 'Aumento sostenido de precios que reduce el poder adquisitivo del dinero:', target: 'Inflación', bank: ['Inflación', 'Deflación', 'Estancamiento', 'Devaluación'] },
        { original: 'Dinero prestado por un banco a cambio de devolución con intereses:', target: 'Crédito (préstamo)', bank: ['Crédito', '(préstamo)', 'Depósito', 'Dividendo', 'Acción'] },
        { original: 'Plan organizado de ingresos y gastos previsto para un período:', target: 'Presupuesto', bank: ['Presupuesto', 'Balance', 'Auditoría', 'Informe'] }
      ],
      medium: [
        { original: 'Interés calculado tanto sobre el capital inicial como sobre los intereses acumulados:', target: 'Interés compuesto', bank: ['Interés', 'compuesto', 'simple', 'Descuento'] },
        { original: 'Repartir el capital entre acciones, bonos e inmuebles para reducir el riesgo:', target: 'Diversificación de cartera', bank: ['Diversificación', 'de', 'cartera', 'Cobertura', 'Especulación'] },
        { original: 'Título de deuda que paga cupones periódicos fijos hasta su vencimiento:', target: 'Bono (obligación)', bank: ['Bono', '(obligación)', 'Acción', 'Opción'] },
        { original: '¿Cuántos meses de gastos esenciales debe cubrir un fondo de emergencia?', target: 'De 3 a 6 meses', bank: ['De', '3', 'a', '6', 'meses', '1', '12'] },
        { original: 'Título que otorga propiedad parcial de una empresa y derecho a dividendos:', target: 'Acción', bank: ['Acción', 'Bono', 'Depósito', 'Pagaré'] }
      ],
      hard: [
        { original: 'Teoría moderna de carteras de Markowitz:\n¿Qué define a la frontera eficiente?', target: 'Máximo rendimiento para un nivel de riesgo dado', bank: ['Máximo', 'rendimiento', 'para', 'un', 'nivel', 'de', 'riesgo', 'dado'] },
        { original: 'Derivado financiero que da derecho (sin obligación) a comprar o vender a precio fijo:', target: 'Opción (Call / Put)', bank: ['Opción', '(Call', '/', 'Put)', 'Futuro', 'Swap'] },
        { original: '¿Qué instrumento principal sube el banco central para contener la inflación?', target: 'Aumento de la tasa de interés de referencia', bank: ['Aumento', 'de', 'la', 'tasa', 'de', 'interés', 'de', 'referencia', 'Recorte'] },
        { original: '¿Cómo considera el Valor Actual Neto (VAN) el valor temporal del dinero?', target: 'Descontando los flujos futuros', bank: ['Descontando', 'los', 'flujos', 'futuros', 'Sumando'] },
        { original: 'Indicador del modelo CAPM que mide la sensibilidad de un activo al mercado:', target: 'Coeficiente Beta', bank: ['Coeficiente', 'Beta', 'Alfa', 'Sharpe', 'Volatilidad'] }
      ]
    }
  }
};
