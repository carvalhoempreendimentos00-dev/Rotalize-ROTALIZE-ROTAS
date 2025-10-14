import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { MapPin, Play, CheckCircle, Clock } from 'lucide-react';

interface RoutePin {
  id: string;
  type: string;
  label: string;
  coords: [number, number];
  address: string;
  isActive: boolean;
  formData?: any;
}

interface RouteInfoPopupProps {
  isOpen: boolean;
  onClose: () => void;
  pin: RoutePin | null;
  onStartRoute: (pin: RoutePin) => void;
  onCompleteRoute: (pin: RoutePin) => void;
  isActiveRoute: boolean;
}

const RouteInfoPopup: React.FC<RouteInfoPopupProps> = ({
  isOpen,
  onClose,
  pin,
  onStartRoute,
  onCompleteRoute,
  isActiveRoute
}) => {
  if (!pin) return null;

  const getTypeLabel = (type: string) => {
    const labels = {
      'cobranca': 'Cobrança',
      'recolhimento': 'Recolhimento',
      'emprestimo': 'Novo Empréstimo'
    };
    return labels[type as keyof typeof labels] || type;
  };

  const getTypeColor = (type: string) => {
    const colors = {
      'cobranca': 'text-red-600 bg-red-50',
      'recolhimento': 'text-green-600 bg-green-50',
      'emprestimo': 'text-blue-600 bg-blue-50'
    };
    return colors[type as keyof typeof colors] || 'text-gray-600 bg-gray-50';
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Informações da Rota
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Tipo da rota */}
          <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getTypeColor(pin.type)}`}>
            {getTypeLabel(pin.type)}
          </div>

          {/* Informações básicas */}
          <div className="space-y-3">
            <div>
              <h4 className="font-medium text-gray-900">{pin.label}</h4>
              <p className="text-sm text-gray-600 mt-1">{pin.address}</p>
            </div>

            {/* Dados do formulário */}
            {pin.formData && (
              <div className="bg-gray-50 p-3 rounded-lg space-y-2">
                <h5 className="font-medium text-sm text-gray-900">Detalhes:</h5>
                {Object.entries(pin.formData).map(([key, value]) => (
                  value && (
                    <div key={key} className="text-sm">
                      <span className="font-medium capitalize">{key}:</span>
                      <span className="ml-2 text-gray-600">{value as string}</span>
                    </div>
                  )
                ))}
              </div>
            )}
          </div>

          {/* Ações */}
          <div className="flex gap-2 pt-4">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              Fechar
            </Button>
            
            {isActiveRoute ? (
              <Button
                onClick={() => onCompleteRoute(pin)}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Concluir
              </Button>
            ) : (
              <Button
                onClick={() => onStartRoute(pin)}
                className="flex-1"
              >
                <Play className="h-4 w-4 mr-2" />
                Iniciar Rota
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default RouteInfoPopup;