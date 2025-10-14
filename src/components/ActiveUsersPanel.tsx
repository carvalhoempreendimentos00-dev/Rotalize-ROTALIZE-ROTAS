import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Users, LogOut, Clock, User } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';

interface ActiveUser {
  id: string;
  user_id: string;
  user_email: string;
  coords: [number, number];
  is_active: boolean;
  created_at: string;
  updated_at: string;
  last_movement_at?: string;
}

interface UserLogin {
  id: string;
  user_id: string;
  user_email: string;
  login_time: string;
  is_online: boolean;
  last_activity: string;
}

const ActiveUsersPanel = () => {
  const [activeUsers, setActiveUsers] = useState<ActiveUser[]>([]);
  const [userLogins, setUserLogins] = useState<UserLogin[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<ActiveUser | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { toast } = useToast();
  const { isAdmin } = useAuth();

  useEffect(() => {
    loadActiveUsers();
    loadUserLogins();
    
    // Set up real-time subscription for user positions
    const channel = supabase
      .channel('active-users-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'user_positions'
        },
        () => {
          loadActiveUsers();
          loadUserLogins();
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, []);

  const loadActiveUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('user_positions')
        .select('*')
        .eq('is_active', true)
        .order('updated_at', { ascending: false });

      if (error) {
        console.error('Error loading active users:', error);
        toast({
          variant: "destructive",
          title: "Erro ao carregar usuários",
          description: "Não foi possível carregar a lista de usuários ativos."
        });
      } else {
        // Type conversion for coords field
        const typedUsers = (data || []).map(user => ({
          ...user,
          coords: user.coords as [number, number]
        }));
        setActiveUsers(typedUsers);
      }
    } catch (error) {
      console.error('Error loading active users:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUserLogins = async () => {
    try {
      // Load all user login history from user_positions (both active and inactive)
      const { data, error } = await supabase
        .from('user_positions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50); // Show last 50 logins

      if (error) {
        console.error('Error loading user logins:', error);
      } else {
        // Convert to UserLogin format
        const logins: UserLogin[] = (data || []).map(position => ({
          id: position.id,
          user_id: position.user_id,
          user_email: position.user_email || '',
          login_time: position.created_at,
          is_online: position.is_active,
          last_activity: position.updated_at
        }));
        
        setUserLogins(logins);
      }
    } catch (error) {
      console.error('Error loading user logins:', error);
    }
  };

  const logoutUser = async (userId: string, userEmail: string) => {
    if (!isAdmin) {
      toast({
        variant: "destructive",
        title: "Acesso negado",
        description: "Apenas administradores podem deslogar usuários."
      });
      return;
    }

    setIsLoggingOut(true);
    
    try {
      console.log('🔄 Iniciando logout do usuário:', userEmail);

      // Step 1: Mark user as inactive in user_positions
      const { error: updateError } = await supabase
        .from('user_positions')
        .update({ 
          is_active: false,
          idle_timer_started_at: null,
          idle_warning_started_at: null,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', userId);

      if (updateError) {
        console.error('❌ Erro ao marcar usuário como inativo:', updateError);
        throw new Error('Falha ao marcar usuário como inativo');
      }

      console.log('✅ Usuário marcado como inativo');

      // Step 2: Remove active routes for this user
      const { error: routeError } = await supabase
        .from('active_routes')
        .delete()
        .eq('user_id', userId);

      if (routeError) {
        console.warn('⚠️ Erro ao remover rotas ativas:', routeError);
        // Don't fail for this
      } else {
        console.log('✅ Rotas ativas removidas');
      }

      // Step 3: Log the admin action
      try {
        await supabase.rpc('log_user_action', {
          p_action_type: 'ADMIN_LOGOUT',
          p_action_description: `Admin forçou logout do usuário: ${userEmail}`,
          p_route_id: null
        });
        console.log('✅ Ação registrada no histórico');
      } catch (logError) {
        console.warn('⚠️ Falha ao registrar ação:', logError);
        // Don't fail for logging errors
      }

      // Success feedback
      toast({
        title: "Usuário deslogado",
        description: `${userEmail} foi deslogado com sucesso.`
      });

      // Close dialog and refresh
      setIsDialogOpen(false);
      setSelectedUser(null);
      loadActiveUsers();
      loadUserLogins();

      console.log('🎉 Logout concluído com sucesso');

    } catch (error: any) {
      console.error('❌ Erro ao deslogar usuário:', error);
      toast({
        variant: "destructive",
        title: "Erro ao deslogar usuário",
        description: error.message || "Não foi possível deslogar o usuário."
      });
    } finally {
      setIsLoggingOut(false);
    }
  };

  const getUserDisplayName = (email: string) => {
    const emailMap: Record<string, string> = {
      // Administradores
      'carvalhoempreendimentos00@gmail.com': 'Administrador Principal',
      'administradorkayque@gmail.com': 'Administrador Kayque',
      'administradorigor@gmail.com': 'Administrador Igor',
      'administradordaniel@gmail.com': 'Administrador Daniel',
      'administradorathays@gmail.com': 'Administrador Athays',
      'administradorcaua@gmail.com': 'Administrador Caua',
      'administradornunes@gmail.com': 'Administrador Nunes',
      
      // Motoboys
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

  const isAdminUser = (email: string) => {
    const adminEmails = [
      'carvalhoempreendimentos00@gmail.com',
      'administradorkayque@gmail.com',
      'administradorigor@gmail.com',
      'administradordaniel@gmail.com',
      'administradorathays@gmail.com',
      'administradorcaua@gmail.com',
      'administradornunes@gmail.com'
    ];
    return adminEmails.includes(email);
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('pt-BR'),
      time: date.toLocaleTimeString('pt-BR', { 
        hour: '2-digit', 
        minute: '2-digit',
        second: '2-digit'
      })
    };
  };

  const formatTimeAgo = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Agora';
    if (diffInMinutes < 60) return `${diffInMinutes}min atrás`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h atrás`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d atrás`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col">
      <Card className="w-full h-full flex flex-col rounded-lg border bg-card text-card-foreground shadow-sm h-full lasy-highlight">
        <CardHeader className="pb-4 flex-shrink-0">
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Histórico de Logins ({userLogins.length})
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Todos os logins no sistema com data, hora e status online
          </p>
        </CardHeader>
        <CardContent className="p-0 flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            {userLogins.length === 0 ? (
              <div className="text-center p-8 text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Nenhum login registrado</p>
              </div>
            ) : (
              <div className="space-y-2 p-4">
                {userLogins.map((login) => {
                  const { date, time } = formatDateTime(login.login_time);
                  const userIsAdmin = isAdminUser(login.user_email);
                  const isCurrentlyActive = activeUsers.some(u => u.user_id === login.user_id && u.is_active);
                  
                  return (
                    <div
                      key={login.id}
                      className="flex items-center gap-3 p-3 rounded-lg border bg-card/50 hover:bg-card/80 transition-colors cursor-pointer"
                      onClick={() => {
                        if (!userIsAdmin && isAdmin && isCurrentlyActive) {
                          const activeUser = activeUsers.find(u => u.user_id === login.user_id);
                          if (activeUser) {
                            setSelectedUser(activeUser);
                            setIsDialogOpen(true);
                          }
                        }
                      }}
                    >
                      <div className="flex-shrink-0">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <User className="h-5 w-5 text-primary" />
                        </div>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">
                              {getUserDisplayName(login.user_email)}
                            </span>
                            {userIsAdmin && (
                              <Badge variant="outline" className="bg-purple-500/10 text-purple-600 border-purple-500/20">
                                Admin
                              </Badge>
                            )}
                            {isCurrentlyActive ? (
                              <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20">
                                Online
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="bg-gray-500/10 text-gray-600 border-gray-500/20">
                                Offline
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {formatTimeAgo(login.last_activity)}
                          </div>
                        </div>
                        
                        <p className="text-xs text-muted-foreground">
                          Login: {date} às {time}
                        </p>
                        
                        <p className="text-xs text-muted-foreground">
                          Email: {login.user_email}
                        </p>
                        
                        {login.last_activity !== login.login_time && (
                          <p className="text-xs text-muted-foreground">
                            Última atividade: {formatTimeAgo(login.last_activity)}
                          </p>
                        )}
                      </div>
                      
                      {!userIsAdmin && isAdmin && isCurrentlyActive && (
                        <div className="flex-shrink-0">
                          <LogOut className="h-4 w-4 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </ScrollArea>
        </CardContent>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Deslogar Usuário</DialogTitle>
            </DialogHeader>
            
            {selectedUser && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <p><strong>Nome:</strong> {getUserDisplayName(selectedUser.user_email)}</p>
                  <p><strong>ID:</strong> {selectedUser.user_id}</p>
                  <p><strong>Email:</strong> {selectedUser.user_email}</p>
                  <p><strong>Horário de Login:</strong> {formatDateTime(selectedUser.created_at).date} às {formatDateTime(selectedUser.created_at).time}</p>
                  {selectedUser.last_movement_at && (
                    <p><strong>Última Atividade:</strong> {formatTimeAgo(selectedUser.last_movement_at)}</p>
                  )}
                </div>
                
                <Alert>
                  <AlertDescription>
                    Ao deslogar este usuário, ele será marcado como inativo no sistema e suas rotas ativas serão removidas.
                  </AlertDescription>
                </Alert>
                
                <div className="flex justify-end gap-2">
                  <Button 
                    variant="outline" 
                    onClick={() => setIsDialogOpen(false)}
                    disabled={isLoggingOut}
                  >
                    Cancelar
                  </Button>
                  <Button 
                    variant="destructive" 
                    onClick={() => logoutUser(selectedUser.user_id, selectedUser.user_email)}
                    disabled={isLoggingOut}
                  >
                    {isLoggingOut ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Deslogando...
                      </>
                    ) : (
                      <>
                        <LogOut className="h-4 w-4 mr-2" />
                        Deslogar Usuário
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </Card>
    </div>
  );
};

export default ActiveUsersPanel;