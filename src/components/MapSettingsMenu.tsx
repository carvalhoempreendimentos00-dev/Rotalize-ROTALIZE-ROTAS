import React, { useState } from 'react';
import { Settings, Palette, Pin, Users, Sun, Moon, Monitor, LogOut, History } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTheme } from 'next-themes';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import UserAdmin from './UserAdmin';
import ActionHistory from './ActionHistory';

interface MapSettingsMenuProps {
  currentMapboxToken: string;
  onMapboxTokenChange: (token: string) => void;
  routeColors: Record<string, string>;
  onRouteColorChange: (type: string, color: string) => void;
}

const MapSettingsMenu = ({ 
  currentMapboxToken, 
  onMapboxTokenChange, 
  routeColors, 
  onRouteColorChange 
}: MapSettingsMenuProps) => {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isPinsOpen, setIsPinsOpen] = useState(false);
  const [isUsersOpen, setIsUsersOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [tempMapboxToken, setTempMapboxToken] = useState(currentMapboxToken);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { theme, setTheme } = useTheme();
  const { isAdmin, signOut } = useAuth();
  const { toast } = useToast();

  const handleMapboxTokenSave = () => {
    onMapboxTokenChange(tempMapboxToken);
    setIsSettingsOpen(false);
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;
    
    setIsLoggingOut(true);
    
    try {
      console.log('🔄 Iniciando logout...');
      
      const { error } = await signOut();
      
      if (error) {
        console.error('❌ Erro no logout:', error);
        toast({
          variant: "destructive",
          title: "Erro ao sair",
          description: "Não foi possível fazer logout. Tente novamente."
        });
      } else {
        console.log('✅ Logout realizado com sucesso');
        toast({
          title: "Logout realizado",
          description: "Você foi deslogado com sucesso."
        });
        
        // Forçar reload da página para garantir limpeza completa
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }
    } catch (error) {
      console.error('❌ Erro inesperado no logout:', error);
      toast({
        variant: "destructive",
        title: "Erro inesperado",
        description: "Ocorreu um erro inesperado. Recarregando a página..."
      });
      
      // Em caso de erro, forçar reload mesmo assim
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } finally {
      setIsLoggingOut(false);
    }
  };

  const routeLabels = {
    cobranca: 'Cobrança',
    recolhimento: 'Recolhimento', 
    emprestimo: 'Novo Empréstimo'
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="text-foreground">
          <Settings className="h-5 w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 bg-card border-border">
        {/* Configurações */}
        <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
          <DialogTrigger asChild>
            <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
              <Settings className="h-4 w-4 mr-2" />
              Configurações
            </DropdownMenuItem>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Configurações</DialogTitle>
            </DialogHeader>
            <div className="space-y-6">
              {/* Theme Toggle */}
              <div>
                <Label className="text-sm font-medium">Tema</Label>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  <Button
                    variant={theme === 'light' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTheme('light')}
                  >
                    <Sun className="h-4 w-4 mr-1" />
                    Light
                  </Button>
                  <Button
                    variant={theme === 'dark' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTheme('dark')}
                  >
                    <Moon className="h-4 w-4 mr-1" />
                    Dark
                  </Button>
                  <Button
                    variant={theme === 'system' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTheme('system')}
                  >
                    <Monitor className="h-4 w-4 mr-1" />
                    Auto
                  </Button>
                </div>
              </div>

              {/* Mapbox Token */}
              <div>
                <Label htmlFor="mapbox-token" className="text-sm font-medium">
                  Código Mapbox
                </Label>
                <div className="space-y-2 mt-2">
                  <Input
                    id="mapbox-token"
                    type="password"
                    placeholder="Token do Mapbox"
                    value={tempMapboxToken}
                    onChange={(e) => setTempMapboxToken(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Token atual: {currentMapboxToken.substring(0, 20)}...
                  </p>
                  <Button onClick={handleMapboxTokenSave} className="w-full">
                    Salvar Token
                  </Button>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Alfinetes */}
        <Dialog open={isPinsOpen} onOpenChange={setIsPinsOpen}>
          <DialogTrigger asChild>
            <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
              <Pin className="h-4 w-4 mr-2" />
              Alfinetes
            </DropdownMenuItem>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Configurar Alfinetes</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              {Object.entries(routeColors).map(([type, color]) => (
                <div key={type} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-4 h-4 rounded-full border" 
                      style={{ backgroundColor: color }}
                    />
                    <span className="text-sm">{routeLabels[type as keyof typeof routeLabels]}</span>
                  </div>
                  <Input
                    type="color"
                    value={color}
                    onChange={(e) => onRouteColorChange(type, e.target.value)}
                    className="w-12 h-8 p-0 border-0 cursor-pointer"
                  />
                </div>
              ))}
            </div>
          </DialogContent>
        </Dialog>

        {/* Usuários - Apenas para Admin */}
        {isAdmin && (
          <Dialog open={isUsersOpen} onOpenChange={setIsUsersOpen}>
            <DialogTrigger asChild>
              <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                <Users className="h-4 w-4 mr-2" />
                Usuários
              </DropdownMenuItem>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-auto">
              <DialogHeader>
                <DialogTitle>Gerenciar Usuários</DialogTitle>
              </DialogHeader>
              <UserAdmin />
            </DialogContent>
          </Dialog>
        )}

        {/* Histórico - Apenas para Admin */}
        {isAdmin && (
          <Dialog open={isHistoryOpen} onOpenChange={setIsHistoryOpen}>
            <DialogTrigger asChild>
              <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                <History className="h-4 w-4 mr-2" />
                Histórico
              </DropdownMenuItem>
            </DialogTrigger>
            <DialogContent className="max-w-6xl max-h-[80vh] overflow-auto">
              <DialogHeader>
                <DialogTitle>Histórico de Ações</DialogTitle>
              </DialogHeader>
              <ActionHistory />
            </DialogContent>
          </Dialog>
        )}

        <DropdownMenuSeparator />

        {/* Logout */}
        <DropdownMenuItem onClick={handleLogout} disabled={isLoggingOut}>
          {isLoggingOut ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
              Saindo...
            </>
          ) : (
            <>
              <LogOut className="h-4 w-4 mr-2" />
              Sair
            </>
          )}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default MapSettingsMenu;