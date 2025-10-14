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
  const [animationComplete, setAnimationComplete] = useState(false);
  const { signIn } = useAuth();

  useEffect(() => {
    // Marca a animação como completa após 4 segundos
    const timer = setTimeout(() => {
      setAnimationComplete(true);
    }, 4000);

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
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-900 to-black">
      {/* Animated Background Particles */}
      <div className="absolute inset-0">
        <div className="particles-container">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="particle"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${3 + Math.random() * 2}s`
              }}
            />
          ))}
        </div>
      </div>

      {/* Motorcycle Animation */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Route Trail */}
        <svg className="absolute inset-0 w-full h-full">
          <path
            className="route-trail"
            d="M -100 300 Q 200 250 400 280 T 800 300 Q 1000 320 1200 300"
            fill="none"
            stroke="url(#trailGradient)"
            strokeWidth="3"
          />
          <defs>
            <linearGradient id="trailGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="transparent" />
              <stop offset="30%" stopColor="rgb(59, 130, 246)" stopOpacity="0.8" />
              <stop offset="70%" stopColor="rgb(147, 197, 253)" stopOpacity="1" />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>
          </defs>
        </svg>

        {/* Location Pins */}
        <div className="pin pin-1">
          <MapPin className="w-6 h-6 text-blue-400" />
        </div>
        <div className="pin pin-2">
          <MapPin className="w-6 h-6 text-blue-400" />
        </div>
        <div className="pin pin-3">
          <MapPin className="w-6 h-6 text-blue-400" />
        </div>
        <div className="pin pin-4">
          <MapPin className="w-6 h-6 text-blue-400" />
        </div>

        {/* Motorcycle */}
        <div className="motorcycle">
          <svg width="60" height="40" viewBox="0 0 60 40" fill="none">
            {/* Motorcycle silhouette */}
            <path
              d="M10 25 L15 20 L25 18 L35 20 L45 22 L50 25 L45 30 L35 32 L25 30 L15 28 Z"
              fill="url(#motoGradient)"
            />
            <circle cx="18" cy="30" r="6" fill="#1f2937" stroke="#3b82f6" strokeWidth="2" />
            <circle cx="42" cy="30" r="6" fill="#1f2937" stroke="#3b82f6" strokeWidth="2" />
            <defs>
              <linearGradient id="motoGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#1e40af" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        {/* Logo Animation */}
        <div className={`logo-container ${animationComplete ? 'logo-visible' : ''}`}>
          <h1 className="logo-text text-6xl font-bold text-white mb-8 text-center">
            ROTALIZE
          </h1>
        </div>

        {/* Login Form */}
        <Card className={`w-full max-w-md bg-black/40 backdrop-blur-lg border-blue-500/30 transition-all duration-1000 ${animationComplete ? 'form-visible' : 'form-hidden'}`}>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-white">
              Sistema de Rotas
            </CardTitle>
            <p className="text-blue-200">
              Faça login para acessar o sistema
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="relative">
                <Label htmlFor="email" className="text-white">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-400 w-5 h-5" />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="seu@email.com"
                    className="pl-12 bg-black/50 border-blue-500/50 text-white placeholder-blue-300 focus:border-blue-400"
                  />
                </div>
              </div>
              
              <div className="relative">
                <Label htmlFor="password" className="text-white">Senha</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-400 w-5 h-5" />
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="pl-12 bg-black/50 border-blue-500/50 text-white placeholder-blue-300 focus:border-blue-400"
                  />
                </div>
              </div>

              {error && (
                <Alert variant="destructive" className="bg-red-900/50 border-red-500/50">
                  <AlertDescription className="text-red-200">{error}</AlertDescription>
                </Alert>
              )}

              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white font-semibold py-3 rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-blue-500/25"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Entrando...
                  </>
                ) : (
                  'Entrar'
                )}
              </Button>
            </form>

            <p className="text-xs text-blue-300 text-center mt-6">
              Para novos acessos, entre em contato com o administrador.
            </p>
          </CardContent>
        </Card>
      </div>

      <style jsx>{`
        .particles-container {
          position: absolute;
          width: 100%;
          height: 100%;
          overflow: hidden;
        }

        .particle {
          position: absolute;
          width: 2px;
          height: 2px;
          background: rgba(59, 130, 246, 0.6);
          border-radius: 50%;
          animation: float linear infinite;
        }

        @keyframes float {
          0% {
            transform: translateY(100vh) translateX(0);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          90% {
            opacity: 1;
          }
          100% {
            transform: translateY(-10vh) translateX(50px);
            opacity: 0;
          }
        }

        .route-trail {
          stroke-dasharray: 1000;
          stroke-dashoffset: 1000;
          animation: drawTrail 3s ease-in-out forwards;
        }

        @keyframes drawTrail {
          to {
            stroke-dashoffset: 0;
          }
        }

        .motorcycle {
          position: absolute;
          top: 280px;
          left: -100px;
          animation: moveMotorcycle 3s ease-in-out forwards;
        }

        @keyframes moveMotorcycle {
          0% {
            left: -100px;
            transform: rotate(0deg);
          }
          25% {
            transform: rotate(-5deg);
          }
          50% {
            transform: rotate(2deg);
          }
          75% {
            transform: rotate(-2deg);
          }
          100% {
            left: calc(100vw + 100px);
            transform: rotate(0deg);
          }
        }

        .pin {
          position: absolute;
          opacity: 0;
          transform: scale(0);
        }

        .pin-1 {
          top: 240px;
          left: 20%;
          animation: pinAppear 0.5s ease-out 1s forwards;
        }

        .pin-2 {
          top: 260px;
          left: 40%;
          animation: pinAppear 0.5s ease-out 1.5s forwards;
        }

        .pin-3 {
          top: 270px;
          left: 60%;
          animation: pinAppear 0.5s ease-out 2s forwards;
        }

        .pin-4 {
          top: 280px;
          left: 80%;
          animation: pinAppear 0.5s ease-out 2.5s forwards;
        }

        @keyframes pinAppear {
          0% {
            opacity: 0;
            transform: scale(0) translateY(20px);
          }
          50% {
            transform: scale(1.2) translateY(-5px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        .logo-container {
          position: absolute;
          top: 20%;
          left: 50%;
          transform: translateX(-50%);
          opacity: 0;
          transition: all 1s ease-out;
        }

        .logo-visible {
          opacity: 1;
        }

        .logo-text {
          background: linear-gradient(45deg, #3b82f6, #60a5fa, #93c5fd);
          background-size: 200% 200%;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: logoGlow 3s ease-in-out infinite;
          text-shadow: 0 0 30px rgba(59, 130, 246, 0.5);
        }

        @keyframes logoGlow {
          0%, 100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        .form-hidden {
          opacity: 0;
          transform: translateY(50px);
        }

        .form-visible {
          opacity: 1;
          transform: translateY(0);
        }

        @media (max-width: 768px) {
          .logo-text {
            font-size: 3rem;
          }
          
          .motorcycle {
            top: 200px;
          }
          
          .pin-1, .pin-2, .pin-3, .pin-4 {
            top: 180px;
          }
        }
      `}</style>
    </div>
  );
};

export default LoginPanel;