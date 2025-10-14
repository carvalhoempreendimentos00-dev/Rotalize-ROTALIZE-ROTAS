import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from './useAuth';

interface UserPosition {
  id: string;
  user_id: string;
  user_email: string;
  coords: [number, number];
  accuracy?: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  idle_timer_started_at?: string | null;
  idle_warning_started_at?: string | null;
  last_movement_at?: string | null;
}

interface IdleState {
  isIdle: boolean;
  isWarning: boolean;
  timeRemaining: number;
}

export const useRealTimeLocation = () => {
  const [userPositions, setUserPositions] = useState<UserPosition[]>([]);
  const [isTracking, setIsTracking] = useState(false);
  const [idleState, setIdleState] = useState<IdleState>({
    isIdle: false,
    isWarning: false,
    timeRemaining: 0
  });
  
  const { user } = useAuth();

  // Start location tracking
  const startTracking = useCallback(() => {
    if (!user) return;
    
    console.log('🎯 Iniciando rastreamento de localização');
    setIsTracking(true);
    
    // Start watching position
    if (navigator.geolocation) {
      const watchId = navigator.geolocation.watchPosition(
        async (position) => {
          const coords: [number, number] = [
            position.coords.longitude,
            position.coords.latitude
          ];
          
          // Update position in database
          try {
            const { error } = await supabase.from('user_positions').upsert({
              user_id: user.id,
              user_email: user.email || '',
              coords,
              accuracy: position.coords.accuracy,
              is_active: true,
              updated_at: new Date().toISOString(),
              last_movement_at: new Date().toISOString()
            }, {
              onConflict: 'user_id'
            });
            
            if (error) {
              console.error('Erro ao atualizar posição:', error);
            }
          } catch (error) {
            console.error('Erro ao salvar posição:', error);
          }
        },
        (error) => {
          console.error('Erro de geolocalização:', error);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 30000
        }
      );

      // Store watch ID for cleanup
      return () => {
        navigator.geolocation.clearWatch(watchId);
      };
    }
  }, [user]);

  // Stop location tracking
  const stopTracking = useCallback(async () => {
    if (!user) return;
    
    console.log('🛑 Parando rastreamento de localização');
    setIsTracking(false);
    
    // Mark user as inactive in database
    try {
      const { error } = await supabase.from('user_positions').update({
        is_active: false,
        updated_at: new Date().toISOString()
      }).eq('user_id', user.id);
      
      if (error) {
        console.error('Erro ao marcar usuário como inativo:', error);
      }
    } catch (error) {
      console.error('Erro ao parar rastreamento:', error);
    }
  }, [user]);

  // Cancel idle state
  const cancelIdle = useCallback(() => {
    setIdleState({
      isIdle: false,
      isWarning: false,
      timeRemaining: 0
    });
  }, []);

  // Load user positions from database
  useEffect(() => {
    const loadUserPositions = async () => {
      try {
        const { data, error } = await supabase
          .from('user_positions')
          .select('*')
          .eq('is_active', true);

        if (error) {
          console.error('Erro ao carregar posições:', error);
          return;
        }

        const formattedPositions = (data || []).map(pos => ({
          ...pos,
          coords: Array.isArray(pos.coords) ? pos.coords : [pos.coords.lng || 0, pos.coords.lat || 0]
        })) as UserPosition[];

        setUserPositions(formattedPositions);
      } catch (error) {
        console.error('Erro ao carregar posições:', error);
      }
    };

    loadUserPositions();

    // Subscribe to real-time updates
    const channel = supabase
      .channel('user-positions-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'user_positions'
        },
        (payload) => {
          console.log('Atualização de posição em tempo real:', payload);
          loadUserPositions(); // Reload positions
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, []);

  return {
    userPositions,
    isTracking,
    startTracking,
    stopTracking,
    idleState,
    cancelIdle
  };
};