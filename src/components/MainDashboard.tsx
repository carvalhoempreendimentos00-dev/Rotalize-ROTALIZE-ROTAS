import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Menu } from 'lucide-react';
import MapIcon3D from './MapIcon3D';
import MapComponent from './MapComponent';
import MapSettingsMenu from './MapSettingsMenu';
import AdminPanel from './AdminPanel';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

const MainDashboard = () => {
  const { isAdmin } = useAuth();
  const [mapboxToken, setMapboxToken] = useState('');
  const [routeColors, setRouteColors] = useState({
    cobranca: '#ef4444',
    recolhimento: '#22c55e', 
    emprestimo: '#3b82f6'
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);

  // Fetch Mapbox token from Edge Function
  useEffect(() => {
    const fetchMapboxToken = async () => {
      try {
        console.log('Fetching Mapbox token...');
        const { data, error } = await supabase.functions.invoke('get-mapbox-token');
        
        if (error) {
          console.error('Error fetching Mapbox token:', error);
          console.error('Erro ao carregar token do Mapbox. Usando token padrão.');
          // Fallback to hardcoded token
          setMapboxToken('pk.eyJ1IjoiY2FydmFsaG9lbXByZWVuZGltZW50b3MiLCJhIjoiY21mZnVvMXJpMGt4YjJtcTJuamc1eXVvciJ9.bpXXxpDu3dGLjR75EQnvaQ');
        } else if (data?.token) {
          setMapboxToken(data.token);
          console.log('Mapbox token loaded successfully');
          console.log('Token do Mapbox carregado com sucesso');
        } else {
          console.warn('No Mapbox token configured, using fallback');
          // Fallback to hardcoded token
          setMapboxToken('pk.eyJ1IjoiY2FydmFsaG9lbXByZWVuZGltZW50b3MiLCJhIjoiY21mZnVvMXJpMGt4YjJtcTJuamc1eXVvciJ9.bpXXxpDu3dGLjR75EQnvaQ');
          console.info('Usando token padrão do Mapbox');
        }
      } catch (error) {
        console.error('Error fetching Mapbox token:', error);
        // Fallback to hardcoded token
        setMapboxToken('pk.eyJ1IjoiY2FydmFsaG9lbXByZWVuZGltZW50b3MiLCJhIjoiY21mZnVvMXJpMGt4YjJtcTJuamc1eXVvciJ9.bpXXxpDu3dGLjR75EQnvaQ');
        console.info('Usando token padrão do Mapbox');
      } finally {
        setIsLoading(false);
      }
    };

    fetchMapboxToken();
  }, []);

  const handleRouteColorChange = (type: string, color: string) => {
    setRouteColors(prev => ({ ...prev, [type]: color }));
  };

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando sistema de rotas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="flex-shrink-0 border-b bg-card/50 backdrop-blur-sm z-30">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <MapIcon3D size={32} />
            <h1 className="text-xl font-bold text-primary">
              Rotas Braz
            </h1>
          </div>
          
          <div className="flex items-center gap-2">
            <MapSettingsMenu
              currentMapboxToken={mapboxToken}
              onMapboxTokenChange={setMapboxToken}
              routeColors={routeColors}
              onRouteColorChange={handleRouteColorChange}
            />
            {isAdmin && (
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => setIsAdminPanelOpen(!isAdminPanelOpen)}
                className={isAdminPanelOpen ? 'bg-accent' : ''}
              >
                <Menu className="h-5 w-5" />
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Content Container */}
      <main className="flex-1 flex relative overflow-hidden">
        {/* Map Container - Always full width, admin panel overlays */}
        <div className="w-full h-full relative">
          <MapComponent 
            mapboxToken={mapboxToken}
            routeColors={routeColors}
          />
        </div>
        
        {/* Admin Panel - Overlay on top of map */}
        {isAdmin && isAdminPanelOpen && (
          <>
            {/* Backdrop */}
            <div 
              className="absolute inset-0 bg-black/20 backdrop-blur-sm z-40"
              onClick={() => setIsAdminPanelOpen(false)}
            />
            
            {/* Admin Panel */}
            <div className="absolute top-0 right-0 h-full w-96 bg-background border-l shadow-2xl z-50 flex flex-col">
              {/* Panel Header */}
              <div className="flex items-center justify-between p-4 border-b bg-card/50">
                <h2 className="text-lg font-semibold">Painel Administrativo</h2>
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => setIsAdminPanelOpen(false)}
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </div>
              
              {/* Panel Content */}
              <div className="flex-1 overflow-hidden">
                <AdminPanel />
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default MainDashboard;