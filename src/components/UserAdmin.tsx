import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Trash2, Power, PowerOff, Loader2, Users } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface User {
  id: string;
  user_id: string;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
  created_at: string;
}

export default function UserAdmin() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const { toast } = useToast();
  const { isAdmin } = useAuth();

  const loadUsers = async () => {
    try {
      setLoading(true);
      console.log('🔍 Carregando usuários do banco de dados...');
      
      // Buscar diretamente da tabela user_profiles
      const { data: profiles, error: profilesError } = await supabase
        .from('user_profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (profilesError) {
        console.error('❌ Erro ao buscar perfis:', profilesError);
        throw profilesError;
      }

      console.log('✅ Perfis encontrados:', profiles?.length || 0);
      
      // Buscar dados dos usuários do auth para complementar informações
      const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers();
      
      if (authError) {
        console.warn('⚠️ Erro ao buscar dados do auth (usando apenas perfis):', authError);
      }

      // Combinar dados dos perfis com dados do auth
      const combinedUsers: User[] = (profiles || []).map(profile => {
        const authUser = authUsers?.users?.find(u => u.id === profile.user_id);
        
        return {
          id: profile.id,
          user_id: profile.user_id,
          email: profile.email,
          full_name: profile.full_name || 'Nome não informado',
          role: profile.role,
          is_active: profile.is_active,
          created_at: profile.created_at
        };
      });

      console.log('📋 Usuários combinados:', combinedUsers.length);
      setUsers(combinedUsers);
      
    } catch (error: any) {
      console.error('❌ Erro ao carregar usuários:', error);
      toast({
        title: "Erro",
        description: "Erro ao carregar usuários: " + (error.message || 'Erro desconhecido'),
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleUserStatus = async (userId: string, currentStatus: boolean) => {
    if (!isAdmin) {
      toast({
        title: "Acesso negado",
        description: "Apenas administradores podem alterar status de usuários.",
        variant: "destructive"
      });
      return;
    }

    setActionLoading(userId);
    
    try {
      console.log(`🔄 Alterando status do usuário ${userId} para ${!currentStatus}`);
      
      const { error } = await supabase
        .from('user_profiles')
        .update({ is_active: !currentStatus })
        .eq('user_id', userId);

      if (error) {
        console.error('❌ Erro ao alterar status:', error);
        throw error;
      }

      console.log('✅ Status alterado com sucesso');
      
      toast({
        title: "Sucesso",
        description: `Usuário ${!currentStatus ? 'ativado' : 'desativado'} com sucesso`
      });
      
      // Recarregar lista
      loadUsers();
      
    } catch (error: any) {
      console.error('❌ Erro ao alterar status:', error);
      toast({
        title: "Erro",
        description: error.message || 'Erro ao alterar status',
        variant: "destructive"
      });
    } finally {
      setActionLoading(null);
    }
  };

  const deleteUser = async (userId: string, userEmail: string) => {
    if (!isAdmin) {
      toast({
        title: "Acesso negado",
        description: "Apenas administradores podem excluir usuários.",
        variant: "destructive"
      });
      return;
    }

    // Prevenir exclusão do admin
    if (userEmail === 'carvalhoempreendimentos00@gmail.com') {
      toast({
        title: "Operação não permitida",
        description: "Não é possível excluir o usuário administrador.",
        variant: "destructive"
      });
      return;
    }

    if (!confirm(`Tem certeza que deseja excluir o usuário ${userEmail}?`)) return;

    setActionLoading(userId);
    
    try {
      console.log(`🗑️ Excluindo usuário ${userId} (${userEmail})`);
      
      // Excluir do auth
      const { error: authError } = await supabase.auth.admin.deleteUser(userId);
      if (authError) {
        console.error('❌ Erro ao excluir do auth:', authError);
        // Continuar mesmo com erro no auth, pois o perfil pode ser excluído
      }

      // Excluir perfil (cascade vai cuidar das outras tabelas)
      const { error: profileError } = await supabase
        .from('user_profiles')
        .delete()
        .eq('user_id', userId);

      if (profileError) {
        console.error('❌ Erro ao excluir perfil:', profileError);
        throw profileError;
      }

      console.log('✅ Usuário excluído com sucesso');
      
      toast({
        title: "Sucesso",
        description: "Usuário excluído com sucesso"
      });
      
      // Recarregar lista
      loadUsers();
      
    } catch (error: any) {
      console.error('❌ Erro ao excluir usuário:', error);
      toast({
        title: "Erro",
        description: error.message || 'Erro ao excluir usuário',
        variant: "destructive"
      });
    } finally {
      setActionLoading(null);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  if (!isAdmin) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-muted-foreground">
              Acesso negado. Apenas administradores podem visualizar usuários.
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-center space-x-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Carregando usuários...</span>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Gerenciar Usuários</h1>
          <p className="text-muted-foreground">
            Total de usuários cadastrados: {users.length}
          </p>
        </div>
        <Button onClick={loadUsers} variant="outline">
          <Users className="h-4 w-4 mr-2" />
          Atualizar Lista
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Usuários</CardTitle>
        </CardHeader>
        <CardContent>
          {users.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Nenhum usuário encontrado</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Função</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Criado em</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.user_id}>
                    <TableCell className="font-medium">
                      {user.full_name || 'Nome não informado'}
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>
                        {user.role === 'admin' ? 'Administrador' : 'Usuário'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.is_active ? 'default' : 'destructive'}>
                        {user.is_active ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(user.created_at).toLocaleDateString('pt-BR')}
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => toggleUserStatus(user.user_id, user.is_active)}
                          disabled={actionLoading === user.user_id}
                        >
                          {actionLoading === user.user_id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : user.is_active ? (
                            <PowerOff className="w-4 h-4" />
                          ) : (
                            <Power className="w-4 h-4" />
                          )}
                        </Button>
                        {user.email !== 'carvalhoempreendimentos00@gmail.com' && (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => deleteUser(user.user_id, user.email)}
                            disabled={actionLoading === user.user_id}
                          >
                            {actionLoading === user.user_id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}