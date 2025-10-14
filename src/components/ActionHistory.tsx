import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { History, User, Activity, Eye, MapPin, Calendar, FileText, UserCheck, X, Search, Filter } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface ActionHistoryItem {
  id: string;
  user_id: string;
  user_email: string;
  action_type: string;
  action_description: string;
  route_id?: string;
  created_at: string;
}

interface RouteDetails {
  id: string;
  route_id: string;
  type: string;
  label: string;
  coords: any;
  address: string;
  form_data: any;
  created_at: string;
  created_by: string;
}

const ActionHistory = () => {
  const [actions, setActions] = useState<ActionHistoryItem[]>([]);
  const [filteredActions, setFilteredActions] = useState<ActionHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRoute, setSelectedRoute] = useState<RouteDetails | null>(null);
  const [isRouteDialogOpen, setIsRouteDialogOpen] = useState(false);
  const [loadingRoute, setLoadingRoute] = useState(false);
  
  // Filter states
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadActionHistory();

    // Set up real-time subscription for action history
    const channel = supabase
      .channel('action-history-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'action_history'
        },
        (payload) => {
          console.log('Real-time action history update:', payload);
          
          if (payload.eventType === 'INSERT') {
            const newAction = payload.new as ActionHistoryItem;
            
            // Only include route-related actions
            if (['route_create', 'route_start', 'route_complete', 'route_finish'].includes(newAction.action_type)) {
              console.log('🆕 Nova ação de rota adicionada em tempo real:', newAction);
              setActions(prev => [newAction, ...prev].slice(0, 100)); // Keep only last 100
            }
          } else if (payload.eventType === 'UPDATE') {
            const updatedAction = payload.new as ActionHistoryItem;
            
            if (['route_create', 'route_start', 'route_complete', 'route_finish'].includes(updatedAction.action_type)) {
              console.log('🔄 Ação de rota atualizada em tempo real:', updatedAction);
              setActions(prev => 
                prev.map(action => 
                  action.id === updatedAction.id ? updatedAction : action
                )
              );
            }
          } else if (payload.eventType === 'DELETE') {
            const deletedAction = payload.old as ActionHistoryItem;
            console.log('🗑️ Ação removida em tempo real:', deletedAction);
            setActions(prev => prev.filter(action => action.id !== deletedAction.id));
          }
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, []);

  // Apply filters whenever actions or filter criteria change
  useEffect(() => {
    applyFilters();
  }, [actions, typeFilter, dateFilter]);

  const loadActionHistory = async () => {
    try {
      console.log('🔍 Carregando histórico de ações...');
      
      // Filter only route-related actions
      const { data, error } = await supabase
        .from('action_history')
        .select('*')
        .in('action_type', ['route_create', 'route_start', 'route_complete', 'route_finish'])
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) {
        console.error('❌ Erro ao carregar histórico:', error);
      } else {
        console.log('📋 Ações de rota encontradas:', data?.length || 0, 'registros');
        setActions(data || []);
      }
    } catch (error) {
      console.error('Error loading action history:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = async () => {
    let filtered = [...actions];

    // Filter by route type if not 'all'
    if (typeFilter !== 'all') {
      // Get route details for filtering
      const routeIds = filtered.map(action => action.route_id).filter(Boolean);
      
      if (routeIds.length > 0) {
        try {
          const { data: routes, error } = await supabase
            .from('shared_routes')
            .select('route_id, type')
            .in('route_id', routeIds);

          if (!error && routes) {
            const routeTypeMap = new Map(routes.map(route => [route.route_id, route.type]));
            
            filtered = filtered.filter(action => {
              if (!action.route_id) return false;
              const routeType = routeTypeMap.get(action.route_id);
              return routeType === typeFilter;
            });
          }
        } catch (error) {
          console.error('Erro ao filtrar por tipo:', error);
        }
      }
    }

    // Filter by date if specified
    if (dateFilter) {
      const filterDate = new Date(dateFilter);
      filtered = filtered.filter(action => {
        const actionDate = new Date(action.created_at);
        return actionDate.toDateString() === filterDate.toDateString();
      });
    }

    setFilteredActions(filtered);
  };

  const clearFilters = () => {
    setTypeFilter('all');
    setDateFilter('');
  };

  const loadRouteDetails = async (routeId: string) => {
    if (!routeId) {
      console.warn('⚠️ Route ID não fornecido');
      return;
    }
    
    setLoadingRoute(true);
    console.log('🔍 Carregando detalhes da rota:', routeId);
    
    try {
      const { data, error } = await supabase
        .from('shared_routes')
        .select('*')
        .eq('route_id', routeId)
        .single();

      if (error) {
        console.error('❌ Erro ao carregar detalhes da rota:', error);
        alert('Erro ao carregar detalhes da rota. Tente novamente.');
        return;
      }

      if (data) {
        console.log('✅ Detalhes da rota carregados:', data);
        setSelectedRoute(data);
        setIsRouteDialogOpen(true);
      } else {
        console.warn('⚠️ Nenhum dado encontrado para a rota:', routeId);
        alert('Rota não encontrada.');
      }
    } catch (error) {
      console.error('💥 Erro inesperado ao carregar detalhes da rota:', error);
      alert('Erro inesperado. Tente novamente.');
    } finally {
      setLoadingRoute(false);
    }
  };

  const handleCardClick = (action: ActionHistoryItem) => {
    console.log('🔘 Card clicado para rota:', action.route_id);
    if (action.route_id) {
      loadRouteDetails(action.route_id);
    } else {
      alert('ID da rota não disponível');
    }
  };

  const getActionBadgeColor = (actionType: string) => {
    switch (actionType.toLowerCase()) {
      case 'route_create':
        return 'bg-green-500/10 text-green-600 border-green-500/20';
      case 'route_start':
        return 'bg-blue-500/10 text-blue-600 border-blue-500/20';
      case 'route_complete':
      case 'route_finish':
        return 'bg-orange-500/10 text-orange-600 border-orange-500/20';
      default:
        return 'bg-gray-500/10 text-gray-600 border-gray-500/20';
    }
  };

  const getActionTypeLabel = (actionType: string) => {
    switch (actionType.toLowerCase()) {
      case 'route_create':
        return 'Criação';
      case 'route_start':
        return 'Início';
      case 'route_complete':
      case 'route_finish':
        return 'Finalização';
      default:
        return actionType;
    }
  };

  const getActionIcon = (actionType: string) => {
    switch (actionType.toLowerCase()) {
      case 'route_create':
        return '🆕';
      case 'route_start':
        return '🚀';
      case 'route_complete':
      case 'route_finish':
        return '✅';
      default:
        return '📍';
    }
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('pt-BR'),
      time: date.toLocaleTimeString('pt-BR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      })
    };
  };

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
    switch (type) {
      case 'novo_emprestimo':
      case 'emprestimo':
        return 'Novo Empréstimo';
      case 'cobranca':
        return 'Cobrança';
      case 'recolhimento':
        return 'Recolhimento';
      default:
        return type;
    }
  };

  // Group actions by date
  const groupActionsByDate = (actions: ActionHistoryItem[]) => {
    const groups: Record<string, ActionHistoryItem[]> = {};
    
    actions.forEach(action => {
      const date = formatDateTime(action.created_at).date;
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(action);
    });
    
    return groups;
  };

  const renderFormDataField = (key: string, value: any) => {
    // Skip internal fields
    if (['status', 'assumed_by', 'assumed_at'].includes(key)) {
      return null;
    }

    const getFieldIcon = (fieldKey: string) => {
      switch (fieldKey.toLowerCase()) {
        case 'rua':
        case 'endereco':
        case 'address':
          return <MapPin className="h-4 w-4 text-blue-500" />;
        case 'data':
        case 'date':
          return <Calendar className="h-4 w-4 text-green-500" />;
        case 'nome':
        case 'name':
        case 'cliente':
          return <User className="h-4 w-4 text-purple-500" />;
        case 'recolhido':
          return <FileText className="h-4 w-4 text-green-500" />;
        default:
          return <FileText className="h-4 w-4 text-gray-500" />;
      }
    };

    const getFieldLabel = (fieldKey: string) => {
      const labelMap: Record<string, string> = {
        'rua': 'Endereço',
        'endereco': 'Endereço',
        'address': 'Endereço',
        'data': 'Data',
        'date': 'Data',
        'nome': 'Nome',
        'name': 'Nome',
        'cliente': 'Cliente',
        'telefone': 'Telefone',
        'phone': 'Telefone',
        'valor': 'Valor',
        'value': 'Valor',
        'observacoes': 'Observações',
        'notes': 'Observações',
        'descricao': 'Descrição',
        'description': 'Descrição',
        'observation': 'Observação',
        'recolhido': 'Status do Recolhimento'
      };
      return labelMap[fieldKey.toLowerCase()] || fieldKey.charAt(0).toUpperCase() + fieldKey.slice(1);
    };

    // Special rendering for recolhido field
    if (key.toLowerCase() === 'recolhido') {
      const isRecolhido = value === true || value === 'sim' || value === 'true';
      return (
        <div key={key} className={`flex items-start gap-3 p-3 rounded-lg border ${isRecolhido ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
          <div className="flex-shrink-0 mt-0.5">
            <FileText className={`h-4 w-4 ${isRecolhido ? 'text-green-500' : 'text-red-500'}`} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-gray-700 mb-1">
              Status do Recolhimento
            </div>
            <div className={`text-sm font-bold ${isRecolhido ? 'text-green-700' : 'text-red-700'}`}>
              {isRecolhido ? '✅ Recolhido com Sucesso' : '❌ Não Foi Recolhido'}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div key={key} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg border">
        <div className="flex-shrink-0 mt-0.5">
          {getFieldIcon(key)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-gray-700 mb-1">
            {getFieldLabel(key)}
          </div>
          <div className="text-sm text-gray-900 break-words">
            {typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)}
          </div>
        </div>
      </div>
    );
  };

  const handleCloseDialog = () => {
    setIsRouteDialogOpen(false);
    setSelectedRoute(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const groupedActions = groupActionsByDate(filteredActions);
  const hasActiveFilters = typeFilter !== 'all' || dateFilter !== '';

  return (
    <div className="w-full h-full flex flex-col">
      <Card className="w-full h-full flex flex-col">
        <CardHeader className="pb-4 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <History className="h-5 w-5" />
                Histórico de Rotas
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Histórico organizado por data de criação e finalização de rotas
              </p>
            </div>
            
            {/* Filter Toggle Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2"
            >
              <Search className="h-4 w-4" />
              Filtros
              {hasActiveFilters && (
                <span className="bg-blue-500 text-white text-xs rounded-full w-2 h-2"></span>
              )}
            </Button>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg border space-y-4">
              <div className="flex items-center gap-2 mb-3">
                <Filter className="h-4 w-4 text-gray-600" />
                <span className="text-sm font-medium text-gray-700">Filtros de Pesquisa</span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Type Filter */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-600">Tipo de Situação</label>
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="h-9">
                      <SelectValue placeholder="Selecione o tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas as Situações</SelectItem>
                      <SelectItem value="emprestimo">💼 Novo Empréstimo</SelectItem>
                      <SelectItem value="cobranca">🔥 Cobrança</SelectItem>
                      <SelectItem value="recolhimento">💰 Recolhimento</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Date Filter */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-600">Data</label>
                  <Input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="h-9"
                  />
                </div>

                {/* Clear Filters */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-600">Ações</label>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={clearFilters}
                    disabled={!hasActiveFilters}
                    className="h-9 w-full"
                  >
                    Limpar Filtros
                  </Button>
                </div>
              </div>

              {/* Results Count */}
              <div className="text-xs text-gray-600 pt-2 border-t">
                Mostrando {filteredActions.length} de {actions.length} registros
                {hasActiveFilters && (
                  <span className="ml-2 text-blue-600 font-medium">
                    (filtros aplicados)
                  </span>
                )}
              </div>
            </div>
          )}
        </CardHeader>
        
        <CardContent className="p-0 flex-1 overflow-hidden">
          <div className="h-full overflow-x-auto overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
            {filteredActions.length === 0 ? (
              <div className="text-center p-8 text-muted-foreground">
                <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
                {hasActiveFilters ? (
                  <div>
                    <p className="mb-2">Nenhuma ação encontrada com os filtros aplicados</p>
                    <Button variant="outline" size="sm" onClick={clearFilters}>
                      Limpar Filtros
                    </Button>
                  </div>
                ) : (
                  <p>Nenhuma ação de rota registrada ainda</p>
                )}
              </div>
            ) : (
              <div className="space-y-6 p-4 min-w-max">
                {Object.entries(groupedActions).map(([date, dateActions]) => (
                  <div key={date} className="space-y-3">
                    {/* Date Header */}
                    <div className="flex items-center gap-3 pb-2 border-b border-gray-200">
                      <Calendar className="h-4 w-4 text-blue-500" />
                      <h3 className="font-semibold text-gray-900">{date}</h3>
                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                        {dateActions.length} {dateActions.length === 1 ? 'ação' : 'ações'}
                      </span>
                    </div>

                    {/* Actions for this date */}
                    <div className="space-y-3 ml-4">
                      {dateActions.map((action) => {
                        const { time } = formatDateTime(action.created_at);
                        return (
                          <Card key={action.id} className="border-l-4 border-l-blue-500 hover:shadow-md transition-shadow min-w-96">
                            <CardContent 
                              className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() => handleCardClick(action)}
                            >
                              <div className="flex-1 space-y-2">
                                {/* Header with icon and action type */}
                                <div className="flex items-center gap-3">
                                  <span className="text-2xl">{getActionIcon(action.action_type)}</span>
                                  <div className="flex items-center gap-2 flex-1">
                                    <Badge 
                                      variant="outline" 
                                      className={getActionBadgeColor(action.action_type)}
                                    >
                                      {getActionTypeLabel(action.action_type)}
                                    </Badge>
                                    <span className="text-sm text-gray-500">às {time}</span>
                                    
                                    {/* Botão Ver Ficha */}
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        console.log('🔘 Botão Ver Ficha clicado para rota:', action.route_id);
                                        if (action.route_id) {
                                          loadRouteDetails(action.route_id);
                                        } else {
                                          alert('ID da rota não disponível');
                                        }
                                      }}
                                      disabled={!action.route_id || loadingRoute}
                                      className="h-7 px-2 text-xs hover:bg-blue-50 hover:border-blue-300 ml-auto"
                                    >
                                      <Eye className="h-3 w-3 mr-1" />
                                      {loadingRoute ? 'Carregando...' : 'Ver Ficha'}
                                    </Button>
                                  </div>
                                </div>

                                {/* User info */}
                                <div className="flex items-center gap-2">
                                  <User className="h-4 w-4 text-gray-400" />
                                  <span className="text-sm font-medium text-gray-700">
                                    {getUserDisplayName(action.user_email)}
                                  </span>
                                </div>

                                {/* Action description */}
                                <p className="text-sm text-gray-600 leading-relaxed">
                                  {action.action_description}
                                </p>

                                {/* Route ID */}
                                {action.route_id && (
                                  <div className="flex items-center gap-2 text-xs text-gray-500">
                                    <MapPin className="h-3 w-3" />
                                    <span>ID: {action.route_id}</span>
                                  </div>
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Dialog para mostrar detalhes da rota */}
      <Dialog open={isRouteDialogOpen} onOpenChange={handleCloseDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
          <DialogHeader className="flex-shrink-0 relative pb-4">
            <DialogTitle className="text-xl font-bold">Ficha Completa da Rota</DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-0 top-0 h-8 w-8 p-0 hover:bg-gray-100"
              onClick={handleCloseDialog}
            >
              <X className="h-4 w-4" />
            </Button>
          </DialogHeader>
          
          <div className="flex-1 overflow-y-auto pr-2">
            {selectedRoute ? (
              <div className="space-y-6 pb-6">
                {/* Observation Box - HIGHLIGHTED IN YELLOW AT TOP */}
                {selectedRoute.form_data?.observation && (
                  <div className="p-4 bg-yellow-100 border-l-4 border-yellow-500 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className="h-5 w-5 text-yellow-600" />
                      <label className="text-sm font-bold text-yellow-800">Observação Importante</label>
                    </div>
                    <p className="text-yellow-900 font-medium">{selectedRoute.form_data.observation}</p>
                  </div>
                )}

                {/* Status do Recolhimento - HIGHLIGHTED AT TOP for recolhimento routes */}
                {selectedRoute.type === 'recolhimento' && selectedRoute.form_data?.recolhido !== undefined && (
                  <div className={`p-4 border-l-4 rounded-lg ${selectedRoute.form_data.recolhido ? 'bg-green-100 border-green-500' : 'bg-red-100 border-red-500'}`}>
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className={`h-5 w-5 ${selectedRoute.form_data.recolhido ? 'text-green-600' : 'text-red-600'}`} />
                      <label className={`text-sm font-bold ${selectedRoute.form_data.recolhido ? 'text-green-800' : 'text-red-800'}`}>
                        Status do Recolhimento
                      </label>
                    </div>
                    <p className={`font-bold ${selectedRoute.form_data.recolhido ? 'text-green-900' : 'text-red-900'}`}>
                      {selectedRoute.form_data.recolhido ? '✅ Recolhido com Sucesso' : '❌ Não Foi Recolhido'}
                    </p>
                  </div>
                )}

                {/* Basic Route Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg">Informações Básicas</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">ID da Rota</label>
                        <p className="text-sm font-mono bg-gray-100 p-2 rounded">{selectedRoute.route_id}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Tipo</label>
                        <p className="text-sm font-semibold">{getRouteTypeLabel(selectedRoute.type)}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Rótulo</label>
                        <p className="text-sm">{selectedRoute.label}</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg">Localização</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Endereço</label>
                        <p className="text-sm">{selectedRoute.address}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Coordenadas</label>
                        <p className="text-sm font-mono bg-gray-100 p-2 rounded">
                          {Array.isArray(selectedRoute.coords) 
                            ? `${selectedRoute.coords[1]}, ${selectedRoute.coords[0]}` 
                            : 'Não disponível'}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Creation and Assignment Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg">Criação</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Data de Criação</label>
                        <p className="text-sm">
                          {formatDateTime(selectedRoute.created_at).date} às {formatDateTime(selectedRoute.created_at).time}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Criado por</label>
                        <div className="flex items-center gap-2">
                          <UserCheck className="h-4 w-4 text-blue-500" />
                          <p className="text-sm font-medium">{getUserDisplayName(selectedRoute.created_by || 'Desconhecido')}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* User who assumed route */}
                  {selectedRoute.form_data?.assumed_by && (
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg">Atribuição</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="p-3 bg-blue-50 rounded-lg border">
                          <label className="text-sm font-medium text-muted-foreground mb-1 block">Assumida por</label>
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-blue-500" />
                            <p className="text-blue-600 font-bold">{getUserDisplayName(selectedRoute.form_data.assumed_by)}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>

                {/* Form Data Details */}
                {selectedRoute.form_data && Object.keys(selectedRoute.form_data).length > 0 && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg">Detalhes da Rota</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.entries(selectedRoute.form_data).map(([key, value]) => 
                          renderFormDataField(key, value)
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ActionHistory;