import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface RouteFormFieldsProps {
  formData: Record<string, string>;
  setFormData: (data: Record<string, string>) => void;
  routeType: string;
}

const RouteFormFields: React.FC<RouteFormFieldsProps> = ({
  formData,
  setFormData,
  routeType
}) => {
  const handleChange = (field: string, value: string) => {
    setFormData({
      ...formData,
      [field]: value
    });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="rua">Rua</Label>
          <Input
            id="rua"
            placeholder="Nome da rua"
            value={formData.rua || ''}
            onChange={(e) => handleChange('rua', e.target.value)}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="numero">Número</Label>
          <Input
            id="numero"
            placeholder="123"
            value={formData.numero || ''}
            onChange={(e) => handleChange('numero', e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="bairro">Bairro</Label>
          <Input
            id="bairro"
            placeholder="Nome do bairro"
            value={formData.bairro || ''}
            onChange={(e) => handleChange('bairro', e.target.value)}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="cidade">Cidade</Label>
          <Input
            id="cidade"
            placeholder="Nome da cidade"
            value={formData.cidade || ''}
            onChange={(e) => handleChange('cidade', e.target.value)}
          />
        </div>
      </div>

      {/* Campos específicos por tipo de rota */}
      {routeType === 'cobranca' && (
        <div className="space-y-2">
          <Label htmlFor="valor">Valor a Cobrar</Label>
          <Input
            id="valor"
            placeholder="R$ 0,00"
            value={formData.valor || ''}
            onChange={(e) => handleChange('valor', e.target.value)}
          />
        </div>
      )}

      {routeType === 'emprestimo' && (
        <div className="space-y-2">
          <Label htmlFor="valor_emprestimo">Valor do Empréstimo</Label>
          <Input
            id="valor_emprestimo"
            placeholder="R$ 0,00"
            value={formData.valor_emprestimo || ''}
            onChange={(e) => handleChange('valor_emprestimo', e.target.value)}
          />
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="observacoes">Observações</Label>
        <Textarea
          id="observacoes"
          placeholder="Informações adicionais..."
          value={formData.observacoes || ''}
          onChange={(e) => handleChange('observacoes', e.target.value)}
          rows={3}
        />
      </div>
    </div>
  );
};

export default RouteFormFields;