import React from 'react';

interface MapIcon3DProps {
  size?: number;
  className?: string;
}

const MapIcon3D = ({ size = 80, className = '' }: MapIcon3DProps) => {
  return (
    <div 
      className={`relative ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Sombra do conjunto */}
      <div
        className="absolute rounded-lg bg-black/20 blur-md"
        style={{
          width: size * 0.9,
          height: size * 0.4,
          bottom: -size * 0.1,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 0
        }}
      />

      {/* Mapa 3D Base */}
      <div
        className="absolute inset-0 rounded-lg transform"
        style={{
          background: `linear-gradient(135deg, 
            #f5f5dc 0%, 
            #e6d7c3 100%)`, // Base bege
          boxShadow: `
            0 ${size * 0.08}px ${size * 0.16}px rgba(0,0,0,0.25),
            0 ${size * 0.04}px ${size * 0.08}px rgba(0,0,0,0.15),
            inset 0 ${size * 0.02}px ${size * 0.04}px rgba(255,255,255,0.4),
            inset 0 -${size * 0.02}px ${size * 0.04}px rgba(0,0,0,0.15)`,
          transform: 'perspective(300px) rotateX(25deg) rotateY(-10deg)',
          transformOrigin: 'center bottom',
          zIndex: 1
        }}
      >
        {/* Áreas de vegetação (verde) */}
        <div className="absolute inset-1">
          {/* Área verde 1 - canto superior esquerdo */}
          <div
            className="absolute rounded-lg"
            style={{
              background: `linear-gradient(135deg, 
                #22c55e 0%, 
                #16a34a 50%, 
                #15803d 100%)`,
              top: '8%',
              left: '8%',
              width: '35%',
              height: '30%',
              boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.3)'
            }}
          />
          
          {/* Área verde 2 - canto inferior direito */}
          <div
            className="absolute rounded-lg"
            style={{
              background: `linear-gradient(135deg, 
                #16a34a 0%, 
                #15803d 50%, 
                #166534 100%)`,
              bottom: '8%',
              right: '8%',
              width: '40%',
              height: '35%',
              boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.3)'
            }}
          />
        </div>

        {/* Rios e lagos (azul) */}
        <div className="absolute inset-2">
          {/* Rio serpenteante */}
          <div
            className="absolute rounded-full"
            style={{
              background: `linear-gradient(90deg, 
                #3b82f6 0%, 
                #2563eb 50%, 
                #1d4ed8 100%)`,
              top: '20%',
              left: '15%',
              width: '60%',
              height: '8%',
              borderRadius: '50px',
              transform: 'rotate(-15deg)',
              boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.4)'
            }}
          />
          
          {/* Lago pequeno */}
          <div
            className="absolute rounded-full"
            style={{
              background: `radial-gradient(circle, 
                #60a5fa 0%, 
                #3b82f6 50%, 
                #2563eb 100%)`,
              bottom: '25%',
              left: '20%',
              width: '25%',
              height: '20%',
              boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.4)'
            }}
          />
        </div>

        {/* Ruas e trilhas (bege/rosado) */}
        <div className="absolute inset-2">
          {/* Rua horizontal */}
          <div
            className="absolute rounded-full"
            style={{
              background: `linear-gradient(90deg, 
                #fbbf24 0%, 
                #f59e0b 50%, 
                #d97706 100%)`,
              top: '45%',
              left: '5%',
              right: '5%',
              height: '6%',
              boxShadow: 'inset 0 1px 1px rgba(0,0,0,0.2)'
            }}
          />
          
          {/* Rua vertical */}
          <div
            className="absolute rounded-full"
            style={{
              background: `linear-gradient(180deg, 
                #f59e0b 0%, 
                #d97706 50%, 
                #b45309 100%)`,
              left: '55%',
              top: '10%',
              bottom: '10%',
              width: '6%',
              boxShadow: 'inset 0 1px 1px rgba(0,0,0,0.2)'
            }}
          />
          
          {/* Trilha diagonal */}
          <div
            className="absolute rounded-full"
            style={{
              background: `linear-gradient(45deg, 
                #fbbf24 0%, 
                #f59e0b 100%)`,
              top: '65%',
              right: '15%',
              width: '35%',
              height: '4%',
              transform: 'rotate(25deg)',
              boxShadow: 'inset 0 1px 1px rgba(0,0,0,0.15)'
            }}
          />
        </div>
      </div>

      {/* Alfinete 3D estilo Google Maps */}
      <div
        className="absolute transform -translate-x-1/2"
        style={{
          left: '50%',
          top: '35%',
          zIndex: 10
        }}
      >
        {/* Sombra do alfinete */}
        <div
          className="absolute rounded-full bg-black/30 blur-sm"
          style={{
            width: size * 0.18,
            height: size * 0.1,
            top: size * 0.32,
            left: '50%',
            transform: 'translateX(-50%)'
          }}
        />
        
        {/* Corpo do alfinete */}
        <div
          className="relative"
          style={{
            width: size * 0.25,
            height: size * 0.35
          }}
        >
          {/* Cabeça do alfinete - estilo Google Maps */}
          <div
            className="absolute"
            style={{
              width: size * 0.25,
              height: size * 0.25,
              background: `radial-gradient(circle at 30% 30%, 
                #ff6b6b 0%, 
                #ef4444 30%, 
                #dc2626 60%, 
                #b91c1c 100%)`,
              borderRadius: '50% 50% 50% 0',
              transform: 'rotate(-45deg)',
              boxShadow: `
                0 ${size * 0.03}px ${size * 0.06}px rgba(0,0,0,0.3),
                inset 0 ${size * 0.015}px ${size * 0.03}px rgba(255,255,255,0.6),
                inset 0 -${size * 0.01}px ${size * 0.02}px rgba(0,0,0,0.2)`,
              border: `${size * 0.005}px solid rgba(255,255,255,0.3)`
            }}
          >
            {/* Brilho interno do alfinete */}
            <div
              className="absolute rounded-full bg-white/40"
              style={{
                width: '35%',
                height: '35%',
                top: '20%',
                left: '20%',
                transform: 'rotate(45deg)'
              }}
            />
          </div>
          
          {/* Círculo interno do alfinete */}
          <div
            className="absolute rounded-full"
            style={{
              width: size * 0.08,
              height: size * 0.08,
              background: `radial-gradient(circle, 
                #ffffff 0%, 
                #f3f4f6 50%, 
                #e5e7eb 100%)`,
              top: size * 0.085,
              left: '50%',
              transform: 'translateX(-50%)',
              boxShadow: `
                0 ${size * 0.01}px ${size * 0.02}px rgba(0,0,0,0.2),
                inset 0 ${size * 0.005}px ${size * 0.01}px rgba(255,255,255,0.8)`
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default MapIcon3D;