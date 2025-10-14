import { useState, useEffect } from 'react';
import MapIcon3D from './MapIcon3D';

interface StartScreenProps {
  onComplete: () => void;
}

const StartScreen = ({ onComplete }: StartScreenProps) => {
  const [showSplit, setShowSplit] = useState(false);
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    // Show content first
    const contentTimer = setTimeout(() => {
      setShowContent(true);
    }, 500);

    // Start split animation after content is shown
    const splitTimer = setTimeout(() => {
      setShowSplit(true);
    }, 3000);

    // Complete transition
    const completeTimer = setTimeout(() => {
      onComplete();
    }, 4500);

    return () => {
      clearTimeout(contentTimer);
      clearTimeout(splitTimer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Split Screen Effect */}
      <div 
        className={`absolute inset-0 bg-primary transition-transform duration-1000 ${
          showSplit ? 'split-left' : ''
        }`}
        style={{ clipPath: 'polygon(0 0, 50% 0, 50% 100%, 0 100%)' }}
      />
      <div 
        className={`absolute inset-0 bg-primary transition-transform duration-1000 ${
          showSplit ? 'split-right' : ''
        }`}
        style={{ clipPath: 'polygon(50% 0, 100% 0, 100% 100%, 50% 100%)' }}
      />

      {/* Content */}
      <div className="relative flex min-h-screen items-center justify-center">
        <div className={`text-center ${showContent ? 'scale-in' : 'opacity-0'}`}>
          {/* Ícone 3D de Mapa com Alfinete */}
          <div className="mb-8 flex justify-center">
            <MapIcon3D 
              size={120} 
              className="floating drop-shadow-2xl" 
            />
          </div>

          {/* Texto com fonte Chinese Rocks */}
          <h1 
            className="text-3d text-glow text-6xl font-black text-white md:text-8xl"
            style={{
              fontFamily: '"Chinese Rocks", cursive, sans-serif',
              textShadow: `
                0 1px 0 hsl(var(--primary-dark)),
                0 2px 0 hsl(var(--primary-dark)),
                0 3px 0 hsl(var(--primary-dark)),
                0 4px 8px hsl(var(--primary) / 0.3),
                0 8px 16px hsl(var(--primary) / 0.2),
                0 0 20px hsl(var(--primary-glow) / 0.8),
                0 0 40px hsl(var(--primary-glow) / 0.6),
                0 0 60px hsl(var(--primary-glow) / 0.4)
              `
            }}
          >
            ROTAS
          </h1>
          <h1 
            className="text-3d text-glow mt-2 text-6xl font-black text-white md:text-8xl"
            style={{
              fontFamily: '"Chinese Rocks", cursive, sans-serif',
              textShadow: `
                0 1px 0 hsl(var(--primary-dark)),
                0 2px 0 hsl(var(--primary-dark)),
                0 3px 0 hsl(var(--primary-dark)),
                0 4px 8px hsl(var(--primary) / 0.3),
                0 8px 16px hsl(var(--primary) / 0.2),
                0 0 20px hsl(var(--primary-glow) / 0.8),
                0 0 40px hsl(var(--primary-glow) / 0.6),
                0 0 60px hsl(var(--primary-glow) / 0.4)
              `
            }}
          >
            BRAZ
          </h1>

          {/* Subtitle */}
          <p className="mt-6 text-xl text-white/90 md:text-2xl">
            Navegue com estilo
          </p>
        </div>
      </div>
    </div>
  );
};

export default StartScreen;