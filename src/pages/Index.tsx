import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import StartScreen from '@/components/StartScreen';
import LoginDashboard from '@/components/LoginDashboard';
import MainDashboard from '@/components/MainDashboard';

type AppState = 'start' | 'login' | 'dashboard';

const Index = () => {
  const [currentState, setCurrentState] = useState<AppState>('start');
  const { user, loading } = useAuth();

  const handleStartComplete = () => {
    setCurrentState('login');
  };

  const handleLogin = () => {
    setCurrentState('dashboard');
  };

  // Monitorar estado de autenticação para redirecionamento automático
  useEffect(() => {
    if (!loading) {
      if (user) {
        // Usuário logado - ir para dashboard
        if (currentState !== 'dashboard') {
          setCurrentState('dashboard');
        }
      } else {
        // Usuário não logado - ir para login (pular start screen)
        if (currentState === 'dashboard') {
          console.log('🔄 Usuário deslogado, redirecionando para login');
          setCurrentState('login');
        }
      }
    }
  }, [user, loading, currentState]);

  // Executar create-users ao carregar a página
  useEffect(() => {
    const createUsers = async () => {
      try {
        console.log('Executando create-users...');
        
        const { data, error } = await supabase.functions.invoke('create-users');
        
        if (error) {
          console.error('Erro:', error);
        } else {
          console.log('Sucesso:', data);
        }
      } catch (error) {
        console.error('Erro ao executar:', error);
      }
    };

    createUsers();
  }, []);

  // Mostrar loading enquanto verifica autenticação
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      {currentState === 'start' && (
        <StartScreen onComplete={handleStartComplete} />
      )}
      {currentState === 'login' && (
        <LoginDashboard onLogin={handleLogin} />
      )}
      {currentState === 'dashboard' && (
        <MainDashboard />
      )}
    </div>
  );
};

export default Index;