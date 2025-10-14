import React from 'react';
import { useAuth } from './hooks/useAuth';
import Login from './components/Login';
import MapComponent from './components/MapComponent';
import AdminPanel from './components/AdminPanel';

function App() {
  const { user, loading, isAdmin } = useAuth();

  // Get Mapbox API Key from Vite environment variables
  const mapboxToken = import.meta.env.VITE_MAPBOX_PUBLIC_TOKEN || '';

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  // Login screen
  if (!user) {
    return <Login />;
  }

  // Check if API key is available
  if (!mapboxToken) {
    return (
      <div className="h-screen w-screen bg-red-50 flex items-center justify-center">
        <div className="text-center p-6 max-w-md">
          <h2 className="text-xl font-bold text-red-800 mb-4">❌ Configuração Necessária</h2>
          <p className="text-red-600 mb-4">Mapbox API Token não encontrado.</p>
          <div className="text-left bg-red-100 p-3 rounded text-sm">
            <p><strong>Configure a variável de ambiente:</strong></p>
            <p className="mt-2 font-mono text-xs">VITE_MAPBOX_PUBLIC_TOKEN</p>
            <p className="mt-1 text-xs text-gray-600">
              Para Vite, use VITE_ como prefixo
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Main app with Mapbox
  return (
    <div className="h-screen w-screen relative overflow-hidden">
      {/* Mapbox como tela principal */}
      <MapComponent  
        mapboxToken={mapboxToken}
        routeColors={{
          cobranca: '#ef4444',
          recolhimento: '#22c55e', 
          emprestimo: '#3b82f6'
        }}
      />
      
      {/* Painel administrativo recolhido por padrão */}
      {isAdmin && <AdminPanel />}
    </div>
  );
}

export default App;