import { DifficultyCurriculum } from './cisAndBetaCurriculumData';

// Authentic English & German curricula for Non-Language & Beta Non-Language courses
export const NON_LANG_I18N_EN_DE: Record<string, Record<string, DifficultyCurriculum>> = {
  en: {
    math: {
      easy: [
        { original: 'Solve: 24 + 37 = ?', target: '61', bank: ['61', '59', '63', '71', '51'] },
        { original: 'Calculate the product: 7 × 8 = ?', target: '56', bank: ['56', '54', '64', '48', '58'] },
        { original: 'Find x: x - 15 = 45. What is x?', target: '60', bank: ['60', '50', '30', '70', '65'] },
        { original: 'What is the perimeter of a square with side 6 cm?', target: '24 cm', bank: ['24', 'cm', '36', '12', '18'] },
        { original: 'Simplify the fraction 12/16 to lowest terms:', target: '3/4', bank: ['3/4', '2/3', '4/5', '6/8', '1/2'] }
      ],
      medium: [
        { original: 'Solve the linear equation:\n3x + 14 = 5x - 8\nFind x:', target: 'x = 11', bank: ['x', '=', '11', '12', '7', '-11'] },
        { original: 'In a right triangle, the legs are 6 cm and 8 cm.\nFind the hypotenuse length:', target: '10 cm', bank: ['10', 'cm', '14', '12', '100'] },
        { original: 'An item priced at $4000 is discounted by 15%.\nWhat is the new final price?', target: '$3400', bank: ['$3400', '$3600', '$600', '$3200', '$3500'] },
        { original: 'Simplify the algebraic expression:\n(2a + 3b)² - 12ab', target: '4a² + 9b²', bank: ['4a²', '+', '9b²', '-12ab', '4a', '9b'] },
        { original: 'Solve the quadratic equation: x² - 7x + 12 = 0.\nState the roots:', target: 'x₁ = 3, x₂ = 4', bank: ['x₁', '=', '3,', 'x₂', '4', '-3', '-4'] }
      ],
      hard: [
        { original: 'Olympiad Problem:\nSolve the exponential equation: 2^(2x+1) - 9 × 2^x + 4 = 0.\nFind all real roots:', target: 'x₁ = -1, x₂ = 2', bank: ['x₁', '=', '-1,', 'x₂', '2', '1', '-2', '0'] },
        { original: 'Calculus:\nFind the derivative of f(x) = ln(x² + 4x + 5) at x = 0:', target: "f'(0) = 4/5", bank: ["f'(0)", '=', '4/5', '2/5', '1/5', '4'] },
        { original: 'Trigonometry:\nSolve: sin²(x) - 3sin(x)cos(x) + 2cos²(x) = 0.\nWhat are the values of tan(x)?', target: 'tan(x) = 1 or tan(x) = 2', bank: ['tan(x)', '=', '1', 'or', '2', '0', '-1'] },
        { original: '3D Geometry:\nIn a unit cube ABCDA₁B₁C₁D₁, find the distance between skew lines AB₁ and BC₁:', target: '1/√3', bank: ['1/√3', '√3/2', '√2/2', '1/2', '1'] },
        { original: 'Probability:\nAn urn holds 5 white and 7 black balls. 3 balls are drawn.\nFind the probability that exactly 2 are white:', target: '7/22', bank: ['7/22', '5/22', '3/11', '1/2', '7/44'] }
      ]
    },
    chess: {
      easy: [
        { original: 'Which chess piece moves and captures strictly along diagonals of any length?', target: 'Bishop', bank: ['Bishop', 'Rook', 'Knight', 'Queen', 'Pawn'] },
        { original: 'Which piece moves in an L-shape and is the only one that can jump over others?', target: 'Knight', bank: ['Knight', 'Rook', 'King', 'Bishop', 'Queen'] },
        { original: 'What is the move where the king shifts two squares and the rook moves beside it?', target: 'Castling', bank: ['Castling', 'Check', 'Checkmate', 'Stalemate', 'Capture'] },
        { original: 'How many standard points is a chess Queen worth?', target: '9 points', bank: ['9', 'points', '5', '3', '10'] },
        { original: 'What is the situation called when the king is in check with no legal defense?', target: 'Checkmate', bank: ['Checkmate', 'Stalemate', 'Check', 'Zugzwang', 'Draw'] }
      ],
      medium: [
        { original: 'Tactical motif: a knight simultaneously attacks the enemy king and queen.\nWhat is this double attack called?', target: 'Royal fork', bank: ['Royal', 'fork', 'pin', 'skewer', 'x-ray'] },
        { original: 'A long-range piece pins an opponent piece directly shielding its king.\nWhat is this tactic called?', target: 'Absolute pin', bank: ['Absolute', 'pin', 'deflection', 'decoy', 'discovered', 'check'] },
        { original: 'A white pawn reaches the 8th rank.\nWhich piece is usually strongest to promote it into?', target: 'A Queen', bank: ['A', 'Queen', 'Knight', 'Rook', 'Bishop'] },
        { original: 'On which rank are rooks generally considered most dangerous and active?', target: 'On the 7th rank', bank: ['On', 'the', '7th', 'rank', '8th', '1st', '5th'] },
        { original: 'A position where every legal move weakens the player position and causes loss:', target: 'Zugzwang', bank: ['Zugzwang', 'Time trouble', 'Endgame', 'Opening', 'Middlegame'] }
      ],
      hard: [
        { original: 'Grandmaster tactic:\nBlack king is hemmed in by its own rook and pawns on h8.\nWhite knight delivers checkmate on f7. What is this mate?', target: 'Smothered mate', bank: ['Smothered', 'mate', 'Epaulette', 'back-rank', 'Fool', 'Legal'] },
        { original: 'Classical "Greek Gift" sacrifice:\nWhite sacrifices a bishop on h7 followed by Ng5+ and Qh5.\nWhich move starts it?', target: 'Bishop takes h7 with check (Bxh7+)', bank: ['Bishop', 'takes', 'h7', 'with', 'check', '(Bxh7+)', 'Nf3', 'Qh5'] },
        { original: 'En Passant rule:\nWithin how many moves may a pawn capture an enemy pawn en passant?', target: 'Immediately on the very next move', bank: ['Immediately', 'on', 'the', 'very', 'next', 'move', 'after', 'any'] },
        { original: 'Pawn endgame:\nKings face each other on the same file separated by one square.\nWhat is this key concept?', target: 'Opposition of kings', bank: ['Opposition', 'of', 'kings', 'triangulation', 'square rule', 'zugzwang'] },
        { original: 'Discovered check tactic:\nWhite rook and bishop alternate checks along the 7th rank.\nWhat is this lethal pattern called?', target: 'Windmill tactic', bank: ['Windmill', 'tactic', 'trap', 'perpetual', 'check', 'fork'] }
      ]
    },
    music: {
      easy: [
        { original: 'How many basic natural notes are in the diatonic scale (C, D, E, F, G, A, B)?', target: '7 notes', bank: ['7', 'notes', '8', '12', '5', '6'] },
        { original: 'What musical symbol raises a note pitch by one semitone?', target: 'Sharp', bank: ['Sharp', 'Flat', 'Natural', 'Fermata', 'Clef'] },
        { original: 'Which clef is most commonly used for high notes played by the right hand on piano?', target: 'Treble clef', bank: ['Treble', 'clef', 'Bass', 'Alto', 'Tenor'] },
        { original: 'Which note value lasts twice as long as a quarter note?', target: 'Half note', bank: ['Half', 'note', 'Whole', 'Eighth', 'Sixteenth'] },
        { original: 'Which Italian dynamic marking tells musicians to play softly?', target: 'Piano (p)', bank: ['Piano', '(p)', 'Forte', '(f)', 'Crescendo'] }
      ],
      medium: [
        { original: 'Music theory: the interval between scale degrees I and III in major spans 2 whole tones.\nName this interval:', target: 'Major third', bank: ['Major', 'third', 'Minor', 'Perfect', 'fourth', 'fifth'] },
        { original: 'A chord composed of three notes stacked in thirds is called a:', target: 'Triad', bank: ['Triad', 'Seventh', 'Cluster', 'Interval', 'Arpeggio'] },
        { original: 'What is the triad built on the fifth (V) degree of a major scale called?', target: 'Dominant', bank: ['Dominant', 'Tonic', 'Subdominant', 'Mediant', 'Leading'] },
        { original: 'Which mode equals a natural major scale with a lowered 7th degree?', target: 'Mixolydian mode', bank: ['Mixolydian', 'mode', 'Dorian', 'Lydian', 'Phrygian'] },
        { original: 'Which tempo marking means "very fast and lively"?', target: 'Presto', bank: ['Presto', 'Andante', 'Adagio', 'Largo', 'Moderato'] }
      ],
      hard: [
        { original: 'Harmony:\nResolve a dominant seventh chord (G7) to an incomplete tonic triad in C major.\nWhat notes remain?', target: 'C-C-C-E with tripled root', bank: ['C-C-C-E', 'with', 'tripled', 'root', 'C-E-G', 'F-A-C'] },
        { original: 'Seventh chords:\nWhich intervals from the root form a dominant seventh chord (C7)?', target: 'Major third, perfect fifth, minor seventh', bank: ['Major', 'third,', 'perfect', 'fifth,', 'minor', 'seventh', 'diminished'] },
        { original: 'Classical harmony:\nWhat chord serves as the leading-tone seventh to the dominant (vii°7/V)?', target: 'Secondary dominant chord', bank: ['Secondary', 'dominant', 'chord', 'Neapolitan', 'sixth', 'altered'] },
        { original: 'Counterpoint:\nWhich polyphonic form develops one main subject via strict imitative entries across voices?', target: 'Fugue', bank: ['Fugue', 'Rondo', 'Sonata', 'Invention', 'Canon'] },
        { original: 'Neapolitan harmony:\nOn which scale degree is the Neapolitan sixth chord built?', target: 'On the lowered second (bII) degree', bank: ['On', 'the', 'lowered', 'second', '(bII)', 'degree', 'fourth'] }
      ]
    },
    art: {
      easy: [
        { original: 'Name the three traditional primary pigment colors in classical painting:', target: 'Red, blue, yellow', bank: ['Red,', 'blue,', 'yellow', 'Green', 'Black', 'White'] },
        { original: 'Which color is produced by mixing blue and yellow pigments?', target: 'Green', bank: ['Green', 'Purple', 'Orange', 'Brown', 'Gray'] },
        { original: 'Which tools are traditionally used for East Asian ink calligraphy?', target: 'Brush and ink', bank: ['Brush', 'and', 'ink', 'Pencil', 'Pastel', 'Marker'] },
        { original: 'How is light-and-dark shading for creating 3D volume called in art?', target: 'Chiaroscuro (light and shadow)', bank: ['Chiaroscuro', '(light', 'and', 'shadow)', 'Silhouette', 'Outline'] },
        { original: 'Art genre depicting inanimate objects like flowers, fruit, and tableware:', target: 'Still life', bank: ['Still', 'life', 'Landscape', 'Portrait', 'Seascape'] }
      ],
      medium: [
        { original: 'Perspective theory:\nThe point on the horizon line where parallel receding lines converge is called:', target: 'Vanishing point', bank: ['Vanishing', 'point', 'Horizon', 'line', 'Zenith', 'Focus'] },
        { original: 'Itten color wheel:\nColors positioned directly opposite each other (e.g., red and green) are called:', target: 'Complementary colors', bank: ['Complementary', 'colors', 'Analogous', 'Monochrome', 'Warm'] },
        { original: 'Light on a sphere:\nThe faint light on the shadow side reflected from a nearby lit surface is called:', target: 'Reflected light', bank: ['Reflected', 'light', 'Highlight', 'Halftone', 'Core', 'shadow'] },
        { original: 'East Asian calligraphy:\nName the traditional Japanese way of ink brush calligraphy:', target: 'Shodo', bank: ['Shodo', 'Ukiyo-e', 'Origami', 'Ikebana', 'Sumi-e'] },
        { original: 'Composition:\nThe Rule of Thirds approximates which classical mathematical ratio of harmony?', target: 'Golden ratio', bank: ['Golden', 'ratio', 'Fibonacci', 'Symmetry', 'Fractal'] }
      ],
      hard: [
        { original: 'Renaissance technique:\nLeonardo da Vinci technique of smoky, imperceptible transitions without harsh outlines:', target: 'Sfumato', bank: ['Sfumato', 'Impasto', 'Grisaille', 'Glazing', 'Fresco'] },
        { original: 'Calligraphy:\nWhat is the contrast between thick downstrokes and hairline strokes in typography called?', target: 'Stroke modulation', bank: ['Stroke', 'modulation', 'Kerning', 'Leading', 'Ligature'] },
        { original: 'Figure drawing:\nHow many head heights fit into the classical academic proportion of a standing adult?', target: '7.5 to 8 heads', bank: ['7.5', 'to', '8', 'heads', '6', '10'] },
        { original: 'Aerial perspective:\nHow do color temperature and contrast of distant mountains shift due to the atmosphere?', target: 'Colors turn cooler blue and contrast drops', bank: ['Colors', 'turn', 'cooler', 'blue', 'and', 'contrast', 'drops', 'rises'] },
        { original: 'Oil painting rule:\nWhat foundational layering rule prevents oil paint from cracking as it dries?', target: 'Fat over lean', bank: ['Fat', 'over', 'lean', 'dry', 'wet', 'glaze'] }
      ]
    },
    coding: {
      easy: [
        { original: 'Which data type stores logical true and false values?', target: 'Boolean', bank: ['Boolean', 'String', 'Number', 'Array', 'Object'] },
        { original: 'Which JavaScript keyword declares an immutable block-scoped constant?', target: 'const', bank: ['const', 'let', 'var', 'def', 'val'] },
        { original: 'Which loop is best suited for repeating steps a known number of times from 0 to N?', target: 'for', bank: ['for', 'while', 'if', 'switch', 'break'] },
        { original: 'Which lightweight scripting language is widely embedded in games like Roblox and Defold?', target: 'Lua', bank: ['Lua', 'Python', 'C++', 'Java', 'PHP'] },
        { original: 'Which markup format structures web pages on the World Wide Web?', target: 'HTML', bank: ['HTML', 'CSS', 'JSON', 'SQL', 'YAML'] }
      ],
      medium: [
        { original: 'Android development:\nWhich build automation tool uses build.gradle.kts to manage dependencies and APK/AAB builds?', target: 'Gradle', bank: ['Gradle', 'Maven', 'Webpack', 'Vite', 'Cargo'] },
        { original: 'Apple Swift:\nWhich constructs safely unwrap Optional values without crashing?', target: 'if let or guard let', bank: ['if', 'let', 'or', 'guard', 'force-unwrap', 'switch'] },
        { original: 'Google modern declarative UI toolkit for Android written in Kotlin:', target: 'Jetpack Compose', bank: ['Jetpack', 'Compose', 'Flutter', 'React', 'Native', 'UIKit'] },
        { original: 'Android signing:\nWhich .jks file stores cryptographic keys required to sign release builds for Google Play?', target: 'KeyStore (.jks)', bank: ['KeyStore', '(.jks)', 'build.gradle', 'AndroidManifest', 'proguard'] },
        { original: 'Google Play publishing format replacing monolithic .apk for optimized delivery:', target: 'Android App Bundle (.aab)', bank: ['Android', 'App', 'Bundle', '(.aab)', '.apk', '.ipa'] }
      ],
      hard: [
        { original: 'Android NDK:\nWhich interface lets Kotlin/Java code invoke native C/C++ functions?', target: 'JNI (Java Native Interface)', bank: ['JNI', '(Java', 'Native', 'Interface)', 'CMake', 'Coroutines'] },
        { original: 'Swift memory model:\nWhat is the core difference between struct and class when passed in memory?', target: 'Struct is Value Type, Class is Reference Type', bank: ['Struct', 'is', 'Value', 'Type,', 'Class', 'Reference', 'Type', 'Pointer'] },
        { original: 'Kotlin concurrency:\nWhich lightweight async mechanism uses the suspend keyword for non-blocking code?', target: 'Kotlin Coroutines', bank: ['Kotlin', 'Coroutines', 'RxJava', 'Thread', 'Future'] },
        { original: 'Terminal build:\nWhich Gradle wrapper command builds a signed release APK on Linux/macOS?', target: './gradlew assembleRelease', bank: ['./gradlew', 'assembleRelease', 'build', 'installDebug', 'assembleDebug'] },
        { original: 'Android shrinking:\nWhich tool shrinks unused bytecode and obfuscates names using proguard-rules.pro?', target: 'R8 / ProGuard', bank: ['R8', '/', 'ProGuard', 'D8', 'Lint', 'KSP'] }
      ]
    },
    astronomy: {
      easy: [
        { original: 'Which planet in our Solar System is closest to the Sun?', target: 'Mercury', bank: ['Mercury', 'Venus', 'Mars', 'Earth', 'Jupiter'] },
        { original: 'Which star sits at the center of our planetary system?', target: 'The Sun', bank: ['The', 'Sun', 'Sirius', 'Polaris', 'Betelgeuse'] },
        { original: 'Which planet in the Solar System is the largest by mass and volume?', target: 'Jupiter', bank: ['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Mars'] },
        { original: 'What is the only natural satellite of Earth called?', target: 'The Moon', bank: ['The', 'Moon', 'Phobos', 'Titan', 'Europa'] },
        { original: 'Which planet is called the Red Planet due to iron oxide in its soil?', target: 'Mars', bank: ['Mars', 'Venus', 'Mercury', 'Jupiter', 'Pluto'] }
      ],
      medium: [
        { original: 'Astrophysics:\nWhat is Johannes Kepler first law about planetary orbits?', target: 'Planets orbit in ellipses with the Sun at one focus', bank: ['Planets', 'orbit', 'in', 'ellipses', 'with', 'the', 'Sun', 'at', 'one', 'focus'] },
        { original: 'Stellar evolution:\nWhat object forms after massive star collapse when not even light can escape?', target: 'Black hole', bank: ['Black', 'hole', 'White', 'dwarf', 'Neutron', 'star', 'Pulsar'] },
        { original: 'Cosmology:\nWhich uniform 2.7 K microwave radiation fills the universe from 380,000 years after the Big Bang?', target: 'Cosmic microwave background', bank: ['Cosmic', 'microwave', 'background', 'Solar', 'wind', 'Gamma', 'rays'] },
        { original: 'Which major spiral galaxy is the closest large neighbor to the Milky Way?', target: 'Andromeda Galaxy (M31)', bank: ['Andromeda', 'Galaxy', '(M31)', 'Triangulum', 'Sombrero', 'Magellanic'] },
        { original: 'Which Solar System planet has the most prominent visible icy ring system?', target: 'Saturn', bank: ['Saturn', 'Jupiter', 'Uranus', 'Neptune', 'Earth'] }
      ],
      hard: [
        { original: 'General Relativity:\nWhat is the boundary around a black hole beyond which escape speed exceeds light speed?', target: 'Event horizon', bank: ['Event', 'horizon', 'Ergosphere', 'Singularity', 'Photon', 'sphere'] },
        { original: 'Stellar physics:\nWhat is the ~1.44 solar mass limit for a stable electron-degenerate white dwarf?', target: 'Chandrasekhar limit', bank: ['Chandrasekhar', 'limit', 'Eddington', 'Jeans', 'mass', 'Tolman'] },
        { original: 'Cosmological expansion:\nWhich law relates galaxy recession velocity to distance via constant H₀?', target: 'Hubble-Lemaître law', bank: ['Hubble-Lemaître', 'law', 'Stefan-Boltzmann', 'Wien', 'Doppler'] },
        { original: 'Hertzsprung-Russell diagram:\nWhich two stellar properties are plotted against each other?', target: 'Luminosity and surface temperature', bank: ['Luminosity', 'and', 'surface', 'temperature', 'Mass', 'radius', 'age'] },
        { original: 'Cosmology:\nWhich mysterious negative-pressure component drives accelerated cosmic expansion (~68%)?', target: 'Dark energy', bank: ['Dark', 'energy', 'Dark', 'matter', 'Baryonic', 'matter'] }
      ]
    },
    logic: {
      easy: [
        { original: 'Boolean logic: when is the conjunction "A AND B" true?', target: 'Only when both A and B are true', bank: ['Only', 'when', 'both', 'A', 'and', 'B', 'are', 'true', 'false'] },
        { original: 'Which logical law states a statement cannot be both true and false simultaneously?', target: 'Law of non-contradiction', bank: ['Law', 'of', 'non-contradiction', 'identity', 'excluded', 'middle'] },
        { original: 'What is the basic form of thought capturing essential traits of objects?', target: 'Concept', bank: ['Concept', 'Judgment', 'Inference', 'Syllogism', 'Hypothesis'] },
        { original: 'If all humans are mortal and Socrates is human, what logically follows?', target: 'Socrates is mortal', bank: ['Socrates', 'is', 'mortal', 'immortal', 'philosopher'] },
        { original: 'Logical negation (NOT):\nIf a statement is true (1), what is its negation?', target: 'False (0)', bank: ['False', '(0)', 'True', '(1)', 'Undefined'] }
      ],
      medium: [
        { original: 'Propositional logic:\nAccording to De Morgan laws, what equals ¬(A ∧ B)?', target: '¬A ∨ ¬B', bank: ['¬A', '∨', '¬B', '∧', 'A', 'B'] },
        { original: 'Logical fallacy:\nDistorting an opponent argument into a weak caricature before attacking it is called:', target: 'Straw man fallacy', bank: ['Straw', 'man', 'fallacy', 'Ad', 'hominem', 'False', 'dilemma'] },
        { original: 'Aristotelian syllogism:\nWhich premise contains the predicate of the conclusion?', target: 'Major premise', bank: ['Major', 'premise', 'Minor', 'Middle', 'term'] },
        { original: 'Material implication A → B:\nUnder what single condition is "If A, then B" false?', target: 'When A is true and B is false', bank: ['When', 'A', 'is', 'true', 'and', 'B', 'false', 'both'] },
        { original: 'Type of reasoning moving from specific observations to a general conclusion:', target: 'Induction', bank: ['Induction', 'Deduction', 'Abduction', 'Analogy'] }
      ],
      hard: [
        { original: 'Foundations of mathematics:\nGödel first incompleteness theorem (1931) proves any consistent arithmetic system:', target: 'Contains true statements unprovable inside the system', bank: ['Contains', 'true', 'statements', 'unprovable', 'inside', 'the', 'system', 'decidable'] },
        { original: 'Modal logic:\nNecessity □P and possibility ◇P satisfy which duality law?', target: '□P ≡ ¬◇¬P', bank: ['□P', '≡', '¬◇¬P', '◇P', '□¬P', '¬□P'] },
        { original: 'First-order predicate logic:\nWhat is the symbol ∀ denoting truth for every element called?', target: 'Universal quantifier (∀)', bank: ['Universal', 'quantifier', '(∀)', 'Existential', '(∃)', 'Negation'] },
        { original: 'Set theory:\nIn Russell paradox, the set of all sets not containing themselves leads to:', target: 'It belongs to itself if and only if it does not', bank: ['It', 'belongs', 'to', 'itself', 'if', 'and', 'only', 'does', 'not'] },
        { original: 'Intuitionistic logic:\nWhich classical logical principle does Brouwer intuitionism reject?', target: 'Law of excluded middle (A ∨ ¬A)', bank: ['Law', 'of', 'excluded', 'middle', '(A', '∨', '¬A)', 'identity'] }
      ]
    },
    physics: {
      easy: [
        { original: 'In which SI unit is mechanical force measured?', target: 'Newton (N)', bank: ['Newton', '(N)', 'Joule', 'Watt', 'Pascal', 'Volt'] },
        { original: 'What is the approximate speed of light in vacuum?', target: '300,000 km/s', bank: ['300,000', 'km/s', '150,000', '330', 'm/s'] },
        { original: 'Which force pulls all objects toward Earth center?', target: 'Gravity', bank: ['Gravity', 'Friction', 'Elasticity', 'Buoyancy', 'Lorentz'] },
        { original: 'In which state of matter does a substance keep constant volume while changing shape?', target: 'Liquid', bank: ['Liquid', 'Solid', 'Gas', 'Plasma'] },
        { original: 'Which law connects voltage, current, and electrical resistance (I = U / R)?', target: 'Ohm law', bank: ['Ohm', 'law', 'Coulomb', 'Joule', 'Ampere', 'Faraday'] }
      ],
      medium: [
        { original: 'Newtonian mechanics:\nWrite Newton Second Law relating force, mass, and acceleration:', target: 'F = m × a', bank: ['F', '=', 'm', '×', 'a', 'E', 'mc²', 'p', 'mv'] },
        { original: 'Thermodynamics:\nWhich quantity measures disorder in a closed physical system?', target: 'Entropy', bank: ['Entropy', 'Enthalpy', 'Internal', 'energy', 'Temperature'] },
        { original: 'Electromagnetism:\nWhat phenomenon did Faraday discover when changing magnetic flux induces current?', target: 'Electromagnetic induction', bank: ['Electromagnetic', 'induction', 'Self-induction', 'Electrolysis', 'Polarization'] },
        { original: 'Hydrostatics:\nWhat equals the buoyant Archimedes force acting on a submerged body?', target: 'Weight of displaced fluid', bank: ['Weight', 'of', 'displaced', 'fluid', 'mass', 'body'] },
        { original: 'Optics:\nWhich phenomenon bends a light ray when crossing between two optical media?', target: 'Refraction of light', bank: ['Refraction', 'of', 'light', 'Reflection', 'Diffraction', 'Dispersion'] }
      ],
      hard: [
        { original: 'Quantum mechanics:\nHeisenberg uncertainty principle limits simultaneous precision of which two properties?', target: 'Position and momentum (Δx·Δp ≥ ℏ/2)', bank: ['Position', 'and', 'momentum', '(Δx·Δp', '≥', 'ℏ/2)', 'spin', 'charge'] },
        { original: 'Special Relativity:\nHow did Einstein relate rest energy and relativistic mass?', target: 'E = m × c²', bank: ['E', '=', 'm', '×', 'c²', 'hν', 'mv'] },
        { original: 'Quantum electrodynamics:\nWhich massless boson is the quantum of light and electromagnetic carrier?', target: 'Photon', bank: ['Photon', 'Gluon', 'Graviton', 'Higgs', 'Neutrino'] },
        { original: 'Quantum wave mechanics:\nWhich fundamental equation describes time evolution of quantum states?', target: 'Schrödinger equation', bank: ['Schrödinger', 'equation', 'Dirac', 'Maxwell', 'Klein-Gordon'] },
        { original: 'Nuclear astrophysics:\nWhich fusion reaction powers the Sun core by fusing hydrogen into helium?', target: 'Proton-proton chain', bank: ['Proton-proton', 'chain', 'Uranium', 'fission', 'Beta', 'decay'] }
      ]
    },
    finance: {
      easy: [
        { original: 'Which personal finance rule recommends setting aside savings before spending?', target: 'Pay yourself first', bank: ['Pay', 'yourself', 'first', 'Spend', 'all', 'Borrow'] },
        { original: 'What is the percentage a bank pays on a deposit balance called?', target: 'Interest rate', bank: ['Interest', 'rate', 'Inflation', 'Fee', 'Cashback'] },
        { original: 'Economic rise in general price levels reducing purchasing power of money:', target: 'Inflation', bank: ['Inflation', 'Deflation', 'Stagnation', 'Devaluation'] },
        { original: 'Money borrowed from a bank for a fixed period with interest:', target: 'Loan', bank: ['Loan', 'Deposit', 'Dividend', 'Bond', 'Stock'] },
        { original: 'A structured plan of income and expenses over a month or year:', target: 'Budget', bank: ['Budget', 'Balance', 'Report', 'Audit'] }
      ],
      medium: [
        { original: 'Compounding:\nEarning interest both on initial principal and previously accumulated interest is called:', target: 'Compound interest', bank: ['Compound', 'interest', 'Simple', 'Discounting', 'Leasing'] },
        { original: 'Risk management:\nSpreading investments across stocks, bonds, real estate, and gold is called:', target: 'Portfolio diversification', bank: ['Portfolio', 'diversification', 'Hedging', 'Speculation', 'Margin'] },
        { original: 'Fixed income:\nDebt security where the issuer promises coupon payments and principal at maturity:', target: 'Bond', bank: ['Bond', 'Stock', 'Futures', 'Option', 'Check'] },
        { original: 'Emergency fund:\nHow many months of essential expenses should a liquid safety cushion cover?', target: '3 to 6 months', bank: ['3', 'to', '6', 'months', '1', 'month', '10', 'years'] },
        { original: 'Equity security granting partial ownership of a company and potential dividends:', target: 'Stock (share)', bank: ['Stock', '(share)', 'Bond', 'Deposit', 'Certificate'] }
      ],
      hard: [
        { original: 'Modern Portfolio Theory:\nHarry Markowitz Efficient Frontier defines portfolios that:', target: 'Maximize expected return for a given risk level', bank: ['Maximize', 'expected', 'return', 'for', 'a', 'given', 'risk', 'level'] },
        { original: 'Derivatives:\nContract granting the right (without obligation) to buy or sell an asset at a strike price:', target: 'Option (Call / Put)', bank: ['Option', '(Call', '/', 'Put)', 'Futures', 'Swap', 'Forward'] },
        { original: 'Monetary policy:\nWhich primary tool does a central bank raise to cool overheating inflation?', target: 'Raising the key interest rate', bank: ['Raising', 'the', 'key', 'interest', 'rate', 'Cutting', 'QE'] },
        { original: 'Capital budgeting:\nNet Present Value (NPV) accounts for time value of money through:', target: 'Discounting future cash flows', bank: ['Discounting', 'future', 'cash', 'flows', 'Summing', 'Averaging'] },
        { original: 'CAPM:\nWhich coefficient measures an asset return sensitivity to overall market movements?', target: 'Beta coefficient', bank: ['Beta', 'coefficient', 'Alpha', 'Sharpe', 'Volatility'] }
      ]
    }
  },
  de: {
    math: {
      easy: [
        { original: 'Löse: 24 + 37 = ?', target: '61', bank: ['61', '59', '63', '71', '51'] },
        { original: 'Berechne das Produkt: 7 × 8 = ?', target: '56', bank: ['56', '54', '64', '48', '58'] },
        { original: 'Finde x: x - 15 = 45. Wie groß ist x?', target: '60', bank: ['60', '50', '30', '70', '65'] },
        { original: 'Wie groß ist der Umfang eines Quadrats mit Seitenlänge 6 cm?', target: '24 cm', bank: ['24', 'cm', '36', '12', '18'] },
        { original: 'Kürze den Bruch 12/16 vollständig:', target: '3/4', bank: ['3/4', '2/3', '4/5', '6/8', '1/2'] }
      ],
      medium: [
        { original: 'Löse die lineare Gleichung:\n3x + 14 = 5x - 8\nFinde x:', target: 'x = 11', bank: ['x', '=', '11', '12', '7', '-11'] },
        { original: 'In einem rechtwinkligen Dreieck sind die Katheten 6 cm und 8 cm.\nBerechne die Hypotenuse:', target: '10 cm', bank: ['10', 'cm', '14', '12', '100'] },
        { original: 'Ein Artikel für 4000 € wird um 15% reduziert.\nWie hoch ist der Endpreis?', target: '3400 €', bank: ['3400', '€', '3600', '600', '3200'] },
        { original: 'Vereinfache den Ausdruck:\n(2a + 3b)² - 12ab', target: '4a² + 9b²', bank: ['4a²', '+', '9b²', '-12ab', '4a', '9b'] },
        { original: 'Löse: x² - 7x + 12 = 0.\nGib die Lösungen an:', target: 'x₁ = 3, x₂ = 4', bank: ['x₁', '=', '3,', 'x₂', '4', '-3', '-4'] }
      ],
      hard: [
        { original: 'Olympiade-Aufgabe:\nLöse 2^(2x+1) - 9 × 2^x + 4 = 0:', target: 'x₁ = -1, x₂ = 2', bank: ['x₁', '=', '-1,', 'x₂', '2', '1', '-2'] },
        { original: 'Analysis:\nBerechne f\'(0) für f(x) = ln(x² + 4x + 5):', target: "f'(0) = 4/5", bank: ["f'(0)", '=', '4/5', '2/5', '1/5'] },
        { original: 'Trigonometrie:\nsin²(x) - 3sin(x)cos(x) + 2cos²(x) = 0. Werte für tan(x)?', target: 'tan(x) = 1 oder tan(x) = 2', bank: ['tan(x)', '=', '1', 'oder', '2', '0', '-1'] },
        { original: 'Stereometrie:\nAbstand der windschiefen Geraden AB₁ und BC₁ im Einheitswürfel:', target: '1/√3', bank: ['1/√3', '√3/2', '√2/2', '1/2'] },
        { original: 'Wahrscheinlichkeit:\n5 weiße, 7 schwarze Kugeln. 3 gezogen. P(genau 2 weiß)?', target: '7/22', bank: ['7/22', '5/22', '3/11', '1/2'] }
      ]
    },
    chess: {
      easy: [
        { original: 'Welche Schachfigur zieht ausschließlich diagonal?', target: 'Läufer', bank: ['Läufer', 'Turm', 'Springer', 'Dame', 'Bauer'] },
        { original: 'Welche Figur zieht im L-Sprung und kann über andere Figuren springen?', target: 'Springer', bank: ['Springer', 'Turm', 'König', 'Läufer', 'Dame'] },
        { original: 'Wie heißt der Zug, bei dem König und Turm gemeinsam ziehen?', target: 'Rochade', bank: ['Rochade', 'Schach', 'Matt', 'Patt', 'Schlag'] },
        { original: 'Wie viele Punkte ist eine Schachdame wert?', target: '9 Punkte', bank: ['9', 'Punkte', '5', '3', '10'] },
        { original: 'Wie heißt die Stellung ohne Rettung gegen ein Schachgebot?', target: 'Schachmatt', bank: ['Schachmatt', 'Patt', 'Schach', 'Zugzwang', 'Remis'] }
      ],
      medium: [
        { original: 'Ein Springer greift gleichzeitig König und Dame an. Wie heißt das Motiv?', target: 'Königsgabel', bank: ['Königsgabel', 'Fesselung', 'Spieß', 'Abzug'] },
        { original: 'Eine Figur deckt den eigenen König gegen einen Läufer. Wie heißt das?', target: 'Absolute Fesselung', bank: ['Absolute', 'Fesselung', 'Ablenkung', 'Gabel', 'Spieß'] },
        { original: 'Ein weißer Bauer erreicht die 8. Reihe. Was wählt man meist?', target: 'Eine Dame', bank: ['Eine', 'Dame', 'Springer', 'Turm', 'Läufer'] },
        { original: 'Auf welcher Reihe gelten Türme im Endspiel als besonders stark?', target: 'Auf der 7. Reihe', bank: ['Auf', 'der', '7.', 'Reihe', '8.', '1.'] },
        { original: 'Eine Lage, in der jeder Zug die eigene Stellung verschlechtert:', target: 'Zugzwang', bank: ['Zugzwang', 'Zeitnot', 'Endspiel', 'Eröffnung'] }
      ],
      hard: [
        { original: 'Großmeister-Taktik:\nSchwarzer König auf h8 eingesperrt, weißer Springer setzt Matt auf f7:', target: 'Ersticktes Matt', bank: ['Ersticktes', 'Matt', 'Epaulettenmatt', 'Grundreihenmatt', 'Narrenmatt'] },
        { original: 'Klassisches „Griechisches Geschenk“ gegen h7. Welcher Zug beginnt?', target: 'Läufer schlägt h7 mit Schach (Lxh7+)', bank: ['Läufer', 'schlägt', 'h7', 'mit', 'Schach', '(Lxh7+)', 'Sf3', 'Dh5'] },
        { original: 'En-passant-Regel:\nWann darf ein Bauer en passant schlagen?', target: 'Sofort im unmittelbar nächsten Zug', bank: ['Sofort', 'im', 'unmittelbar', 'nächsten', 'Zug', 'später'] },
        { original: 'Bauernendspiel:\nBeide Könige stehen sich mit einem Feld Abstand gegenüber:', target: 'Königsopposition', bank: ['Königsopposition', 'Triangulation', 'Quadratregel', 'Zugzwang'] },
        { original: 'Turm und Läufer geben abwechselnd Abzugsschachs auf der 7. Reihe:', target: 'Schachmühle', bank: ['Schachmühle', 'Dauerschach', 'Gabel', 'Falle'] }
      ]
    },
    music: {
      easy: [
        { original: 'Wie viele Stammnoten hat unsere Tonleiter (C, D, E, F, G, A, H)?', target: '7 Töne', bank: ['7', 'Töne', '8', '12', '5'] },
        { original: 'Welches Vorzeichen erhöht einen Ton um einen Halbton?', target: 'Kreuz (#)', bank: ['Kreuz', '(#)', 'Be', 'Auflösungszeichen', 'Fermate'] },
        { original: 'Welcher Schlüssel steht meist für hohe Klaviertöne rechts?', target: 'Violinschlüssel', bank: ['Violinschlüssel', 'Bassschlüssel', 'Altschlüssel', 'Tenorschlüssel'] },
        { original: 'Welche Note dauert doppelt so lange wie eine Viertelnote?', target: 'Halbe Note', bank: ['Halbe', 'Note', 'Ganze', 'Achtel'] },
        { original: 'Welche Dynamikangabe bedeutet „leise spielen“?', target: 'Piano (p)', bank: ['Piano', '(p)', 'Forte', '(f)', 'Crescendo'] }
      ],
      medium: [
        { original: 'Das Intervall mit 2 Ganztönen (4 Halbtönen) vom Grundton heißt:', target: 'Große Terz', bank: ['Große', 'Terz', 'Kleine', 'Quarte', 'Quinte'] },
        { original: 'Ein Akkord aus drei übereinandergeschichteten Terzen heißt:', target: 'Dreiklang', bank: ['Dreiklang', 'Septakkord', 'Intervall', 'Cluster'] },
        { original: 'Wie heißt der Dreiklang auf der 5. Stufe (V) in Dur?', target: 'Dominante', bank: ['Dominante', 'Tonika', 'Subdominante', 'Mediante'] },
        { original: 'Welche Kirchentonart ist Dur mit erniedrigter 7. Stufe?', target: 'Mixolydisch', bank: ['Mixolydisch', 'Dorisch', 'Lydisch', 'Phrygisch'] },
        { original: 'Welches Tempo bedeutet „sehr schnell und lebhaft“?', target: 'Presto', bank: ['Presto', 'Andante', 'Adagio', 'Largo'] }
      ],
      hard: [
        { original: 'Harmonie:\nAuflösung von G7 in einen unvollständigen Tonika-Dreiklang in C-Dur:', target: 'C-C-C-E mit verdreifachtem Grundton', bank: ['C-C-C-E', 'mit', 'verdreifachtem', 'Grundton', 'C-E-G'] },
        { original: 'Aus welchen Intervallen besteht ein Dominantseptakkord (C7)?', target: 'Große Terz, reine Quinte, kleine Septime', bank: ['Große', 'Terz,', 'reine', 'Quinte,', 'kleine', 'Septime'] },
        { original: 'Welcher Akkord fungiert als Leittonseptakkord zur Dominante?', target: 'Zwischendominante', bank: ['Zwischendominante', 'Neapolitaner', 'Alteriert', 'Tonika'] },
        { original: 'Polyphone Kompositionsform mit strenger Imitation eines Themas:', target: 'Fuge', bank: ['Fuge', 'Rondo', 'Sonate', 'Kanon'] },
        { original: 'Auf welcher Stufe steht der Neapolitanische Sextakkord?', target: 'Auf der erniedrigten zweiten (bII) Stufe', bank: ['Auf', 'der', 'erniedrigten', 'zweiten', '(bII)', 'Stufe', 'vierten'] }
      ]
    },
    art: {
      easy: [
        { original: 'Nenne die drei Grundfarben der klassischen Malerei:', target: 'Rot, Blau, Gelb', bank: ['Rot,', 'Blau,', 'Gelb', 'Grün', 'Schwarz', 'Weiß'] },
        { original: 'Welche Farbe entsteht beim Mischen von Blau und Gelb?', target: 'Grün', bank: ['Grün', 'Violett', 'Orange', 'Braun'] },
        { original: 'Womit arbeitet man traditionell in der asiatischen Tuschkalligraphie?', target: 'Pinsel und Tusche', bank: ['Pinsel', 'und', 'Tusche', 'Bleistift', 'Kreide'] },
        { original: 'Wie heißt die Verteilung von Licht und Schatten für Plastizität?', target: 'Helldunkel (Chiaroscuro)', bank: ['Helldunkel', '(Chiaroscuro)', 'Silhouette', 'Kontur'] },
        { original: 'Malgenre mit unbelebten Gegenständen wie Blumen und Früchten:', target: 'Stillleben', bank: ['Stillleben', 'Landschaft', 'Porträt', 'Seestück'] }
      ],
      medium: [
        { original: 'Perspektive: Der Punkt auf dem Horizont, in dem Parallelen zusammenlaufen:', target: 'Fluchtpunkt', bank: ['Fluchtpunkt', 'Horizontlinie', 'Zenit', 'Fokus'] },
        { original: 'Farben im Farbkreis direkt gegenüber (z.B. Rot und Grün) heißen:', target: 'Komplementärfarben', bank: ['Komplementärfarben', 'Analogfarben', 'Monochrom', 'Warm'] },
        { original: 'Schwaches Licht auf der Schattenseite einer Kugel durch Umgebung:', target: 'Reflexlicht', bank: ['Reflexlicht', 'Glanzlicht', 'Halbschatten', 'Schlagschatten'] },
        { original: 'Traditionelle japanische Kunst der Tuschkalligraphie:', target: 'Shodo', bank: ['Shodo', 'Ukiyo-e', 'Origami', 'Ikebana'] },
        { original: 'Die Drittel-Regel nähert welches klassische Harmonieverhältnis an?', target: 'Goldener Schnitt', bank: ['Goldener', 'Schnitt', 'Fibonacci', 'Symmetrie'] }
      ],
      hard: [
        { original: 'Renaissance-Technik von Leonardo da Vinci für weiche Übergänge ohne Konturen:', target: 'Sfumato', bank: ['Sfumato', 'Impasto', 'Grisaille', 'Lasur'] },
        { original: 'Kalligraphie: Kontrast zwischen breitem Abstrich und feinster Haarlinie:', target: 'Strichkontrast', bank: ['Strichkontrast', 'Kerning', 'Durchschuss', 'Ligatur'] },
        { original: 'Aktzeichnen: Wie viele Kopfhöhen umfasst ein idealer Erwachsenenkörper?', target: '7,5 bis 8 Kopfhöhen', bank: ['7,5', 'bis', '8', 'Kopfhöhen', '6', '10'] },
        { original: 'Luftperspektive: Wie verändern sich ferne Berge durch die Atmosphäre?', target: 'Sie wirken bläulicher mit geringerem Kontrast', bank: ['Sie', 'wirken', 'bläulicher', 'mit', 'geringerem', 'Kontrast', 'stärker'] },
        { original: 'Grundregel der Ölmalerei gegen Rissbildung beim Trocknen:', target: 'Fett auf mager', bank: ['Fett', 'auf', 'mager', 'nass', 'trocken'] }
      ]
    },
    coding: {
      easy: [
        { original: 'Welcher Datentyp speichert logische Wahrheitswerte true und false?', target: 'Boolean', bank: ['Boolean', 'String', 'Number', 'Array'] },
        { original: 'Welches JavaScript-Schlüsselwort deklariert eine Konstante?', target: 'const', bank: ['const', 'let', 'var', 'def'] },
        { original: 'Welche Schleife eignet sich ideal für feste Wiederholungen von 0 bis N?', target: 'for', bank: ['for', 'while', 'if', 'switch'] },
        { original: 'Welche schlanke Skriptsprache wird oft in Spielen wie Roblox genutzt?', target: 'Lua', bank: ['Lua', 'Python', 'C++', 'Java'] },
        { original: 'Welches Format strukturiert Webseiten im World Wide Web?', target: 'HTML', bank: ['HTML', 'CSS', 'JSON', 'SQL'] }
      ],
      medium: [
        { original: 'Android: Welches Build-System nutzt build.gradle.kts für APK/AAB?', target: 'Gradle', bank: ['Gradle', 'Maven', 'Webpack', 'Vite'] },
        { original: 'Swift: Womit entpackt man Optionals sicher ohne Absturz?', target: 'if let oder guard let', bank: ['if', 'let', 'oder', 'guard', 'force-unwrap'] },
        { original: 'Googles deklaratives UI-Toolkit für Android in Kotlin:', target: 'Jetpack Compose', bank: ['Jetpack', 'Compose', 'Flutter', 'UIKit'] },
        { original: 'Welche .jks-Datei signiert Release-Builds für Google Play?', target: 'KeyStore (.jks)', bank: ['KeyStore', '(.jks)', 'AndroidManifest', 'proguard'] },
        { original: 'Neues Veröffentlichungsformat für Google Play statt monolithischem APK:', target: 'Android App Bundle (.aab)', bank: ['Android', 'App', 'Bundle', '(.aab)', '.apk'] }
      ],
      hard: [
        { original: 'Android NDK: Welche Schnittstelle verbindet Kotlin/Java mit nativem C/C++?', target: 'JNI (Java Native Interface)', bank: ['JNI', '(Java', 'Native', 'Interface)', 'CMake'] },
        { original: 'Swift-Unterschied zwischen struct und class bei der Übergabe:', target: 'Struct ist Werttyp, Class ist Referenztyp', bank: ['Struct', 'ist', 'Werttyp,', 'Class', 'Referenztyp'] },
        { original: 'Kotlin: Leichtgewichtige Nebenläufigkeit mit dem Schlüsselwort suspend:', target: 'Kotlin Coroutines', bank: ['Kotlin', 'Coroutines', 'RxJava', 'Thread'] },
        { original: 'Terminal: Welcher Gradle-Befehl baut ein Release-APK?', target: './gradlew assembleRelease', bank: ['./gradlew', 'assembleRelease', 'build', 'assembleDebug'] },
        { original: 'Welches Tool verkleinert Bytecode mit proguard-rules.pro?', target: 'R8 / ProGuard', bank: ['R8', '/', 'ProGuard', 'D8', 'Lint'] }
      ]
    },
    astronomy: {
      easy: [
        { original: 'Welcher Planet unseres Sonnensystems liegt der Sonne am nächsten?', target: 'Merkur', bank: ['Merkur', 'Venus', 'Mars', 'Erde', 'Jupiter'] },
        { original: 'Welcher Stern bildet das Zentrum unseres Planetensystems?', target: 'Die Sonne', bank: ['Die', 'Sonne', 'Sirius', 'Polaris', 'Beteigeuze'] },
        { original: 'Welcher Planet ist nach Masse und Größe der größte im Sonnensystem?', target: 'Jupiter', bank: ['Jupiter', 'Saturn', 'Uranus', 'Neptun'] },
        { original: 'Wie heißt der einzige natürliche Satellit der Erde?', target: 'Der Mond', bank: ['Der', 'Mond', 'Phobos', 'Titan', 'Europa'] },
        { original: 'Welcher Planet heißt wegen Eisenoxid im Boden der Rote Planet?', target: 'Mars', bank: ['Mars', 'Venus', 'Merkur', 'Jupiter'] }
      ],
      medium: [
        { original: 'Was besagt Johannes Keplers erstes Gesetz über Planetenbahnen?', target: 'Ellipsen mit der Sonne in einem Brennpunkt', bank: ['Ellipsen', 'mit', 'der', 'Sonne', 'in', 'einem', 'Brennpunkt'] },
        { original: 'Objekt nach Sternkollaps, aus dem nicht einmal Licht entkommt:', target: 'Schwarzes Loch', bank: ['Schwarzes', 'Loch', 'Weißer', 'Zwerg', 'Neutronenstern'] },
        { original: 'Gleichmäßige 2,7-Kelvin-Strahlung aus der Zeit nach dem Urknall:', target: 'Kosmische Hintergrundstrahlung', bank: ['Kosmische', 'Hintergrundstrahlung', 'Sonnenwind', 'Gammastrahlung'] },
        { original: 'Welche große Spiralgalaxie ist unser nächster Nachbar?', target: 'Andromedagalaxie (M31)', bank: ['Andromedagalaxie', '(M31)', 'Dreiecksgalaxie', 'Sombrero'] },
        { original: 'Welcher Planet besitzt das prächtigste sichtbare Ringsystem aus Eis?', target: 'Saturn', bank: ['Saturn', 'Jupiter', 'Uranus', 'Neptun'] }
      ],
      hard: [
        { original: 'Grenze um ein Schwarzes Loch, ab der Licht nicht mehr entkommt:', target: 'Ereignishorizont', bank: ['Ereignishorizont', 'Ergosphäre', 'Singularität', 'Photonensphäre'] },
        { original: 'Massenobergrenze (~1,44 Sonnenmassen) für stabile Weiße Zwerge:', target: 'Chandrasekhar-Grenze', bank: ['Chandrasekhar-Grenze', 'Eddington-Limit', 'Jeans-Masse'] },
        { original: 'Welches Gesetz verknüpft Fluchtgeschwindigkeit von Galaxien mit H₀?', target: 'Hubble-Lemaître-Gesetz', bank: ['Hubble-Lemaître-Gesetz', 'Stefan-Boltzmann', 'Doppler'] },
        { original: 'Welche zwei Größen zeigt das Hertzsprung-Russell-Diagramm?', target: 'Leuchtkraft und Oberflächentemperatur', bank: ['Leuchtkraft', 'und', 'Oberflächentemperatur', 'Masse', 'Radius'] },
        { original: 'Hypothetische Energieform für die beschleunigte Expansion (~68%):', target: 'Dunkle Energie', bank: ['Dunkle', 'Energie', 'Dunkle', 'Materie', 'Baryonisch'] }
      ]
    },
    logic: {
      easy: [
        { original: 'Wann ist die Konjunktion „A UND B“ logisch wahr?', target: 'Nur wenn A und B beide wahr sind', bank: ['Nur', 'wenn', 'A', 'und', 'B', 'beide', 'wahr', 'sind', 'falsch'] },
        { original: 'Welches Gesetz besagt, eine Aussage kann nicht zugleich wahr und falsch sein?', target: 'Satz vom Widerspruch', bank: ['Satz', 'vom', 'Widerspruch', 'Identität', 'Dritten'] },
        { original: 'Denkform, die wesentliche Merkmale eines Gegenstands erfasst:', target: 'Begriff', bank: ['Begriff', 'Urteil', 'Schluss', 'Syllogismus'] },
        { original: 'Alle Menschen sind sterblich; Sokrates ist ein Mensch. Schlussfolgerung?', target: 'Sokrates ist sterblich', bank: ['Sokrates', 'ist', 'sterblich', 'unsterblich'] },
        { original: 'Logische Negation (NICHT) einer wahren Aussage (1):', target: 'Falsch (0)', bank: ['Falsch', '(0)', 'Wahr', '(1)', 'Unbestimmt'] }
      ],
      medium: [
        { original: 'De Morgansches Gesetz für ¬(A ∧ B):', target: '¬A ∨ ¬B', bank: ['¬A', '∨', '¬B', '∧', 'A', 'B'] },
        { original: 'Fehlschluss: Verzerrung des gegnerischen Arguments zur leichten Widerlegung:', target: 'Strohmann-Argument', bank: ['Strohmann-Argument', 'Ad', 'hominem', 'Zirkelschluss'] },
        { original: 'Welche Prämisse im Syllogismus enthält das Prädikat der Konklusion?', target: 'Obersatz (Major)', bank: ['Obersatz', '(Major)', 'Untersatz', 'Mittelbegriff'] },
        { original: 'Wann genau ist die Implikation A → B falsch?', target: 'Wenn A wahr und B falsch ist', bank: ['Wenn', 'A', 'wahr', 'und', 'B', 'falsch', 'ist'] },
        { original: 'Schlussverfahren von Einzelfällen auf eine allgemeine Regel:', target: 'Induktion', bank: ['Induktion', 'Deduktion', 'Abduktion', 'Analogie'] }
      ],
      hard: [
        { original: 'Gödels erster Unvollständigkeitssatz über widerspruchsfreie Arithmetiksysteme:', target: 'Enthält wahre, intern unbeweisbare Sätze', bank: ['Enthält', 'wahre,', 'intern', 'unbeweisbare', 'Sätze', 'vollständig'] },
        { original: 'Dualität zwischen Notwendigkeit □P und Möglichkeit ◇P in Modallogik:', target: '□P ≡ ¬◇¬P', bank: ['□P', '≡', '¬◇¬P', '◇P', '□¬P'] },
        { original: 'Wie heißt der Prädikatenlogik-Quantor ∀ („für alle“)?', target: 'Allquantor (∀)', bank: ['Allquantor', '(∀)', 'Existenzquantor', '(∃)', 'Negation'] },
        { original: 'Russellsche Antinomie der Menge aller Mengen, die sich selbst nicht enthalten:', target: 'Sie enthält sich genau dann, wenn sie sich nicht enthält', bank: ['Sie', 'enthält', 'sich', 'genau', 'dann,', 'wenn', 'sie', 'nicht'] },
        { original: 'Welches klassische Gesetz lehnt der Intuitionismus ab?', target: 'Satz vom ausgeschlossenen Dritten (A ∨ ¬A)', bank: ['Satz', 'vom', 'ausgeschlossenen', 'Dritten', '(A', '∨', '¬A)'] }
      ]
    },
    physics: {
      easy: [
        { original: 'In welcher SI-Einheit wird mechanische Kraft gemessen?', target: 'Newton (N)', bank: ['Newton', '(N)', 'Joule', 'Watt', 'Pascal'] },
        { original: 'Wie hoch ist etwa die Lichtgeschwindigkeit im Vakuum?', target: '300.000 km/s', bank: ['300.000', 'km/s', '150.000', '330', 'm/s'] },
        { original: 'Welche Kraft zieht alle Körper zum Erdmittelpunkt?', target: 'Schwerkraft', bank: ['Schwerkraft', 'Reibung', 'Auftrieb', 'Lorentzkraft'] },
        { original: 'Welcher Aggregatzustand behält das Volumen, ändert aber die Form?', target: 'Flüssigkeit', bank: ['Flüssigkeit', 'Festkörper', 'Gas', 'Plasma'] },
        { original: 'Welches Gesetz verknüpft Spannung, Strom und Widerstand (I = U / R)?', target: 'Ohmsches Gesetz', bank: ['Ohmsches', 'Gesetz', 'Coulomb', 'Ampère', 'Faraday'] }
      ],
      medium: [
        { original: 'Wie lautet das Zweite Newtonsche Gesetz?', target: 'F = m × a', bank: ['F', '=', 'm', '×', 'a', 'E', 'mc²'] },
        { original: 'Welche thermodynamische Größe misst die Unordnung eines Systems?', target: 'Entropie', bank: ['Entropie', 'Enthalpie', 'Temperatur', 'Wärme'] },
        { original: 'Stromerzeugung in einem Leiter durch veränderlichen magnetischen Fluss:', target: 'Elektromagnetische Induktion', bank: ['Elektromagnetische', 'Induktion', 'Elektrolyse', 'Polarisation'] },
        { original: 'Wem entspricht die Archimedische Auftriebskraft eines Körpers?', target: 'Gewicht der verdrängten Flüssigkeit', bank: ['Gewicht', 'der', 'verdrängten', 'Flüssigkeit', 'Masse'] },
        { original: 'Richtungsänderung von Licht beim Übergang in ein anderes Medium:', target: 'Lichtbrechung (Refraktion)', bank: ['Lichtbrechung', '(Refraktion)', 'Reflexion', 'Beugung', 'Dispersion'] }
      ],
      hard: [
        { original: 'Welche zwei Größen begrenzt die Heisenbergsche Unschärferelation gleichzeitig?', target: 'Ort und Impuls (Δx·Δp ≥ ℏ/2)', bank: ['Ort', 'und', 'Impuls', '(Δx·Δp', '≥', 'ℏ/2)', 'Spin'] },
        { original: 'Einsteins Masse-Energie-Äquivalenz in der Relativitätstheorie:', target: 'E = m × c²', bank: ['E', '=', 'm', '×', 'c²', 'hν', 'mv'] },
        { original: 'Masseloses Austauschteilchen der elektromagnetischen Wechselwirkung:', target: 'Photon', bank: ['Photon', 'Gluon', 'Graviton', 'Neutrino'] },
        { original: 'Grundgleichung der zeitlichen Entwicklung einer Wellenfunktion:', target: 'Schrödingergleichung', bank: ['Schrödingergleichung', 'Dirac', 'Maxwell'] },
        { original: 'Kernfusion im Sonnenkern zur Umwandlung von Wasserstoff in Helium:', target: 'Proton-Proton-Reaktion', bank: ['Proton-Proton-Reaktion', 'Kernspaltung', 'Betazerfall'] }
      ]
    },
    finance: {
      easy: [
        { original: 'Welche Sparregel empfiehlt, zuerst Geld für sich zurückzulegen?', target: 'Bezahle dich zuerst selbst', bank: ['Bezahle', 'dich', 'zuerst', 'selbst', 'Gib', 'alles'] },
        { original: 'Wie heißt der regelmäßige Ertrag auf ein Bankguthaben?', target: 'Zinssatz', bank: ['Zinssatz', 'Inflation', 'Gebühr', 'Strafe'] },
        { original: 'Allgemeiner Preisanstieg, der die Kaufkraft des Geldes senkt:', target: 'Inflation', bank: ['Inflation', 'Deflation', 'Stagnation', 'Abwertung'] },
        { original: 'Von einer Bank gegen Zinsen geliehenes Geld für feste Laufzeit:', target: 'Kredit', bank: ['Kredit', 'Einlage', 'Dividende', 'Aktie'] },
        { original: 'Strukturierter Plan von Einnahmen und Ausgaben:', target: 'Budget', bank: ['Budget', 'Bilanz', 'Bericht', 'Audit'] }
      ],
      medium: [
        { original: 'Zinsen sowohl auf Startkapital als auch auf frühere Zinsen:', target: 'Zinseszins', bank: ['Zinseszins', 'Einfacher', 'Zins', 'Diskontierung'] },
        { original: 'Verteilung von Kapital auf Aktien, Anleihen, Immobilien und Gold:', target: 'Portfoliodiversifikation', bank: ['Portfoliodiversifikation', 'Hedging', 'Spekulation'] },
        { original: 'Schuldverschreibung mit festen Kuponzahlungen bis zur Fälligkeit:', target: 'Anleihe (Obligation)', bank: ['Anleihe', '(Obligation)', 'Aktie', 'Option'] },
        { original: 'Wie viele Monatsausgaben sollte ein liquider Notgroschen abdecken?', target: '3 bis 6 Monate', bank: ['3', 'bis', '6', 'Monate', '1', '10'] },
        { original: 'Wertpapier, das Eigentum an einem Unternehmen und Dividenden verbrieft:', target: 'Aktie', bank: ['Aktie', 'Anleihe', 'Einlage', 'Wechsel'] }
      ],
      hard: [
        { original: 'Moderne Portfoliotheorie nach Markowitz: Was kennzeichnet die Effizienzgrenze?', target: 'Maximale Rendite bei gegebenem Risiko', bank: ['Maximale', 'Rendite', 'bei', 'gegebenem', 'Risiko', 'Verlust'] },
        { original: 'Derivat mit Kauf- oder Verkaufsrecht (ohne Pflicht) zum Basispreis:', target: 'Option (Call / Put)', bank: ['Option', '(Call', '/', 'Put)', 'Future', 'Swap'] },
        { original: 'Welches Hauptinstrument hebt die Zentralbank zur Inflationsbekämpfung an?', target: 'Erhöhung des Leitzinses', bank: ['Erhöhung', 'des', 'Leitzinses', 'Senkung', 'Gelddruck'] },
        { original: 'Wie berücksichtigt der Kapitalwert (NPV) den Zeitwert des Geldes?', target: 'Diskontierung künftiger Cashflows', bank: ['Diskontierung', 'künftiger', 'Cashflows', 'Summierung'] },
        { original: 'CAPM-Kennzahl für die Marktempfindlichkeit einer Aktie:', target: 'Beta-Koeffizient', bank: ['Beta-Koeffizient', 'Alpha', 'Sharpe', 'Volatilität'] }
      ]
    }
  }
};
