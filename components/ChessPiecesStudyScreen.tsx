import React, { useState, useMemo, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { ChessPieceIcon, ChessColor, CHESS_UNICODE } from './ChessPieceIcon';
import { CloseIcon, VolumeIcon, SparklesIcon, StarIcon, CheckCircleIcon, ArrowRightIcon } from './Icons';
import { UserProgress } from '../types';

export interface ChessPiecesStudyProps {
  user: UserProgress;
  onUpdateUser: (updater: (prev: UserProgress) => UserProgress) => void;
  playSound: (sound: string) => void;
  onClose: () => void;
  isLightMode?: boolean;
  currentCourseId?: string;
  onSpeakText?: (text: string) => void;
}

export type ChessPieceKey = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';

export interface PieceData {
  key: ChessPieceKey;
  nameRu: string;
  nameEn: string;
  symbolW: string;
  symbolB: string;
  points: number | string;
  categoryRu: string;
  categoryEn: string;
  notationRu: string;
  notationEn: string;
  summaryRu: string;
  summaryEn: string;
  movementRu: string[];
  movementEn: string[];
  specialRu: string[];
  specialEn: string[];
  proTipRu: string;
  proTipEn: string;
  defaultSquare: { file: number; rank: number }; // 0-7, 0-7
}

export const CHESS_PIECES_DATA: Record<ChessPieceKey, PieceData> = {
  p: {
    key: 'p',
    nameRu: 'Пешка',
    nameEn: 'Pawn',
    symbolW: '♙',
    symbolB: '♟',
    points: 1,
    categoryRu: 'Базовая пехота (душа шахмат)',
    categoryEn: 'Infantry (Soul of Chess)',
    notationRu: 'Без буквы (e4, d5, exd5)',
    notationEn: 'No letter (e4, d5, exd5)',
    summaryRu: 'Самая многочисленная фигура на доске. Ходит только вперёд, бьёт по диагонали на 1 клетку.',
    summaryEn: 'Most numerous unit. Moves forward only, captures 1 square diagonally forward.',
    movementRu: [
      'Ходит строго вперёд на 1 поле.',
      'Из начального положения (2-я горизонталь для белых, 7-я для чёрных) может пойти сразу на 2 поля вперёд.',
      'Никогда не может ходить назад или перепрыгивать фигуры.',
      'Бьёт чужие фигуры строго на 1 клетку по диагонали вперёд.'
    ],
    movementEn: [
      'Moves straight forward 1 square at a time.',
      'From starting rank (2nd for White, 7th for Black), it can move 2 squares forward.',
      'Can never move backwards or jump over other pieces.',
      'Captures strictly 1 square diagonally forward.'
    ],
    specialRu: [
      '⚡ Взятие на проходе (En Passant): если вражеская пешка перепрыгнула битое поле двойным ходом со старта, её можно срубить на следующем же ходе.',
      '👑 Превращение (Promotion): достигнув противоположного края доски (8-я для белых, 1-я для чёрных), пешка обязана превратиться в Ферзя, Ладью, Слона или Коня!'
    ],
    specialEn: [
      '⚡ En Passant: If an enemy pawn leaps past an attacked square on its two-square first move, it can be captured as if it had only moved one square.',
      '👑 Promotion: Reaching the enemy back rank transforms the pawn into a Queen, Rook, Bishop, or Knight!'
    ],
    proTipRu: '«Пешки — это душа шахмат» (Франсуа Филидор). Пешечная структура задаёт весь план игры: открытые линии, слабые поля и базу для атаки.',
    proTipEn: '"Pawns are the soul of chess" (François-André Danican Philidor). Pawn structures dictate board geometry and outposts.',
    defaultSquare: { file: 4, rank: 1 } // e2
  },
  n: {
    key: 'n',
    nameRu: 'Конь',
    nameEn: 'Knight',
    symbolW: '♘',
    symbolB: '♞',
    points: 3,
    categoryRu: 'Лёгкая фигура (мастер прыжков и вилок)',
    categoryEn: 'Minor Piece (Master of Jumps & Forks)',
    notationRu: 'К (например, Кf3, Кbd7)',
    notationEn: 'N (e.g. Nf3, Nbd7)',
    summaryRu: 'Единственная фигура, умеющая перепрыгивать через препятствия! Ходит замысловатой буквой «Г».',
    summaryEn: 'The only piece that leaps over other pieces! Moves in an intricate "L-shape".',
    movementRu: [
      'Ходит буквой «Г»: 2 клетки в одну сторону (по вертикали или горизонтали) и 1 клетку перпендикулярно вбок.',
      'С любого поля у коня в центре может быть до 8 доступных ходов.',
      'Бьёт чужие фигуры точно на том поле, куда приземляется.',
      'Всегда меняет цвет поля: начав ход на белом, приземлится строго на чёрное, и наоборот.'
    ],
    movementEn: [
      'Moves in an "L-shape": 2 squares in one orthogonal direction and 1 square perpendicularly.',
      'From a central square, a Knight controls up to 8 squares simultaneously.',
      'Captures whichever enemy piece sits on its landing square.',
      'Always alternates square colors: leaping from white lands strictly on black, and vice-versa.'
    ],
    specialRu: [
      '🦘 Прыжок через преграды: коню не мешают ни свои, ни вражеские фигуры между начальным и конечным полем.',
      '🍴 «Вилка»: конь идеален для нанесения двойных и тройных ударов по незащищённым фигурам и королю.'
    ],
    specialEn: [
      '🦘 Leaping: No obstacles can block a Knight. It leaps directly to its landing square.',
      '🍴 The Royal Fork: Knights are notorious for attacking King and Queen simultaneously.'
    ],
    proTipRu: '«Конь на краю доски стоит плохо» (Тарраш). В центре конь бьёт 8 полей, а в углу всего 2! В закрытых позициях конь сильнее слона.',
    proTipEn: '"A knight on the rim is dim" (Tarrasch). In the center it covers 8 squares, in a corner just 2! Excels in closed positions.',
    defaultSquare: { file: 6, rank: 2 } // g3 / f3
  },
  b: {
    key: 'b',
    nameRu: 'Слон',
    nameEn: 'Bishop',
    symbolW: '♗',
    symbolB: '♝',
    points: 3,
    categoryRu: 'Лёгкая дальнобойная фигура (снайпер диагоналей)',
    categoryEn: 'Minor Piece (Diagonal Sniper)',
    notationRu: 'С (например, Сb5, Сxf7)',
    notationEn: 'B (e.g. Bb5, Bxf7)',
    summaryRu: 'Дальнобойная фигура, рассекающая доску по диагоналям. Бывает белопольным и чернопольным.',
    summaryEn: 'Long-range sniper darting across diagonals. Forever bound to either light or dark squares.',
    movementRu: [
      'Ходит по диагоналям на любое расстояние при условии, что путь свободен.',
      'Не может перепрыгивать через свои или чужие фигуры.',
      'Белопольный слон ходит ВСЮ партию только по белым полям (32 клетки).',
      'Чернопольный слон ходит ВСЮ партию только по тёмным полям (32 клетки).'
    ],
    movementEn: [
      'Moves diagonally as far as it likes through unobstructed squares.',
      'Cannot jump over friendly or opposing pieces.',
      'Light-squared bishop travels only on light squares (32 squares total).',
      'Dark-squared bishop travels only on dark squares (32 squares total).'
    ],
    specialRu: [
      '⚔️ Преимущество двух слонов: пара слонов взаимно дополняет друг друга, держа под прицелом обе цветные сетки доски.',
      '🛡️ Фианкетто: вывод слона на поля g2/b2/g7/b7 для контроля главной диагонали всей доски (a1-h8 / h1-a8).'
    ],
    specialEn: [
      '⚔️ Bishop Pair Advantage: Two bishops control both color complexes and dominate open board files.',
      '🛡️ Fianchetto: Placing the bishop on g2/b2/g7/b7 dominates the longest board diagonal.'
    ],
    proTipRu: 'Остерегайтесь «плохого слона»: если ваши пешки застряли на полях того же цвета, что и ваш слон, они блокируют его дальнобойность.',
    proTipEn: 'Beware the "Bad Bishop": If your own pawns clutter the same color squares as your bishop, they severely limit its range.',
    defaultSquare: { file: 2, rank: 3 } // c4
  },
  r: {
    key: 'r',
    nameRu: 'Ладья',
    nameEn: 'Rook',
    symbolW: '♖',
    symbolB: '♜',
    points: 5,
    categoryRu: 'Тяжёлая фигура (страж открытых линий)',
    categoryEn: 'Major Piece (Ruler of Open Files)',
    notationRu: 'Л (например, Лe1, Лad1)',
    notationEn: 'R (e.g. Re1, Rad1)',
    summaryRu: 'Мощная тяжёлая фигура, контролирующая горизонтали и вертикали. Участвует в рокировке.',
    summaryEn: 'A powerhouse controlling ranks and files. Key partner in king safety through castling.',
    movementRu: [
      'Ходит по прямым вертикалям и горизонталям на любое количество свободных полей.',
      'Не умеет перепрыгивать через стоящие на пути фигуры.',
      'В эндшпиле способна поставить одинокому королю линейный мат вместе с ладьёй или королём.',
      'Бьёт первую встреченную вражескую фигуру на своём луче.'
    ],
    movementEn: [
      'Moves horizontally along ranks and vertically along files across any distance.',
      'Cannot leap over obstacles in its path.',
      'In endgames, single-handedly creates mating nets alongside friendly king or rook.',
      'Captures the first enemy piece lying in its direct line of fire.'
    ],
    specialRu: [
      '🏰 Рокировка: особый совместный ход с королём (0-0 короткая или 0-0-0 длинная). Король смещается на 2 клетки к ладье, ладья перепрыгивает.',
      '🍖 «Обжорный ряд»: ладья на 7-й (для белых) или 2-й (для чёрных) горизонтали терроризирует пешки и связывает короля противника.'
    ],
    specialEn: [
      '🏰 Castling: Unique joint move with the king (0-0 kingside, 0-0-0 queenside). King hops 2 squares, rook jumps over.',
      '🍖 "Pigs on the 7th": Rooks placed on the 7th rank (2nd for black) devours pawns and traps the defending king.'
    ],
    proTipRu: 'Захватывайте ладьями открытые вертикали! Сдвоенные ладьи («батарея Алехина») обладают колоссальной сокрушительной силой.',
    proTipEn: 'Seize open files! Doubled rooks (Alekhine’s gun) deliver devastating breakthrough power.',
    defaultSquare: { file: 3, rank: 4 } // d5
  },
  q: {
    key: 'q',
    nameRu: 'Ферзь',
    nameEn: 'Queen',
    symbolW: '♕',
    symbolB: '♛',
    points: 9,
    categoryRu: 'Тяжёлая фигура (самая сильная в шахматах)',
    categoryEn: 'Major Piece (Most Powerful Unit)',
    notationRu: 'Ф (например, Фh5, Фxf7#)',
    notationEn: 'Q (e.g. Qh5, Qxf7#)',
    summaryRu: 'Абсолютная мощь на доске: объединяет силу Ладьи и Слона во всех 8 направлениях.',
    summaryEn: 'Supreme authority on the board: Combines the sweeping power of both Rook and Bishop.',
    movementRu: [
      'Ходит на любое расстояние по вертикалям, горизонталям и всем диагоналям.',
      'В центре свободной доски держит под контролем колоссальные 27 полей!',
      'Не умеет перепрыгивать через фигуры.',
      'Бьёт чужие фигуры в любом направлении своего луча.'
    ],
    movementEn: [
      'Moves any distance along files, ranks, and diagonals.',
      'Controls a staggering 27 squares from the board center!',
      'Cannot jump over other pieces.',
      'Captures in any direction along its clear vector.'
    ],
    specialRu: [
      '⚠️ Не выводите ферзя слишком рано в дебюте! Противник разовьёт коней и слонов с темпом, постоянно атакуя вашего ферзя.',
      '🎯 Смертоносная связка: ферзь в тандеме со слоном или конем способен поставить детский мат или разрушить прикрытие рокировки.'
    ],
    specialEn: [
      '⚠️ Avoid premature queen raids! Opponents will develop minor pieces with tempo while you waste moves retreating.',
      '🎯 Deadly coordination: Queen supported by Bishop or Knight delivers quick checkmates (like Scholar’s mate).'
    ],
    proTipRu: 'Ферзь равен 9 пешкам, или 3 лёгким фигурам, или двум ладьям! Берегите ферзя до перехода в миттельшпиль.',
    proTipEn: 'Queen equals 9 pawns, 3 minor pieces, or nearly two rooks! Shield your queen until middle-game tactics unfold.',
    defaultSquare: { file: 3, rank: 3 } // d4
  },
  k: {
    key: 'k',
    nameRu: 'Король',
    nameEn: 'King',
    symbolW: '♔',
    symbolB: '♚',
    points: 'Бесценен (∞)',
    categoryRu: 'Глава армии (цель игры)',
    categoryEn: 'Supreme Leader (Game Objective)',
    notationRu: 'Кр (например, Крg1, Крf8)',
    notationEn: 'K (e.g. Kg1, Kf8)',
    summaryRu: 'Сердце армии. Его потеря означает мат и конец партии. Не может находиться под ударом!',
    summaryEn: 'The heartbeat of the army. Checkmate to the king ends the game instantly. Cannot enter check!',
    movementRu: [
      'Ходит на 1 клетку в любом направлении: по горизонтали, вертикали или диагонали.',
      'Никогда не может сделать ход на поле, которое простреливается фигурой противника (шах).',
      'Два короля не могут подойти вплотную друг к другу — между ними всегда обязана оставаться минимум 1 клетка!',
      'Бьёт любую незащищённую фигуру противника на соседней клетке.'
    ],
    movementEn: [
      'Steps 1 square in any direction: orthogonally or diagonally.',
      'Cannot step onto any square controlled by an enemy piece (check).',
      'Two kings can never stand adjacent to each other — at least one square must separate them!',
      'Captures any unprotected enemy piece on an adjacent square.'
    ],
    specialRu: [
      '🛡️ Рокировка (Castling): прячет короля в безопасный угол и одновременно вводит ладью в бой. Нельзя делать под шахом или через битые поля.',
      '🕊️ Пат (Ничья): если королю не объявлен шах, но у стороны нет ни единого разрешённого хода, фиксируется ничья!'
    ],
    specialEn: [
      '🛡️ Castling: Tucks the king safely away while activating a rook. Illegal when in check or passing through check.',
      '🕊️ Stalemate: If king is not in check but player has zero legal moves left, the game is declared a draw!'
    ],
    proTipRu: 'В начале партии короля нужно прятать в рокировку, а в эндшпиле король превращается в грозного бойца, спешащего в центр!',
    proTipEn: 'In opening and middlegame, tuck your king away. In the endgame, activate your king aggressively toward the center!',
    defaultSquare: { file: 4, rank: 3 } // e4
  }
};

export interface QuizQuestion {
  id: string;
  pieceKey: ChessPieceKey;
  questionRu: string;
  questionEn: string;
  optionsRu: string[];
  optionsEn: string[];
  correctIndex: number;
  explanationRu: string;
  explanationEn: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    pieceKey: 'n',
    questionRu: 'Какая фигура в шахматах — единственная, которая умеет перепрыгивать через любые другие фигуры?',
    questionEn: 'Which chess piece is the only one that can leap over other pieces?',
    optionsRu: ['Конь', 'Слон', 'Ферзь', 'Ладья'],
    optionsEn: ['Knight', 'Bishop', 'Queen', 'Rook'],
    correctIndex: 0,
    explanationRu: 'Только Конь обладает способностью перепрыгивать препятствия своим ходом буквой «Г»!',
    explanationEn: 'Only the Knight has the special ability to leap over friendly and enemy pieces alike!'
  },
  {
    id: 'q2',
    pieceKey: 'q',
    questionRu: 'Какова относительная ценность Ферзя в пешечном эквиваленте?',
    questionEn: 'What is the relative point value of the Queen in pawns?',
    optionsRu: ['5 пешек', '7 пешек', '9 пешек', '3 пешки'],
    optionsEn: ['5 pawns', '7 pawns', '9 pawns', '3 pawns'],
    correctIndex: 2,
    explanationRu: 'Ферзь оценивается в 9 пешек — это самая дорогая и мощная фигура на доске!',
    explanationEn: 'The Queen is valued at 9 pawns, making it the most potent combatant on the board.'
  },
  {
    id: 'q3',
    pieceKey: 'p',
    questionRu: 'На сколько клеток вперёд может сделать первый ход пешка со своей исходной позиции?',
    questionEn: 'How many squares forward can a pawn advance on its first move from the start?',
    optionsRu: ['Только на 1 клетку', 'На 1 или на 2 клетки', 'На сколько угодно', 'На 3 клетки'],
    optionsEn: ['Only 1 square', '1 or 2 squares', 'As far as desired', '3 squares'],
    correctIndex: 1,
    explanationRu: 'Со 2-й горизонтали (белые) или 7-й (чёрные) пешка имеет право пойти на 1 или 2 клетки вперёд!',
    explanationEn: 'From its starting rank, a pawn can advance either 1 or 2 squares forward if unobstructed.'
  },
  {
    id: 'q4',
    pieceKey: 'b',
    questionRu: 'Какая фигура передвигается исключительно по диагоналям и никогда не меняет цвет своего поля?',
    questionEn: 'Which piece moves purely along diagonals and never changes the square color it lands on?',
    optionsRu: ['Ладья', 'Слон', 'Король', 'Конь'],
    optionsEn: ['Rook', 'Bishop', 'King', 'Knight'],
    correctIndex: 1,
    explanationRu: 'Слон привязан к одному цвету: белопольный слон никогда не сможет оказаться на чёрном поле!',
    explanationEn: 'The Bishop is color-bound: a light-squared bishop never touches a dark square!'
  },
  {
    id: 'q5',
    pieceKey: 'p',
    questionRu: 'Что происходит, когда пешка добирается до самого противоположного края доски?',
    questionEn: 'What happens when a pawn reaches the furthest opposite rank on the board?',
    optionsRu: ['Она покидает доску', 'Превращение в ферзя, ладью, слона или коня', 'Она начинает ходить назад', 'Король получает дополнительную жизнь'],
    optionsEn: ['It leaves the board', 'Promotion to Queen, Rook, Bishop or Knight', 'It begins moving backwards', 'King gains an extra life'],
    correctIndex: 1,
    explanationRu: 'Это правило «Превращения пешки» (Promotion). Обычно превращают в сильнейшую фигуру — Ферзя!',
    explanationEn: 'This is pawn promotion: turning into a Queen, Rook, Bishop, or Knight of the same color!'
  },
  {
    id: 'q6',
    pieceKey: 'r',
    questionRu: 'Какая фигура участвует в рокировке вместе с Королём?',
    questionEn: 'Which piece participates in castling alongside the King?',
    optionsRu: ['Ферзь', 'Слон', 'Ладья', 'Конь'],
    optionsEn: ['Queen', 'Bishop', 'Rook', 'Knight'],
    correctIndex: 2,
    explanationRu: 'Рокировка — это совместный защитный ход Короля и Ладьи.',
    explanationEn: 'Castling is a joint defensive maneuver executed specifically between King and Rook.'
  },
  {
    id: 'q7',
    pieceKey: 'k',
    questionRu: 'Может ли Король сделать ход на поле, которое находится под атакой вражеской фигуры?',
    questionEn: 'Can the King make a move onto a square controlled by an enemy piece?',
    optionsRu: ['Да, если рядом нет своих фигур', 'Нет, король не может вставать под шах', 'Да, если это диагональный ход', 'Только в эндшпиле'],
    optionsEn: ['Yes, if no friendly pieces are nearby', 'No, the King can never walk into check', 'Yes, only on diagonals', 'Only during endgames'],
    correctIndex: 1,
    explanationRu: 'Король никогда не имеет права вставать под удар (шах) — это строго запрещённый ход.',
    explanationEn: 'Walking into check is strictly illegal under the official laws of chess.'
  },
  {
    id: 'q8',
    pieceKey: 'r',
    questionRu: 'Сколько очков стоит Ладья в стандартной шкале ценности фигур?',
    questionEn: 'How many points is a Rook worth in standard piece evaluation?',
    optionsRu: ['3 очка', '5 очков', '9 очков', '1 очко'],
    optionsEn: ['3 points', '5 points', '9 points', '1 point'],
    correctIndex: 1,
    explanationRu: 'Ладья — тяжёлая фигура и оценивается ровно в 5 пешек.',
    explanationEn: 'The Rook is a major piece worth 5 pawns.'
  },
  {
    id: 'q9',
    pieceKey: 'k',
    questionRu: 'Как называется ситуация, когда королю не объявлен шах, но у стороны нет ни одного легального хода?',
    questionEn: 'What is it called when the king is NOT in check, but a player has zero legal moves?',
    optionsRu: ['Мат', 'Пат (Ничья)', 'Цугцванг', 'Вечный шах'],
    optionsEn: ['Checkmate', 'Stalemate (Draw)', 'Zugzwang', 'Perpetual Check'],
    correctIndex: 1,
    explanationRu: 'Это Пат! При пате объявляется ничья, даже если у соперника огромное материальное преимущество.',
    explanationEn: 'That is Stalemate! It results in an immediate draw, even against overwhelming material.'
  },
  {
    id: 'q10',
    pieceKey: 'n',
    questionRu: 'Если Конь начинает ход с белого поля, на поле какого цвета он ОБЯЗАТЕЛЬНО приземлится?',
    questionEn: 'If a Knight leaps from a white square, what color square MUST it land on?',
    optionsRu: ['Всегда на чёрное', 'Всегда на белое', 'На любое по выбору игрока', 'Зависит от хода короля'],
    optionsEn: ['Always on a black square', 'Always on a white square', 'Player can choose', 'Depends on King position'],
    correctIndex: 0,
    explanationRu: 'Геометрия хода коня такова, что он ВСЕГДА меняет цвет поля при каждом своём ходе!',
    explanationEn: 'The L-hop geometry dictates that the Knight strictly alters square colors every single move.'
  }
];

export const ChessPiecesStudyScreen: React.FC<ChessPiecesStudyProps> = ({
  user,
  onUpdateUser,
  playSound,
  onClose,
  isLightMode = false,
  onSpeakText
}) => {
  const isRu = (user.language || 'ru') === 'ru';
  const [activeTab, setActiveTab] = useState<'encyclopedia' | 'trainer' | 'values'>('encyclopedia');
  const [selectedPieceKey, setSelectedPieceKey] = useState<ChessPieceKey>('p');
  const [pieceColor, setPieceColor] = useState<ChessColor>('w');

  // Board position of the active piece in interactive mode
  const currentPieceData = CHESS_PIECES_DATA[selectedPieceKey];
  const [boardPos, setBoardPos] = useState<{ file: number; rank: number }>(currentPieceData.defaultSquare);
  const [showDummyTargets, setShowDummyTargets] = useState<boolean>(true);

  // Trainer state
  const [quizIdx, setQuizIdx] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [completedQuizzes, setCompletedQuizzes] = useState<string[]>([]);

  // Update board piece position when switching pieces
  const handleSelectPiece = useCallback((key: ChessPieceKey) => {
    playSound('click');
    setSelectedPieceKey(key);
    setBoardPos(CHESS_PIECES_DATA[key].defaultSquare);
  }, [playSound]);

  // Audio speech
  const handlePronounce = useCallback((text: string) => {
    playSound('click');
    if (onSpeakText) {
      onSpeakText(text);
    }
  }, [playSound, onSpeakText]);

  // Compute legal moves on the 8x8 interactive board
  const legalMoves = useMemo(() => {
    const { file: f, rank: r } = boardPos;
    const moves: { file: number; rank: number; isCapture?: boolean }[] = [];

    const isValid = (x: number, y: number) => x >= 0 && x < 8 && y >= 0 && y < 8;

    switch (selectedPieceKey) {
      case 'p': {
        const dir = pieceColor === 'w' ? 1 : -1;
        const startRank = pieceColor === 'w' ? 1 : 6;
        // 1 step forward
        if (isValid(f, r + dir)) moves.push({ file: f, rank: r + dir });
        // 2 steps from start
        if (r === startRank && isValid(f, r + 2 * dir)) {
          moves.push({ file: f, rank: r + 2 * dir });
        }
        // Diagonal captures
        if (isValid(f - 1, r + dir)) moves.push({ file: f - 1, rank: r + dir, isCapture: true });
        if (isValid(f + 1, r + dir)) moves.push({ file: f + 1, rank: r + dir, isCapture: true });
        break;
      }
      case 'n': {
        const hops = [
          [-2, -1], [-2, 1], [-1, -2], [-1, 2],
          [1, -2], [1, 2], [2, -1], [2, 1]
        ];
        hops.forEach(([dx, dy]) => {
          if (isValid(f + dx, r + dy)) {
            moves.push({ file: f + dx, rank: r + dy });
          }
        });
        break;
      }
      case 'b': {
        const dirs = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
        dirs.forEach(([dx, dy]) => {
          for (let step = 1; step < 8; step++) {
            const nx = f + dx * step;
            const ny = r + dy * step;
            if (!isValid(nx, ny)) break;
            moves.push({ file: nx, rank: ny });
          }
        });
        break;
      }
      case 'r': {
        const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        dirs.forEach(([dx, dy]) => {
          for (let step = 1; step < 8; step++) {
            const nx = f + dx * step;
            const ny = r + dy * step;
            if (!isValid(nx, ny)) break;
            moves.push({ file: nx, rank: ny });
          }
        });
        break;
      }
      case 'q': {
        const dirs = [
          [1, 0], [-1, 0], [0, 1], [0, -1],
          [1, 1], [1, -1], [-1, 1], [-1, -1]
        ];
        dirs.forEach(([dx, dy]) => {
          for (let step = 1; step < 8; step++) {
            const nx = f + dx * step;
            const ny = r + dy * step;
            if (!isValid(nx, ny)) break;
            moves.push({ file: nx, rank: ny });
          }
        });
        break;
      }
      case 'k': {
        const dirs = [
          [1, 0], [-1, 0], [0, 1], [0, -1],
          [1, 1], [1, -1], [-1, 1], [-1, -1]
        ];
        dirs.forEach(([dx, dy]) => {
          if (isValid(f + dx, r + dy)) {
            moves.push({ file: f + dx, rank: r + dy });
          }
        });
        break;
      }
    }
    return moves;
  }, [boardPos, selectedPieceKey, pieceColor]);

  // Handle board square click
  const handleSquareClick = (file: number, rank: number) => {
    // If user clicks a square, relocate piece there to inspect moves from that square!
    playSound('chess_move');
    setBoardPos({ file, rank });
  };

  // Trainer submit
  const handleQuizSubmit = () => {
    if (selectedOption === null) return;
    const currentQ = QUIZ_QUESTIONS[quizIdx];
    const isCorrect = selectedOption === currentQ.correctIndex;
    setIsAnswerSubmitted(true);

    if (isCorrect) {
      playSound('correct');
      setScore((prev) => prev + 1);
      if (!completedQuizzes.includes(currentQ.id)) {
        setCompletedQuizzes((prev) => [...prev, currentQ.id]);
        // Award XP
        onUpdateUser((prev) => ({
          ...prev,
          xp: (prev.xp || 0) + 15
        }));
        try {
          confetti({
            particleCount: 40,
            spread: 60,
            origin: { y: 0.7 }
          });
        } catch {}
      }
    } else {
      playSound('wrong');
    }
  };

  const handleNextQuestion = () => {
    playSound('click');
    setIsAnswerSubmitted(false);
    setSelectedOption(null);
    setQuizIdx((prev) => (prev + 1) % QUIZ_QUESTIONS.length);
  };

  const filesLabel = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

  return (
    <div className={`min-h-screen w-full pb-28 pt-4 px-3 sm:px-6 transition-colors duration-200 ${
      isLightMode ? 'bg-slate-50 text-slate-800' : 'bg-duo-dark text-white'
    }`}>
      {/* Top Bar */}
      <div className="max-w-5xl mx-auto flex items-center justify-between border-b pb-4 mb-6 border-slate-700/50">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-3xl shadow-inner">
            ♟️
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight">
                {isRu ? 'Изучение фигур шахматы' : 'Chess Pieces Study'}
              </h1>
              <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                {isRu ? 'Курс не язык • Навык' : 'Non-Language • Skill'}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              {isRu
                ? 'Интерактивный атлас фигур, правила ходов, визуальный тренажер и ценность'
                : 'Interactive piece atlas, movement patterns, visual trainer and values'}
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            playSound('click');
            onClose();
          }}
          className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer flex items-center gap-1.5 font-bold text-sm border border-slate-700"
          title={isRu ? 'Назад к карте курса' : 'Back to Course Map'}
        >
          <CloseIcon className="w-5 h-5" />
          <span className="hidden sm:inline">{isRu ? 'Закрыть' : 'Close'}</span>
        </button>
      </div>

      {/* Main Tabs Navigation */}
      <div className="max-w-5xl mx-auto mb-6 flex items-center justify-center gap-2 sm:gap-3 bg-slate-900/60 p-1.5 rounded-2xl border border-slate-800">
        <button
          onClick={() => {
            playSound('click');
            setActiveTab('encyclopedia');
          }}
          className={`flex-1 py-2.5 px-3 rounded-xl font-black text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === 'encyclopedia'
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/40'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
          }`}
        >
          <span>📖</span>
          <span>{isRu ? 'Фигуры и правила' : 'Pieces & Movement'}</span>
        </button>

        <button
          onClick={() => {
            playSound('click');
            setActiveTab('trainer');
          }}
          className={`flex-1 py-2.5 px-3 rounded-xl font-black text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === 'trainer'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
          }`}
        >
          <span>🎯</span>
          <span>{isRu ? 'Тренажер и тест' : 'Interactive Trainer'}</span>
          <span className="text-[10px] bg-amber-400/20 text-amber-300 border border-amber-400/30 px-1.5 py-0.2 rounded-full font-bold">
            +15 XP
          </span>
        </button>

        <button
          onClick={() => {
            playSound('click');
            setActiveTab('values');
          }}
          className={`flex-1 py-2.5 px-3 rounded-xl font-black text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === 'values'
              ? 'bg-amber-600 text-white shadow-lg shadow-amber-900/40'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
          }`}
        >
          <span>⚖️</span>
          <span>{isRu ? 'Ценность и нотация' : 'Values & Notation'}</span>
        </button>
      </div>

      {/* TAB 1: PIECE ENCYCLOPEDIA & INTERACTIVE BOARD */}
      {activeTab === 'encyclopedia' && (
        <div className="max-w-5xl mx-auto space-y-6">
          {/* Piece Selector Buttons */}
          <div className="grid grid-cols-6 gap-2 sm:gap-3">
            {(['p', 'n', 'b', 'r', 'q', 'k'] as ChessPieceKey[]).map((key) => {
              const p = CHESS_PIECES_DATA[key];
              const isSelected = selectedPieceKey === key;
              return (
                <button
                  key={key}
                  onClick={() => handleSelectPiece(key)}
                  className={`flex flex-col items-center justify-center p-2 sm:p-3 rounded-2xl border-2 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-500/15 shadow-lg scale-102 ring-2 ring-emerald-500/30'
                      : 'border-slate-700/60 bg-slate-800/40 hover:bg-slate-800 hover:border-slate-600'
                  }`}
                >
                  <div className="w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center drop-shadow">
                    <ChessPieceIcon type={key} color={pieceColor} className="w-8 h-8 sm:w-10 sm:h-10" />
                  </div>
                  <span className={`text-[11px] sm:text-xs font-black mt-1 leading-tight ${isSelected ? 'text-emerald-400' : 'text-slate-300'}`}>
                    {isRu ? p.nameRu : p.nameEn}
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold">
                    {p.points} {typeof p.points === 'number' ? (isRu ? 'очк.' : 'pts') : ''}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Color Switch & Pronunciation Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/40 p-3 rounded-2xl border border-slate-800">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-400">
                {isRu ? 'Цвет фигур:' : 'Piece Color:'}
              </span>
              <button
                onClick={() => {
                  playSound('click');
                  setPieceColor('w');
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                  pieceColor === 'w'
                    ? 'bg-white text-slate-900 shadow-md ring-2 ring-emerald-400'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <span>⚪</span> {isRu ? 'Белые' : 'White'}
              </button>
              <button
                onClick={() => {
                  playSound('click');
                  setPieceColor('b');
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                  pieceColor === 'b'
                    ? 'bg-slate-950 text-white shadow-md ring-2 ring-emerald-400 border border-slate-700'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <span>⚫</span> {isRu ? 'Чёрные' : 'Black'}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handlePronounce(`${isRu ? currentPieceData.nameRu : currentPieceData.nameEn}. ${isRu ? currentPieceData.summaryRu : currentPieceData.summaryEn}`)}
                className="px-3 py-1.5 rounded-xl bg-blue-600/30 border border-blue-500/40 text-blue-300 hover:bg-blue-600/50 hover:text-white transition-all flex items-center gap-1.5 text-xs font-black cursor-pointer"
                title={isRu ? 'Озвучить описание фигуры' : 'Speak piece description'}
              >
                <VolumeIcon className="w-4 h-4" />
                <span>{isRu ? 'Озвучить фигуру' : 'Pronounce'}</span>
              </button>

              <button
                onClick={() => {
                  playSound('click');
                  setBoardPos(currentPieceData.defaultSquare);
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all cursor-pointer"
              >
                🔄 {isRu ? 'Сброс поля' : 'Reset Square'}
              </button>
            </div>
          </div>

          {/* Interactive Board & Details Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Interactive 8x8 Board (Left 6/12 cols) */}
            <div className="lg:col-span-6 bg-slate-900/60 p-4 rounded-3xl border border-slate-800 flex flex-col items-center">
              <div className="w-full flex items-center justify-between mb-3 px-1">
                <span className="text-xs font-black text-slate-300 flex items-center gap-1.5">
                  <span>♟️</span>
                  <span>{isRu ? 'Интерактивная доска ходов' : 'Interactive Move Board'}</span>
                </span>
                <span className="text-[11px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                  {filesLabel[boardPos.file]}{boardPos.rank + 1}
                </span>
              </div>

              {/* 8x8 Board Component */}
              <div className="w-full max-w-[380px] aspect-square rounded-2xl overflow-hidden border-4 border-slate-700 shadow-2xl relative select-none">
                <div className="grid grid-cols-8 grid-rows-8 w-full h-full">
                  {Array.from({ length: 64 }).map((_, idx) => {
                    // rank 7 down to 0, file 0 to 7
                    const rank = 7 - Math.floor(idx / 8);
                    const file = idx % 8;
                    const isDarkSquare = (file + rank) % 2 === 0;
                    const isPieceHere = boardPos.file === file && boardPos.rank === rank;
                    const isLegalMove = legalMoves.some((m) => m.file === file && m.rank === rank);
                    const isCaptureSquare = legalMoves.some((m) => m.file === file && m.rank === rank && m.isCapture);

                    return (
                      <button
                        key={`${file}-${rank}`}
                        onClick={() => handleSquareClick(file, rank)}
                        className={`relative w-full h-full flex items-center justify-center transition-colors cursor-pointer group ${
                          isDarkSquare ? 'bg-[#b58863]' : 'bg-[#f0d9b5]'
                        }`}
                        title={`${filesLabel[file]}${rank + 1}`}
                      >
                        {/* Coordinate labels */}
                        {file === 0 && (
                          <span className={`absolute top-0.5 left-1 text-[9px] font-bold ${
                            isDarkSquare ? 'text-[#f0d9b5]/60' : 'text-[#b58863]/80'
                          }`}>
                            {rank + 1}
                          </span>
                        )}
                        {rank === 0 && (
                          <span className={`absolute bottom-0.5 right-1 text-[9px] font-bold ${
                            isDarkSquare ? 'text-[#f0d9b5]/60' : 'text-[#b58863]/80'
                          }`}>
                            {filesLabel[file]}
                          </span>
                        )}

                        {/* Move Indicator Dots */}
                        {isLegalMove && !isPieceHere && !isCaptureSquare && (
                          <div className="w-4 h-4 rounded-full bg-emerald-600/80 ring-4 ring-emerald-400/40 group-hover:scale-125 transition-transform" />
                        )}

                        {/* Capture Indicator Target */}
                        {isCaptureSquare && !isPieceHere && (
                          <div className="w-6 h-6 rounded-full border-3 border-rose-500/90 flex items-center justify-center group-hover:scale-125 transition-transform">
                            <div className="w-2 h-2 rounded-full bg-rose-500" />
                          </div>
                        )}

                        {/* The Active Piece */}
                        {isPieceHere && (
                          <div className="w-full h-full p-1 flex items-center justify-center drop-shadow-lg scale-105 animate-pulse">
                            <ChessPieceIcon type={selectedPieceKey} color={pieceColor} className="w-4/5 h-4/5" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Board Footer Hints */}
              <div className="mt-3 text-center">
                <p className="text-[11px] text-slate-400 font-medium">
                  {isRu
                    ? '💡 Нажмите на любое поле доски, чтобы переместить фигуру и увидеть её доступные ходы'
                    : '💡 Click any square on the board to place the piece and reveal its legal moves'}
                </p>
                <div className="flex items-center justify-center gap-4 mt-2 text-[10px] text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                    {isRu ? 'Возможный ход' : 'Legal Move'}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full border border-rose-500 bg-rose-500/20 inline-block" />
                    {isRu ? 'Поле взятия' : 'Capture Field'}
                  </span>
                </div>
              </div>
            </div>

            {/* Piece Data Card (Right 6/12 cols) */}
            <div className="lg:col-span-6 space-y-4">
              {/* Header Title Card */}
              <div className="bg-slate-900/60 p-5 rounded-3xl border border-slate-800">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-black text-white flex items-center gap-2">
                      <span>{isRu ? currentPieceData.nameRu : currentPieceData.nameEn}</span>
                      <span className="text-lg opacity-70 font-normal">
                        ({pieceColor === 'w' ? currentPieceData.symbolW : currentPieceData.symbolB})
                      </span>
                    </h2>
                    <p className="text-xs text-emerald-400 font-bold mt-0.5">
                      {isRu ? currentPieceData.categoryRu : currentPieceData.categoryEn}
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-2xl font-black text-amber-400">
                      {currentPieceData.points}
                    </span>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      {isRu ? 'Ценность (очков)' : 'Point Value'}
                    </span>
                  </div>
                </div>

                <p className="mt-3 text-sm text-slate-300 leading-relaxed font-medium">
                  {isRu ? currentPieceData.summaryRu : currentPieceData.summaryEn}
                </p>

                <div className="mt-3 flex items-center gap-3 text-xs text-slate-400 pt-3 border-t border-slate-800">
                  <span className="font-bold">{isRu ? 'Запись в нотации:' : 'Notation:'}</span>
                  <span className="font-mono bg-slate-800 px-2 py-0.5 rounded text-amber-300 font-bold">
                    {isRu ? currentPieceData.notationRu : currentPieceData.notationEn}
                  </span>
                </div>
              </div>

              {/* Movement Rules */}
              <div className="bg-slate-900/60 p-5 rounded-3xl border border-slate-800">
                <h3 className="text-sm font-black uppercase tracking-wider text-emerald-400 mb-2.5 flex items-center gap-2">
                  <span>👣</span>
                  <span>{isRu ? 'Правила перемещения и боя' : 'Movement & Capture Rules'}</span>
                </h3>
                <ul className="space-y-2 text-xs text-slate-300 font-medium">
                  {(isRu ? currentPieceData.movementRu : currentPieceData.movementEn).map((r, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-emerald-400 font-bold">•</span>
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Special Rules */}
              <div className="bg-slate-900/60 p-5 rounded-3xl border border-slate-800">
                <h3 className="text-sm font-black uppercase tracking-wider text-amber-400 mb-2.5 flex items-center gap-2">
                  <span>✨</span>
                  <span>{isRu ? 'Особые свойства фигуры' : 'Special Piece Attributes'}</span>
                </h3>
                <ul className="space-y-2 text-xs text-slate-300 font-medium">
                  {(isRu ? currentPieceData.specialRu : currentPieceData.specialEn).map((s, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-amber-400">★</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Pro Tip Quote */}
              <div className="bg-emerald-950/30 p-4 rounded-2xl border border-emerald-500/30">
                <div className="flex items-start gap-2.5">
                  <span className="text-2xl">🎓</span>
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-emerald-300">
                      {isRu ? 'Стратегический совет гроссмейстера' : 'Grandmaster Strategic Tip'}
                    </h4>
                    <p className="text-xs text-emerald-100/90 italic mt-1 leading-relaxed">
                      {isRu ? currentPieceData.proTipRu : currentPieceData.proTipEn}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: INTERACTIVE TRAINER & QUIZ */}
      {activeTab === 'trainer' && (
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Trainer Stats Header */}
          <div className="bg-slate-900/60 p-5 rounded-3xl border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-2xl">
                🎯
              </div>
              <div>
                <h3 className="text-lg font-black text-white">
                  {isRu ? 'Тренажер знаний шахматных фигур' : 'Chess Pieces Mastery Quiz'}
                </h3>
                <p className="text-xs text-slate-400">
                  {isRu
                    ? 'Отвечайте на вопросы, проверяйте интуицию и зарабатывайте опыт XP'
                    : 'Answer questions, sharpen intuition and earn XP rewards'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="text-xl font-black text-amber-400 font-mono">
                  {completedQuizzes.length}/{QUIZ_QUESTIONS.length}
                </span>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  {isRu ? 'Пройдено' : 'Solved'}
                </span>
              </div>
            </div>
          </div>

          {/* Current Question Card */}
          {(() => {
            const currentQ = QUIZ_QUESTIONS[quizIdx];
            const pData = CHESS_PIECES_DATA[currentQ.pieceKey];

            return (
              <div className="bg-slate-900/80 p-6 rounded-3xl border-2 border-slate-800 shadow-2xl space-y-6">
                {/* Question Info Bar */}
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xs uppercase font-black px-2.5 py-1 rounded-lg bg-blue-500/20 text-blue-400 border border-blue-500/30">
                      {isRu ? `Вопрос ${quizIdx + 1} из ${QUIZ_QUESTIONS.length}` : `Question ${quizIdx + 1} of ${QUIZ_QUESTIONS.length}`}
                    </span>
                    <span className="text-xs text-slate-400 font-bold">
                      {isRu ? pData.nameRu : pData.nameEn} ({pData.symbolW})
                    </span>
                  </div>

                  <button
                    onClick={() => handlePronounce(isRu ? currentQ.questionRu : currentQ.questionEn)}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all cursor-pointer"
                    title={isRu ? 'Озвучить вопрос' : 'Read question'}
                  >
                    <VolumeIcon className="w-4 h-4" />
                  </button>
                </div>

                {/* Question Text */}
                <h2 className="text-lg sm:text-xl font-black text-white leading-snug">
                  {isRu ? currentQ.questionRu : currentQ.questionEn}
                </h2>

                {/* Options List */}
                <div className="space-y-3">
                  {(isRu ? currentQ.optionsRu : currentQ.optionsEn).map((opt, idx) => {
                    const isSelected = selectedOption === idx;
                    let optionStyle = 'border-slate-700 bg-slate-800/60 hover:bg-slate-800 text-slate-200';

                    if (isAnswerSubmitted) {
                      if (idx === currentQ.correctIndex) {
                        optionStyle = 'border-emerald-500 bg-emerald-500/20 text-emerald-300 ring-2 ring-emerald-500/40';
                      } else if (isSelected) {
                        optionStyle = 'border-rose-500 bg-rose-500/20 text-rose-300 ring-2 ring-rose-500/40';
                      } else {
                        optionStyle = 'border-slate-800 bg-slate-900/40 text-slate-500 opacity-60';
                      }
                    } else if (isSelected) {
                      optionStyle = 'border-blue-500 bg-blue-500/20 text-white ring-2 ring-blue-500/40';
                    }

                    return (
                      <button
                        key={idx}
                        disabled={isAnswerSubmitted}
                        onClick={() => {
                          playSound('click');
                          setSelectedOption(idx);
                        }}
                        className={`w-full p-4 rounded-2xl border-2 text-left font-bold text-sm sm:text-base transition-all flex items-center justify-between cursor-pointer ${optionStyle}`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-7 h-7 rounded-full bg-slate-700/60 flex items-center justify-center text-xs font-mono font-black text-slate-300">
                            {idx + 1}
                          </span>
                          <span>{opt}</span>
                        </div>

                        {isAnswerSubmitted && idx === currentQ.correctIndex && (
                          <span className="text-emerald-400 font-black text-lg">✓</span>
                        )}
                        {isAnswerSubmitted && isSelected && idx !== currentQ.correctIndex && (
                          <span className="text-rose-400 font-black text-lg">✗</span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Explanation Banner (when answered) */}
                {isAnswerSubmitted && (
                  <div className={`p-4 rounded-2xl border animate-in fade-in slide-in-from-bottom-2 ${
                    selectedOption === currentQ.correctIndex
                      ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200'
                      : 'bg-rose-950/40 border-rose-500/50 text-rose-200'
                  }`}>
                    <div className="flex items-start gap-3">
                      <span className="text-2xl">
                        {selectedOption === currentQ.correctIndex ? '🎉' : '💡'}
                      </span>
                      <div>
                        <h4 className="font-black text-sm uppercase tracking-wider">
                          {selectedOption === currentQ.correctIndex
                            ? (isRu ? 'Правильно! +15 XP' : 'Correct! +15 XP')
                            : (isRu ? 'Не совсем так, запомните:' : 'Not quite, keep in mind:')}
                        </h4>
                        <p className="text-xs mt-1 leading-relaxed opacity-90">
                          {isRu ? currentQ.explanationRu : currentQ.explanationEn}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Footer Controls */}
                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={() => {
                      playSound('click');
                      setQuizIdx((prev) => (prev - 1 + QUIZ_QUESTIONS.length) % QUIZ_QUESTIONS.length);
                      setSelectedOption(null);
                      setIsAnswerSubmitted(false);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-all cursor-pointer"
                  >
                    ← {isRu ? 'Предыдущий' : 'Previous'}
                  </button>

                  {!isAnswerSubmitted ? (
                    <button
                      disabled={selectedOption === null}
                      onClick={handleQuizSubmit}
                      className={`px-6 py-2.5 rounded-xl font-black text-sm transition-all cursor-pointer ${
                        selectedOption !== null
                          ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/30'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-60'
                      }`}
                    >
                      {isRu ? 'ПРОВЕРИТЬ ОТВЕТ' : 'CHECK ANSWER'}
                    </button>
                  ) : (
                    <button
                      onClick={handleNextQuestion}
                      className="px-6 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-400 text-white font-black text-sm shadow-lg shadow-blue-500/30 flex items-center gap-2 cursor-pointer"
                    >
                      <span>{isRu ? 'СЛЕДУЮЩИЙ ВОПРОС' : 'NEXT QUESTION'}</span>
                      <ArrowRightIcon className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* TAB 3: VALUES & CHESS NOTATION REFERENCE */}
      {activeTab === 'values' && (
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Values Hierarchy Card */}
          <div className="bg-slate-900/60 p-6 rounded-3xl border border-slate-800 space-y-5">
            <div className="flex items-center gap-3">
              <span className="text-3xl">⚖️</span>
              <div>
                <h3 className="text-lg font-black text-white">
                  {isRu ? 'Иерархия ценности фигур (Пешечный эквивалент)' : 'Piece Value Hierarchy (Pawn Equivalents)'}
                </h3>
                <p className="text-xs text-slate-400">
                  {isRu
                    ? 'Относительная ценность помогает оценивать размены и планировать комбинации'
                    : 'Relative values guide trades, exchanges and tactical sacrifices'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {(['p', 'n', 'b', 'r', 'q', 'k'] as ChessPieceKey[]).map((k) => {
                const p = CHESS_PIECES_DATA[k];
                return (
                  <div
                    key={k}
                    className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center drop-shadow">
                        <ChessPieceIcon type={k} color="w" className="w-8 h-8" />
                      </div>
                      <div>
                        <span className="font-black text-sm text-white block">
                          {isRu ? p.nameRu : p.nameEn}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {isRu ? p.notationRu : p.notationEn}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xl font-black text-amber-400 font-mono">
                        {p.points}
                      </span>
                      <span className="text-[9px] text-slate-400 font-bold block uppercase">
                        {typeof p.points === 'number' ? (isRu ? 'очк.' : 'pts') : (isRu ? 'Мат' : 'Game')}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Equivalent Comparisons */}
            <div className="bg-slate-950/50 p-4 rounded-2xl border border-slate-800 space-y-2">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-300">
                {isRu ? 'Типичные размены и эквиваленты:' : 'Common Trades & Equivalents:'}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300 font-medium">
                <div className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-700/40 flex items-center gap-2">
                  <span>♕</span>
                  <span><strong>1 Ферзь (9)</strong> ≈ 2 Ладьи (10) или 3 лёгкие фигуры (9)</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-700/40 flex items-center gap-2">
                  <span>♖</span>
                  <span><strong>1 Ладья (5)</strong> ≈ 1 Конь/Слон + 2 пешки (5)</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-700/40 flex items-center gap-2">
                  <span>♗</span>
                  <span><strong>Слон (3) vs Конь (3)</strong>: Слон сильнее в открытых, конь — в закрытых</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-700/40 flex items-center gap-2">
                  <span>♙</span>
                  <span><strong>«Лишнее качество»</strong>: выигрыш Ладьи за Коня или Слона (+2 очка)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Notation Symbols Reference */}
          <div className="bg-slate-900/60 p-6 rounded-3xl border border-slate-800 space-y-4">
            <h3 className="text-lg font-black text-white flex items-center gap-2">
              <span>📝</span>
              <span>{isRu ? 'Справочник шахматной нотации' : 'Chess Notation Glossary'}</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { sym: '0-0', labelRu: 'Короткая рокировка', labelEn: 'Kingside Castling' },
                { sym: '0-0-0', labelRu: 'Длинная рокировка', labelEn: 'Queenside Castling' },
                { sym: 'x', labelRu: 'Взятие фигуры (exd5)', labelEn: 'Capture (exd5)' },
                { sym: '+', labelRu: 'Шах королю', labelEn: 'Check' },
                { sym: '#', labelRu: 'Мат (победа)', labelEn: 'Checkmate' },
                { sym: 'e.p.', labelRu: 'Взятие на проходе', labelEn: 'En Passant' },
                { sym: '=Q', labelRu: 'Превращение в ферзя', labelEn: 'Promotion to Queen' },
                { sym: '½ - ½', labelRu: 'Ничья (пат/согласие)', labelEn: 'Draw / Stalemate' }
              ].map((item, i) => (
                <div key={i} className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/50">
                  <span className="font-mono text-base font-black text-amber-400 block">
                    {item.sym}
                  </span>
                  <span className="text-[11px] text-slate-300 font-bold block mt-0.5">
                    {isRu ? item.labelRu : item.labelEn}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChessPiecesStudyScreen;
