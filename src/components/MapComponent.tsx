import React, { useRef, useEffect, useState, useCallback } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Plus, MapPin, LogOut } from 'lucide-react';
import { Button } from "@/components/ui/button";
import CreateRouteDialog from './CreateRouteDialog';
import RouteInfoDialog from './RouteInfoDialog';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';

type RouteType = 'novo_emprestimo' | 'cobranca' | 'recolhimento';

interface RoutePin {
  id: string;
  type: RouteType;
  coords: [number, number];
  formData: any;
  created_by: string;
  created_at: string;
  assumed_by?: string;
  assumed_at?: string;
  status: 'created' | 'assumed' | 'started' | 'finished';
}

interface MapComponentProps {
  mapboxToken: string;
}

const MapComponent = ({ mapboxToken }: MapComponentProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const userLocationMarker = useRef<mapboxgl.Marker | null>(null);
  const [isMapReady, setIsMapReady] = useState(false);
  const [routePins, setRoutePins] = useState<RoutePin[]>([]);
  const [selectedPin, setSelectedPin] = useState<RoutePin | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isInfoDialogOpen, setIsInfoDialogOpen] = useState(false);
  const [routeMarkers, setRouteMarkers] = useState<Map<string, mapboxgl.Marker>>(new Map());
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);

  const { user, signOut } = useAuth();

  // Handle logout
  const handleLogout = async () => {
    try {
      console.log('🚪 Fazendo logout...');
      const { error } = await signOut();
      if (error) {
        console.error('❌ Erro ao fazer logout:', error);
        alert('❌ Erro ao sair do aplicativo');
      } else {
        console.log('✅ Logout realizado com sucesso');
      }
    } catch (error) {
      console.error('❌ Erro no logout:', error);
      alert('❌ Erro ao sair do aplicativo');
    }
  };

  // Initialize map
  const initializeMap = useCallback(async () => {
    if (map.current) return;

    try {
      console.log('🗺️ Inicializando Mapbox...');
      mapboxgl.accessToken = mapboxToken;

      // Get user location
      let initialCenter: [number, number] = [-43.9378, -19.9281]; // Belo Horizonte default
      try {
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
          });
        });
        initialCenter = [position.coords.longitude, position.coords.latitude];
        setUserLocation(initialCenter);
        console.log('📍 Localização inicial obtida:', initialCenter);
      } catch (error) {
        console.warn('Não foi possível obter localização, usando padrão');
      }

      // Create map
      map.current = new mapboxgl.Map({
        container: mapContainer.current!,
        style: 'mapbox://styles/mapbox/streets-v12',
        center: initialCenter,
        zoom: 13,
        antialias: true
      });

      // Add navigation controls
      map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

      map.current.on('load', () => {
        console.log('✅ Mapbox carregado!');
        setIsMapReady(true);
        
        // Create initial user location marker if we have location
        if (initialCenter && initialCenter[0] !== -43.9378) {
          createUserLocationMarker(initialCenter);
        }
      });

    } catch (error) {
      console.error('❌ Erro ao inicializar mapa:', error);
    }
  }, [mapboxToken]);

  // Create user location marker
  const createUserLocationMarker = useCallback((coords: [number, number]) => {
    if (!map.current || !isMapReady) return;

    console.log('🎯 Criando marcador de usuário nas coordenadas:', coords);

    // Remove existing user marker
    if (userLocationMarker.current) {
      userLocationMarker.current.remove();
    }

    // Create user icon
    const userIconEl = document.createElement('div');
    userIconEl.style.cssText = `
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      border-radius: 50%;
      border: 3px solid #3b82f6;
      background: linear-gradient(145deg, #60a5fa, #3b82f6);
      color: white;
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
      cursor: default;
      animation: pulse 2s infinite;
    `;
    userIconEl.textContent = '👤';

    // Add pulse animation
    const style = document.createElement('style');
    style.textContent = `
      @keyframes pulse {
        0% { box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4); }
        50% { box-shadow: 0 4px 12px rgba(59, 130, 246, 0.8); }
        100% { box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4); }
      }
    `;
    if (!document.head.querySelector('#pulse-animation')) {
      style.id = 'pulse-animation';
      document.head.appendChild(style);
    }

    // Create marker
    userLocationMarker.current = new mapboxgl.Marker({
      element: userIconEl,
      anchor: 'center'
    })
      .setLngLat([coords[0], coords[1]])
      .addTo(map.current);

    console.log('✅ Marcador de usuário criado em:', coords);
  }, [isMapReady]);

  // Update user location
  const updateUserLocation = useCallback(async () => {
    setLocationLoading(true);
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        });
      });

      const coords: [number, number] = [position.coords.longitude, position.coords.latitude];
      console.log('📍 Nova localização obtida:', coords);
      setUserLocation(coords);

      // Create/update user marker
      createUserLocationMarker(coords);

      // Center map on user location
      if (map.current) {
        map.current.flyTo({
          center: [coords[0], coords[1]],
          zoom: 16,
          duration: 2000
        });
      }

      console.log('✅ Localização atualizada em:', coords);
    } catch (error) {
      console.error('❌ Erro ao obter localização:', error);
      alert('❌ Não foi possível obter sua localização. Verifique as permissões.');
    } finally {
      setLocationLoading(false);
    }
  }, [createUserLocationMarker]);

  // Create NATIVE MAP MARKER with 50x50px fixed size - NO CSS POSITIONING
  const createNativeMapIcon = useCallback((type: RouteType): HTMLElement => {
    const iconEl = document.createElement('div');
    
    // ONLY VISUAL STYLING - NO POSITIONING CSS
    iconEl.style.cssText = `
      width: 50px;
      height: 50px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      font-size: 24px;
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 8px 16px rgba(0,0,0,0.3), 0 4px 8px rgba(0,0,0,0.2);
      transition: box-shadow 0.3s ease;
      font-family: 'Segoe UI Emoji', Arial, sans-serif;
      line-height: 1;
      text-align: center;
    `;

    // Hover effect - ONLY SHADOW CHANGE
    iconEl.addEventListener('mouseenter', () => {
      iconEl.style.boxShadow = '0 12px 24px rgba(0,0,0,0.4), 0 6px 12px rgba(0,0,0,0.3)';
    });

    iconEl.addEventListener('mouseleave', () => {
      iconEl.style.boxShadow = '0 8px 16px rgba(0,0,0,0.3), 0 4px 8px rgba(0,0,0,0.2)';
    });

    // Set icon based on type
    switch (type) {
      case 'novo_emprestimo':
        iconEl.style.background = 'linear-gradient(145deg, #3b82f6, #1d4ed8)';
        iconEl.style.color = 'white';
        iconEl.style.textShadow = '2px 2px 4px rgba(0,0,0,0.5)';
        iconEl.textContent = '💼';
        break;
      
      case 'recolhimento':
        iconEl.style.background = 'linear-gradient(145deg, #22c55e, #16a34a)';
        iconEl.style.color = 'white';
        iconEl.style.textShadow = '2px 2px 4px rgba(0,0,0,0.5)';
        iconEl.textContent = '💰';
        break;
      
      case 'cobranca':
        iconEl.style.background = 'linear-gradient(145deg, #ef4444, #dc2626)';
        iconEl.style.color = 'white';
        iconEl.style.textShadow = '2px 2px 4px rgba(0,0,0,0.5)';
        iconEl.textContent = '🔥';
        break;
    }

    console.log('🎨 Ícone NATIVO DO MAPA criado para tipo:', type, '- Tamanho: 50x50px');
    return iconEl;
  }, []);

  // Create NATIVE MAPBOX MARKER anchored by LAT/LNG
  const createNativeMapMarker = useCallback((pin: RoutePin) => {
    if (!map.current || !isMapReady) return null;

    // VALIDATE COORDINATES - Don't render if empty/invalid
    if (!pin.coords || pin.coords.length !== 2 || pin.coords[0] === 0 || pin.coords[1] === 0) {
      console.warn('⚠️ Coordenadas inválidas para rota:', pin.id, pin.coords);
      return null;
    }

    console.log('📍 Criando MARKER NATIVO DO MAPA para rota:', pin.id, 'em lat/lng:', pin.coords);

    const iconEl = createNativeMapIcon(pin.type);
    
    // Create NATIVE MAPBOX MARKER anchored by LAT/LNG
    const marker = new mapboxgl.Marker({
      element: iconEl,
      anchor: 'center' // Anchor at center (25,25 of 50x50px)
    })
      .setLngLat([pin.coords[0], pin.coords[1]]) // ANCHOR BY LATITUDE/LONGITUDE
      .addTo(map.current);

    // Click event
    iconEl.addEventListener('click', () => {
      console.log('🖱️ Clique no marker nativo:', pin.id);
      setSelectedPin(pin);
      setIsInfoDialogOpen(true);
    });

    console.log('✅ MARKER NATIVO DO MAPA criado para rota:', pin.id, 'ancorado em lat/lng:', pin.coords);
    return marker;
  }, [isMapReady, createNativeMapIcon]);

  // Load routes from database
  const loadRoutes = useCallback(async () => {
    try {
      console.log('📥 Carregando rotas do banco...');
      
      const { data, error } = await supabase
        .from('shared_routes')
        .select('*')
        .eq('is_active', true);

      if (error) throw error;

      const routes: RoutePin[] = (data || []).map(route => {
        // Ensure coordinates are in correct format [lng, lat]
        let coords: [number, number];
        if (Array.isArray(route.coords)) {
          coords = route.coords as [number, number];
        } else if (route.coords && typeof route.coords === 'object') {
          coords = [route.coords.lng || route.coords[0] || 0, route.coords.lat || route.coords[1] || 0];
        } else {
          coords = [0, 0];
        }

        // Map database type back to UI type
        let uiType: RouteType;
        if (route.type === 'emprestimo') {
          uiType = 'novo_emprestimo';
        } else {
          uiType = route.type as RouteType;
        }

        return {
          id: route.route_id,
          type: uiType,
          coords: coords,
          formData: route.form_data || {},
          created_by: route.created_by || '',
          created_at: route.created_at,
          assumed_by: route.form_data?.assumed_by,
          assumed_at: route.form_data?.assumed_at,
          status: route.form_data?.status || 'created'
        };
      });

      console.log('✅ Rotas carregadas:', routes.length);
      setRoutePins(routes);
    } catch (error) {
      console.error('❌ Erro ao carregar rotas:', error);
    }
  }, []);

  // Update markers when routes change - NATIVE MAP MARKERS
  useEffect(() => {
    if (!isMapReady) return;

    console.log('🔄 Atualizando MARKERS NATIVOS DO MAPA...');

    // Clear ALL existing markers
    routeMarkers.forEach(marker => {
      marker.remove();
    });
    
    const newMarkers = new Map<string, mapboxgl.Marker>();

    // Create NEW NATIVE MAP MARKERS for all routes
    routePins.forEach(pin => {
      const marker = createNativeMapMarker(pin);
      if (marker) {
        newMarkers.set(pin.id, marker);
        console.log('✅ Marker nativo criado:', pin.id, 'ancorado em lat/lng:', pin.coords);
      }
    });

    setRouteMarkers(newMarkers);
    console.log('✅ MARKERS NATIVOS DO MAPA atualizados:', newMarkers.size);
  }, [routePins, isMapReady, createNativeMapMarker]);

  // Handle route creation
  const handleRouteCreated = useCallback((newRoute: RoutePin) => {
    console.log('🆕 Nova rota criada:', newRoute.id);
    setRoutePins(prev => [...prev, newRoute]);
    setIsCreateDialogOpen(false);
    
    // Zoom to new route
    if (map.current) {
      map.current.flyTo({
        center: [newRoute.coords[0], newRoute.coords[1]],
        zoom: 16,
        duration: 2000
      });
    }
  }, []);

  // Handle route update
  const handleRouteUpdated = useCallback((updatedRoute: RoutePin) => {
    setRoutePins(prev => 
      prev.map(route => 
        route.id === updatedRoute.id ? updatedRoute : route
      )
    );
    setSelectedPin(updatedRoute);
  }, []);

  // Handle route finished - REMOVE IMMEDIATELY
  const handleRouteFinished = useCallback((routeId: string) => {
    console.log('🏁 Rota finalizada - removendo IMEDIATAMENTE:', routeId);
    
    // Remove from map IMMEDIATELY
    const marker = routeMarkers.get(routeId);
    if (marker) {
      marker.remove();
      setRouteMarkers(prev => {
        const newMap = new Map(prev);
        newMap.delete(routeId);
        return newMap;
      });
    }

    // Remove from state IMMEDIATELY
    setRoutePins(prev => prev.filter(route => route.id !== routeId));
    setIsInfoDialogOpen(false);
    setSelectedPin(null);
    
    console.log('✅ Rota removida IMEDIATAMENTE do mapa');
  }, [routeMarkers]);

  // Initialize map on mount
  useEffect(() => {
    initializeMap();
  }, [initializeMap]);

  // Load routes when map is ready
  useEffect(() => {
    if (isMapReady) {
      loadRoutes();
    }
  }, [isMapReady, loadRoutes]);

  // REAL-TIME UPDATES - Subscribe to database changes
  useEffect(() => {
    console.log('🔄 Configurando atualizações em TEMPO REAL...');
    
    const channel = supabase
      .channel('routes-realtime-updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'shared_routes'
        },
        (payload) => {
          console.log('⚡ Atualização TEMPO REAL recebida:', payload.eventType, payload.new?.route_id);
          
          // Reload routes immediately on any change
          loadRoutes();
        }
      )
      .subscribe();

    console.log('✅ Tempo real configurado');

    return () => {
      console.log('🔌 Desconectando tempo real');
      channel.unsubscribe();
    };
  }, [loadRoutes]);

  return (
    <div className="h-screen w-screen relative">
      {/* Mapbox container */}
      <div 
        ref={mapContainer} 
        className="h-full w-full"
      />

      {/* Logout Button - Top Right */}
      <div className="absolute top-4 right-4 z-10">
        <Button
          onClick={handleLogout}
          variant="outline"
          size="sm"
          className="bg-white/90 hover:bg-white text-gray-700 hover:text-gray-900 border border-gray-300 shadow-lg px-3 py-2 text-sm font-medium"
        >
          <LogOut className="h-4 w-4 mr-1" />
          Sair
        </Button>
      </div>

      {/* Action Buttons - Moved up for better mobile access */}
      <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 z-10 flex gap-3">
        {/* Location Button */}
        <Button
          onClick={updateUserLocation}
          disabled={locationLoading}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-full shadow-lg"
          size="lg"
        >
          <MapPin className="h-6 w-6" />
          {locationLoading ? 'Localizando...' : 'LOC'}
        </Button>

        {/* Create Route Button */}
        <Button
          onClick={() => setIsCreateDialogOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-full shadow-lg text-lg font-medium"
          size="lg"
        >
          <Plus className="h-6 w-6 mr-2" />
          Criar Rota
        </Button>
      </div>

      {/* Create Route Dialog */}
      <CreateRouteDialog
        isOpen={isCreateDialogOpen}
        onClose={() => setIsCreateDialogOpen(false)}
        onRouteCreated={handleRouteCreated}
        mapboxToken={mapboxToken}
      />

      {/* Route Info Dialog */}
      <RouteInfoDialog
        isOpen={isInfoDialogOpen}
        onClose={() => setIsInfoDialogOpen(false)}
        pin={selectedPin}
        onRouteUpdated={handleRouteUpdated}
        onRouteFinished={handleRouteFinished}
        userLocation={userLocation}
      />
    </div>
  );
};

export default MapComponent;