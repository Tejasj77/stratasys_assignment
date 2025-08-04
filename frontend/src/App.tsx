import React, { useState, useEffect, useMemo } from 'react';
import { Eye, EyeOff, Layers, Search, MoreHorizontal } from 'lucide-react';

// Types
interface Layer {
  id: string;
  name: string;
  visible: boolean;
  color?: string;
  lastModified?: Date;
}

// Mock GraphQL-style data fetching
const mockGraphQLQuery = async (): Promise<Layer[]> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  return [
    { id: '1', name: 'Structural Elements', visible: true, color: '#e74c3c', lastModified: new Date('2024-01-15') },
    { id: '2', name: 'Mechanical Systems', visible: true, color: '#3498db', lastModified: new Date('2024-01-14') },
    { id: '3', name: 'Electrical Wiring', visible: false, color: '#f39c12', lastModified: new Date('2024-01-13') },
    { id: '4', name: 'Plumbing', visible: true, color: '#2ecc71', lastModified: new Date('2024-01-12') },
    { id: '5', name: 'HVAC Ducts', visible: false, color: '#9b59b6', lastModified: new Date('2024-01-11') },
    { id: '6', name: 'Fire Safety', visible: true, color: '#e67e22', lastModified: new Date('2024-01-10') },
    { id: '7', name: 'Annotations', visible: true, color: '#34495e', lastModified: new Date('2024-01-09') },
    { id: '8', name: 'Dimensions', visible: false, color: '#1abc9c', lastModified: new Date('2024-01-08') },
  ];
};

// Layer Item Component
interface LayerItemProps {
  layer: Layer;
  onToggle: (id: string) => void;
}

const LayerItem: React.FC<LayerItemProps> = ({ layer, onToggle }) => {
  return (
    <div 
      className={`group flex items-center justify-between p-3 rounded-lg border transition-all duration-200 hover:shadow-md ${
        layer.visible 
          ? 'bg-white border-gray-200 hover:border-gray-300' 
          : 'bg-gray-50 border-gray-100 hover:border-gray-200'
      }`}
      role="listitem"
    >
      <div className="flex items-center space-x-3 flex-1">
        {/* Color indicator */}
        <div 
          className="w-3 h-3 rounded-full flex-shrink-0"
          style={{ backgroundColor: layer.color || '#94a3b8' }}
          aria-hidden="true"
        />
        
        {/* Layer name */}
        <span 
          className={`font-medium transition-colors ${
            layer.visible ? 'text-gray-900' : 'text-gray-500'
          }`}
        >
          {layer.name}
        </span>
      </div>
      
      <div className="flex items-center space-x-2">
        {/* Visibility toggle */}
        <button
          onClick={() => onToggle(layer.id)}
          className={`p-1.5 rounded-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 ${
            layer.visible
              ? 'text-blue-600 hover:bg-blue-50 hover:text-blue-700'
              : 'text-gray-400 hover:bg-gray-100 hover:text-gray-600'
          }`}
          aria-label={`${layer.visible ? 'Hide' : 'Show'} ${layer.name} layer`}
        >
          {layer.visible ? <Eye size={18} /> : <EyeOff size={18} />}
        </button>
        
        {/* More options (placeholder) */}
        <button
          className="p-1.5 rounded-md text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-all duration-200 opacity-0 group-hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 focus:opacity-100"
          aria-label={`More options for ${layer.name}`}
        >
          <MoreHorizontal size={16} />
        </button>
      </div>
    </div>
  );
};

// Main Layer Panel Component
const LayerPanel: React.FC = () => {
  const [layers, setLayers] = useState<Layer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Fetch layers on mount
  useEffect(() => {
    const fetchLayers = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await mockGraphQLQuery();
        setLayers(data);
      } catch (err) {
        setError('Failed to load layers. Please try again.');
        console.error('Error fetching layers:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLayers();
  }, []);

  // Filter layers based on search
  const filteredLayers = useMemo(() => {
    if (!searchTerm.trim()) return layers;
    return layers.filter(layer =>
      layer.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [layers, searchTerm]);

  // Visibility stats
  const visibilityStats = useMemo(() => {
    const visible = filteredLayers.filter(layer => layer.visible).length;
    const total = filteredLayers.length;
    return { visible, total };
  }, [filteredLayers]);

  // Toggle individual layer visibility
  const toggleLayerVisibility = (id: string) => {
    setLayers(prevLayers =>
      prevLayers.map(layer =>
        layer.id === id ? { ...layer, visible: !layer.visible } : layer
      )
    );
  };

  // Bulk toggle functions
  const showAllLayers = () => {
    setLayers(prevLayers =>
      prevLayers.map(layer => ({ ...layer, visible: true }))
    );
  };

  const hideAllLayers = () => {
    setLayers(prevLayers =>
      prevLayers.map(layer => ({ ...layer, visible: false }))
    );
  };

  if (loading) {
    return (
      <div className="w-full max-w-md mx-auto bg-white rounded-xl shadow-lg border border-gray-200">
        <div className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-6 bg-gray-200 rounded w-3/4"></div>
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-gray-200 rounded-full"></div>
                  <div className="h-4 bg-gray-200 rounded flex-1"></div>
                  <div className="w-6 h-6 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full max-w-md mx-auto bg-white rounded-xl shadow-lg border border-gray-200">
        <div className="p-6 text-center">
          <div className="text-red-500 mb-2">⚠️</div>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto bg-white rounded-xl shadow-lg border border-gray-200">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Layers className="text-blue-600" size={20} />
            <h2 className="text-lg font-semibold text-gray-900">Layers</h2>
          </div>
          <span className="text-sm text-gray-500">
            {visibilityStats.visible}/{visibilityStats.total} visible
          </span>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
          <input
            type="text"
            placeholder="Search layers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            aria-label="Search layers"
          />
        </div>

        {/* Bulk actions */}
        <div className="flex space-x-2">
          <button
            onClick={showAllLayers}
            disabled={visibilityStats.visible === visibilityStats.total}
            className="flex-1 px-3 py-1.5 text-sm font-medium text-blue-600 border border-blue-200 rounded-md hover:bg-blue-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
          >
            Show All
          </button>
          <button
            onClick={hideAllLayers}
            disabled={visibilityStats.visible === 0}
            className="flex-1 px-3 py-1.5 text-sm font-medium text-gray-600 border border-gray-200 rounded-md hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-1"
          >
            Hide All
          </button>
        </div>
      </div>

      {/* Layer List */}
      <div className="p-4">
        {filteredLayers.length === 0 ? (
          <div className="text-center py-8">
            <Layers className="mx-auto text-gray-300 mb-2" size={32} />
            <p className="text-gray-500">
              {searchTerm ? 'No layers found matching your search.' : 'No layers available.'}
            </p>
          </div>
        ) : (
          <div className="space-y-2" role="list" aria-label="Layer list">
            {filteredLayers.map((layer) => (
              <LayerItem
                key={layer.id}
                layer={layer}
                onToggle={toggleLayerVisibility}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Demo App
const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-100 p-4 flex items-center justify-center">
      <div className="w-full max-w-6xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">CAD Layer Management</h1>
          <p className="text-gray-600">Professional layer visibility control panel</p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Main Panel */}
          <div className="lg:col-start-2">
            <LayerPanel />
          </div>
          
          {/* Feature Notes */}
          <div className="hidden lg:block lg:col-start-3 space-y-4">
            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-2">✨ Features</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Mock GraphQL data fetching</li>
                <li>• Real-time search filtering</li>
                <li>• Bulk show/hide actions</li>
                <li>• Responsive design</li>
                <li>• Full accessibility support</li>
                <li>• Smooth animations</li>
              </ul>
            </div>
            
            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-2">🛠️ Tech Stack</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• React + TypeScript</li>
                <li>• Tailwind CSS</li>
                <li>• Lucide React Icons</li>
                <li>• Production-ready code</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;