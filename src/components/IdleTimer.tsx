import React, { useEffect, useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle, Clock } from 'lucide-react';

const IdleTimer = () => {
  const [showWarning, setShowWarning] = useState(false);
  const [countdown, setCountdown] = useState(60);

  // Simular aviso de inatividade (em um app real, isso viria do hook useRealTimeLocation)
  useEffect(() => {
    // Este é apenas um exemplo - no app real isso seria controlado pelo sistema de idle
    const timer = setTimeout(() => {
      setShowWarning(true);
    }, 5 * 60 * 1000); // 5 minutos

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (showWarning && countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);

      return () => clearTimeout(timer);
    } else if (countdown === 0) {
      // Auto logout
      setShowWarning(false);
    }
  }, [showWarning, countdown]);

  const handleStayActive = () => {
    setShowWarning(false);
    setCountdown(60);
  };

  if (!showWarning) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <Card className="w-full max-w-md mx-4">
        <CardContent className="p-6 text-center">
          <div className="flex justify-center mb-4">
            <AlertTriangle className="h-12 w-12 text-yellow-500" />
          </div>
          
          <h3 className="text-lg font-semibold mb-2">
            Inatividade Detectada
          </h3>
          
          <p className="text-gray-600 mb-4">
            Você será desconectado em {countdown} segundos por inatividade.
          </p>
          
          <div className="flex items-center justify-center gap-2 mb-4 text-sm text-gray-500">
            <Clock className="h-4 w-4" />
            <span>Tempo restante: {countdown}s</span>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setShowWarning(false)}
              className="flex-1"
            >
              Sair
            </Button>
            <Button
              onClick={handleStayActive}
              className="flex-1"
            >
              Continuar Ativo
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export { IdleTimer };