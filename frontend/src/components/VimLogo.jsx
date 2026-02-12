import React from 'react';

export default function VimLogo({ size = 300, className = '' }) {
  const scale = size / 300;
  
  return (
    <svg 
      width={size} 
      height={size * 0.6} 
      viewBox="0 0 300 180" 
      className={className}
      style={{ overflow: 'visible' }}
    >
      {/* Barras de Equalizer */}
      <g className="equalizer-bars">
        {/* Barras sobre o V */}
        <rect x="45" y="35" width="8" height="25" fill="#ff6b00" rx="2" className="bar bar-1" />
        <rect x="57" y="25" width="8" height="35" fill="#ff6b00" rx="2" className="bar bar-2" />
        <rect x="69" y="15" width="8" height="45" fill="#ff6b00" rx="2" className="bar bar-3" />
        <rect x="81" y="25" width="8" height="35" fill="#ff6b00" rx="2" className="bar bar-4" />
        <rect x="93" y="35" width="8" height="25" fill="#ff6b00" rx="2" className="bar bar-5" />
        
        {/* Barras sobre o I */}
        <rect x="125" y="30" width="8" height="30" fill="#ff6b00" rx="2" className="bar bar-6" />
        <rect x="137" y="20" width="8" height="40" fill="#ff6b00" rx="2" className="bar bar-7" />
        <rect x="149" y="30" width="8" height="30" fill="#ff6b00" rx="2" className="bar bar-8" />
        
        {/* Barras sobre o M */}
        <rect x="185" y="35" width="8" height="25" fill="#ff6b00" rx="2" className="bar bar-9" />
        <rect x="197" y="20" width="8" height="40" fill="#ff6b00" rx="2" className="bar bar-10" />
        <rect x="209" y="10" width="8" height="50" fill="#ff6b00" rx="2" className="bar bar-11" />
        <rect x="221" y="20" width="8" height="40" fill="#ff6b00" rx="2" className="bar bar-12" />
        <rect x="233" y="35" width="8" height="25" fill="#ff6b00" rx="2" className="bar bar-13" />
        <rect x="245" y="25" width="8" height="35" fill="#ff6b00" rx="2" className="bar bar-14" />
      </g>
      
      {/* Letras VIM */}
      <g className="vim-letters">
        {/* V */}
        <path 
          d="M30 70 L75 140 L120 70 L100 70 L75 115 L50 70 Z" 
          fill="white"
          className="letter-v"
        />
        
        {/* I */}
        <rect x="130" y="70" width="30" height="70" fill="white" className="letter-i" />
        
        {/* M */}
        <path 
          d="M175 140 L175 70 L210 110 L245 70 L245 140 L225 140 L225 100 L210 120 L195 100 L195 140 Z" 
          fill="white"
          className="letter-m"
        />
      </g>
      
      {/* Subtítulo */}
      <text 
        x="150" 
        y="165" 
        textAnchor="middle" 
        fill="#ff6b00" 
        fontSize="14" 
        fontFamily="Arial, sans-serif"
        letterSpacing="4"
        className="subtitle"
      >
        VIVERE INTERNAL MANAGEMENT
      </text>
    </svg>
  );
}
