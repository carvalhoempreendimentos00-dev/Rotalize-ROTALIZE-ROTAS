import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface IdleTimerState {
  isIdle: boolean;
  isWarning: boolean;
  warningTimeLeft: number;
  lastMovement: Date | null;
}

const IDLE_TIME = 10 * 60 * 1000; // 10 minutes in milliseconds
const WARNING_TIME = 3 * 60 * 1000; // 3 minutes in milliseconds
const MOVEMENT_THRESHOLD = 10; // 10 meters

export const useIdleTimer = () => {
  const { user, signOut } = useAuth();
  const [idleState, setIdleState] = useState<IdleTimerState>({
    isIdle: false,
    isWarning: false,
    warningTimeLeft: 0,
    lastMovement: null,
  });
  
  const lastPositionRef = useRef<[number, number] | null>(null);
  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);
  const warningTimerRef = useRef<NodeJS.Timeout | null>(null);
  const warningIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Calculate distance between two coordinates in meters
  const calculateDistance = useCallback((pos1: [number, number], pos2: [number, number]): number => {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = pos1[1] * Math.PI / 180;
    const φ2 = pos2[1] * Math.PI / 180;
    const Δφ = (pos2[1] - pos1[1]) * Math.PI / 180;
    const Δλ = (pos2[0] - pos1[0]) * Math.PI / 180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c;
  }, []);

  // Reset all timers
  const resetTimers = useCallback(async () => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
    if (warningIntervalRef.current) clearInterval(warningIntervalRef.current);

    setIdleState({
      isIdle: false,
      isWarning: false,
      warningTimeLeft: 0,
      lastMovement: new Date(),
    });

    // Update database to clear idle status
    if (user) {
      try {
        await supabase
          .from('user_positions')
          .update({
            idle_timer_started_at: null,
            idle_warning_started_at: null,
            last_movement_at: new Date().toISOString()
          })
          .eq('user_id', user.id);
      } catch (error) {
        console.error('Error resetting idle timers in database:', error);
      }
    }
  }, [user]);

  // Start warning phase
  const startWarning = useCallback(async () => {
    if (!user) return;

    console.log('Starting idle warning phase');
    setIdleState(prev => ({
      ...prev,
      isWarning: true,
      warningTimeLeft: WARNING_TIME / 1000,
    }));

    // Update database
    try {
      await supabase
        .from('user_positions')
        .update({
          idle_warning_started_at: new Date().toISOString()
        })
        .eq('user_id', user.id);
    } catch (error) {
      console.error('Error starting warning in database:', error);
    }

    // Start countdown interval
    warningIntervalRef.current = setInterval(() => {
      setIdleState(prev => {
        const newTimeLeft = prev.warningTimeLeft - 1;
        return {
          ...prev,
          warningTimeLeft: Math.max(0, newTimeLeft),
        };
      });
    }, 1000);

    // Set timeout for auto-logout
    warningTimerRef.current = setTimeout(async () => {
      console.log('Auto-logging out due to inactivity');
      
      // Mark user as inactive in database
      try {
        await supabase
          .from('user_positions')
          .update({ is_active: false })
          .eq('user_id', user.id);
      } catch (error) {
        console.error('Error marking user as inactive:', error);
      }
      
      // Sign out user
      await signOut();
    }, WARNING_TIME);
  }, [user, signOut]);

  // Start idle phase
  const startIdle = useCallback(async () => {
    if (!user) return;

    console.log('Starting idle phase');
    setIdleState(prev => ({
      ...prev,
      isIdle: true,
    }));

    // Update database
    try {
      await supabase
        .from('user_positions')
        .update({
          idle_timer_started_at: new Date().toISOString()
        })
        .eq('user_id', user.id);
    } catch (error) {
      console.error('Error starting idle timer in database:', error);
    }

    // Set timeout for warning phase
    idleTimerRef.current = setTimeout(startWarning, WARNING_TIME);
  }, [user, startWarning]);

  // Check for movement and update position
  const updatePosition = useCallback(async (newPosition: [number, number]) => {
    if (!user) return;

    const previousPosition = lastPositionRef.current;
    lastPositionRef.current = newPosition;

    // Calculate movement if we have a previous position
    if (previousPosition) {
      const distance = calculateDistance(previousPosition, newPosition);
      
      if (distance > MOVEMENT_THRESHOLD) {
        console.log(`Movement detected: ${distance.toFixed(2)}m`);
        await resetTimers();
        return;
      }
    }

    // If no significant movement and not already tracking idle
    if (!idleState.isIdle && !idleState.isWarning) {
      console.log('No significant movement, starting idle timer');
      idleTimerRef.current = setTimeout(startIdle, IDLE_TIME);
    }
  }, [user, calculateDistance, resetTimers, startIdle, idleState.isIdle, idleState.isWarning]);

  // Cancel idle timer (for manual user interaction)
  const cancelIdle = useCallback(async () => {
    console.log('Manually canceling idle timer');
    await resetTimers();
  }, [resetTimers]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
      if (warningIntervalRef.current) clearInterval(warningIntervalRef.current);
    };
  }, []);

  return {
    idleState,
    updatePosition,
    cancelIdle,
  };
};