import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { MapPin, Clock, Route } from 'lucide-react';

interface AddressOption {
  coords: [number, number];
  placeName: string;
  distance?: number;
  duration?: number;
}

interface AddressSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  options: AddressOption[];
  onSelect: (coords: [number, number]) => void;
}

const AddressSelector: React.FC<AddressSelectorProps> = ({
  isOpen,
  onClose,
  options,
  onSelect
}) => {
  const formatDistance = (distance?: number) => {
    if (!distance) return '';
    return distance > 1000 
      ? `${(distance / 1000).toFixed(1)} km`
      : `${Math.round(distance)} m`;
  };

  const formatDuration = (duration?: number) => {
    if (!duration) return '';
    const minutes = Math.round(duration / 60);
    return `${minutes} min`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Selecione o Endereço</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {options.map((option, index) => (
            <div
              key={index}
              className="p-3 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => {
                onSelect(option.coords);
                onClose();
              }}
            >
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 break-words">
                    {option.placeName}
                  </p>
                  
                  {(option.distance || option.duration) && (
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      {option.distance && (
                        <div className="flex items-center gap-1">
                          <Route className="h-3 w-3" />
                          <span>{formatDistance(option.distance)}</span>
                        </div>
                      )}
                      {option.duration && (
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>{formatDuration(option.duration)}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end pt-4">
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddressSelector;