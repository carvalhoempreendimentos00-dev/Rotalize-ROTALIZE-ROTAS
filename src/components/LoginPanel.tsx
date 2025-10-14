import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAuth } from '@/hooks/useAuth';
import { Loader2, Mail, Lock, MapPin } from 'lucide-react';

const LoginPanel = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showContent, setShowContent] = useState(false);
  const { signIn } = useAuth();

  useEffect(() => {
    // Mostra o conteúdo após a primeira animação
    const timer = setTimeout(() => {
      setShowContent(true);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { error } = await signIn(email, password);

    if (error) {
      setError('Credenciais inválidas. Verifique seu email e senha.');
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-blue-900 to-black">
        {/* Animated Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/50 via-transparent to-slate-900/50 animate-gradient-shift"></div>
        
        {/* Floating Particles */}
        <div className="particles-container">
          {[...Array(25)].map((_, i) => (
            <div
              key={i}
              className="particle"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 8}s`,
                animationDuration: `${6 + Math.random() * 4}s`
              }}
            />
          ))}
        </div>
      </div>

      {/* Continuous Animation Layer */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Route Trail */}
        <svg className="absolute inset-0 w-full h-full">
          <path
            className="route-trail-loop"
            d="M -150 350 Q 200 280 500 320 T 900 340 Q 1100 360 1350 340"
            fill="none"
            stroke="url(#trailGradient)"
            strokeWidth="4"
          />
          <defs>
            <linearGradient id="trailGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="transparent" />
              <stop offset="20%" stopColor="rgb(59, 130, 246)" stopOpacity="0.3" />
              <stop offset="50%" stopColor="rgb(147, 197, 253)" stopOpacity="0.8" />
              <stop offset="80%" stopColor="rgb(59, 130, 246)" stopOpacity="0.3" />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>
          </defs>
        </svg>

        {/* Location Pins */}
        <div className="pin-loop pin-1">
          <div className="pin-glow">
            <MapPin className="w-5 h-5 text-blue-300" />
          </div>
        </div>
        <div className="pin-loop pin-2">
          <div className="pin-glow">
            <MapPin className="w-5 h-5 text-blue-300" />
          </div>
        </div>
        <div className="pin-loop pin-3">
          <div className="pin-glow">
            <MapPin className="w-5 h-5 text-blue-300" />
          </div>
        </div>
        <div className="pin-loop pin-4">
          <div className="pin-glow">
            <MapPin className="w-5 h-5 text-blue-300" />
          </div>
        </div>
        <div className="pin-loop pin-5">
          <div className="pin-glow">
            <MapPin className="w-5 h-5 text-blue-300" />
          </div>
        </div>

        {/* Motorcycle */}
        <div className="motorcycle-loop">
          <svg width="70" height="45" viewBox="0 0 70 45" fill="none">
            {/* Motorcycle body */}
            <path
              d="M12 28 L18 22 L30 20 L42 22 L52 25 L58 28 L52 34 L42 36 L30 34 L18 32 Z"
              fill="url(#motoGradient)"
              stroke="rgba(59, 130, 246, 0.8)"
              strokeWidth="1"
            />
            {/* Wheels */}
            <circle cx="22" cy="34" r="7" fill="#1a1a1a" stroke="#3b82f6" strokeWidth="2" />
            <circle cx="48" cy="34" r="7" fill="#1a1a1a" stroke="#3b82f6" strokeWidth="2" />
            {/* Wheel details */}
            <circle cx="22" cy="34" r="3" fill="#3b82f6" opacity="0.6" />
            <circle cx="48" cy="34" r="3" fill="#3b82f6" opacity="0.6" />
            {/* Headlight */}
            <circle cx="58" cy="25" r="3" fill="#60a5fa" opacity="0.8" />
            <defs>
              <linearGradient id="motoGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1e40af" />
                <stop offset="50%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#60a5fa" />
              </linearGradient>
            </defs>
          </svg>
          {/* Speed lines */}
          <div className="speed-lines">
            <div className="speed-line"></div>
            <div className="speed-line"></div>
            <div className="speed-line"></div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-4">
        {/* Logo */}
        <div className="logo-container mb-8">
          <h1 className="logo-text text-7xl font-bold text-center mb-2">
            ROTALIZE
          </h1>
          <div className="logo-subtitle text-blue-300 text-center text-lg font-light tracking-wider">
            Sistema Inteligente de Rotas
          </div>
        </div>

        {/* Login Form */}
        <Card className={`w-full max-w-md bg-black/30 backdrop-blur-xl border border-blue-500/20 shadow-2xl transition-all duration-1000 ${showContent ? 'form-visible' : 'form-hidden'}`}>
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-xl font-semibold text-white">
              Acesso ao Sistema
            </CardTitle>
            <p className="text-blue-200/80 text-sm">
              Entre com suas credenciais
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-white/90 text-sm font-medium">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-300 w-4 h-4" />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="seu@email.com"
                    className="pl-10 bg-black/40 border-blue-400/30 text-white placeholder-blue-200/60 focus:border-blue-400 focus:ring-blue-400/20 rounded-lg h-11"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password" className="text-white/90 text-sm font-medium">Senha</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-300 w-4 h-4" />
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="pl-10 bg-black/40 border-blue-400/30 text-white placeholder-blue-200/60 focus:border-blue-400 focus:ring-blue-400/20 rounded-lg h-11"
                  />
                </div>
              </div>

              {error && (
                <Alert variant="destructive" className="bg-red-900/40 border-red-500/40 backdrop-blur-sm">
                  <AlertDescription className="text-red-200 text-sm">{error}</AlertDescription>
                </Alert>
              )}

              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white font-medium py-3 rounded-lg transition-all duration-300 transform hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-500/25 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Entrando...
                  </>
                ) : (
                  'Entrar no Sistema'
                )}
              </Button>
            </form>

            <p className="text-xs text-blue-200/60 text-center">
              Para novos acessos, entre em contato com o administrador.
            </p>
          </CardContent>
        </Card>
      </div>

      <style jsx>{`
        @keyframes gradient-shift {
          0%, 100% { transform: translateX(-100%); }
          50% { transform: translateX(100%); }
        }

        .animate-gradient-shift {
          animation: gradient-shift 8s ease-in-out infinite;
        }

        .particles-container {
          position: absolute;
          width: 100%;
          height: 100%;
          overflow: hidden;
        }

        .particle {
          position: absolute;
          width: 1.5px;
          height: 1.5px;
          background: rgba(147, 197, 253, 0.6);
          border-radius: 50%;
          animation: float-loop linear infinite;
        }

        @keyframes float-loop {
          0% {
            transform: translateY(100vh) translateX(0) scale(0);
            opacity: 0;
          }
          10% {
            opacity: 1;
            transform: scale(1);
          }
          90% {
            opacity: 1;
          }
          100% {
            transform: translateY(-10vh) translateX(30px) scale(0);
            opacity: 0;
          }
        }

        .route-trail-loop {
          stroke-dasharray: 1500;
          stroke-dashoffset: 1500;
          animation: trail-loop 12s ease-in-out infinite;
        }

        @keyframes trail-loop {
          0%, 100% {
            stroke-dashoffset: 1500;
            opacity: 0.3;
          }
          25% {
            stroke-dashoffset: 0;
            opacity: 1;
          }
          75% {
            stroke-dashoffset: -1500;
            opacity: 0.3;
          }
        }

        .motorcycle-loop {
          position: absolute;
          top: 320px;
          left: -100px;
          animation: moto-loop 12s ease-in-out infinite;
          filter: drop-shadow(0 0 10px rgba(59, 130, 246, 0.5));
        }

        @keyframes moto-loop {
          0%, 100% {
            left: -100px;
            transform: rotate(0deg) scale(0.8);
            opacity: 0;
          }
          15% {
            opacity: 1;
            transform: rotate(0deg) scale(1);
          }
          25% {
            transform: rotate(-3deg) scale(1);
          }
          50% {
            transform: rotate(2deg) scale(1);
          }
          75% {
            transform: rotate(-1deg) scale(1);
            opacity: 1;
          }
          85% {
            left: calc(100vw + 50px);
            opacity: 0;
            transform: rotate(0deg) scale(0.8);
          }
        }

        .speed-lines {
          position: absolute;
          left: -30px;
          top: 50%;
          transform: translateY(-50%);
        }

        .speed-line {
          width: 20px;
          height: 2px;
          background: linear-gradient(90deg, transparent, rgba(59, 130, 246, 0.8), transparent);
          margin: 3px 0;
          animation: speed-line-anim 0.3s ease-in-out infinite;
        }

        .speed-line:nth-child(2) { animation-delay: 0.1s; }
        .speed-line:nth-child(3) { animation-delay: 0.2s; }

        @keyframes speed-line-anim {
          0%, 100% { opacity: 0; transform: translateX(0); }
          50% { opacity: 1; transform: translateX(-10px); }
        }

        .pin-loop {
          position: absolute;
          animation: pin-loop 12s ease-in-out infinite;
        }

        .pin-1 {
          top: 300px;
          left: 15%;
          animation-delay: 2s;
        }

        .pin-2 {
          top: 310px;
          left: 30%;
          animation-delay: 3s;
        }

        .pin-3 {
          top: 320px;
          left: 50%;
          animation-delay: 4s;
        }

        .pin-4 {
          top: 330px;
          left: 70%;
          animation-delay: 5s;
        }

        .pin-5 {
          top: 340px;
          left: 85%;
          animation-delay: 6s;
        }

        @keyframes pin-loop {
          0%, 15%, 85%, 100% {
            opacity: 0;
            transform: scale(0) translateY(20px);
          }
          20%, 80% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
          40%, 60% {
            transform: scale(1.1) translateY(-5px);
          }
        }

        .pin-glow {
          position: relative;
          animation: pin-glow 2s ease-in-out infinite;
        }

        @keyframes pin-glow {
          0%, 100% {
            filter: drop-shadow(0 0 5px rgba(59, 130, 246, 0.5));
          }
          50% {
            filter: drop-shadow(0 0 15px rgba(59, 130, 246, 0.8));
          }
        }

        .logo-container {
          animation: logo-entrance 2s ease-out 3s both;
        }

        @keyframes logo-entrance {
          0% {
            opacity: 0;
            transform: translateY(-30px) scale(0.9);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .logo-text {
          background: linear-gradient(45deg, #3b82f6, #60a5fa, #93c5fd, #3b82f6);
          background-size: 300% 300%;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: logo-glow 4s ease-in-out infinite;
          filter: drop-shadow(0 0 20px rgba(59, 130, 246, 0.3));
        }

        @keyframes logo-glow {
          0%, 100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        .logo-subtitle {
          animation: subtitle-fade 1s ease-out 4s both;
        }

        @keyframes subtitle-fade {
          0% {
            opacity: 0;
            transform: translateY(10px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .form-hidden {
          opacity: 0;
          transform: translateY(30px) scale(0.95);
        }

        .form-visible {
          opacity: 1;
          transform: translateY(0) scale(1);
        }

        @media (max-width: 768px) {
          .logo-text {
            font-size: 3.5rem;
          }
          
          .motorcycle-loop {
            top: 250px;
          }
          
          .pin-1, .pin-2, .pin-3, .pin-4, .pin-5 {
            top: 230px;
          }
        }
      `}</style>
    </div>
  );
};

export default LoginPanel;