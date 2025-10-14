import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { MapPin, User, Calendar, Clock, DollarSign, Percent, Target, ExternalLink, CheckCircle, Play, UserCheck, Building, MessageCircle, StickyNote } from 'lucide-react';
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

interface RouteInfoDialogProps {
  isOpen: boolean;
  onClose: () => void;
  pin: RoutePin | null;
  onRouteUpdated: (route: RoutePin) => void;
  onRouteFinished: (routeId: string) => void;
  userLocation: [number, number] | null;
}

const RouteInfoDialog: React.FC<RouteInfoDialogProps> = ({
  isOpen,
  onClose,
  pin,
  onRouteUpdated,
  onRouteFinished,
  userLocation
}) => {
  const [observation, setObservation] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  if (!pin) return null;

  const getTypeInfo = (type: RouteType) => {
    switch (type) {
      case 'novo_emp restimo':
        return {
          label: 'Novo Empréstimo',
          color: 'bg-blue-500 text-white',
          icon: '💼'
        };
      case 'cobranca':
        return {
          label: 'Cobrança',
          color: 'bg-red-500 text-white',
          icon: '🔥'
        };
      case 'recolhimento':
        return {
          label: 'Recolhimento',
          color: 'bg-green-500 text-white',
          icon: '💰'
        };
      default:
        return {
          label: type,
          color: 'bg-gray-500 text-white',
          icon: '📍'
        };
    }
  };

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'created':
        return { label: 'Criada', color: 'bg-gray-100 text-gray-800' };
      case 'assumed':
        return { label: 'Assumida', color: 'bg-yellow-100 text-yellow-800' };
      case 'started':
        return { label: 'Iniciada', color: 'bg-blue-100 text-blue-800' };
      case 'finished':
        return { label: 'Finalizada', color: 'bg-green-100 text-green-800' };
      default:
        return { label: status, color: 'bg-gray-100 text-gray-800' };
    }
  };

  const getCompanyInfo = (company: string) => {
    switch (company) {
      case 'BR':
        return { label: 'BR', color: 'bg-orange-500 text-white' };
      case 'NU':
        return { label: 'NU', color: 'bg-purple-500 text-white' };
      case 'VA1':
        return { label: 'VA1', color: 'bg-green-500 text-white' };
      case 'VA2':
        return { label: 'VA2', color: 'bg-pink-500 text-white' };
      default:
        return { label: company || 'Não informado', color: 'bg-gray-500 text-white' };
    }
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

  // Handle assume route
  const handleAssumeRoute = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const updatedFormData = {
        ...pin.formData,
        assumed_by: user.email,
        assumed_at: new Date().toISOString(),
        status: 'assumed'
      };

      const { error } = await supabase
        .from('shared_routes')
        .update({
          form_data: updatedFormData
        })
        .eq('route_id', pin.id);

      if (error) throw error;

      // Log action
      await supabase.rpc('log_user_action', {
        p_action_type: 'route_assume',
        p_action_description: `Rota assumida: ${pin.formData.nome}`,
        p_route_id: pin.id
      });

      const updatedPin: RoutePin = {
        ...pin,
        formData: updatedFormData,
        assumed_by: user.email,
        assumed_at: new Date().toISOString(),
        status: 'assumed'
      };

      onRouteUpdated(updatedPin);

    } catch (error) {
      console.error('Erro ao assumir rota:', error);
      alert('❌ Erro ao assumir rota');
    } finally {
      setLoading(false);
    }
  };

  // Handle start route (redirect to Google Maps with user location as origin)
  const handleStartRoute = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const updatedFormData = {
        ...pin.formData,
        started_by: user.email,
        started_at: new Date().toISOString(),
        status: 'started'
      };

      const { error } = await supabase
        .from('shared_routes')
        .update({
          form_data: updatedFormData
        })
        .eq('route_id', pin.id);

      if (error) throw error;

      // Log action
      await supabase.rpc('log_user_action', {
        p_action_type: 'route_start',
        p_action_description: `Rota iniciada: ${pin.formData.nome}`,
        p_route_id: pin.id
      });

      const updatedPin: RoutePin = {
        ...pin,
        formData: updatedFormData,
        status: 'started'
      };

      onRouteUpdated(updatedPin);

      // Create Google Maps URL with user location as origin
      const destination = `${pin.formData.rua}, ${pin.formData.numero}, ${pin.formData.bairro}, ${pin.formData.cidade}`;
      
      let googleMapsUrl: string;
      
      if (userLocation) {
        // Use user's current location as origin
        const origin = `${userLocation[1]},${userLocation[0]}`; // lat,lng format for Google Maps
        googleMapsUrl = `https://www.google.com/maps/dir/${origin}/${encodeURIComponent(destination)}`;
        console.log('🗺️ Navegando de:', origin, 'para:', destination);
      } else {
        // Fallback to destination only
        googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
        console.log('🗺️ Navegando para:', destination);
      }

      window.open(googleMapsUrl, '_blank');

    } catch (error) {
      console.error('Erro ao iniciar rota:', error);
      alert('❌ Erro ao iniciar rota');
    } finally {
      setLoading(false);
    }
  };

  // Handle finish route
  const handleFinishRoute = async () => {
    if (!observation.trim()) {
      alert('Por favor, adicione uma observação sobre o que aconteceu na rota');
      return;
    }

    setLoading(true);
    try {
      const updatedFormData = {
        ...pin.formData,
        finished_by: user?.email,
        finished_at: new Date().toISOString(),
        observation: observation.trim(),
        status: 'finished'
      };

      // Update route as inactive
      const { error } = await supabase
        .from('shared_routes')
        .update({
          is_active: false,
          form_data: updatedFormData
        })
        .eq('route_id', pin.id);

      if (error) throw error;

      // Log action
      await supabase.rpc('log_user_action', {
        p_action_type: 'route_finish',
        p_action_description: `Rota finalizada: ${pin.formData.nome} - ${observation.trim()}`,
        p_route_id: pin.id
      });

      onRouteFinished(pin.id);

    } catch (error) {
      console.error('Erro ao finalizar rota:', error);
      alert('❌ Erro ao finalizar rota');
    } finally {
      setLoading(false);
    }
  };

  const typeInfo = getTypeInfo(pin.type);
  const statusInfo = getStatusInfo(pin.status);
  const companyInfo = getCompanyInfo(pin.formData.empresa_responsavel);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full ${typeInfo.color} flex items-center justify-center text-lg`}>
              {typeInfo.icon}
            </div>
            <div>
              <div className="text-lg font-bold">{typeInfo.label}</div>
              <Badge className={statusInfo.color}>{statusInfo.label}</Badge>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 lasy-highlight">
          {/* Observação já finalizada - HIGHLIGHTED IN YELLOW */}
          {pin.formData?.observation && (
            <div className="p-4 bg-yellow-200 rounded-lg border">
              <Label className="text-black font-medium mb-2 block">Observação da Rota</Label>
              <p className="text-black">{pin.formData.observation}</p>
            </div>
          )}

          {/* Nota da Rota - NEW */}
          {pin.formData?.nota && (
            <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center gap-2 mb-2">
                <StickyNote className="h-4 w-4 text-blue-600" />
                <Label className="text-blue-900 font-medium">Nota</Label>
              </div>
              <p className="text-blue-800 text-sm">{pin.formData.nota}</p>
            </div>
          )}

          {/* Observation Box para finalização - HIGHLIGHTED IN YELLOW */}
          {(pin.status === 'assumed' || pin.status === 'started') && (
            <div className="flex items-start gap-3 p-3 bg-yellow-200 rounded-lg border lasy-highlight">
              <div className="space-y-2 flex-1">
                <Label className="text-black">Observação para Finalização</Label>
                <Textarea
                  value={observation}
                  onChange={(e) => setObservation(e.target.value)}
                  placeholder="Descreva o que aconteceu nesta rota..."
                  rows={3}
                  className="text-black bg-yellow-100 border-yellow-300 placeholder:text-gray-700"
                />
              </div>
            </div>
          )}

          {/* Basic Info */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-gray-500" />
              <span className="font-medium">{pin.formData.nome}</span>
            </div>

            {/* WhatsApp Field */}
            {pin.formData.whatsapp && (
              <div className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-green-500" />
                <span className="text-sm text-gray-600 mr-2">WhatsApp:</span>
                <span className="text-sm font-medium">{pin.formData.whatsapp}</span>
              </div>
            )}

            {/* Empresa Responsável */}
            {pin.formData.empresa_responsavel && (
              <div className="flex items-center gap-2">
                <Building className="h-4 w-4 text-gray-500" />
                <span className="text-sm text-gray-600 mr-2">Empresa:</span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${companyInfo.color}`}>
                  {companyInfo.label}
                </span>
              </div>
            )}

            <div className="flex items-start gap-2">
              <MapPin className="h-4 w-4 text-gray-500 mt-0.5" />
              <div className="text-sm text-gray-600">
                {pin.formData.rua}, {pin.formData.numero}<br />
                {pin.formData.bairro}, {pin.formData.cidade}
              </div>
            </div>

            <div className="flex items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                <span>{pin.formData.data}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>{pin.formData.hora}</span>
              </div>
            </div>
          </div>

          {/* Specific Fields by Type */}
          {pin.type === 'novo_emprestimo' && (
            <div className="bg-blue-50 p-4  rounded-lg space-y-2">
              <h4 className="font-medium text-blue-900">Dados do Empréstimo</h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="flex items-center gap-1">
                  <DollarSign className="h-3 w-3" />
                  <span>Emprestado: {pin.formData.valor_emprestado}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Percent className="h-3 w-3" />
                  <span>Juros: {pin.formData.juros}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Target className="h-3 w-3" />
                  <span>A Receber: {pin.formData.valor_a_receber}</span>
                </div>
                <div>
                  <span>Prazo: {pin.formData.prazo}</span>
                </div>
              </div>
            </div>
          )}

          {pin.type === 'cobranca' && (
            <div className="bg-red-50 p-4 rounded-lg space-y-2">
              <h4 className="font-medium text-red-900">Dados da Cobrança</h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span>Dias de atraso: {pin.formData.dias_atraso}</span>
                </div>
                {pin.formData.valor_a_receber_cobranca && (
                  <div className="flex items-center gap-1">
                    <DollarSign className="h-3 w-3" />
                    <span>A Receber: {pin.formData.valor_a_receber_cobranca}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {pin.type === 'recolhimento' && (
            <div className="bg-green-50 p-4 rounded-lg">
              <h4 className="font-medium text-green-900">Dados do Recolhimento</h4>
              <p className="text-sm mt-1">Valor a recolher: {pin.formData.valor_a_recolher}</p>
            </div>
          )}

          {/* Route Status Info */}
          <div className="bg-gray-50 p-4 rounded-lg space-y-2">
            <h4 className="font-medium text-gray-900">Status da Rota</h4>
            <div className="text-sm space-y-1">
              <p>Criada por: {getUserDisplayName(pin.created_by)}</p>
              {pin.assumed_by && (
                <p>Assumida por: {getUserDisplayName(pin.assumed_by)}</p>
              )}
              {pin.formData.started_by && (
                <p>Iniciada por: {getUserDisplayName(pin.formData.started_by)}</p>
              )}
            </div>
          </div>

          {/* User Location Status */}
          {userLocation && (pin.status === 'assumed' || pin.status === 'started') && (
            <div className="bg-green-50 p-3 rounded-lg">
              <p className="text-sm text-green-800">
                📍 Sua localização atual detectada - a navegação usará sua posição como origem
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 pt-4">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1"
              disabled={loading}
            >
              Fechar
            </Button>

            {/* Assume Route Button */}
            {pin.status === 'created' && (
              <Button
                onClick={handleAssumeRoute}
                disabled={loading}
                className="flex-1 bg-yellow-600 hover:bg-yellow-700"
              >
                <UserCheck className="h-4 w-4 mr-2" />
                {loading ? 'Assumindo...' : 'Assumir Rota'}
              </Button>
            )}

            {/* Start Route Button */}
            {pin.status === 'assumed' && pin.assumed_by === user?.email && (
              <Button
                onClick={handleStartRoute}
                disabled={loading}
                className="flex-1 bg-blue-600 hover:bg-blue-700"
              >
                <Play className="h-4 w-4 mr-2" />
                {loading ? 'Iniciando...' : 'Iniciar Rota'}
              </Button>
            )}

            {/* Finish Route Button */}
            {(pin.status === 'assumed' || pin.status === 'started') && 
             (pin.assumed_by === user?.email || pin.formData.started_by === user?.email) && (
              <Button
                onClick={handleFinishRoute}
                disabled={loading || !observation.trim()}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                {loading ? 'Finalizando...' : 'Finalizar Rota'}
              </Button>
            )}
          </div>

          {/* Google Maps Link */}
          <div className="pt-2">
            <Button
              variant="outline"
              onClick={() => {
                const address = `${pin.formData.rua}, ${pin.formData.numero}, ${pin.formData.bairro}, ${pin.formData.cidade}`;
                const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
                window.open(googleMapsUrl, '_blank');
              }}
              className="w-full"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              Ver no Google Maps
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default RouteInfoDialog;