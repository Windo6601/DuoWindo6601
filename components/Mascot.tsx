import React from 'react';

// A clean SVG reconstruction of the Mascot with variants, proportional original Duolingo crying tears, and celebratory dance animation
export const Mascot: React.FC<{ 
    emotion?: 'neutral' | 'happy' | 'confused' | 'sad' | 'thinking' | 'surprised' | 'dance' | 'celebrate'; 
    className?: string;
    variant?: 'default' | 'math' | 'music' | 'chess';
}> = ({ emotion = 'neutral', className = "w-48 h-48", variant = 'default' }) => {
  const isDancing = emotion === 'dance' || emotion === 'celebrate';
  const isHappy = emotion === 'happy';
  const isJoyful = isDancing || isHappy;
  const containerAnim = emotion === 'celebrate'
    ? 'animate-duo-bounce-joy'
    : emotion === 'dance'
    ? 'animate-duo-dance'
    : isHappy
    ? 'animate-duo-happy-bob'
    : '';
  
  return (
    <div className={`relative mx-auto ${className} ${containerAnim}`}>
       {/* Celebratory Floating Sparkles & Confetti */}
       {isJoyful && (
         <div className="absolute inset-0 pointer-events-none z-20 overflow-visible">
           <svg viewBox="0 0 200 200" className="w-full h-full overflow-visible">
             <path d="M 30 40 L 35 50 L 45 52 L 37 60 L 40 70 L 30 63 L 20 70 L 23 60 L 15 52 L 25 50 Z" fill="#FFC800" className="animate-sparkle" style={{ animationDelay: '0s' }} />
             <path d="M 170 35 L 174 43 L 183 45 L 176 52 L 179 60 L 170 54 L 161 60 L 164 52 L 157 45 L 166 43 Z" fill={isDancing ? '#FF4B4B' : '#38BDF8'} className="animate-sparkle" style={{ animationDelay: '0.2s' }} />
             <circle cx="20" cy="110" r="4" fill="#58CC02" className="animate-sparkle" style={{ animationDelay: '0.4s' }} />
             <circle cx="180" cy="110" r="5" fill="#1CB0F6" className="animate-sparkle" style={{ animationDelay: '0.15s' }} />
             {isDancing && (
               <rect x="95" y="10" width="6" height="6" rx="1" fill="#FF9600" className="animate-sparkle" style={{ animationDelay: '0.3s' }} transform="rotate(45 98 13)" />
             )}
           </svg>
         </div>
       )}

       {/* React Atom Static */}
       <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 w-16 h-16 opacity-80 z-10">
         <svg viewBox="0 0 100 100" className="w-full h-full text-blue-300">
            <circle cx="50" cy="50" r="5" fill="currentColor" />
            <ellipse cx="50" cy="50" rx="45" ry="12" fill="none" stroke="currentColor" strokeWidth="4" transform="rotate(0 50 50)" />
            <ellipse cx="50" cy="50" rx="45" ry="12" fill="none" stroke="currentColor" strokeWidth="4" transform="rotate(60 50 50)" />
            <ellipse cx="50" cy="50" rx="45" ry="12" fill="none" stroke="currentColor" strokeWidth="4" transform="rotate(120 50 50)" />
         </svg>
       </div>

      <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-2xl">
        {/* Wings */}
        <path d="M10 100 Q 5 70 40 80 L 45 130 Z" fill="#003366" className={isJoyful ? 'animate-wing-left' : ''} /> 
        <path d="M190 100 Q 195 70 160 80 L 155 130 Z" fill="#003366" className={isJoyful ? 'animate-wing-right' : ''} />
        
        {/* Body */}
        <path d="M50 60 Q 100 20 150 60 L 160 160 Q 100 190 40 160 Z" fill="#0047AB" />
        
        {/* Face Mask Area */}
        <path d="M55 70 Q 75 50 100 80 Q 125 50 145 70 Q 155 100 135 120 Q 100 130 65 120 Q 45 100 55 70" fill="#0056D2" />

        {/* Dynamic Rosy Cheeks on Joyful Emotions */}
        {isJoyful && (
          <g className="animate-duo-cheek-glow">
            <ellipse cx="60" cy="112" rx="9" ry="5" fill="#fb7185" opacity="0.7" />
            <ellipse cx="140" cy="112" rx="9" ry="5" fill="#fb7185" opacity="0.7" />
          </g>
        )}

        {/* Eyes */}
        <g transform="translate(0, 5)">
            <ellipse cx="75" cy="90" rx="22" ry="25" fill="white" />
            <ellipse cx="125" cy="90" rx="22" ry="25" fill="white" />
            
            {/* Eyelids/Expression */}
            {emotion === 'neutral' && (
                <>
                <circle cx="75" cy="90" r="10" fill="#131F24" />
                <circle cx="125" cy="90" r="10" fill="#131F24" />
                <path d="M53 80 Q 75 80 97 80" stroke="#131F24" strokeWidth="6" fill="none" />
                <path d="M103 80 Q 125 80 147 80" stroke="#131F24" strokeWidth="6" fill="none" />
                </>
            )}
            {emotion === 'happy' && (
                <>
                 <path d="M58 92 Q 75 72 92 92" stroke="#131F24" strokeWidth="5.5" strokeLinecap="round" fill="none" />
                 <path d="M108 92 Q 125 72 142 92" stroke="#131F24" strokeWidth="5.5" strokeLinecap="round" fill="none" />
                 <circle cx="64" cy="79" r="2.5" fill="#FFC800" />
                 <circle cx="136" cy="79" r="2.5" fill="#FFC800" />
                </>
            )}
            {isDancing && (
                <>
                 {/* Celebratory Star/Crescent Eyes (^ ^) */}
                 <path d="M56 94 Q 75 70 94 94" stroke="#131F24" strokeWidth="6" strokeLinecap="round" fill="none" />
                 <path d="M106 94 Q 125 70 144 94" stroke="#131F24" strokeWidth="6" strokeLinecap="round" fill="none" />
                 {/* Golden sparkles */}
                 <path d="M62 73 L64 78 L69 79 L64 81 L62 86 L60 81 L55 79 L60 78 Z" fill="#FFC800" />
                 <path d="M138 73 L140 78 L145 79 L140 81 L138 86 L136 81 L131 79 L136 78 Z" fill="#FFC800" />
                </>
            )}
            {emotion === 'confused' && (
                <>
                <circle cx="75" cy="90" r="10" fill="#131F24" />
                <circle cx="125" cy="90" r="10" fill="#131F24" />
                <path d="M53 75 Q 75 90 97 75" stroke="#131F24" strokeWidth="6" fill="none" />
                <path d="M103 85 Q 125 75 147 80" stroke="#131F24" strokeWidth="6" fill="none" />
                </>
            )}
            {emotion === 'sad' && (
                <>
                {/* Proportional Sad Eyes (No facial distortion) */}
                <circle cx="75" cy="90" r="9" fill="#131F24" />
                <circle cx="125" cy="90" r="9" fill="#131F24" />
                <path d="M53 78 Q 75 88 97 78" stroke="#131F24" strokeWidth="5" fill="none" />
                <path d="M103 78 Q 125 88 147 78" stroke="#131F24" strokeWidth="5" fill="none" />
                
                {/* Original Duolingo Crying Tears (Blue Teardrops streaming from eyes) */}
                <path d="M 67 105 Q 73 122 67 132 Q 61 122 67 105 Z" fill="#38bdf8" opacity="0.95" />
                <path d="M 123 105 Q 129 122 123 132 Q 117 122 123 105 Z" fill="#38bdf8" opacity="0.95" />
                <circle cx="67" cy="137" r="3" fill="#38bdf8" opacity="0.9" />
                <circle cx="123" cy="137" r="3" fill="#38bdf8" opacity="0.9" />
                </>
            )}
            {emotion === 'thinking' && (
                <>
                <circle cx="75" cy="85" r="9" fill="#131F24" />
                <circle cx="125" cy="90" r="9" fill="#131F24" />
                <path d="M53 75 Q 75 80 97 75" stroke="#131F24" strokeWidth="5" fill="none" />
                <path d="M103 80 Q 125 80 147 80" stroke="#131F24" strokeWidth="5" fill="none" />
                </>
            )}
            {emotion === 'surprised' && (
                <>
                <circle cx="75" cy="90" r="12" fill="#131F24" />
                <circle cx="125" cy="90" r="12" fill="#131F24" />
                <path d="M53 72 Q 75 68 97 72" stroke="#131F24" strokeWidth="5" fill="none" />
                <path d="M103 72 Q 125 68 147 72" stroke="#131F24" strokeWidth="5" fill="none" />
                </>
            )}
        </g>

        {/* Beak / Mouth */}
        {isJoyful ? (
            <g>
              {/* Wide open celebratory / cheerful smiling mouth */}
              <path d="M85 112 Q 100 138 115 112 Q 100 108 85 112" fill="#FF8C00" stroke="#D6A600" strokeWidth="1.5" />
              <path d="M88 116 Q 100 134 112 116 Z" fill="#FF4B4B" />
              <path d="M92 124 Q 100 132 108 124 Z" fill="#FF8080" />
            </g>
        ) : emotion === 'sad' ? (
            <path d="M85 125 Q 100 115 115 125 Q 100 135 85 125" fill="#FF8C00" />
        ) : (
            <path d="M90 115 Q 100 135 110 115 Q 100 110 90 115" fill="#FF8C00" />
        )}
        
        {/* Accessories based on Variant */}
        {variant === 'math' && (
            <g>
                <circle cx="75" cy="90" r="25" stroke="#333" strokeWidth="3" fill="none" opacity="0.6"/>
                <circle cx="125" cy="90" r="25" stroke="#333" strokeWidth="3" fill="none" opacity="0.6"/>
                <line x1="100" y1="90" x2="100" y2="85" stroke="#333" strokeWidth="3"/>
                <rect x="10" y="80" width="20" height="60" fill="#FFD700" transform="rotate(-15 20 110)" />
            </g>
        )}

        {variant === 'music' && (
             <g>
                <path d="M50 90 Q 50 30 100 30 Q 150 30 150 90" stroke="#333" strokeWidth="8" fill="none" />
                <rect x="35" y="80" width="20" height="40" rx="5" fill="#FF4081" />
                <rect x="145" y="80" width="20" height="40" rx="5" fill="#FF4081" />
                <text x="140" y="160" fontSize="30" fill="white">♪</text>
            </g>
        )}

        {variant === 'chess' && (
             <g>
                <path d="M70 50 L 70 30 L 85 40 L 100 25 L 115 40 L 130 30 L 130 50 Z" fill="#FFD700" stroke="#DAA520" strokeWidth="2" />
                <path d="M20 170 L 180 170 L 195 190 L 5 190 Z" fill="#f0d9b5" stroke="#b58863" strokeWidth="2" />
            </g>
        )}

        {/* Book */}
        {variant === 'default' && (
            <>
                <path d="M60 140 L 100 155 L 140 140 L 140 170 L 100 185 L 60 170 Z" fill="#FFC800" />
                <path d="M100 155 L 100 185" stroke="#D6A600" strokeWidth="2" />
                <rect x="85" y="160" width="30" height="15" rx="2" fill="#8B4513" opacity="0.4" />
            </>
        )}

        {/* Feet */}
        <g className={isJoyful ? 'animate-feet-tap' : ''}>
          <ellipse cx="80" cy="185" rx="15" ry="8" fill="#FF8C00" />
          <ellipse cx="120" cy="185" rx="15" ry="8" fill="#FF8C00" />
        </g>
      </svg>
    </div>
  );
};