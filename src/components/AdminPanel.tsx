import React, { useState, useEffect, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { ChevronLeft, ChevronRight, Users, Route, Activity, History, Plus, MapPin, BarChart3, TrendingUp, X, Calendar, User, Filter, LineChart } from 'lucide-react';
import ActionHistory from './ActionHistory';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

interface UserPosition {
  id: string;
  user_id: string;
  user_email: string;
  coords: any;
  is_active: boolean;
  updated_at: string;
}

interface ActiveRoute {
  id: string;
  user_id: string;
  user_email: string;
  route_id: string;
  label: string;
  type: string;
  started_at: string;
}

interface SharedRoute {
  id: string;
  route_id: string;
  type: string;
  label: string;
  address: string;
  form_data: any;
  is_active: boolean;
  created_at: string;
}

interface UserLoginInfo {
  user_id: string;
  user_email: string;
  last_sign_in_at: string;
  is_active: boolean;
}

interface RouteMetrics {
  emprestimo: number;
  cobranca: number;
  recolhimento: number;
}

interface AssumedRoutesByUser {
  user_email: string;
  count: number;
}

interface AnalysisData {
  routesByDay: Array<{ date: string; count: number; emprestimo: number; cobranca: number; recolhimento: number }>;
  userMetrics: Array<{ user_email: string; daily: number; monthly: number; emprestimo: number; cobranca: number; recolhimento: number }>;
  dailyTotal: number;
  monthlyTotal: number;
  dailyCreated: number;
  dailyFinished: number;
}

const AdminPanel = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [panelWidth, setPanelWidth] = useState(384); // 96 * 4 = 384px (w-96)
  const [isResizing, setIsResizing] = useState(false);
  const [userPositions, setUserPositions] = useState<UserPosition[]>([]);
  const [activeRoutes, setActiveRoutes] = useState<ActiveRoute[]>([]);
  const [assumedRoutes, setAssumedRoutes] = useState<SharedRoute[]>([]);
  const [userLogins, setUserLogins] = useState<UserLoginInfo[]>([]);
  const [routeMetrics, setRouteMetrics] = useState<RouteMetrics>({ emprestimo: 0, cobranca: 0, recolhimento: 0 });
  const [assumedByUser, setAssumedByUser] = useState<AssumedRoutesByUser[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Analysis modal states
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [selectedUser, setSelectedUser] = useState<string>('all');
  const [analysisTimeframe, setAnalysisTimeframe] = useState<'day' | 'month'>('day');
  
  const { user, signOut } = useAuth();

  // Resize functionality
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isResizing) return;
    
    const newWidth = window.innerWidth - e.clientX;
    const minWidth = 300; // Minimum width
    const maxWidth = 600; // Maximum width
    
    if (newWidth >= minWidth && newWidth <= maxWidth) {
      setPanelWidth(newWidth);
    }
  }, [isResizing]);

  const handleMouseUp = useCallback(() => {
    setIsResizing(false);
  }, []);

  useEffect(() => {
    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'ew-resize';
      document.body.style.userSelect = 'none';
    } else {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizing, handleMouseMove, handleMouseUp]);

  // Load real-time data
  useEffect(() => {
    loadDashboardData();

    // Set up real-time subscriptions
    const positionsChannel = supabase
      .channel('admin-positions-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'user_positions'
        },
        () => {
          loadUserPositions();
          loadUserLogins();
        }
      )
      .subscribe();

    const routesChannel = supabase
      .channel('admin-routes-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'active_routes'
        },
        () => {
          loadActiveRoutes();
        }
      )
      .subscribe();

    const sharedRoutesChannel = supabase
      .channel('admin-shared-routes-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'shared_routes'
        },
        () => {
          loadAssumedRoutes();
          loadRouteMetrics();
          loadAssumedByUser();
        }
      )
      .subscribe();

    return () => {
      positionsChannel.unsubscribe();
      routesChannel.unsubscribe();
      sharedRoutesChannel.unsubscribe();
    };
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    await Promise.all([
      loadUserPositions(),
      loadActiveRoutes(),
      loadAssumedRoutes(),
      loadUserLogins(),
      loadRouteMetrics(),
      loadAssumedByUser()
    ]);
    setLoading(false);
  };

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

      setUserPositions(data || []);
    } catch (error) {
      console.error('Erro ao carregar posições:', error);
    }
  };

  const loadActiveRoutes = async () => {
    try {
      const { data, error } = await supabase
        .from('active_routes')
        .select('*');

      if (error) {
        console.error('Erro ao carregar rotas ativas:', error);
        return;
      }

      setActiveRoutes(data || []);
    } catch (error) {
      console.error('Erro ao carregar rotas ativas:', error);
    }
  };

  const loadAssumedRoutes = async () => {
    try {
      const { data, error } = await supabase
        .from('shared_routes')
        .select('*')
        .eq('is_active', true);

      if (error) {
        console.error('Erro ao carregar rotas assumidas:', error);
        return;
      }

      // Filter routes that are assumed or started (in progress)
      const routesInProgress = (data || []).filter(route => 
        route.form_data?.status === 'assumed' || route.form_data?.status === 'started'
      );

      setAssumedRoutes(routesInProgress);
    } catch (error) {
      console.error('Erro ao carregar rotas assumidas:', error);
    }
  };

  const loadRouteMetrics = async () => {
    try {
      const { data, error } = await supabase
        .from('shared_routes')
        .select('type');

      if (error) {
        console.error('Erro ao carregar métricas:', error);
        return;
      }

      const metrics = { emprestimo: 0, cobranca: 0, recolhimento: 0 };
      
      (data || []).forEach(route => {
        if (route.type === 'emprestimo') metrics.emprestimo++;
        else if (route.type === 'cobranca') metrics.cobranca++;
        else if (route.type === 'recolhimento') metrics.recolhimento++;
      });

      setRouteMetrics(metrics);
    } catch (error) {
      console.error('Erro ao carregar métricas:', error);
    }
  };

  const loadAssumedByUser = async () => {
    try {
      // Load ALL routes that have been assumed (including finished ones)
      const { data, error } = await supabase
        .from('shared_routes')
        .select('form_data');

      if (error) {
        console.error('Erro ao carregar rotas assumidas por usuário:', error);
        return;
      }

      const userCounts: Record<string, number> = {};
      
      (data || []).forEach(route => {
        const assumedBy = route.form_data?.assumed_by;
        if (assumedBy) {
          userCounts[assumedBy] = (userCounts[assumedBy] || 0) + 1;
        }
      });

      const assumedList = Object.entries(userCounts).map(([email, count]) => ({
        user_email: email,
        count
      })).sort((a, b) => b.count - a.count);

      setAssumedByUser(assumedList);
    } catch (error) {
      console.error('Erro ao carregar rotas assumidas por usuário:', error);
    }
  };

  const loadUserLogins = async () => {
    try {
      // Get active user positions to know which users are active
      const { data: positions, error: positionsError } = await supabase
        .from('user_positions')
        .select('user_id, user_email, is_active')
        .eq('is_active', true);

      if (positionsError) {
        console.error('Erro ao carregar posições para login:', positionsError);
        return;
      }

      if (!positions || positions.length === 0) {
        setUserLogins([]);
        return;
      }

      // Get user login information from auth.users
      const userIds = positions.map(p => p.user_id);
      
      const { data: authUsers, error: authError } = await supabase
        .from('user_profiles')
        .select('user_id, email')
        .in('user_id', userIds);

      if (authError) {
        console.error('Erro ao carregar dados de auth:', authError);
        return;
      }

      // For each active user, try to get their last sign in from auth metadata
      const loginInfoPromises = positions.map(async (position) => {
        try {
          // Try to get user auth data using service role
          const { data: userData, error: userError } = await supabase.auth.admin.getUserById(position.user_id);
          
          if (userError || !userData.user) {
            console.warn('Não foi possível obter dados de login para:', position.user_email);
            return {
              user_id: position.user_id,
              user_email: position.user_email,
              last_sign_in_at: new Date().toISOString(), // Fallback to current time
              is_active: position.is_active
            };
          }

          return {
            user_id: position.user_id,
            user_email: position.user_email,
            last_sign_in_at: userData.user.last_sign_in_at || userData.user.created_at || new Date().toISOString(),
            is_active: position.is_active
          };
        } catch (error) {
          console.warn('Erro ao obter dados de login para:', position.user_email, error);
          return {
            user_id: position.user_id,
            user_email: position.user_email,
            last_sign_in_at: new Date().toISOString(), // Fallback
            is_active: position.is_active
          };
        }
      });

      const loginResults = await Promise.all(loginInfoPromises);
      setUserLogins(loginResults.filter(Boolean));

    } catch (error) {
      console.error('Erro ao carregar informações de login:', error);
      // Fallback: use position data
      const fallbackLogins = userPositions.map(position => ({
        user_id: position.user_id,
        user_email: position.user_email,
        last_sign_in_at: position.updated_at,
        is_active: position.is_active
      }));
      setUserLogins(fallbackLogins);
    }
  };

  // Analysis functions
  const loadAnalysisData = async () => {
    setAnalysisLoading(true);
    try {
      console.log('🔍 Carregando dados de análise para data:', selectedDate, 'usuário:', selectedUser);
      
      // Calculate date ranges with proper timezone handling
      const selectedDateObj = new Date(selectedDate + 'T00:00:00.000Z');
      
      // For day analysis - get exact day in UTC
      const startOfDay = new Date(selectedDateObj);
      startOfDay.setUTCHours(0, 0, 0, 0);
      
      const endOfDay = new Date(selectedDateObj);
      endOfDay.setUTCHours(23, 59, 59, 999);
      
      // For month analysis - get entire month
      const startOfMonth = new Date(selectedDateObj.getUTCFullYear(), selectedDateObj.getUTCMonth(), 1);
      startOfMonth.setUTCHours(0, 0, 0, 0);
      
      const endOfMonth = new Date(selectedDateObj.getUTCFullYear(), selectedDateObj.getUTCMonth() + 1, 0);
      endOfMonth.setUTCHours(23, 59, 59, 999);

      console.log('📅 Período de análise:', {
        timeframe: analysisTimeframe,
        selectedDate,
        selectedUser,
        startOfDay: startOfDay.toISOString(),
        endOfDay: endOfDay.toISOString(),
        startOfMonth: startOfMonth.toISOString(),
        endOfMonth: endOfMonth.toISOString()
      });

      // Get routes for analysis
      let query = supabase
        .from('shared_routes')
        .select('*');

      if (analysisTimeframe === 'day') {
        query = query
          .gte('created_at', startOfDay.toISOString())
          .lte('created_at', endOfDay.toISOString());
      } else {
        query = query
          .gte('created_at', startOfMonth.toISOString())
          .lte('created_at', endOfMonth.toISOString());
      }

      const { data: routes, error } = await query;

      if (error) {
        console.error('Erro ao carregar dados de análise:', error);
        return;
      }

      console.log('📊 Rotas encontradas para análise (antes do filtro):', routes?.length || 0);

      // Filter by selected user FIRST if not 'all'
      let filteredRoutes = routes || [];
      if (selectedUser !== 'all') {
        filteredRoutes = filteredRoutes.filter(route => route.form_data?.assumed_by === selectedUser);
        console.log('🎯 Rotas filtradas por usuário específico:', filteredRoutes.length, 'para usuário:', selectedUser);
      }

      console.log('🔍 Detalhes das rotas filtradas:', filteredRoutes?.map(r => ({
        id: r.route_id,
        type: r.type,
        created_at: r.created_at,
        assumed_by: r.form_data?.assumed_by
      })));

      // Process data for analysis - ONLY use filtered routes
      const routesByDay: Record<string, { date: string; emprestimo: number; cobranca: number; recolhimento: number }> = {};
      const userMetrics: Record<string, { daily: number; monthly: number; emprestimo: number; cobranca: number; recolhimento: number }> = {};

      filteredRoutes.forEach(route => {
        const routeDate = new Date(route.created_at).toLocaleDateString('pt-BR');
        const assumedBy = route.form_data?.assumed_by;

        // Routes by day
        if (!routesByDay[routeDate]) {
          routesByDay[routeDate] = { date: routeDate, emprestimo: 0, cobranca: 0, recolhimento: 0 };
        }
        if (route.type === 'emprestimo') routesByDay[routeDate].emprestimo++;
        else if (route.type === 'cobranca') routesByDay[routeDate].cobranca++;
        else if (route.type === 'recolhimento') routesByDay[routeDate].recolhimento++;

        // User metrics - only process if user is selected or showing all
        if (assumedBy && (selectedUser === 'all' || assumedBy === selectedUser)) {
          if (!userMetrics[assumedBy]) {
            userMetrics[assumedBy] = { daily: 0, monthly: 0, emprestimo: 0, cobranca: 0, recolhimento: 0 };
          }

          const routeDateObj = new Date(route.created_at);
          
          // Check if route was created on the selected date (exact day comparison)
          const routeDateString = routeDateObj.toISOString().split('T')[0];
          const selectedDateString = selectedDate;
          const isSelectedDay = routeDateString === selectedDateString;
          
          // Check if route was created in the selected month
          const isSelectedMonth = routeDateObj.getUTCMonth() === selectedDateObj.getUTCMonth() && 
                                 routeDateObj.getUTCFullYear() === selectedDateObj.getUTCFullYear();

          console.log('📊 Comparação de datas:', {
            routeDate: routeDateString,
            selectedDate: selectedDateString,
            isSelectedDay,
            isSelectedMonth,
            routeType: route.type,
            assumedBy
          });

          if (isSelectedDay) userMetrics[assumedBy].daily++;
          if (isSelectedMonth) userMetrics[assumedBy].monthly++;

          if (route.type === 'emprestimo') userMetrics[assumedBy].emprestimo++;
          else if (route.type === 'cobranca') userMetrics[assumedBy].cobranca++;
          else if (route.type === 'recolhimento') userMetrics[assumedBy].recolhimento++;
        }
      });

      // Calculate daily created routes (rotas criadas no dia)
      const dailyCreated = filteredRoutes.filter(route => {
        const routeDateString = new Date(route.created_at).toISOString().split('T')[0];
        return routeDateString === selectedDate;
      }).length;

      // Calculate daily finished routes (rotas finalizadas no dia)
      // Get action history for route completions on the selected date
      const { data: actionHistory, error: actionError } = await supabase
        .from('action_history')
        .select('*')
        .in('action_type', ['route_complete', 'route_finish'])
        .gte('created_at', startOfDay.toISOString())
        .lte('created_at', endOfDay.toISOString());

      let dailyFinished = 0;
      if (!actionError && actionHistory) {
        // Filter by selected user if not 'all'
        let filteredActions = actionHistory;
        if (selectedUser !== 'all') {
          filteredActions = actionHistory.filter(action => action.user_email === selectedUser);
        }
        dailyFinished = filteredActions.length;
      }

      console.log('📈 Métricas calculadas:', {
        dailyCreated,
        dailyFinished,
        selectedDate,
        selectedUser
      });

      const analysisResult: AnalysisData = {
        routesByDay: Object.values(routesByDay).sort((a, b) => new Date(a.date.split('/').reverse().join('-')).getTime() - new Date(b.date.split('/').reverse().join('-')).getTime()),
        userMetrics: Object.entries(userMetrics).map(([user_email, data]) => ({
          user_email,
          ...data
        })).sort((a, b) => b.daily - a.daily),
        dailyTotal: dailyCreated, // Total do dia = rotas criadas no dia
        monthlyTotal: filteredRoutes.length,
        dailyCreated,
        dailyFinished
      };

      console.log('📈 Dados de análise processados:', {
        dailyCreated,
        dailyFinished,
        monthlyTotal: filteredRoutes.length,
        userMetricsCount: Object.keys(userMetrics).length,
        routesByDayCount: Object.keys(routesByDay).length,
        selectedUser: selectedUser
      });

      setAnalysisData(analysisResult);

    } catch (error) {
      console.error('Erro ao processar dados de análise:', error);
    } finally {
      setAnalysisLoading(false);
    }
  };

  const openAnalysis = () => {
    setIsAnalysisOpen(true);
    loadAnalysisData();
  };

  const closeAnalysis = () => {
    setIsAnalysisOpen(false);
    setAnalysisData(null);
  };

  // Update analysis when filters change
  useEffect(() => {
    if (isAnalysisOpen) {
      loadAnalysisData();
    }
  }, [selectedDate, selectedUser, analysisTimeframe, isAnalysisOpen]);

  const getUserDisplayName = (email: string) => {
    const emailMap: Record<string, string> = {
      'carvalhoempreendimentos00@gmail.com': 'Administrador',
      'motoboy1@gmail.com': 'Motoboy 1',
      'motoboy2@gmail.com': 'Motoboy 2',
      'motoboy3@gmail.com': 'Motoboy 3',
      'motoboy4@gmail.com': 'Motoboy 4',
      'motoboy5@gmail.com': 'Motoboy 5',
      'motoboy6@gmail.com': 'Motoboy 6',
      'motoboy7@gmail.com': 'Motoboy 7',
      'motoboy8@gmail.com': 'Motoboy 8',
      'motoboy9@gmail.com': 'Motoboy 9',
      'motoboy10@gmail.com': 'Motoboy 10'
    };
    return emailMap[email] || email;
  };

  const getRouteTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      'cobranca': 'Cobrança',
      'recolhimento': 'Recolhimento',
      'emprestimo': 'Novo Empréstimo'
    };
    return labels[type] || type;
  };

  const getRouteTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      'cobranca': 'text-red-600 bg-red-50',
      'recolhimento': 'text-green-600 bg-green-50',
      'emprestimo': 'text-blue-600 bg-blue-50'
    };
    return colors[type] || 'text-gray-600 bg-gray-50';
  };

  const getRouteTypeIcon = (type: string) => {
    switch (type) {
      case 'emprestimo':
        return '💼';
      case 'cobranca':
        return '🔥';
      case 'recolhimento':
        return '💰';
      default:
        return '📍';
    }
  };

  const formatLoginDateTime = (dateString: string) => {
    const date = new Date(dateString);
    const dateStr = date.toLocaleDateString('pt-BR');
    const timeStr = date.toLocaleTimeString('pt-BR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
    return { date: dateStr, time: timeStr };
  };

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    }
  };

  // Function to format date correctly without timezone issues
  const formatSelectedDate = (dateString: string) => {
    const [year, month, day] = dateString.split('-');
    return `${day}/${month}/${year}`;
  };

  // Prepare data for pie chart
  const pieChartData = [
    { name: 'Novo Empréstimo', value: routeMetrics.emprestimo, color: '#3b82f6', icon: '💼' },
    { name: 'Cobrança', value: routeMetrics.cobranca, color: '#ef4444', icon: '🔥' },
    { name: 'Recolhimento', value: routeMetrics.recolhimento, color: '#22c55e', icon: '💰' }
  ].filter(item => item.value > 0);

  const COLORS = ['#3b82f6', '#ef4444', '#22c55e'];

  // Get unique users for filter
  const uniqueUsers = Array.from(new Set(assumedByUser.map(u => u.user_email)));

  return (
    <>
      {/* Resize handle */}
      {isExpanded && (
        <div
          className="fixed top-0 right-0 w-1 h-full cursor-ew-resize z-30 hover:bg-blue-500/20 transition-colors"
          style={{ right: `${panelWidth}px` }}
          onMouseDown={handleMouseDown}
        />
      )}

      <div 
        className={`fixed top-0 right-0 h-full bg-white shadow-lg transition-all duration-300 z-20`}
        style={{ width: isExpanded ? `${panelWidth}px` : '48px' }}
      >
        {/* Toggle button */}
        <Button
          onClick={() => setIsExpanded(!isExpanded)}
          variant="ghost"
          size="sm"
          className="absolute top-4 left-2 p-1 h-8 w-8"
        >
          {isExpanded ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>

        {/* Panel content */}
        {isExpanded && (
          <div className="p-4 pt-16 h-full overflow-hidden flex flex-col">
            {/* Header */}
            <div className="mb-4">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Users className="h-5 w-5" />
                Painel Administrativo
              </h2>
              <p className="text-sm text-gray-600">
                Usuário: {getUserDisplayName(user?.email || '')}
              </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <Card>
                <CardContent className="p-3">
                  <div className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-green-500" />
                    <div>
                      <p className="text-xs text-gray-600">Usuários Ativos</p>
                      <p className="text-lg font-bold">{userPositions.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-3">
                  <div className="flex items-center gap-2">
                    <Route className="h-4 w-4 text-blue-500" />
                    <div>
                      <p className="text-xs text-gray-600">Rotas em Andamento</p>
                      <p className="text-lg font-bold">{assumedRoutes.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="overview" className="flex-1 overflow-hidden">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="overview">Visão Geral</TabsTrigger>
                <TabsTrigger value="metrics">Métricas</TabsTrigger>
                <TabsTrigger value="history">Histórico</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="mt-4 space-y-4 overflow-y-auto max-h-[calc(100vh-320px)] pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Sistema de Monitoramento</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="text-xs text-gray-600">
                      <p>Monitoramento em tempo real de usuários e rotas ativas no sistema.</p>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span>Status do Sistema:</span>
                        <span className="text-green-600 font-medium">Online</span>
                      </div>
                      
                      <div className="flex items-center justify-between text-xs">
                        <span>Última atualização:</span>
                        <span className="text-gray-500">
                          {new Date().toLocaleTimeString('pt-BR')}
                        </span>
                      </div>
                    </div>

                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full"
                      onClick={loadDashboardData}
                      disabled={loading}
                    >
                      {loading ? 'Atualizando...' : 'Atualizar Dados'}
                    </Button>
                  </CardContent>
                </Card>

                {/* Rotas em Andamento Summary */}
                {assumedRoutes.length > 0 && (
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">Rotas em Andamento</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {assumedRoutes.slice(0, 3).map((route) => (
                        <div key={route.id} className="text-xs p-2 bg-gray-50 rounded">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-lg">{getRouteTypeIcon(route.type)}</span>
                            <div className={`inline-block px-2 py-1 rounded text-xs ${getRouteTypeColor(route.type)}`}>
                              {getRouteTypeLabel(route.type)}
                            </div>
                          </div>
                          <div className="font-medium">{route.form_data?.nome || 'Nome não informado'}</div>
                          <div className="text-gray-600 flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {route.address}
                          </div>
                          <div className="text-gray-500 mt-1">
                            Assumida por: {getUserDisplayName(route.form_data?.assumed_by || 'Desconhecido')}
                          </div>
                        </div>
                      ))}
                      {assumedRoutes.length > 3 && (
                        <p className="text-xs text-gray-500 text-center">
                          +{assumedRoutes.length - 3} rotas adicionais
                        </p>
                      )}
                    </CardContent>
                  </Card>
                )}

                {/* Espaço extra no final para garantir scroll completo */}
                <div className="h-6"></div>
              </TabsContent>

              <TabsContent value="metrics" className="mt-4 space-y-4 overflow-y-auto max-h-[calc(100vh-320px)] pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                {/* Analysis Button - HIGHLIGHTED IN GOLD */}
                <div className="mb-4">
                  <Button
                    onClick={openAnalysis}
                    className="w-full bg-gradient-to-r from-yellow-400 to-yellow-600 hover:from-yellow-500 hover:to-yellow-700 text-yellow-900 font-bold shadow-lg"
                    size="sm"
                  >
                    <BarChart3 className="h-4 w-4 mr-2" />
                    <span className="text-yellow-900 font-bold">ANÁLISE</span>
                  </Button>
                </div>

                <Card className="h-auto">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <BarChart3 className="h-4 w-4" />
                      Métricas de Situações
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Pie Chart */}
                    {pieChartData.length > 0 ? (
                      <div className="h-48">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={pieChartData}
                              cx="50%"
                              cy="50%"
                              innerRadius={30}
                              outerRadius={70}
                              paddingAngle={5}
                              dataKey="value"
                            >
                              {pieChartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <div className="h-48 flex items-center justify-center text-gray-500">
                        <div className="text-center">
                          <BarChart3 className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          <p className="text-xs">Nenhuma situação criada ainda</p>
                        </div>
                      </div>
                    )}

                    {/* Metrics List */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-2 bg-blue-50 rounded">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">💼</span>
                          <span className="text-sm font-medium text-blue-900">Novo Empréstimo</span>
                        </div>
                        <span className="text-sm font-bold text-blue-600">{routeMetrics.emprestimo}</span>
                      </div>
                      
                      <div className="flex items-center justify-between p-2 bg-red-50 rounded">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">🔥</span>
                          <span className="text-sm font-medium text-red-900">Cobrança</span>
                        </div>
                        <span className="text-sm font-bold text-red-600">{routeMetrics.cobranca}</span>
                      </div>
                      
                      <div className="flex items-center justify-between p-2 bg-green-50 rounded">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">💰</span>
                          <span className="text-sm font-medium text-green-900">Recolhimento</span>
                        </div>
                        <span className="text-sm font-bold text-green-600">{routeMetrics.recolhimento}</span>
                      </div>
                    </div>

                    {/* Assumed Routes by User */}
                    <div className="mt-6">
                      <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
                        <TrendingUp className="h-4 w-4" />
                        Rotas Assumidas por Usuário
                      </h4>
                      {assumedByUser.length > 0 ? (
                        <div className="space-y-2">
                          {assumedByUser.map((userStat) => (
                            <div key={userStat.user_email} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                              <span className="text-sm font-medium">
                                {getUserDisplayName(userStat.user_email)}
                              </span>
                              <span className="text-sm font-bold text-gray-600">
                                {userStat.count}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-4 text-gray-500">
                          <p className="text-xs">Nenhuma rota assumida ainda</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Espaço extra no final para garantir scroll completo */}
                <div className="h-6"></div>
              </TabsContent>

              <TabsContent value="history" className="mt-4 overflow-x-auto overflow-y-auto max-h-[calc(100vh-320px)] pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                <div className="h-full min-w-max">
                  <ActionHistory />
                </div>
                
                {/* Espaço extra no final para garantir scroll completo */}
                <div className="h-6"></div>
              </TabsContent>
            </Tabs>

            {/* Footer Actions */}
            <div className="mt-4 pt-4 border-t space-y-2">
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={handleLogout}
              >
                Sair do Sistema
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Analysis Modal */}
      <Dialog open={isAnalysisOpen} onOpenChange={closeAnalysis}>
        <DialogContent className="max-w-6xl max-h-[95vh] flex flex-col overflow-hidden">
          <DialogHeader className="flex-shrink-0 relative pb-4">
            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-yellow-600 to-yellow-800 bg-clip-text text-transparent">
              ANÁLISE AVANÇADA
            </DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-0 top-0 h-8 w-8 p-0 hover:bg-gray-100"
              onClick={closeAnalysis}
            >
              <X className="h-4 w-4" />
            </Button>
          </DialogHeader>
          
          <div className="flex-1 overflow-y-auto pr-2">
            {/* Filters */}
            <div className="mb-6 p-4 bg-gray-50 rounded-lg border">
              <div className="flex items-center gap-2 mb-4">
                <Filter className="h-5 w-5 text-gray-600" />
                <span className="text-lg font-semibold text-gray-700">Filtros de Análise</span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2 lasy-highlight">
                  <label className="text-sm font-medium text-gray-600">Data</label>
                  <Input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="h-9"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-600">Período</label>
                  <Select value={analysisTimeframe} onValueChange={(value: 'day' | 'month') => setAnalysisTimeframe(value)}>
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="day">Dia Específico</SelectItem>
                      <SelectItem value="month">Mês Completo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-600">Motoboy</label>
                  <Select value={selectedUser} onValueChange={setSelectedUser}>
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos os Motoboys</SelectItem>
                      {uniqueUsers.map(email => (
                        <SelectItem key={email} value={email}>
                          {getUserDisplayName(email)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-600">Atualizar</label>
                  <Button
                    onClick={loadAnalysisData}
                    disabled={analysisLoading}
                    className="h-9 w-full"
                  >
                    {analysisLoading ? 'Carregando...' : 'Atualizar'}
                  </Button>
                </div>
              </div>
            </div>

            {analysisLoading ? (
              <div className="flex items-center justify-center p-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600"></div>
              </div>
            ) : analysisData ? (
              <div className="space-y-6">
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Calendar className="h-5 w-5 text-blue-500" />
                        Rotas Criadas no Dia
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-blue-600">
                        {analysisData.dailyCreated}
                      </div>
                      <p className="text-sm text-gray-600 lasy-highlight">
                        Rotas criadas em {formatSelectedDate(selectedDate)}
                        {selectedUser !== 'all' && (
                          <span className="block text-blue-600 font-medium">
                            por {getUserDisplayName(selectedUser)}
                          </span>
                        )}
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-green-500" />
                        Rotas Finalizadas no Dia
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 pt-0 lasy-highlight">
                      <div className="text-3xl font-bold text-green-600">
                        {analysisData.dailyFinished}
                      </div>
                      <p className="text-sm text-gray-600">
                        Rotas finalizadas em {formatSelectedDate(selectedDate)}
                        {selectedUser !== 'all' && (
                          <span className="block text-green-600 font-medium">
                            por {getUserDisplayName(selectedUser)}
                          </span>
                        )}
                      </p>
                    </CardContent>
                  </Card>
                </div>

                {/* Routes by Day Chart */}
                {analysisData.routesByDay.length > 0 && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <LineChart className="h-5 w-5 text-purple-500" />
                        Rotas por Dia
                        {selectedUser !== 'all' && (
                          <span className="text-sm font-normal text-gray-600">
                            - {getUserDisplayName(selectedUser)}
                          </span>
                        )}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={analysisData.routesByDay}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="emprestimo" fill="#3b82f6" name="Novo Empréstimo" />
                            <Bar dataKey="cobranca" fill="#ef4444" name="Cobrança" />
                            <Bar dataKey="recolhimento" fill="#22c55e" name="Recolhimento" />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* User Metrics */}
                {analysisData.userMetrics.length > 0 && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <User className="h-5 w-5 text-orange-500" />
                        Métricas por Motoboy
                        {selectedUser !== 'all' && (
                          <span className="text-sm font-normal text-gray-600">
                            - {getUserDisplayName(selectedUser)}
                          </span>
                        )}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {analysisData.userMetrics.map((userMetric) => (
                          <div key={userMetric.user_email} className="p-4 bg-gray-50 rounded-lg border">
                            <div className="flex items-center justify-between mb-3">
                              <h4 className="font-semibold text-gray-900">
                                {getUserDisplayName(userMetric.user_email)}
                              </h4>
                              <div className="flex gap-4 text-sm">
                                <span className="text-blue-600 font-medium">
                                  Criadas Hoje: {userMetric.daily}
                                </span>
                                <span className="text-green-600 font-medium">
                                  Criadas no Mês: {userMetric.monthly}
                                </span>
                              </div>
                            </div>
                            
                            <div className="grid grid-cols-3 gap-3">
                              <div className="text-center p-2 bg-blue-50 rounded">
                                <div className="text-lg">💼</div>
                                <div className="text-sm font-medium text-blue-900">Empréstimo</div>
                                <div className="text-lg font-bold text-blue-600">{userMetric.emprestimo}</div>
                              </div>
                              
                              <div className="text-center p-2 bg-red-50 rounded">
                                <div className="text-lg">🔥</div>
                                <div className="text-sm font-medium text-red-900">Cobrança</div>
                                <div className="text-lg font-bold text-red-600">{userMetric.cobranca}</div>
                              </div>
                              
                              <div className="text-center p-2 bg-green-50 rounded">
                                <div className="text-lg">💰</div>
                                <div className="text-sm font-medium text-green-900">Recolhimento</div>
                                <div className="text-lg font-bold text-green-600">{userMetric.recolhimento}</div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            ) : (
              <div className="text-center p-12 text-gray-500">
                <BarChart3 className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <p>Selecione os filtros e clique em "Atualizar" para ver a análise</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AdminPanel;