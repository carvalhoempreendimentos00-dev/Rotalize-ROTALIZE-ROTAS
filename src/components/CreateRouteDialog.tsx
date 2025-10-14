import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, Link, MapPin } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { parseGoogleMapsLink } from '@/utils/googleMapsParser';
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
  status: 'created' | 'assumed' | 'started' | 'finished';
}

interface CreateRouteDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onRouteCreated: (route: RoutePin) => void;
  mapboxToken: string;
}

const CreateRouteDialog: React.FC<CreateRouteDialogProps> = ({
  isOpen,
  onClose,
  onRouteCreated,
  mapboxToken
}) => {
  const [routeType, setRouteType] = useState<RouteType>('novo_emprestimo');
  const [formData, setFormData] = useState<any>({});
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [selectedTime, setSelectedTime] = useState('');
  const [googleMapsLink, setGoogleMapsLink] = useState('');
  const [loading, setLoading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [extractedCoords, setExtractedCoords] = useState<[number, number] | null>(null);

  const { user } = useAuth();

  // Get form color based on route type
  const getFormColor = () => {
    switch (routeType) {
      case 'novo_emprestimo': return 'border-blue-500 bg-blue-50';
      case 'recolhimento': return 'border-green-500 bg-green-50';
      case 'cobranca': return 'border-red-500 bg-red-50';
      default: return 'border-gray-300 bg-white';
    }
  };

  // Get company background color
  const getCompanyBgColor = (company: string) => {
    switch (company) {
      case 'BR': return 'bg-orange-500';
      case 'NU': return 'bg-purple-500';
      case 'VA1': return 'bg-green-500';
      case 'VA2': return 'bg-pink-500';
      default: return 'bg-gray-500';
    }
  };

  // Handle form field changes - SAFE
  const handleFieldChange = (field: string, value: string) => {
    try {
      console.log('📝 Alterando campo:', field, 'para:', value);
      setFormData((prev: any) => ({
        ...prev,
        [field]: value
      }));
    } catch (error) {
      console.error('❌ Erro ao alterar campo:', error);
    }
  };

  // Handle route type change - SAFE
  const handleRouteTypeChange = (newType: RouteType) => {
    try {
      console.log('🔄 Mudando tipo de rota de', routeType, 'para', newType);
      setRouteType(newType);
      
      // Reset specific form fields when changing type
      const commonFields = ['nome', 'whatsapp', 'rua', 'numero', 'bairro', 'cidade', 'empresa_responsavel', 'nota'];
      const newFormData: any = {};
      
      // Keep common fields
      commonFields.forEach(field => {
        if (formData[field]) {
          newFormData[field] = formData[field];
        }
      });
      
      setFormData(newFormData);
      console.log('✅ Tipo de rota alterado com sucesso');
    } catch (error) {
      console.error('❌ Erro ao alterar tipo de rota:', error);
    }
  };

  // Extract data from Google Maps link - SAFE
  const handleExtractFromGoogleMaps = async (e?: React.MouseEvent) => {
    // Prevent any form submission
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    if (!googleMapsLink.trim()) {
      alert('Por favor, cole o link do Google Maps');
      return;
    }

    setExtracting(true);
    try {
      console.log('🔍 Extraindo dados do link:', googleMapsLink);
      console.log('📋 Tipo de rota atual:', routeType);
      
      const parsedData = await parseGoogleMapsLink(googleMapsLink);
      
      if (parsedData) {
        console.log('✅ Dados extraídos:', parsedData);
        
        // Store extracted coordinates (already in [lng, lat] format)
        if (parsedData.coordinates) {
          setExtractedCoords(parsedData.coordinates);
          console.log('📍 Coordenadas extraídas e armazenadas [lng, lat]:', parsedData.coordinates);
        }
        
        // Update form data with extracted information
        setFormData((prev: any) => ({
          ...prev,
          rua: parsedData.street || prev.rua || '',
          numero: parsedData.number || prev.numero || '',
          bairro: parsedData.neighborhood || prev.bairro || '',
          cidade: parsedData.city || prev.cidade || ''
        }));
        
        console.log('✅ Formulário atualizado com dados extraídos');
        alert('✅ Dados extraídos com sucesso!');
      } else {
        console.log('❌ Nenhum dado foi extraído');
        alert('❌ Não foi possível extrair dados do link');
      }
    } catch (error) {
      console.error('❌ Erro ao extrair dados:', error);
      alert('❌ Erro ao processar link do Google Maps');
    } finally {
      setExtracting(false);
    }
  };

  // Geocode address using Mapbox - SAFE
  const geocodeAddress = async (address: string): Promise<[number, number] | null> => {
    try {
      console.log('🔍 Geocoding endereço:', address);
      
      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(address)}.json?access_token=${mapboxToken}&country=BR&limit=1`
      );
      
      if (!response.ok) {
        throw new Error(`Geocoding failed: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.features && data.features.length > 0) {
        const coords = data.features[0].center as [number, number];
        console.log('✅ Coordenadas encontradas via geocoding [lng, lat]:', coords);
        return coords;
      }
      
      console.log('❌ Nenhuma coordenada encontrada para:', address);
      return null;
    } catch (error) {
      console.error('❌ Erro no geocoding:', error);
      return null;
    }
  };

  // Convert UI route type to database value - SAFE
  const getDbRouteType = (uiType: RouteType): string => {
    switch (uiType) {
      case 'novo_emprestimo': return 'emprestimo';
      case 'cobranca': return 'cobranca';
      case 'recolhimento': return 'recolhimento';
      default: return 'emprestimo';
    }
  };

  // Handle form submission - COMPLETELY SAFE
  const handleSubmit = async (e?: React.FormEvent | React.MouseEvent) => {
    // CRITICAL: Prevent any form submission or page reload
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    console.log('🚀 Iniciando criação de rota - Tipo UI:', routeType);
    console.log('📋 Dados do formulário:', formData);

    // Validate required fields
    const requiredFields = ['nome', 'rua', 'numero', 'bairro', 'cidade'];
    const missingFields = requiredFields.filter(field => !formData[field]);
    
    if (missingFields.length > 0) {
      console.log('❌ Campos obrigatórios faltando:', missingFields);
      alert(`Por favor, preencha os campos: ${missingFields.join(', ')}`);
      return;
    }

    if (!selectedDate || !selectedTime) {
      console.log('❌ Data ou hora não selecionada');
      alert('Por favor, selecione data e hora');
      return;
    }

    setLoading(true);
    try {
      let coords: [number, number] | null = null;

      // PRIORITY 1: Use extracted coordinates from Google Maps if available
      if (extractedCoords) {
        coords = extractedCoords;
        console.log('✅ Usando coordenadas extraídas do Google Maps [lng, lat]:', coords);
      } else {
        // PRIORITY 2: Geocode address using Mapbox
        const fullAddress = `${formData.rua}, ${formData.numero}, ${formData.bairro}, ${formData.cidade}, Brasil`;
        console.log('🔍 Endereço completo para geocoding:', fullAddress);
        
        coords = await geocodeAddress(fullAddress);
        
        if (!coords) {
          console.log('❌ Falha no geocoding');
          alert('❌ Endereço não encontrado. Verifique os dados ou use um link do Google Maps.');
          return;
        }
        console.log('✅ Coordenadas obtidas via geocoding [lng, lat]:', coords);
      }

      // Prepare route data
      const routeId = crypto.randomUUID();
      console.log('🆔 ID da rota gerado:', routeId);

      // Clean form data - ensure no undefined values
      const cleanFormData = {
        nome: formData.nome || '',
        whatsapp: formData.whatsapp || '',
        nota: formData.nota || '',
        rua: formData.rua || '',
        numero: formData.numero || '',
        bairro: formData.bairro || '',
        cidade: formData.cidade || '',
        empresa_responsavel: formData.empresa_responsavel || '',
        data: format(selectedDate, 'dd/MM/yyyy', { locale: ptBR }),
        hora: selectedTime,
        endereco_completo: `${formData.rua}, ${formData.numero}, ${formData.bairro}, ${formData.cidade}, Brasil`,
        tipo_original: routeType,
        coordenadas_origem: extractedCoords ? 'Google Maps' : 'Geocoding',
        // Specific fields based on route type
        ...(routeType === 'novo_emprestimo' && {
          valor_emprestado: formData.valor_emprestado || '',
          juros: formData.juros || '',
          valor_a_receber: formData.valor_a_receber || '',
          prazo: formData.prazo || ''
        }),
        ...(routeType === 'cobranca' && {
          dias_atraso: formData.dias_atraso || '',
          valor_a_receber_cobranca: formData.valor_a_receber_cobranca || ''
        }),
        ...(routeType === 'recolhimento' && {
          valor_a_recolher: formData.valor_a_recolher || ''
        })
      };

      console.log('📦 Dados limpos para salvar:', cleanFormData);

      // Get route label
      const routeLabel = routeType === 'novo_emprestimo' 
        ? `Novo Empréstimo - ${formData.nome}`
        : routeType === 'cobranca'
        ? `Cobrança - ${formData.nome}`
        : `Recolhimento - ${formData.nome}`;

      console.log('🏷️ Label da rota:', routeLabel);

      // Get database type value
      const dbType = getDbRouteType(routeType);
      console.log('💾 Tipo para banco de dados:', dbType);

      // Prepare database insert data
      const insertData = {
        route_id: routeId,
        type: dbType,
        label: routeLabel,
        coords: coords,
        address: cleanFormData.endereco_completo,
        is_active: true,
        created_by: user?.id || null,
        form_data: cleanFormData
      };

      console.log('💾 Dados para inserir no banco (coords em formato [lng, lat]):', insertData);

      // Save to database
      const { data: insertResult, error } = await supabase
        .from('shared_routes')
        .insert(insertData)
        .select();

      if (error) {
        console.error('❌ Erro específico do Supabase:', error);
        throw new Error(`Erro do banco: ${error.message}`);
      }

      console.log('✅ Rota inserida no banco com sucesso:', insertResult);

      // Log action (non-critical)
      try {
        await supabase.rpc('log_user_action', {
          p_action_type: 'route_create',
          p_action_description: `Nova rota ${routeLabel.toLowerCase()} criada: ${formData.nome}`,
          p_route_id: routeId
        });
        console.log('✅ Ação registrada no log');
      } catch (logError) {
        console.warn('⚠️ Erro ao registrar ação (não crítico):', logError);
      }

      // Create route object for UI
      const newRoute: RoutePin = {
        id: routeId,
        type: routeType,
        coords: coords,
        formData: cleanFormData,
        created_by: user?.id || '',
        created_at: new Date().toISOString(),
        status: 'created'
      };

      console.log('✅ Objeto da rota criado (coords [lng, lat]):', newRoute);

      // Notify parent component
      onRouteCreated(newRoute);
      
      // Reset form
      setFormData({});
      setSelectedDate(undefined);
      setSelectedTime('');
      setGoogleMapsLink('');
      setExtractedCoords(null);
      setRouteType('novo_emprestimo');
      
      console.log('✅ Formulário resetado');
      alert('✅ Rota criada com sucesso!');
      onClose();

    } catch (error) {
      console.error('❌ Erro completo ao criar rota:', error);
      alert(`❌ Erro ao criar rota: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    } finally {
      setLoading(false);
    }
  };

  // Handle close dialog - SAFE
  const handleClose = () => {
    try {
      console.log('🚪 Fechando diálogo');
      onClose();
    } catch (error) {
      console.error('❌ Erro ao fechar diálogo:', error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className={`sm:max-w-lg max-h-[90vh] overflow-y-auto ${getFormColor()}`}>
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            🗺️ Criar Nova Rota
          </DialogTitle>
        </DialogHeader>

        {/* FORM WITH PREVENT DEFAULT */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Route Type Selector */}
          <div className="space-y-2">
            <Label>Tipo de Situação</Label>
            <Select value={routeType} onValueChange={handleRouteTypeChange}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="novo_emprestimo">💼 Novo Empréstimo</SelectItem>
                <SelectItem value="cobranca">🔥 Cobrança</SelectItem>
                <SelectItem value="recolhimento">💰 Recolhimento</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Google Maps Extractor */}
          <div className="space-y-2 p-4 bg-white rounded-lg border">
            <Label className="flex items-center gap-2">
              <Link className="h-4 w-4" />
              Extrair do Google Maps {extractedCoords && <span className="text-green-600">✅ Coordenadas extraídas</span>}
            </Label>
            <div className="flex gap-2">
              <Input
                placeholder="Cole o link do Google Maps aqui..."
                value={googleMapsLink}
                onChange={(e) => setGoogleMapsLink(e.target.value)}
                className="flex-1"
              />
              <Button
                type="button"
                onClick={handleExtractFromGoogleMaps}
                disabled={extracting}
                variant="outline"
              >
                {extracting ? 'Extraindo...' : 'Extrair'}
              </Button>
            </div>
          </div>

          {/* Common Fields */}
          <div className="space-y-4">
            <div>
              <Label>Nome *</Label>
              <Input
                value={formData.nome || ''}
                onChange={(e) => handleFieldChange('nome', e.target.value)}
                placeholder="Nome da pessoa"
              />
            </div>

            {/* WhatsApp Field */}
            <div>
              <Label>WhatsApp (opcional)</Label>
              <Input
                value={formData.whatsapp || ''}
                onChange={(e) => handleFieldChange('whatsapp', e.target.value)}
                placeholder="(11) 99999-9999"
              />
            </div>

            {/* Nota Field - NEW */}
            <div>
              <Label>Nota (opcional)</Label>
              <Textarea
                value={formData.nota || ''}
                onChange={(e) => handleFieldChange('nota', e.target.value)}
                placeholder="Deixe uma mensagem para quem assumir a rota..."
                rows={2}
              />
            </div>

            {/* Empresa Responsável */}
            <div>
              <Label>Empresa Responsável</Label>
              <Select value={formData.empresa_responsavel || ''} onValueChange={(value) => handleFieldChange('empresa_responsavel', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a empresa" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BR">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded text-white text-xs font-medium ${getCompanyBgColor('BR')}`}>
                        BR
                      </span>
                    </div>
                  </SelectItem>
                  <SelectItem value="NU">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded text-white text-xs font-medium ${getCompanyBgColor('NU')}`}>
                        NU
                      </span>
                    </div>
                  </SelectItem>
                  <SelectItem value="VA1">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded text-white text-xs font-medium ${getCompanyBgColor('VA1')}`}>
                        VA1
                      </span>
                    </div>
                  </SelectItem>
                  <SelectItem value="VA2">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded text-white text-xs font-medium ${getCompanyBgColor('VA2')}`}>
                        VA2
                      </span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Address Fields */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Rua *</Label>
                <Input
                  value={formData.rua || ''}
                  onChange={(e) => handleFieldChange('rua', e.target.value)}
                  placeholder="Nome da rua"
                />
              </div>
              <div>
                <Label>Número *</Label>
                <Input
                  value={formData.numero || ''}
                  onChange={(e) => handleFieldChange('numero', e.target.value)}
                  placeholder="123"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Bairro *</Label>
                <Input
                  value={formData.bairro || ''}
                  onChange={(e) => handleFieldChange('bairro', e.target.value)}
                  placeholder="Nome do bairro"
                />
              </div>
              <div>
                <Label>Cidade *</Label>
                <Input
                  value={formData.cidade || ''}
                  onChange={(e) => handleFieldChange('cidade', e.target.value)}
                  placeholder="Nome da cidade"
                />
              </div>
            </div>

            {/* Date and Time */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Data *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button type="button" variant="outline" className="w-full justify-start text-left">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {selectedDate ? format(selectedDate, 'dd/MM/yyyy', { locale: ptBR }) : 'Selecionar data'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      locale={ptBR}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div>
                <Label>Hora *</Label>
                <Input
                  type="time"
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Specific Fields by Route Type */}
          {routeType === 'novo_emprestimo' && (
            <div className="space-y-4 p-4 bg-blue-50 rounded-lg">
              <h4 className="font-medium text-blue-900">Dados do Empréstimo</h4>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Valor Emprestado (R$)</Label>
                  <Input
                    value={formData.valor_emprestado || ''}
                    onChange={(e) => handleFieldChange('valor_emprestado', e.target.value)}
                    placeholder="R$ 0,00"
                  />
                </div>
                <div>
                  <Label>Juros (%)</Label>
                  <Input
                    value={formData.juros || ''}
                    onChange={(e) => handleFieldChange('juros', e.target.value)}
                    placeholder="0%"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Valor a Receber (R$)</Label>
                  <Input
                    value={formData.valor_a_receber || ''}
                    onChange={(e) => handleFieldChange('valor_a_receber', e.target.value)}
                    placeholder="R$ 0,00"
                  />
                </div>
                <div>
                  <Label>Prazo</Label>
                  <Input
                    value={formData.prazo || ''}
                    onChange={(e) => handleFieldChange('prazo', e.target.value)}
                    placeholder="30 dias"
                  />
                </div>
              </div>
            </div>
          )}

          {routeType === 'cobranca' && (
            <div className="space-y-4 p-4 bg-red-50 rounded-lg">
              <h4 className="font-medium text-red-900">Dados da Cobrança</h4>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Dias de Atraso</Label>
                  <Input
                    value={formData.dias_atraso || ''}
                    onChange={(e) => handleFieldChange('dias_atraso', e.target.value)}
                    placeholder="0 dias"
                  />
                </div>
                <div>
                  <Label>Valor a Receber (R$)</Label>
                  <Input
                    value={formData.valor_a_receber_cobranca || ''}
                    onChange={(e) => handleFieldChange('valor_a_receber_cobranca', e.target.value)}
                    placeholder="R$ 0,00"
                  />
                </div>
              </div>
            </div>
          )}

          {routeType === 'recolhimento' && (
            <div className="space-y-4 p-4 bg-green-50 rounded-lg">
              <h4 className="font-medium text-green-900">Dados do Recolhimento</h4>
              <div>
                <Label>Valor a Recolher (R$)</Label>
                <Input
                  value={formData.valor_a_recolher || ''}
                  onChange={(e) => handleFieldChange('valor_a_recolher', e.target.value)}
                  placeholder="R$ 0,00"
                />
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="flex-1"
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={loading}
            >
              {loading ? 'Criando...' : 'Criar Rota'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateRouteDialog;