import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { ChessPieceIcon, ChessColor, CHESS_UNICODE } from './ChessPieceIcon';
import { 
  CloseIcon, 
  VolumeIcon, 
  SparklesIcon, 
  StarIcon, 
  CheckCircleIcon, 
  ArrowRightIcon, 
  TrashIcon, 
  PenIcon, 
  InfiniteHeartIcon,
  LightningIcon
} from './Icons';
import { UserProgress } from '../types';
import { triggerHapticFeedback } from '../services/audioService';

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
export type MoveDifficulty = 'easy' | 'medium' | 'hard';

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
  strokeArrow: {
    start: { x: number; y: number };
    end: { x: number; y: number };
    labelRu: string;
    labelEn: string;
    intermediatePoints?: { x: number; y: number }[];
  };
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
    defaultSquare: { file: 4, rank: 1 }, // e2
    strokeArrow: {
      start: { x: 50, y: 80 },
      end: { x: 50, y: 20 },
      labelRu: 'Вперёд на 1 или 2 поля',
      labelEn: 'Forward 1 or 2 squares'
    }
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
    defaultSquare: { file: 6, rank: 2 }, // g3 / f3
    strokeArrow: {
      start: { x: 30, y: 80 },
      end: { x: 75, y: 25 },
      intermediatePoints: [{ x: 30, y: 25 }],
      labelRu: 'Буквой «Г»: 2 клетки прямо, 1 вбок',
      labelEn: 'L-shape: 2 forward, 1 to side'
    }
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
    defaultSquare: { file: 2, rank: 3 }, // c4
    strokeArrow: {
      start: { x: 20, y: 80 },
      end: { x: 80, y: 20 },
      labelRu: 'По диагонали на любое расстояние',
      labelEn: 'Diagonally any distance'
    }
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
    defaultSquare: { file: 3, rank: 4 }, // d5
    strokeArrow: {
      start: { x: 50, y: 85 },
      end: { x: 50, y: 15 },
      labelRu: 'По вертикали и горизонтали',
      labelEn: 'Vertically and horizontally'
    }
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
    defaultSquare: { file: 3, rank: 3 }, // d4
    strokeArrow: {
      start: { x: 50, y: 50 },
      end: { x: 85, y: 15 },
      labelRu: 'В любом направлении: звезда из 8 лучей',
      labelEn: 'In all 8 directions freely'
    }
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
    defaultSquare: { file: 4, rank: 3 }, // e4
    strokeArrow: {
      start: { x: 50, y: 50 },
      end: { x: 50, y: 25 },
      labelRu: 'Строго на 1 клетку во все стороны',
      labelEn: 'Strictly 1 square all directions'
    }
  }
};

// Tactical Exercises across Easy, Medium and Hard (7 exercises per difficulty level)
export interface MoveLessonExercise {
  id: string;
  pieceKey: ChessPieceKey;
  difficulty: MoveDifficulty; // 'easy' | 'medium' | 'hard'
  type: 'trace_move' | 'select_square' | 'capture' | 'find_all_moves' | 'special_rule';
  titleRu: string;
  titleEn: string;
  instructionRu: string;
  instructionEn: string;
  startPos: { file: number; rank: number }; // 0-7
  targetPos: { file: number; rank: number };
  dummyPieces?: { file: number; rank: number; type: ChessPieceKey; color: ChessColor }[];
  arrowPath?: { start: { file: number; rank: number }; end: { file: number; rank: number }; via?: { file: number; rank: number } };
  explanationRu: string;
  explanationEn: string;
}

export const MOVE_LESSONS_DATA: MoveLessonExercise[] = [
  // =========================================================================
  // 🌱 EASY (ЛЁГКИЙ УРОВЕНЬ): 7 ПОШАГОВЫХ БАЗОВЫХ УПРАЖНЕНИЙ
  // =========================================================================
  {
    id: 'p_easy_1',
    pieceKey: 'p',
    difficulty: 'easy',
    type: 'trace_move',
    titleRu: '1/7 • Первый ход пешки',
    titleEn: '1/7 • First Pawn Move',
    instructionRu: 'Со 2-й горизонтали пешка может пойти на 2 поля. Переместите пешку e2 на e4!',
    instructionEn: 'From rank 2 a pawn can leap two squares forward. Move pawn from e2 to e4!',
    startPos: { file: 4, rank: 1 }, // e2
    targetPos: { file: 4, rank: 3 }, // e4
    arrowPath: { start: { file: 4, rank: 1 }, end: { file: 4, rank: 3 } },
    explanationRu: 'Со стартовой горизонтали пешка имеет право сделать рывок сразу на 2 поля вперёд!',
    explanationEn: 'From its starting rank, a pawn can leap two squares ahead!'
  },
  {
    id: 'p_easy_2',
    pieceKey: 'p',
    difficulty: 'easy',
    type: 'capture',
    titleRu: '2/7 • Взятие пешкой по диагонали',
    titleEn: '2/7 • Pawn Diagonal Capture',
    instructionRu: 'Пешка бьёт по диагонали на 1 клетку. Срубите чёрную пешку на d5!',
    instructionEn: 'Pawns capture 1 square diagonally forward. Capture the black pawn on d5!',
    startPos: { file: 4, rank: 3 }, // e4
    targetPos: { file: 3, rank: 4 }, // d5
    dummyPieces: [{ file: 3, rank: 4, type: 'p', color: 'b' }],
    arrowPath: { start: { file: 4, rank: 3 }, end: { file: 3, rank: 4 } },
    explanationRu: 'Пешка ходит прямо, но бьёт чужие фигуры строго на 1 клетку по диагонали вперёд (exd5)!',
    explanationEn: 'Pawns move straight, but capture strictly diagonally forward (exd5)!'
  },
  {
    id: 'n_easy_1',
    pieceKey: 'n',
    difficulty: 'easy',
    type: 'trace_move',
    titleRu: '3/7 • Ход конём буквой «Г»',
    titleEn: '3/7 • Knight L-Shape Hop',
    instructionRu: 'Конь перепрыгивает препятствия: сделайте ход с b1 на c3 (2 вперёд, 1 вправо)!',
    instructionEn: 'Knight leaps over obstacles: move from b1 to c3 (2 forward, 1 right)!',
    startPos: { file: 1, rank: 0 }, // b1
    targetPos: { file: 2, rank: 2 }, // c3
    arrowPath: { start: { file: 1, rank: 0 }, end: { file: 2, rank: 2 }, via: { file: 1, rank: 2 } },
    dummyPieces: [{ file: 1, rank: 1, type: 'p', color: 'w' }, { file: 2, rank: 1, type: 'p', color: 'w' }],
    explanationRu: 'Конь легко перепрыгивает через собственные пешки b2 и c2 прямо на c3!',
    explanationEn: 'The Knight leaps over friendly pawns directly to c3 without hindrance!'
  },
  {
    id: 'b_easy_1',
    pieceKey: 'b',
    difficulty: 'easy',
    type: 'trace_move',
    titleRu: '4/7 • Дальнобойный ход слона',
    titleEn: '4/7 • Long-Range Bishop Move',
    instructionRu: 'Слон рассекает доску по диагоналям. Проведите слона с c1 на дальнее поле g5!',
    instructionEn: 'Bishop glides along diagonals. Move bishop from c1 across the diagonal to g5!',
    startPos: { file: 2, rank: 0 }, // c1
    targetPos: { file: 6, rank: 4 }, // g5
    arrowPath: { start: { file: 2, rank: 0 }, end: { file: 6, rank: 4 } },
    explanationRu: 'Слон рассекает всю доску по белым полям на любое свободное расстояние!',
    explanationEn: 'The Bishop glides swiftly across light diagonals as far as unobstructed!'
  },
  {
    id: 'r_easy_1',
    pieceKey: 'r',
    difficulty: 'easy',
    type: 'trace_move',
    titleRu: '5/7 • Прямолинейный ход ладьи',
    titleEn: '5/7 • Direct Rook File Move',
    instructionRu: 'Ладья ходит по вертикалям и горизонталям. Проведите ладью с a1 вперёд до a6!',
    instructionEn: 'Rooks move in straight orthogonal lines. Drive rook up the open a-file to a6!',
    startPos: { file: 0, rank: 0 }, // a1
    targetPos: { file: 0, rank: 5 }, // a6
    arrowPath: { start: { file: 0, rank: 0 }, end: { file: 0, rank: 5 } },
    explanationRu: 'Ладья ходит строго по прямым линиям на любое расстояние.',
    explanationEn: 'Rooks move in straight orthogonal lines across any open squares.'
  },
  {
    id: 'q_easy_1',
    pieceKey: 'q',
    difficulty: 'easy',
    type: 'trace_move',
    titleRu: '6/7 • Диагональный выпад ферзя',
    titleEn: '6/7 • Queen Diagonal Advance',
    instructionRu: 'Ферзь сочетает силу слона и ладьи. Переместите ферзя с d1 на поле h5!',
    instructionEn: 'Queen combines diagonal and orthogonal power. Move queen from d1 to h5!',
    startPos: { file: 3, rank: 0 }, // d1
    targetPos: { file: 7, rank: 4 }, // h5
    arrowPath: { start: { file: 3, rank: 0 }, end: { file: 7, rank: 4 } },
    explanationRu: 'Ферзь объединяет мощь слона и ладьи, мгновенно выходя в атаку на фланг!',
    explanationEn: 'The Queen combines diagonal and orthogonal mobility for lightning attacks!'
  },
  {
    id: 'k_easy_1',
    pieceKey: 'k',
    difficulty: 'easy',
    type: 'trace_move',
    titleRu: '7/7 • Шаг короля на одну клетку',
    titleEn: '7/7 • King Single Step',
    instructionRu: 'Король ходит строго на 1 клетку. Переместите короля с e1 на соседнее поле e2!',
    instructionEn: 'The King steps 1 square in any direction. Move the king from e1 to e2!',
    startPos: { file: 4, rank: 0 }, // e1
    targetPos: { file: 4, rank: 1 }, // e2
    arrowPath: { start: { file: 4, rank: 0 }, end: { file: 4, rank: 1 } },
    explanationRu: 'Король ходит на 1 клетку во всех направлениях: по вертикали, горизонтали или диагонали.',
    explanationEn: 'The King steps one square at a time into any adjacent unoccupied square.'
  },

  // =========================================================================
  // ⚡ MEDIUM (СРЕДНИЙ УРОВЕНЬ): 7 РЕАЛЬНЫХ ТАКТИЧЕСКИХ ЗАДАЧ (БЕЗ СПОЙЛЕРА)
  // =========================================================================
  {
    id: 'n_med_1',
    pieceKey: 'n',
    difficulty: 'medium',
    type: 'capture',
    titleRu: '1/7 • Королевская вилка Коня',
    titleEn: '1/7 • Knight Royal Fork',
    instructionRu: 'Конь на d5 готов нанести двойной удар. Найдите поле, чтобы поставить вилку на короля e8 и ладью a8!',
    instructionEn: 'Knight on d5 has a devastating double attack. Find the square to fork King e8 and Rook a8!',
    startPos: { file: 3, rank: 4 }, // d5
    targetPos: { file: 2, rank: 6 }, // c7
    dummyPieces: [{ file: 4, rank: 7, type: 'k', color: 'b' }, { file: 0, rank: 7, type: 'r', color: 'b' }, { file: 4, rank: 6, type: 'p', color: 'b' }],
    arrowPath: { start: { file: 3, rank: 4 }, end: { file: 2, rank: 6 } },
    explanationRu: 'Верно! Ход Кc7+ объявляет шах королю и одновременно гарантирует взятие черной ладьи на a8!',
    explanationEn: 'Correct! Kc7+ attacks King and Rook simultaneously, winning decisive material!'
  },
  {
    id: 'b_med_1',
    pieceKey: 'b',
    difficulty: 'medium',
    type: 'trace_move',
    titleRu: '2/7 • Абсолютная связка Слона',
    titleEn: '2/7 • Bishop Pin on Queen',
    instructionRu: 'Черный ферзь d6 и король b8 стоят на одной диагонали. Найдите поле для слона c1, чтобы связать ферзя!',
    instructionEn: 'Black Queen d6 and King b8 align along the diagonal. Move Bishop c1 to pin the Queen!',
    startPos: { file: 2, rank: 0 }, // c1
    targetPos: { file: 5, rank: 3 }, // f4
    dummyPieces: [{ file: 3, rank: 5, type: 'q', color: 'b' }, { file: 1, rank: 7, type: 'k', color: 'b' }],
    arrowPath: { start: { file: 2, rank: 0 }, end: { file: 5, rank: 3 } },
    explanationRu: 'Точно! Слон на f4 связывает ферзя на короля: ферзь не может сдвинуться с места!',
    explanationEn: 'Spot on! Bf4 pins the Queen against the King, rendering it immobilized!'
  },
  {
    id: 'p_med_1',
    pieceKey: 'p',
    difficulty: 'medium',
    type: 'trace_move',
    titleRu: '3/7 • Прорыв и превращение в Ферзя',
    titleEn: '3/7 • Pawn Promotion Breakthrough',
    instructionRu: 'Белая пешка на e7 защищена ладьей e1. Сделайте победный шаг на 8-ю горизонталь и поставьте Ферзя!',
    instructionEn: 'White pawn on e7 is defended by rook e1. Advance to the 8th rank to promote to Queen!',
    startPos: { file: 4, rank: 6 }, // e7
    targetPos: { file: 4, rank: 7 }, // e8
    dummyPieces: [{ file: 3, rank: 7, type: 'k', color: 'b' }, { file: 4, rank: 0, type: 'r', color: 'w' }],
    arrowPath: { start: { file: 4, rank: 6 }, end: { file: 4, rank: 7 } },
    explanationRu: 'Блестяще! Ход e7-e8=Ф решает исход партии в пользу белых.',
    explanationEn: 'Brilliant! Advancing e7-e8=Q transforms the pawn into the ultimate attacker.'
  },
  {
    id: 'r_med_1',
    pieceKey: 'r',
    difficulty: 'medium',
    type: 'trace_move',
    titleRu: '4/7 • Вторжение ладьи на 7-й ряд',
    titleEn: '4/7 • Rook on the 7th Rank',
    instructionRu: 'Сдвоенные ладьи на линии «e». Вторгнитесь ладьей e2 на 7-ю горизонталь для атаки пешек b7 и g7!',
    instructionEn: 'Doubled rooks on e-file. Invade with rook e2 into the 7th rank to target enemy pawns!',
    startPos: { file: 4, rank: 1 }, // e2
    targetPos: { file: 4, rank: 6 }, // e7
    dummyPieces: [{ file: 1, rank: 6, type: 'p', color: 'b' }, { file: 6, rank: 6, type: 'p', color: 'b' }, { file: 4, rank: 0, type: 'r', color: 'w' }],
    arrowPath: { start: { file: 4, rank: 1 }, end: { file: 4, rank: 6 } },
    explanationRu: 'Отлично! Ладья на 7-м ряду связывает силы черных и готова забрать незащищенные пешки.',
    explanationEn: 'Great! Rook on the 7th rank paralyses the enemy camp and targets weak pawns.'
  },
  {
    id: 'q_med_1',
    pieceKey: 'q',
    difficulty: 'medium',
    type: 'trace_move',
    titleRu: '5/7 • Двойной удар Ферзя (Шах + Фигура)',
    titleEn: '5/7 • Queen Double Attack',
    instructionRu: 'Найдите ход ферзем с d1, объявляющий шах королю e8 и одновременно нападающий на слона c4!',
    instructionEn: 'Find the Queen move from d1 that checks King e8 and attacks undefended bishop c4!',
    startPos: { file: 3, rank: 0 }, // d1
    targetPos: { file: 0, rank: 3 }, // a4
    dummyPieces: [{ file: 4, rank: 7, type: 'k', color: 'b' }, { file: 2, rank: 3, type: 'b', color: 'b' }],
    arrowPath: { start: { file: 3, rank: 0 }, end: { file: 0, rank: 3 } },
    explanationRu: 'Идеально! Ход Фa4+ объявляет шах, и черные неизбежно теряют слона c4.',
    explanationEn: 'Perfect! Qa4+ delivers check while winning the undefended bishop.'
  },
  {
    id: 'k_med_1',
    pieceKey: 'k',
    difficulty: 'medium',
    type: 'trace_move',
    titleRu: '6/7 • Единственное безопасное поле Короля',
    titleEn: '6/7 • King Escape from Check',
    instructionRu: 'Королю e1 объявлен шах ладьей e8. Поля e2, f1 и d1 простреливаются. Найдите ЕДИНСТВЕННЫЙ безопасный ход!',
    instructionEn: 'King e1 is checked by rook e8. Squares e2, f1, d1 are covered. Find the ONLY safe escape square!',
    startPos: { file: 4, rank: 0 }, // e1
    targetPos: { file: 3, rank: 1 }, // d2
    dummyPieces: [{ file: 4, rank: 7, type: 'r', color: 'b' }, { file: 5, rank: 0, type: 'b', color: 'b' }, { file: 2, rank: 2, type: 'n', color: 'b' }],
    arrowPath: { start: { file: 4, rank: 0 }, end: { file: 3, rank: 1 } },
    explanationRu: 'Точный ход! Крd2 — единственное поле, где белый король выходит из-под удара.',
    explanationEn: 'Accurate! Kd2 is the only legal flight square escaping the check.'
  },
  {
    id: 'p_med_2',
    pieceKey: 'p',
    difficulty: 'medium',
    type: 'trace_move',
    titleRu: '7/7 • Укрепление пешечной цепи',
    titleEn: '7/7 • Pawn Chain Reinforcement',
    instructionRu: 'Пешка d4 атакована черным конем c6. Укрепите её продвижением соседней пешки c2 на c3!',
    instructionEn: 'Central pawn d4 is attacked by knight c6. Reinforce it by advancing pawn c2 to c3!',
    startPos: { file: 2, rank: 1 }, // c2
    targetPos: { file: 2, rank: 2 }, // c3
    dummyPieces: [{ file: 3, rank: 3, type: 'p', color: 'w' }, { file: 2, rank: 5, type: 'n', color: 'b' }],
    arrowPath: { start: { file: 2, rank: 1 }, end: { file: 2, rank: 2 } },
    explanationRu: 'Превосходно! Пешечная цепь c3-d4 несокрушима для коня соперника.',
    explanationEn: 'Superb! The pawn chain c3-d4 creates an impenetrable barrier against enemy knights.'
  },

  // =========================================================================
  // 🔥 HARD (СЛОЖНЫЙ УРОВЕНЬ): 7 МАСТЕРСКИХ ТАКТИЧЕСКИХ ПРИЕМОВ
  // =========================================================================
  {
    id: 'n_hard_1',
    pieceKey: 'n',
    difficulty: 'hard',
    type: 'trace_move',
    titleRu: '1/7 • Спёртый мат Конём (Smothered Mate)',
    titleEn: '1/7 • Smothered Mate',
    instructionRu: 'Король черных заперт своими пешками и ладьей в углу h8. Найдите ход конем f7, объявляющий спёртый мат!',
    instructionEn: 'Black King is smothered in the h8 corner by friendly units. Find the Knight leap for smothered mate!',
    startPos: { file: 5, rank: 6 }, // f7
    targetPos: { file: 7, rank: 5 }, // h6
    dummyPieces: [
      { file: 7, rank: 7, type: 'k', color: 'b' },
      { file: 6, rank: 7, type: 'p', color: 'b' },
      { file: 7, rank: 6, type: 'p', color: 'b' },
      { file: 5, rank: 7, type: 'r', color: 'b' }
    ],
    arrowPath: { start: { file: 5, rank: 6 }, end: { file: 7, rank: 5 } },
    explanationRu: 'Гроссмейстерский ход! Кh6# объявляет шах, от которого черному королю некуда скрыться.',
    explanationEn: 'Grandmaster maneuver! Nh6# delivers checkmate against the suffocated king.'
  },
  {
    id: 'p_hard_1',
    pieceKey: 'p',
    difficulty: 'hard',
    type: 'capture',
    titleRu: '2/7 • Взятие на проходе (En Passant)',
    titleEn: '2/7 • Tactical En Passant',
    instructionRu: 'Черные только что сделали двойной ход пешкой d7-d5 мимо e5. Выполните взятие на проходе e5xd6 e.p.!',
    instructionEn: 'Black pawn leaped d7-d5. Execute the immediate en passant capture e5xd6 e.p.!',
    startPos: { file: 4, rank: 4 }, // e5
    targetPos: { file: 3, rank: 5 }, // d6
    dummyPieces: [{ file: 3, rank: 4, type: 'p', color: 'b' }, { file: 4, rank: 7, type: 'k', color: 'b' }],
    arrowPath: { start: { file: 4, rank: 4 }, end: { file: 3, rank: 5 } },
    explanationRu: 'Браво! Взятие на проходе возможно строго на следующем ходе сразу после двойного прыжка.',
    explanationEn: 'Bravo! En Passant is an immediate capture rule following an opponent 2-square pawn sprint.'
  },
  {
    id: 'b_hard_1',
    pieceKey: 'b',
    difficulty: 'hard',
    type: 'capture',
    titleRu: '3/7 • Жертва Слона на h7 (Greek Gift)',
    titleEn: '3/7 • Greek Gift Bishop Sacrifice',
    instructionRu: 'Разрушьте прикрытие черного короля: слон d3 наносит решающий удар Bxh7+ с шахом!',
    instructionEn: 'Shatter king defense: Bishop d3 sacrifices itself with Bxh7+ check!',
    startPos: { file: 3, rank: 2 }, // d3
    targetPos: { file: 7, rank: 6 }, // h7
    dummyPieces: [
      { file: 6, rank: 7, type: 'k', color: 'b' },
      { file: 7, rank: 6, type: 'p', color: 'b' },
      { file: 5, rank: 6, type: 'p', color: 'b' }
    ],
    arrowPath: { start: { file: 3, rank: 2 }, end: { file: 7, rank: 6 } },
    explanationRu: 'Сокрушительно! Жертва «греческого дара» лишает черного короля защиты перед вторжением тяжелых фигур.',
    explanationEn: 'Crushing! The Greek Gift sacrifice opens the h-file for devastating Queen-Knight follow-ups.'
  },
  {
    id: 'r_hard_1',
    pieceKey: 'r',
    difficulty: 'hard',
    type: 'trace_move',
    titleRu: '4/7 • Мат по последней горизонтали (Back-Rank Mate)',
    titleEn: '4/7 • Back-Rank Checkmate',
    instructionRu: 'Пешки f7, g7, h7 заперли своего короля. Проведите ладью d1 на 8-ю горизонталь и поставьте мат!',
    instructionEn: 'Black pawns trap their own king on the 8th rank. Invade d1 -> d8# for checkmate!',
    startPos: { file: 3, rank: 0 }, // d1
    targetPos: { file: 3, rank: 7 }, // d8
    dummyPieces: [
      { file: 6, rank: 7, type: 'k', color: 'b' },
      { file: 5, rank: 6, type: 'p', color: 'b' },
      { file: 6, rank: 6, type: 'p', color: 'b' },
      { file: 7, rank: 6, type: 'p', color: 'b' }
    ],
    arrowPath: { start: { file: 3, rank: 0 }, end: { file: 3, rank: 7 } },
    explanationRu: 'Шах и мат! Из-за отсутствия «форточки» черному королю некуда бежать от ладьи.',
    explanationEn: 'Checkmate! Without an escape window (Luft), the king has no flight square from the rook.'
  },
  {
    id: 'q_hard_1',
    pieceKey: 'q',
    difficulty: 'hard',
    type: 'capture',
    titleRu: '5/7 • Матовая атака Ферзя в 1 ход на f7',
    titleEn: '5/7 • Queen Checkmate in 1 on f7',
    instructionRu: 'Слон c4 защищает поле f7. Сделайте победный ход ферзем b3 и поставьте мат (Qxf7#)!',
    instructionEn: 'Bishop c4 covers critical f7. Deliver checkmate with Queen b3 capturing on f7!',
    startPos: { file: 1, rank: 2 }, // b3
    targetPos: { file: 5, rank: 6 }, // f7
    dummyPieces: [
      { file: 4, rank: 7, type: 'k', color: 'b' },
      { file: 5, rank: 6, type: 'p', color: 'b' },
      { file: 2, rank: 3, type: 'b', color: 'w' }
    ],
    arrowPath: { start: { file: 1, rank: 2 }, end: { file: 5, rank: 6 } },
    explanationRu: 'Мат в 1 ход! Ферзь на f7 защищен слоном, и король не может срубить его или спастись.',
    explanationEn: 'Checkmate in 1! Queen is guarded by the bishop; king cannot capture or retreat.'
  },
  {
    id: 'k_hard_1',
    pieceKey: 'k',
    difficulty: 'hard',
    type: 'trace_move',
    titleRu: '6/7 • Прямая оппозиция Королей в эндшпиле',
    titleEn: '6/7 • Direct King Opposition',
    instructionRu: 'Белый король на e4. Захватите прямую оппозицию e4 -> e5 против короля e7, оттесняя его от пешки!',
    instructionEn: 'White King on e4. Take direct opposition e4 -> e5 against King e7 to outflank the defender!',
    startPos: { file: 4, rank: 3 }, // e4
    targetPos: { file: 4, rank: 4 }, // e5
    dummyPieces: [
      { file: 4, rank: 6, type: 'k', color: 'b' },
      { file: 3, rank: 3, type: 'p', color: 'w' }
    ],
    arrowPath: { start: { file: 4, rank: 3 }, end: { file: 4, rank: 4 } },
    explanationRu: 'Точно! Захват оппозиции заставляет черного короля уступить ключевые поля.',
    explanationEn: 'Spot on! Opposition forces the enemy king aside, paving the way for pawn promotion.'
  },
  {
    id: 'n_hard_2',
    pieceKey: 'n',
    difficulty: 'hard',
    type: 'trace_move',
    titleRu: '7/7 • Вскрытый шах конём со взятием Ферзя',
    titleEn: '7/7 • Discovered Check & Queen Win',
    instructionRu: 'Белая ладья e1 стоит напротив короля e8. Отскочите конем e4 на f6+ со вскрытым шахом и нападением на ферзя d7!',
    instructionEn: 'Rook e1 faces King e8. Jump with Knight e4 to f6+ with discovered check while hitting Queen d7!',
    startPos: { file: 4, rank: 3 }, // e4
    targetPos: { file: 5, rank: 5 }, // f6
    dummyPieces: [
      { file: 4, rank: 7, type: 'k', color: 'b' },
      { file: 3, rank: 6, type: 'q', color: 'b' },
      { file: 4, rank: 0, type: 'r', color: 'w' }
    ],
    arrowPath: { start: { file: 4, rank: 3 }, end: { file: 5, rank: 5 } },
    explanationRu: 'Гроссмейстерский прием! Вскрытый шах парализует черных: король спасается от шаха ладьи, а белый конь забирает ферзя.',
    explanationEn: 'Grandmaster discovery! The King must parry the rook check, losing the Queen to the knight.'
  }
];

export interface QuizQuestion {
  id: string;
  pieceKey: ChessPieceKey;
  difficulty: MoveDifficulty;
  questionRu: string;
  questionEn: string;
  optionsRu: string[];
  optionsEn: string[];
  correctIndex: number;
  explanationRu: string;
  explanationEn: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // EASY
  {
    id: 'q1',
    pieceKey: 'n',
    difficulty: 'easy',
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
    difficulty: 'easy',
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
    difficulty: 'easy',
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
    difficulty: 'easy',
    questionRu: 'Какая фигура передвигается исключительно по диагоналям и никогда не меняет цвет своего поля?',
    questionEn: 'Which piece moves purely along diagonals and never changes the square color it lands on?',
    optionsRu: ['Ладья', 'Слон', 'Король', 'Конь'],
    optionsEn: ['Rook', 'Bishop', 'King', 'Knight'],
    correctIndex: 1,
    explanationRu: 'Слон привязан к одному цвету: белопольный слон никогда не сможет оказаться на чёрном поле!',
    explanationEn: 'The Bishop is color-bound: a light-squared bishop never touches a dark square!'
  },

  // MEDIUM
  {
    id: 'q5',
    pieceKey: 'n',
    difficulty: 'medium',
    questionRu: 'Что такое «вилка» в шахматах?',
    questionEn: 'What is a "fork" in chess tactics?',
    optionsRu: [
      'Одновременная атака одной фигурой двух или более фигур соперника',
      'Защита короля ладьей',
      'Превращение пешки в ферзя',
      'Ничья из-за вечного шаха'
    ],
    optionsEn: [
      'A simultaneous attack on two or more enemy pieces by a single unit',
      'Shielding the king with a rook',
      'Promoting a pawn to queen',
      'A draw via perpetual check'
    ],
    correctIndex: 0,
    explanationRu: 'Вилка — тактический приём, при котором одна фигура (чаще всего Конь или Пешка) атакует сразу две цели!',
    explanationEn: 'A fork occurs when a single piece attacks two or more targets simultaneously.'
  },
  {
    id: 'q6',
    pieceKey: 'b',
    difficulty: 'medium',
    questionRu: 'Что происходит при «связке» (pin) фигуры на короля?',
    questionEn: 'What is a "pin" against the enemy king?',
    optionsRu: [
      'Связанная фигура не имеет права двигаться, так как откроет шах королю',
      'Связанная фигура ходит быстрее',
      'Фигура снимается с доски',
      'Король получает дополнительный ход'
    ],
    optionsEn: [
      'The pinned piece cannot move legally because it would expose the King to check',
      'The pinned piece moves faster',
      'The piece is captured automatically',
      'The King receives an extra move'
    ],
    correctIndex: 0,
    explanationRu: 'Абсолютная связка на короля делает фигуру полностью неподвижной — ход ею запрещён правилами шахмат!',
    explanationEn: 'An absolute pin immobilizes the piece completely, as exposing the king to check is illegal.'
  },
  {
    id: 'q7',
    pieceKey: 'k',
    difficulty: 'medium',
    questionRu: 'Можно ли сделать рокировку, если Король в данный момент находится под шахом?',
    questionEn: 'Can a player castle while their King is currently in check?',
    optionsRu: ['Нет, под шахом рокировка строго запрещена', 'Да, если рокировка длинная', 'Да, если ладья не атакована', 'Только в дебюте'],
    optionsEn: ['No, castling out of check is strictly forbidden', 'Yes, only queenside', 'Yes, if rook is safe', 'Only during opening'],
    correctIndex: 0,
    explanationRu: 'Рокировка запрещена: если король под шахом, если король пересекает битое поле, или если король/ладья уже ходили!',
    explanationEn: 'Castling out of check or through attacked squares is strictly against the laws of chess.'
  },
  {
    id: 'q8',
    pieceKey: 'r',
    difficulty: 'medium',
    questionRu: 'Почему 7-я горизонталь для белой ладьи называется «обжорным рядом»?',
    questionEn: 'Why is the 7th rank called the "pigs on the 7th" for rooks?',
    optionsRu: [
      'Ладья терроризирует базу неразвитых пешек черных и запирает короля',
      'Потому что там пешки превращаются в ладьи',
      'Там ладья ходит только на 1 клетку',
      'Там ладью нельзя срубить'
    ],
    optionsEn: [
      'The rook sweeps through enemy pawns and traps the defending king',
      'Pawns promote to rooks there',
      'Rooks move only 1 square there',
      'Rooks cannot be captured there'
    ],
    correctIndex: 0,
    explanationRu: 'Ладья на 7-м ряду имеет колоссальную мощь: атакует неразвитые пешки и держит короля прижатым к краю!',
    explanationEn: 'A rook on the 7th rank cuts off the king and decimates the opponent pawn chain.'
  },

  // HARD
  {
    id: 'q9',
    pieceKey: 'p',
    difficulty: 'hard',
    questionRu: 'Какое главное условие для выполнения правила «Взятие на проходе» (En Passant)?',
    questionEn: 'What is the crucial prerequisite for the En Passant capture?',
    optionsRu: [
      'Взятие возможно СТРОГО на следующем ходе сразу после двойного прыжка пешки соперника',
      'Взятие можно сделать в любой момент партии',
      'Только если у соперника нет ферзя',
      'Только на королевском фланге'
    ],
    optionsEn: [
      'It must be executed immediately on the very next move following the two-square jump',
      'It can be done at any later point in the game',
      'Only if opponent lacks a queen',
      'Only on the kingside'
    ],
    correctIndex: 0,
    explanationRu: 'Взятие на проходе — мгновенное право! Если вы сделали другой ход, право на данное взятие сгорает навсегда.',
    explanationEn: 'En Passant must be claimed on the immediate reply move, or the privilege is lost forever.'
  },
  {
    id: 'q10',
    pieceKey: 'n',
    difficulty: 'hard',
    questionRu: 'Что такое «Спёртый мат» (Smothered Mate)?',
    questionEn: 'What defines a "Smothered Mate"?',
    optionsRu: [
      'Мат конём королю, который со всех сторон окружён и заперт своими же фигурами',
      'Мат двумя ладьями по краю',
      'Мат пешкой на первом ходу',
      'Мат без участия ферзя'
    ],
    optionsEn: [
      'A checkmate delivered by a Knight against a King suffocated by its own pieces',
      'A ladder mate by two rooks',
      'A pawn checkmate on move one',
      'A checkmate without queen assistance'
    ],
    correctIndex: 0,
    explanationRu: 'Спёртый мат — уникальный мат конём, когда король не может шевельнуться, так как все соседние поля заняты своими фигурами!',
    explanationEn: 'Smothered mate occurs when a Knight delivers mate while the King is boxed in by its own army.'
  },
  {
    id: 'q11',
    pieceKey: 'k',
    difficulty: 'hard',
    questionRu: 'В чём заключается концепция «Оппозиции Королей» в пешечном эндшпиле?',
    questionEn: 'What is King Opposition in pawn endgames?',
    optionsRu: [
      'Короли стоят друг напротив друга через 1 клетку; чей ход — тот вынужден уступить поле',
      'Короли могут атаковать друг друга вплотную',
      'Король жертвует себя ради пешки',
      'Ничья из-за трёхкратного повторения'
    ],
    optionsEn: [
      'Kings face each other with 1 square between; the player forced to move must give way',
      'Kings can capture each other directly',
      'King sacrifices itself for a pawn',
      'A draw via threefold repetition'
    ],
    correctIndex: 0,
    explanationRu: 'Владение оппозицией позволяет оттеснить короля соперника и расчистить путь своей проходной пешке к полю превращения!',
    explanationEn: 'Claiming opposition forces the enemy king aside, paving the path for pawn promotion.'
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
  
  // 4 Tabs matching the structure of LettersScreen («раздел письме»)!
  const [activeTab, setActiveTab] = useState<'pieces' | 'tracing' | 'trainer' | 'values'>('pieces');
  
  // Active Difficulty: easy (Лёгкий), medium (Средний), hard (Сложный)
  const [difficultyLevel, setDifficultyLevel] = useState<MoveDifficulty>(() => {
    return (user.difficultyLevel as MoveDifficulty) || 'easy';
  });

  const [selectedPieceKey, setSelectedPieceKey] = useState<ChessPieceKey>('p');
  const [pieceColor, setPieceColor] = useState<ChessColor>('w');

  // Mastery per piece (0 to 100%)
  const [pieceMastery, setPieceMastery] = useState<Record<ChessPieceKey, number>>(() => {
    try {
      const saved = localStorage.getItem('duo_chess_piece_mastery_6601');
      if (saved) return JSON.parse(saved);
    } catch {}
    return { p: 75, n: 50, b: 50, r: 25, q: 25, k: 0 };
  });

  // Active Lesson Mode state (Matches LettersScreen activeLesson!)
  const [activeLesson, setActiveLesson] = useState<boolean>(false);
  const [lessonQueue, setLessonQueue] = useState<MoveLessonExercise[]>([]);
  const [currentLessonIdx, setCurrentLessonIdx] = useState<number>(0);
  const [lessonHearts, setLessonHearts] = useState<number>(5);
  const [lessonFeedback, setLessonFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [lessonCompleted, setLessonCompleted] = useState<boolean>(false);
  const [lessonPiecePos, setLessonPiecePos] = useState<{ file: number; rank: number }>({ file: 4, rank: 1 });
  
  // Hint control: user in medium/hard must think; hint arrow only shown if requested!
  const [showHintInLesson, setShowHintInLesson] = useState<boolean>(false);

  // Board position of the active piece in interactive mode
  const currentPieceData = CHESS_PIECES_DATA[selectedPieceKey];
  const [boardPos, setBoardPos] = useState<{ file: number; rank: number }>(currentPieceData.defaultSquare);

  // Tracing Canvas state (drawing mode like in LettersScreen)
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [hasTracedOnCanvas, setHasTracedOnCanvas] = useState<boolean>(false);
  const [tracingMode, setTracingMode] = useState<'board_arrow' | 'canvas_draw'>('board_arrow');

  // Trainer quiz state
  const [quizIdx, setQuizIdx] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState<boolean>(false);
  const [completedQuizzes, setCompletedQuizzes] = useState<string[]>([]);

  // Filtered Quiz Questions for active difficulty
  const activeQuizList = useMemo(() => {
    const matched = QUIZ_QUESTIONS.filter(q => q.difficulty === difficultyLevel);
    return matched.length > 0 ? matched : QUIZ_QUESTIONS;
  }, [difficultyLevel]);

  // Handle difficulty switch
  const handleSwitchDifficulty = (level: MoveDifficulty) => {
    playSound('select');
    setDifficultyLevel(level);
    setQuizIdx(0);
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    try {
      localStorage.setItem('duo_chess_difficulty_6601', level);
    } catch {}
    onUpdateUser((prev) => ({
      ...prev,
      difficultyLevel: level
    }));
  };

  // Update mastery helper
  const addPieceMastery = useCallback((key: ChessPieceKey, amount: number) => {
    setPieceMastery((prev) => {
      const next = { ...prev, [key]: Math.min(100, (prev[key] || 0) + amount) };
      try { localStorage.setItem('duo_chess_piece_mastery_6601', JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  // Update board piece position when switching pieces
  const handleSelectPiece = useCallback((key: ChessPieceKey) => {
    playSound('click');
    setSelectedPieceKey(key);
    setBoardPos(CHESS_PIECES_DATA[key].defaultSquare);
    setHasTracedOnCanvas(false);
  }, [playSound]);

  // Audio speech
  const handlePronounce = useCallback((text: string) => {
    playSound('click');
    if (onSpeakText) {
      onSpeakText(text);
    }
  }, [playSound, onSpeakText]);

  // Start Interactive Move Lesson: ALWAYS loads a full 7-exercise progressive queue!
  const startPieceMoveLesson = (preferredPieceKey?: ChessPieceKey) => {
    playSound('select');

    // Filter strictly by active difficulty (Easy, Medium, Hard)
    let candidates = MOVE_LESSONS_DATA.filter((l) => l.difficulty === difficultyLevel);
    if (candidates.length === 0) {
      candidates = MOVE_LESSONS_DATA.filter((l) => l.difficulty === 'medium');
    }

    // Never 1 second! Guarantee a rich 7-exercise session:
    // If a piece is preferred, place that piece's exercises first, followed by all remaining exercises for this difficulty
    let queue: MoveLessonExercise[] = [];
    if (preferredPieceKey) {
      const match = candidates.filter(l => l.pieceKey === preferredPieceKey);
      const rest = candidates.filter(l => l.pieceKey !== preferredPieceKey);
      queue = [...match, ...rest];
    } else {
      queue = [...candidates];
    }

    setLessonQueue(queue);
    setCurrentLessonIdx(0);
    setLessonHearts(5);
    setLessonFeedback('idle');
    setLessonCompleted(false);
    setShowHintInLesson(false); // Do not spoil the answer!
    setLessonPiecePos(queue[0].startPos);
    setActiveLesson(true);
  };

  const currentExercise = lessonQueue[currentLessonIdx];

  // Handle board square click in lesson mode
  const handleLessonSquareClick = (file: number, rank: number) => {
    if (!currentExercise || lessonFeedback !== 'idle') return;

    playSound('chess_move');

    const isTarget = currentExercise.targetPos.file === file && currentExercise.targetPos.rank === rank;

    if (isTarget) {
      setLessonPiecePos({ file, rank });
      playSound('correct');
      triggerHapticFeedback('correct');
      setLessonFeedback('correct');
      addPieceMastery(currentExercise.pieceKey, 20);
    } else {
      playSound('wrong');
      triggerHapticFeedback('wrong');
      setLessonFeedback('wrong');
      setLessonHearts((h) => Math.max(0, h - 1));
    }
  };

  // Move to next exercise in lesson
  const handleNextLessonExercise = () => {
    playSound('click');
    if (lessonHearts <= 0) return;
    if (currentLessonIdx + 1 < lessonQueue.length) {
      const nextIdx = currentLessonIdx + 1;
      setCurrentLessonIdx(nextIdx);
      setLessonFeedback('idle');
      setShowHintInLesson(false);
      setLessonPiecePos(lessonQueue[nextIdx].startPos);
    } else {
      playSound('celebrate');
      setLessonCompleted(true);
      const earnedXp = difficultyLevel === 'easy' ? 25 : difficultyLevel === 'medium' ? 32 : 40;
      onUpdateUser((prev) => ({
        ...prev,
        xp: (prev.xp || 0) + earnedXp,
        streak: prev.streak > 0 ? prev.streak : 1
      }));
      try {
        confetti({
          particleCount: 50,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch {}
    }
  };

  // Compute legal moves on the 8x8 interactive board
  const legalMoves = useMemo(() => {
    const { file: f, rank: r } = boardPos;
    const moves: { file: number; rank: number; isCapture?: boolean }[] = [];
    const isValid = (x: number, y: number) => x >= 0 && x < 8 && y >= 0 && y < 8;

    switch (selectedPieceKey) {
      case 'p': {
        const dir = pieceColor === 'w' ? 1 : -1;
        const startRank = pieceColor === 'w' ? 1 : 6;
        if (isValid(f, r + dir)) moves.push({ file: f, rank: r + dir });
        if (r === startRank && isValid(f, r + 2 * dir)) {
          moves.push({ file: f, rank: r + 2 * dir });
        }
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
          if (isValid(f + dx, r + dy)) moves.push({ file: f + dx, rank: r + dy });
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
          if (isValid(f + dx, r + dy)) moves.push({ file: f + dx, rank: r + dy });
        });
        break;
      }
    }
    return moves;
  }, [boardPos, selectedPieceKey, pieceColor]);

  // Handle board square click in encyclopedia mode
  const handleSquareClick = (file: number, rank: number) => {
    playSound('chess_move');
    setBoardPos({ file, rank });
  };

  // Canvas drawing handlers (like LettersScreen tracing canvas)
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    setHasTracedOnCanvas(true);
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = difficultyLevel === 'easy' ? '#58CC02' : difficultyLevel === 'medium' ? '#F59E0B' : '#EF4444';
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasTracedOnCanvas(false);
    playSound('click');
  };

  // Trainer quiz submit
  const handleQuizSubmit = () => {
    if (selectedOption === null) return;
    const currentQ = activeQuizList[quizIdx % activeQuizList.length];
    const isCorrect = selectedOption === currentQ.correctIndex;
    setIsAnswerSubmitted(true);

    if (isCorrect) {
      playSound('correct');
      triggerHapticFeedback('correct');
      if (!completedQuizzes.includes(currentQ.id)) {
        setCompletedQuizzes((prev) => [...prev, currentQ.id]);
        const reward = difficultyLevel === 'easy' ? 15 : difficultyLevel === 'medium' ? 20 : 25;
        onUpdateUser((prev) => ({
          ...prev,
          xp: (prev.xp || 0) + reward
        }));
        try {
          confetti({ particleCount: 35, spread: 60, origin: { y: 0.7 } });
        } catch {}
      }
    } else {
      playSound('wrong');
      triggerHapticFeedback('wrong');
    }
  };

  const handleNextQuestion = () => {
    playSound('click');
    setIsAnswerSubmitted(false);
    setSelectedOption(null);
    setQuizIdx((prev) => (prev + 1) % activeQuizList.length);
  };

  const filesLabel = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

  // =========================================================================
  // ACTIVE DUOLINGO-STYLE LESSON MODAL (Like activeLesson in LettersScreen!)
  // =========================================================================
  if (activeLesson) {
    if (lessonCompleted) {
      return (
        <div className={`min-h-screen w-full flex items-center justify-center p-4 ${isLightMode ? 'bg-slate-50 text-slate-900' : 'bg-duo-dark text-white'}`}>
          <div className="max-w-md w-full bg-slate-900/90 border-2 border-emerald-500/50 p-8 rounded-3xl shadow-2xl text-center space-y-6">
            <div className="w-24 h-24 mx-auto rounded-3xl bg-emerald-500/20 border-2 border-emerald-500/40 flex items-center justify-center text-6xl shadow-inner animate-bounce">
              🏆
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {difficultyLevel === 'easy' ? '🌱 Лёгкий уровень' : difficultyLevel === 'medium' ? '⚡ Средний уровень' : '🔥 Сложный уровень'}
              </div>
              <h2 className="text-2xl font-black text-white">
                {isRu ? 'Тактический урок завершён!' : 'Tactical Lesson Complete!'}
              </h2>
              <p className="text-sm text-emerald-400 font-bold mt-1">
                {isRu 
                  ? `Вы успешно решили все ${lessonQueue.length} упражнений этого уровня сложности!`
                  : `You solved all ${lessonQueue.length} exercises of this difficulty level!`}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700">
                <span className="text-2xl font-black text-amber-400">
                  +{difficultyLevel === 'easy' ? 25 : difficultyLevel === 'medium' ? 32 : 40} XP
                </span>
                <span className="text-[10px] uppercase font-bold text-slate-400 block mt-0.5">
                  {isRu ? 'Награда за урок' : 'Lesson Reward'}
                </span>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700">
                <span className="text-2xl font-black text-emerald-400 font-mono">
                  {lessonHearts}/5
                </span>
                <span className="text-[10px] uppercase font-bold text-slate-400 block mt-0.5">
                  {isRu ? 'Осталось сердец' : 'Hearts Remaining'}
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                playSound('click');
                setActiveLesson(false);
              }}
              className="w-full py-4 rounded-2xl bg-[#58CC02] hover:bg-[#46A302] text-white font-black text-sm uppercase tracking-widest border-b-4 border-[#46A302] shadow-xl cursor-pointer"
            >
              {isRu ? 'ПРОДОЛЖИТЬ' : 'CONTINUE'}
            </button>
          </div>
        </div>
      );
    }

    if (lessonHearts <= 0) {
      return (
        <div className={`min-h-screen w-full flex items-center justify-center p-4 ${isLightMode ? 'bg-slate-50 text-slate-900' : 'bg-duo-dark text-white'}`}>
          <div className="max-w-md w-full bg-slate-900/90 border-2 border-rose-500/50 p-8 rounded-3xl shadow-2xl text-center space-y-6">
            <div className="w-20 h-20 mx-auto rounded-3xl bg-rose-500/20 border-2 border-rose-500/40 flex items-center justify-center text-5xl">
              💔
            </div>
            <div>
              <h2 className="text-2xl font-black text-white">
                {isRu ? 'Закончились жизни' : 'Out of Hearts'}
              </h2>
              <p className="text-sm text-rose-300 mt-1">
                {isRu ? 'Тактическая задача оказалась сложной! Попробуйте еще раз.' : 'Challenging puzzle! Give it another try.'}
              </p>
            </div>
            <button
              onClick={() => {
                playSound('click');
                startPieceMoveLesson();
              }}
              className="w-full py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black text-sm uppercase tracking-widest border-b-4 border-blue-800 shadow-xl cursor-pointer"
            >
              {isRu ? 'ПОПРОБОВАТЬ СНОВА' : 'TRY AGAIN'}
            </button>
            <button
              onClick={() => {
                playSound('click');
                setActiveLesson(false);
              }}
              className="w-full py-3 text-slate-400 hover:text-white font-bold text-xs cursor-pointer"
            >
              {isRu ? 'Выйти в меню' : 'Exit to Menu'}
            </button>
          </div>
        </div>
      );
    }

    const progressPct = ((currentLessonIdx + (lessonFeedback === 'correct' ? 1 : 0)) / lessonQueue.length) * 100;

    return (
      <div className={`min-h-screen w-full pb-28 pt-4 px-3 sm:px-6 transition-colors duration-200 ${
        isLightMode ? 'bg-slate-50 text-slate-800' : 'bg-duo-dark text-white'
      }`}>
        {/* Lesson Top Bar with Progress Bar & Hearts (Duolingo style) */}
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-4 mb-6">
          <button
            onClick={() => {
              playSound('click');
              setActiveLesson(false);
            }}
            className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800 transition-all cursor-pointer"
            title={isRu ? 'Выйти из урока' : 'Quit Lesson'}
          >
            <CloseIcon className="w-6 h-6" />
          </button>

          {/* Progress Bar */}
          <div className="flex-1 h-3.5 bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700/60 shadow-inner">
            <div
              className={`h-full rounded-full transition-all duration-300 shadow-md ${
                difficultyLevel === 'easy'
                  ? 'bg-gradient-to-r from-emerald-500 to-[#58CC02]'
                  : difficultyLevel === 'medium'
                  ? 'bg-gradient-to-r from-amber-500 to-amber-400'
                  : 'bg-gradient-to-r from-red-600 to-amber-500'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* Step Indicator */}
          <span className="text-xs font-mono font-black text-slate-400">
            {currentLessonIdx + 1}/{lessonQueue.length}
          </span>

          {/* Hearts counter */}
          <div className="flex items-center gap-1.5 bg-rose-500/10 border border-rose-500/30 px-3 py-1 rounded-xl text-rose-400 font-black text-sm">
            <span>❤️</span>
            <span>{lessonHearts}</span>
          </div>
        </div>

        {/* Current Lesson Exercise */}
        {currentExercise && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-md border ${
                    currentExercise.difficulty === 'easy'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                      : currentExercise.difficulty === 'medium'
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                      : 'bg-red-500/20 text-red-300 border-red-500/30'
                  }`}>
                    {currentExercise.difficulty === 'easy' ? '🌱 Лёгкий' : currentExercise.difficulty === 'medium' ? '⚡ Средний' : '🔥 Сложный'}
                  </span>
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-300 bg-slate-800 px-2 py-0.5 rounded-md border border-slate-700">
                    {isRu ? currentExercise.titleRu : currentExercise.titleEn}
                  </span>
                </div>

                {/* Hint Toggle Button (No spoiler by default!) */}
                {!showHintInLesson && lessonFeedback === 'idle' && (
                  <button
                    onClick={() => {
                      playSound('click');
                      setShowHintInLesson(true);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1"
                    title={isRu ? 'Показать стрелку подсказки' : 'Reveal hint arrow'}
                  >
                    <span>💡</span>
                    <span>{isRu ? 'Подсказка' : 'Hint'}</span>
                  </button>
                )}
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-white pt-2 leading-snug">
                {isRu ? currentExercise.instructionRu : currentExercise.instructionEn}
              </h2>
            </div>

            {/* Interactive Lesson Board */}
            <div className="bg-slate-900/80 p-5 rounded-3xl border-2 border-slate-800 shadow-2xl flex flex-col items-center">
              <div className="w-full max-w-[360px] aspect-square rounded-2xl overflow-hidden border-4 border-slate-700 shadow-2xl relative select-none">
                {/* SVG Arrow: ONLY rendered if showHintInLesson is true or after correct answer */}
                {currentExercise.arrowPath && (showHintInLesson || lessonFeedback === 'correct') && (
                  <svg className="absolute inset-0 w-full h-full pointer-events-none z-30 animate-in fade-in duration-300">
                    <defs>
                      <marker id="lessonArrow" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto">
                        <polygon 
                          points="0 0, 6 3, 0 6" 
                          fill={difficultyLevel === 'easy' ? '#58CC02' : difficultyLevel === 'medium' ? '#F59E0B' : '#EF4444'} 
                        />
                      </marker>
                    </defs>
                    {(() => {
                      const sx = (currentExercise.arrowPath.start.file + 0.5) * 12.5;
                      const sy = (7 - currentExercise.arrowPath.start.rank + 0.5) * 12.5;
                      const ex = (currentExercise.arrowPath.end.file + 0.5) * 12.5;
                      const ey = (7 - currentExercise.arrowPath.end.rank + 0.5) * 12.5;
                      const arrowColor = difficultyLevel === 'easy' ? '#58CC02' : difficultyLevel === 'medium' ? '#F59E0B' : '#EF4444';

                      if (currentExercise.arrowPath.via) {
                        const vx = (currentExercise.arrowPath.via.file + 0.5) * 12.5;
                        const vy = (7 - currentExercise.arrowPath.via.rank + 0.5) * 12.5;
                        return (
                          <path
                            d={`M ${sx}% ${sy}% L ${vx}% ${vy}% L ${ex}% ${ey}%`}
                            fill="none"
                            stroke={arrowColor}
                            strokeWidth="4"
                            strokeDasharray="6 4"
                            markerEnd="url(#lessonArrow)"
                            className="animate-pulse"
                          />
                        );
                      }
                      return (
                        <line
                          x1={`${sx}%`}
                          y1={`${sy}%`}
                          x2={`${ex}%`}
                          y2={`${ey}%`}
                          stroke={arrowColor}
                          strokeWidth="4"
                          strokeDasharray="6 4"
                          markerEnd="url(#lessonArrow)"
                          className="animate-pulse"
                        />
                      );
                    })()}
                  </svg>
                )}

                {/* 64 Squares */}
                <div className="grid grid-cols-8 grid-rows-8 w-full h-full">
                  {Array.from({ length: 64 }).map((_, idx) => {
                    const rank = 7 - Math.floor(idx / 8);
                    const file = idx % 8;
                    const isDark = (file + rank) % 2 === 0;
                    const isPieceOnSquare = lessonPiecePos.file === file && lessonPiecePos.rank === rank;
                    const isTargetSquare = currentExercise.targetPos.file === file && currentExercise.targetPos.rank === rank;
                    const dummy = currentExercise.dummyPieces?.find((d) => d.file === file && d.rank === rank);

                    return (
                      <button
                        key={`${file}-${rank}`}
                        onClick={() => handleLessonSquareClick(file, rank)}
                        className={`relative w-full h-full flex items-center justify-center transition-all cursor-pointer ${
                          isDark ? 'bg-[#b58863]' : 'bg-[#f0d9b5]'
                        } ${isTargetSquare && (showHintInLesson || lessonFeedback === 'correct') ? 'ring-2 ring-emerald-400 ring-inset' : ''}`}
                      >
                        {/* Target pulse: ONLY show when hint is active or already answered correctly */}
                        {isTargetSquare && !isPieceOnSquare && (showHintInLesson || lessonFeedback === 'correct') && (
                          <div className={`w-5 h-5 rounded-full border-3 animate-ping ${
                            difficultyLevel === 'easy' ? 'border-emerald-500/90' : difficultyLevel === 'medium' ? 'border-amber-500/90' : 'border-rose-500/90'
                          }`} />
                        )}

                        {/* Dummy Piece */}
                        {dummy && !isPieceOnSquare && (
                          <div className="w-4/5 h-4/5 flex items-center justify-center drop-shadow">
                            <ChessPieceIcon type={dummy.type} color={dummy.color} className="w-full h-full" />
                          </div>
                        )}

                        {/* Active Moving Piece */}
                        {isPieceOnSquare && (
                          <div className="w-4/5 h-4/5 flex items-center justify-center drop-shadow scale-110 animate-bounce">
                            <ChessPieceIcon type={currentExercise.pieceKey} color="w" className="w-full h-full" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <p className="text-xs text-slate-400 mt-4 text-center font-medium">
                {isRu
                  ? '💡 Нажмите на целевое поле, чтобы совершить правильный тактический ход'
                  : '💡 Click the target square to execute the correct tactical move'}
              </p>
            </div>

            {lessonFeedback === 'idle' && (
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={handleNextLessonExercise}
                  className="px-5 py-2.5 rounded-2xl font-black text-xs uppercase tracking-wider transition-all cursor-pointer bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 shadow flex items-center gap-1.5"
                >
                  <span>⏭️</span>
                  <span>{isRu ? 'ПРОПУСТИТЬ' : 'SKIP'}</span>
                </button>
              </div>
            )}

            {/* Bottom Feedback Banner Drawer */}
            {lessonFeedback !== 'idle' && (
              <div className={`p-5 rounded-3xl border-2 animate-in fade-in slide-in-from-bottom-3 ${
                lessonFeedback === 'correct'
                  ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-200'
                  : 'bg-rose-950/60 border-rose-500/60 text-rose-200'
              }`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <span className="text-3xl">
                      {lessonFeedback === 'correct' ? '🎉' : '❌'}
                    </span>
                    <div>
                      <h3 className="font-black text-base uppercase tracking-wider">
                        {lessonFeedback === 'correct'
                          ? (isRu ? 'Отлично! Ход выполнен верно' : 'Excellent! Move completed')
                          : (isRu ? 'Не то поле!' : 'Wrong square!')}
                      </h3>
                      <p className="text-xs mt-1 leading-relaxed opacity-90">
                        {lessonFeedback === 'correct' 
                          ? (isRu ? currentExercise.explanationRu : currentExercise.explanationEn)
                          : (isRu ? 'Это поле не решает тактическую задачу или фигура попадает под удар. Нажмите «Подсказка» если нужно увидеть стрелку!' : 'This square does not solve the tactical puzzle. Use hint if needed!')}
                      </p>
                    </div>
                  </div>

                  {lessonFeedback === 'correct' ? (
                    <button
                      onClick={handleNextLessonExercise}
                      className="px-6 py-3 rounded-2xl font-black text-sm uppercase tracking-wider shrink-0 transition-all cursor-pointer shadow-lg bg-[#58CC02] hover:bg-[#46A302] text-white shadow-emerald-900/40 border-b-4 border-[#46A302]"
                    >
                      {isRu ? 'ДАЛЕЕ' : 'CONTINUE'}
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={handleNextLessonExercise}
                        className="px-4 py-2.5 rounded-2xl font-black text-xs uppercase tracking-wider transition-all cursor-pointer shadow bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600"
                      >
                        {isRu ? 'ПРОПУСТИТЬ' : 'SKIP'}
                      </button>
                      <button
                        onClick={() => {
                          setLessonFeedback('idle');
                          setShowHintInLesson(true);
                        }}
                        className="px-5 py-2.5 rounded-2xl font-black text-xs uppercase tracking-wider transition-all cursor-pointer shadow-lg bg-amber-600 hover:bg-amber-500 text-white border-b-4 border-amber-800"
                      >
                        {isRu ? 'ПОКАЗАТЬ ХОД' : 'SHOW HINT'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // MAIN VIEW (With 4 Tabs matching LettersScreen!)
  // =========================================================================
  return (
    <div className={`min-h-screen w-full pb-28 pt-4 px-3 sm:px-6 transition-colors duration-200 ${
      isLightMode ? 'bg-slate-50 text-slate-800' : 'bg-duo-dark text-white'
    }`}>
      {/* Top Header Bar */}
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
                ? 'Интерактивный атлас фигур, прописи ходов, тактические уровни сложности и ценность'
                : 'Interactive piece atlas, move tracing canvas, difficulty levels and values'}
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

      {/* Difficulty Level Switcher (Лёгкий / Средний / Сложный) */}
      <div className="max-w-md mx-auto mb-5 p-1.5 rounded-2xl border grid grid-cols-3 gap-1.5 shadow-md bg-[#182329] border-gray-700/80">
        <button
          type="button"
          onClick={() => handleSwitchDifficulty('easy')}
          className={`py-2 px-2 rounded-xl font-black text-[11px] sm:text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1 ${
            difficultyLevel === 'easy'
              ? 'bg-emerald-500 text-slate-950 shadow-md border-b-2 border-emerald-700'
              : 'text-gray-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <span>🌱</span>
          <span>{isRu ? 'Лёгкий (+25 XP)' : 'Easy (+25 XP)'}</span>
        </button>
        <button
          type="button"
          onClick={() => handleSwitchDifficulty('medium')}
          className={`py-2 px-2 rounded-xl font-black text-[11px] sm:text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1 ${
            difficultyLevel === 'medium'
              ? 'bg-amber-400 text-slate-950 shadow-md border-b-2 border-amber-600'
              : 'text-gray-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <span>⚡</span>
          <span>{isRu ? 'Средний (+32 XP)' : 'Medium (+32 XP)'}</span>
        </button>
        <button
          type="button"
          onClick={() => handleSwitchDifficulty('hard')}
          className={`py-2 px-2 rounded-xl font-black text-[11px] sm:text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1 ${
            difficultyLevel === 'hard'
              ? 'bg-gradient-to-r from-red-600 to-amber-500 text-white shadow-md border-b-2 border-red-800'
              : 'text-gray-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <span>🔥</span>
          <span>{isRu ? 'Сложный (+40 XP)' : 'Hard (+40 XP)'}</span>
        </button>
      </div>

      {/* 4-Tab Switcher (Matching 4-tab bar in LettersScreen!) */}
      <div className="max-w-5xl mx-auto mb-6 p-1.5 rounded-2xl border grid grid-cols-2 lg:grid-cols-4 gap-1.5 shadow-lg bg-[#182329] border-gray-700/80">
        <button
          onClick={() => {
            playSound('click');
            setActiveTab('pieces');
          }}
          className={`py-2.5 px-3 rounded-xl font-black text-[11px] sm:text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'pieces'
              ? 'bg-duo-blue text-white shadow-md border-b-2 border-[#1899D6]'
              : 'text-gray-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <span>♟️</span>
          <span>{isRu ? 'Фигуры и ходы' : 'Pieces & Moves'}</span>
        </button>

        <button
          onClick={() => {
            playSound('click');
            setActiveTab('tracing');
          }}
          className={`py-2.5 px-3 rounded-xl font-black text-[11px] sm:text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'tracing'
              ? 'bg-emerald-600 text-white shadow-md border-b-2 border-emerald-800'
              : 'text-gray-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <span>✍️</span>
          <span>{isRu ? 'Прописи ходов (Траектория)' : 'Move Tracing Path'}</span>
        </button>

        <button
          onClick={() => {
            playSound('click');
            setActiveTab('trainer');
          }}
          className={`py-2.5 px-3 rounded-xl font-black text-[11px] sm:text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'trainer'
              ? 'bg-purple-600 text-white shadow-md border-b-2 border-purple-900'
              : 'text-gray-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <span>🎯</span>
          <span>{isRu ? 'Тренажер и тест' : 'Trainer & Quiz'}</span>
        </button>

        <button
          onClick={() => {
            playSound('click');
            setActiveTab('values');
          }}
          className={`py-2.5 px-3 rounded-xl font-black text-[11px] sm:text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'values'
              ? 'bg-amber-600 text-white shadow-md border-b-2 border-amber-900'
              : 'text-gray-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <span>⚖️</span>
          <span>{isRu ? 'Ценность и нотация' : 'Values & Notation'}</span>
        </button>
      </div>

      {/* PROMINENT "LEARN THE PIECE MOVES" BUTTON */}
      <div className="max-w-md mx-auto mb-8">
        <button
          onClick={() => startPieceMoveLesson(selectedPieceKey)}
          className={`w-full py-4 px-8 text-white font-black text-sm uppercase tracking-widest rounded-2xl border-b-4 active:border-b-0 active:translate-y-1 shadow-xl flex items-center justify-center space-x-3 transition-all cursor-pointer group ${
            difficultyLevel === 'easy'
              ? 'bg-duo-blue hover:bg-[#1899D6] border-[#1899D6]'
              : difficultyLevel === 'medium'
              ? 'bg-amber-600 hover:bg-amber-500 border-amber-800'
              : 'bg-gradient-to-r from-red-600 to-amber-600 hover:brightness-110 border-red-800'
          }`}
        >
          <SparklesIcon className="w-5 h-5 group-hover:rotate-12 transition-transform" />
          <span>
            {isRu 
              ? `УЧИТЬ ХОДЫ: ${difficultyLevel === 'easy' ? '🌱 ЛЁГКИЙ' : difficultyLevel === 'medium' ? '⚡ СРЕДНИЙ' : '🔥 СЛОЖНЫЙ'} (7 УРОКОВ)`
              : `LEARN MOVES: ${difficultyLevel === 'easy' ? 'EASY' : difficultyLevel === 'medium' ? 'MEDIUM' : 'HARD'} (7 LESSONS)`}
          </span>
        </button>
      </div>

      {/* =========================================================================
          TAB 1: PIECES & MOVES OVERVIEW
          ========================================================================= */}
      {activeTab === 'pieces' && (
        <div className="max-w-5xl mx-auto space-y-6">
          {/* Piece Cards Grid with Mastery Stars (0-100%) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {(['p', 'n', 'b', 'r', 'q', 'k'] as ChessPieceKey[]).map((key) => {
              const p = CHESS_PIECES_DATA[key];
              const isSelected = selectedPieceKey === key;
              const mastery = pieceMastery[key] || 0;
              const stars = Math.min(4, Math.floor(mastery / 25));

              return (
                <button
                  key={key}
                  onClick={() => handleSelectPiece(key)}
                  className={`flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-all cursor-pointer relative ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-500/15 shadow-lg scale-102 ring-2 ring-emerald-500/30'
                      : 'border-slate-700/60 bg-slate-800/40 hover:bg-slate-800 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-0.5 text-xs text-amber-400 mb-1">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <span key={i} className={i < stars ? 'opacity-100' : 'opacity-20'}>★</span>
                    ))}
                  </div>

                  <div className="w-12 h-12 flex items-center justify-center drop-shadow">
                    <ChessPieceIcon type={key} color={pieceColor} className="w-10 h-10" />
                  </div>

                  <span className={`text-xs font-black mt-1 leading-tight ${isSelected ? 'text-emerald-400' : 'text-slate-200'}`}>
                    {isRu ? p.nameRu : p.nameEn}
                  </span>

                  <span className="text-[10px] text-slate-400 font-bold">
                    {p.points} {typeof p.points === 'number' ? (isRu ? 'очк.' : 'pts') : ''}
                  </span>

                  <div className="w-full h-1 bg-slate-700 rounded-full mt-2 overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${mastery}%` }} />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Color Switch & Audio Controls */}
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
                onClick={() => startPieceMoveLesson(selectedPieceKey)}
                className={`px-3 py-1.5 rounded-xl text-white text-xs font-black transition-all flex items-center gap-1 cursor-pointer shadow-md ${
                  difficultyLevel === 'easy'
                    ? 'bg-emerald-600 hover:bg-emerald-500'
                    : difficultyLevel === 'medium'
                    ? 'bg-amber-600 hover:bg-amber-500'
                    : 'bg-red-600 hover:bg-red-500'
                }`}
              >
                <span>⚡</span>
                <span>{isRu ? `Начать урок (${difficultyLevel === 'easy' ? 'Лёгкий' : difficultyLevel === 'medium' ? 'Средний' : 'Сложный'})` : 'Start Lesson'}</span>
              </button>
            </div>
          </div>

          {/* Interactive Board & Rules Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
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

              {/* 8x8 Board */}
              <div className="w-full max-w-[380px] aspect-square rounded-2xl overflow-hidden border-4 border-slate-700 shadow-2xl relative select-none">
                <div className="grid grid-cols-8 grid-rows-8 w-full h-full">
                  {Array.from({ length: 64 }).map((_, idx) => {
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

                        {isLegalMove && !isPieceHere && !isCaptureSquare && (
                          <div className="w-4 h-4 rounded-full bg-emerald-600/80 ring-4 ring-emerald-400/40 group-hover:scale-125 transition-transform" />
                        )}

                        {isCaptureSquare && !isPieceHere && (
                          <div className="w-6 h-6 rounded-full border-3 border-rose-500/90 flex items-center justify-center group-hover:scale-125 transition-transform">
                            <div className="w-2 h-2 rounded-full bg-rose-500" />
                          </div>
                        )}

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

              <div className="mt-3 text-center">
                <p className="text-[11px] text-slate-400 font-medium">
                  {isRu
                    ? '💡 Нажмите на любое поле доски, чтобы переместить фигуру и увидеть её доступные ходы'
                    : '💡 Click any square on the board to place the piece and reveal its legal moves'}
                </p>
              </div>
            </div>

            {/* Piece Data Card */}
            <div className="lg:col-span-6 space-y-4">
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

              <div className="bg-emerald-950/30 p-4 rounded-2xl border border-emerald-500/30">
                <div className="flex items-start gap-2.5">
                  <span className="text-2xl">🎓</span>
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-emerald-300">
                      {isRu ? 'Совет гроссмейстера' : 'Grandmaster Tip'}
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

      {/* =========================================================================
          TAB 2: MOVE TRACING PATH («ПРОПИСИ ХОДОВ КАК В РАЗДЕЛЕ ПИСЬМА»)
          ========================================================================= */}
      {activeTab === 'tracing' && (
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center justify-center gap-2 bg-slate-900/60 p-1.5 rounded-2xl border border-slate-800 max-w-md mx-auto">
            <button
              onClick={() => {
                playSound('click');
                setTracingMode('board_arrow');
              }}
              className={`flex-1 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                tracingMode === 'board_arrow'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              ♟️ {isRu ? 'Траектория на доске' : 'Board Vector Arrow'}
            </button>
            <button
              onClick={() => {
                playSound('click');
                setTracingMode('canvas_draw');
              }}
              className={`flex-1 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                tracingMode === 'canvas_draw'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              ✍️ {isRu ? 'Прописи штриха (Холст)' : 'Stroke Canvas Draw'}
            </button>
          </div>

          {/* Piece selector bar */}
          <div className="flex items-center justify-center gap-2 overflow-x-auto pb-1">
            {(['p', 'n', 'b', 'r', 'q', 'k'] as ChessPieceKey[]).map((key) => {
              const p = CHESS_PIECES_DATA[key];
              const isSel = selectedPieceKey === key;
              return (
                <button
                  key={key}
                  onClick={() => handleSelectPiece(key)}
                  className={`px-3 py-2 rounded-xl font-black text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                    isSel
                      ? 'bg-emerald-500 text-slate-950 shadow-md scale-105'
                      : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <ChessPieceIcon type={key} color={isSel ? 'b' : 'w'} className="w-5 h-5" />
                  <span>{isRu ? p.nameRu : p.nameEn}</span>
                </button>
              );
            })}
          </div>

          {/* Mode 1: Board Vector Arrow */}
          {tracingMode === 'board_arrow' && (
            <div className="bg-slate-900/80 p-6 rounded-3xl border-2 border-slate-800 shadow-2xl flex flex-col items-center space-y-4">
              <div className="text-center space-y-1">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {difficultyLevel === 'easy' ? '🌱 Лёгкий уровень' : difficultyLevel === 'medium' ? '⚡ Средний уровень' : '🔥 Сложный уровень'}
                </div>
                <h3 className="text-lg font-black text-white flex items-center justify-center gap-2">
                  <span>{isRu ? currentPieceData.nameRu : currentPieceData.nameEn}</span>
                  <span className="text-xs text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                    {isRu ? currentPieceData.strokeArrow.labelRu : currentPieceData.strokeArrow.labelEn}
                  </span>
                </h3>
                <p className="text-xs text-slate-400">
                  {isRu
                    ? 'Проведите фигуру по анимированной стрелке траектории хода'
                    : 'Execute the move along the animated vector guide arrow'}
                </p>
              </div>

              {/* Board with SVG Arrow Vector */}
              <div className="w-full max-w-[360px] aspect-square rounded-2xl overflow-hidden border-4 border-slate-700 shadow-2xl relative select-none">
                <svg className="absolute inset-0 w-full h-full pointer-events-none z-30">
                  <defs>
                    <marker id="traceArrow" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto">
                      <polygon 
                        points="0 0, 6 3, 0 6" 
                        fill={difficultyLevel === 'easy' ? '#10B981' : difficultyLevel === 'medium' ? '#F59E0B' : '#EF4444'} 
                      />
                    </marker>
                  </defs>
                  <line
                    x1={`${currentPieceData.strokeArrow.start.x}%`}
                    y1={`${currentPieceData.strokeArrow.start.y}%`}
                    x2={`${currentPieceData.strokeArrow.end.x}%`}
                    y2={`${currentPieceData.strokeArrow.end.y}%`}
                    stroke={difficultyLevel === 'easy' ? '#10B981' : difficultyLevel === 'medium' ? '#F59E0B' : '#EF4444'}
                    strokeWidth="5"
                    strokeDasharray="6 4"
                    markerEnd="url(#traceArrow)"
                    className="animate-pulse"
                  />
                </svg>

                <div className="grid grid-cols-8 grid-rows-8 w-full h-full">
                  {Array.from({ length: 64 }).map((_, idx) => {
                    const rank = 7 - Math.floor(idx / 8);
                    const file = idx % 8;
                    const isDark = (file + rank) % 2 === 0;
                    const isPieceHere = boardPos.file === file && boardPos.rank === rank;

                    return (
                      <button
                        key={`${file}-${rank}`}
                        onClick={() => {
                          playSound('chess_move');
                          setBoardPos({ file, rank });
                          addPieceMastery(selectedPieceKey, 10);
                        }}
                        className={`w-full h-full flex items-center justify-center transition-colors cursor-pointer ${
                          isDark ? 'bg-[#b58863]' : 'bg-[#f0d9b5]'
                        }`}
                      >
                        {isPieceHere && (
                          <div className="w-4/5 h-4/5 flex items-center justify-center drop-shadow animate-bounce">
                            <ChessPieceIcon type={selectedPieceKey} color={pieceColor} className="w-full h-full" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    playSound('click');
                    setBoardPos(currentPieceData.defaultSquare);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all cursor-pointer"
                >
                  🔄 {isRu ? 'Сбросить фигуру' : 'Reset Piece'}
                </button>
                <button
                  onClick={() => startPieceMoveLesson(selectedPieceKey)}
                  className={`px-5 py-2 rounded-xl text-white text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-md ${
                    difficultyLevel === 'easy'
                      ? 'bg-[#58CC02] hover:bg-[#46A302]'
                      : difficultyLevel === 'medium'
                      ? 'bg-amber-600 hover:bg-amber-500'
                      : 'bg-red-600 hover:bg-red-500'
                  }`}
                >
                  ⚡ {isRu ? `Урок ходов (${difficultyLevel === 'easy' ? 'Лёгкий' : difficultyLevel === 'medium' ? 'Средний' : 'Сложный'} • 7 задач)` : 'Start Move Lesson'}
                </button>
              </div>
            </div>
          )}

          {/* Mode 2: Stroke Canvas Draw */}
          {tracingMode === 'canvas_draw' && (
            <div className="bg-slate-900/80 p-6 rounded-3xl border-2 border-slate-800 shadow-2xl flex flex-col items-center space-y-4">
              <div className="text-center space-y-1">
                <h3 className="text-lg font-black text-white flex items-center justify-center gap-2">
                  <span>{isRu ? 'Прописи штриха движения фигуры' : 'Piece Move Stroke Tracing'}</span>
                </h3>
                <p className="text-xs text-slate-400">
                  {isRu
                    ? 'Нарисуйте пальцем или мышкой траекторию движения фигуры по стрелке'
                    : 'Trace the movement direction stroke on the canvas following the arrow'}
                </p>
              </div>

              <div className="relative w-72 h-72 sm:w-80 sm:h-80 bg-[#182329] border-2 border-gray-800 rounded-3xl overflow-hidden flex items-center justify-center shadow-2xl">
                <div className="absolute inset-0 pointer-events-none">
                  <div className="w-full h-0 border-t-2 border-dashed border-gray-700/60 absolute top-1/2 -translate-y-1/2" />
                  <div className="h-full w-0 border-l-2 border-dashed border-gray-700/60 absolute left-1/2 -translate-x-1/2" />
                </div>

                <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none opacity-20">
                  <ChessPieceIcon type={selectedPieceKey} color="w" className="w-48 h-48" />
                </div>

                {!hasTracedOnCanvas && (
                  <div className="absolute top-12 right-16 sm:right-20 pointer-events-none animate-bounce z-10 flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-duo-blue flex items-center justify-center text-white font-black text-sm shadow-lg">
                      ↗
                    </div>
                    <div className="w-0.5 h-12 border-l-2 border-dashed border-duo-blue" />
                  </div>
                )}

                <canvas
                  ref={canvasRef}
                  width={320}
                  height={320}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  className="relative z-20 w-full h-full cursor-crosshair touch-none"
                />

                <button
                  onClick={clearCanvas}
                  className="absolute bottom-3 right-3 z-30 p-2 bg-gray-800/80 hover:bg-gray-700 text-gray-400 hover:text-white rounded-xl text-xs flex items-center space-x-1 cursor-pointer"
                  title={isRu ? 'Очистить' : 'Clear'}
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>

              <button
                disabled={!hasTracedOnCanvas}
                onClick={() => {
                  playSound('correct');
                  triggerHapticFeedback('correct');
                  addPieceMastery(selectedPieceKey, 20);
                  try {
                    confetti({ particleCount: 30, spread: 50, origin: { y: 0.7 } });
                  } catch {}
                }}
                className={`px-8 py-3.5 rounded-2xl font-black text-sm uppercase tracking-widest transition-all cursor-pointer border-b-4 ${
                  hasTracedOnCanvas
                    ? 'bg-[#58CC02] hover:bg-[#46A302] text-white border-[#46A302] shadow-xl'
                    : 'bg-gray-800 text-gray-500 border-gray-900 cursor-not-allowed opacity-60'
                }`}
              >
                {isRu ? 'ПРОВЕРИТЬ ШТРИХ' : 'CHECK STROKE'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          TAB 3: TRAINER & QUIZ
          ========================================================================= */}
      {activeTab === 'trainer' && (
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="bg-slate-900/60 p-5 rounded-3xl border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-2xl">
                🎯
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-black text-white">
                    {isRu ? 'Тренажер знаний шахматных фигур' : 'Chess Pieces Mastery Quiz'}
                  </h3>
                  <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md border ${
                    difficultyLevel === 'easy'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                      : difficultyLevel === 'medium'
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                      : 'bg-red-500/20 text-red-300 border-red-500/30'
                  }`}>
                    {difficultyLevel === 'easy' ? '🌱 Лёгкий' : difficultyLevel === 'medium' ? '⚡ Средний' : '🔥 Сложный'}
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  {isRu
                    ? 'Отвечайте на вопросы, проверяйте тактическую интуицию и получайте XP'
                    : 'Answer questions, sharpen intuition and earn XP rewards'}
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="text-xl font-black text-amber-400 font-mono">
                {completedQuizzes.length}/{activeQuizList.length}
              </span>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">
                {isRu ? 'Пройдено' : 'Solved'}
              </span>
            </div>
          </div>

          {/* Question Card */}
          {(() => {
            const currentQ = activeQuizList[quizIdx % activeQuizList.length];
            const pData = CHESS_PIECES_DATA[currentQ.pieceKey];

            return (
              <div className="bg-slate-900/80 p-6 rounded-3xl border-2 border-slate-800 shadow-2xl space-y-6">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xs uppercase font-black px-2.5 py-1 rounded-lg bg-purple-500/20 text-purple-400 border border-purple-500/30">
                      {isRu ? `Вопрос ${(quizIdx % activeQuizList.length) + 1} из ${activeQuizList.length}` : `Question ${(quizIdx % activeQuizList.length) + 1} of ${activeQuizList.length}`}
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

                <h2 className="text-lg sm:text-xl font-black text-white leading-snug">
                  {isRu ? currentQ.questionRu : currentQ.questionEn}
                </h2>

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
                      optionStyle = 'border-purple-500 bg-purple-500/20 text-white ring-2 ring-purple-500/40';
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
                            ? (isRu ? `Правильно! +${difficultyLevel === 'easy' ? 15 : difficultyLevel === 'medium' ? 20 : 25} XP` : 'Correct!')
                            : (isRu ? 'Не совсем так, запомните:' : 'Not quite, keep in mind:')}
                        </h4>
                        <p className="text-xs mt-1 leading-relaxed opacity-90">
                          {isRu ? currentQ.explanationRu : currentQ.explanationEn}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={() => {
                      playSound('click');
                      setQuizIdx((prev) => (prev - 1 + activeQuizList.length) % activeQuizList.length);
                      setSelectedOption(null);
                      setIsAnswerSubmitted(false);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-all cursor-pointer"
                  >
                    ← {isRu ? 'Предыдущий' : 'Previous'}
                  </button>

                  {!isAnswerSubmitted ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleNextQuestion}
                        className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-bold text-xs transition-all cursor-pointer"
                      >
                        {isRu ? 'Пропустить ⏭️' : 'Skip ⏭️'}
                      </button>
                      <button
                        disabled={selectedOption === null}
                        onClick={handleQuizSubmit}
                        className={`px-6 py-2.5 rounded-xl font-black text-sm transition-all cursor-pointer ${
                          selectedOption !== null
                            ? 'bg-[#58CC02] hover:bg-[#46A302] text-white shadow-lg border-b-4 border-[#46A302]'
                            : 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-60'
                        }`}
                      >
                        {isRu ? 'ПРОВЕРИТЬ ОТВЕТ' : 'CHECK ANSWER'}
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={handleNextQuestion}
                      className="px-6 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-400 text-white font-black text-sm shadow-lg border-b-4 border-blue-700 flex items-center gap-2 cursor-pointer"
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

      {/* =========================================================================
          TAB 4: VALUES & NOTATION
          ========================================================================= */}
      {activeTab === 'values' && (
        <div className="max-w-4xl mx-auto space-y-6">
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
