import React, { useEffect, useRef, useState } from 'react';
import { POI, Category } from '../types';
import { KAIFENG_CENTER } from '../constants';
import { Filter, Info, ZoomIn, ZoomOut, Plus, Check } from 'lucide-react';

// OpenLayers Imports
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import XYZ from 'ol/source/XYZ';
import Feature from 'ol/Feature';
import Point from 'ol/geom/Point';
import Overlay from 'ol/Overlay';
import { fromLonLat } from 'ol/proj';
import { Style, Circle as CircleStyle, Fill, Stroke, Text } from 'ol/style';
import 'ol/ol.css';

interface MapBoardProps {
  pois: POI[];
  onSelectPoi: (poi: POI) => void;
  plannedPoiIds?: string[];
  onTogglePlan?: (id: string) => void;
}

const MapBoard: React.FC<MapBoardProps> = ({ pois, onSelectPoi, plannedPoiIds = [], onTogglePlan }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const popupContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<Map | null>(null);
  const overlayRef = useRef<Overlay | null>(null);
  const [activeCategory, setActiveCategory] = useState<Category | 'All'>('All');
  const [popupContent, setPopupContent] = useState<POI | null>(null);

  // Helper for popup image - Consistent with App.tsx
  const getPoiThumbnail = (poi: POI) => {
      // Mock Data Service
      return `https://api.dicebear.com/9.x/adventurer/svg?seed=${poi.id}&backgroundColor=b6e3f4,c0aede,ffd5dc,ffdfbf&radius=10`;
  };

  // Initialize OpenLayers Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
        // Create Overlay for Popup
        const overlay = new Overlay({
            element: popupContainerRef.current!,
            autoPan: {
                animation: {
                    duration: 250,
                },
            },
        });
        overlayRef.current = overlay;

        // Create Map
        const map = new Map({
            target: mapContainerRef.current,
            layers: [
                new TileLayer({
                    source: new XYZ({
                        url: 'https://{a-d}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
                        attributions: '© OpenStreetMap, © CARTO',
                    }),
                }),
            ],
            view: new View({
                center: fromLonLat([KAIFENG_CENTER[1], KAIFENG_CENTER[0]]), // [Lon, Lat]
                zoom: 13,
                maxZoom: 19,
                minZoom: 10,
            }),
            overlays: [overlay],
            controls: [],
        });

        map.on('singleclick', function (evt) {
            const feature = map.forEachFeatureAtPixel(evt.pixel, (feature) => feature);
            if (feature) {
                const poi = feature.get('poiData');
                // Use coordinates from the feature geometry
                const geometry = feature.getGeometry();
                if (geometry instanceof Point) {
                    const coordinates = geometry.getCoordinates();
                    setPopupContent(poi);
                    overlay.setPosition(coordinates);
                    onSelectPoi(poi);
                }
            } else {
                overlay.setPosition(undefined);
            }
        });

        map.on('pointermove', function (e) {
            const pixel = map.getEventPixel(e.originalEvent);
            const hit = map.hasFeatureAtPixel(pixel);
            map.getTargetElement().style.cursor = hit ? 'pointer' : '';
        });

        mapInstanceRef.current = map;
    }

    return () => {
        if (mapInstanceRef.current) {
            mapInstanceRef.current.setTarget(undefined);
            mapInstanceRef.current = null;
        }
    };
  }, []);

  // Update Markers
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    const map = mapInstanceRef.current;
    
    // Remove existing vector layers
    map.getLayers().getArray()
        .filter(layer => layer instanceof VectorLayer)
        .forEach(layer => map.removeLayer(layer));

    const filteredPois = activeCategory === 'All' 
      ? pois 
      : pois.filter(p => p.category === activeCategory);

    if (filteredPois.length === 0) return;

    const features = filteredPois.map(poi => {
        const feature = new Feature({
            geometry: new Point(fromLonLat([poi.lng, poi.lat])),
            name: poi.name,
            poiData: poi
        });

        const isPlanned = plannedPoiIds.includes(poi.id);
        const color = getCategoryColor(poi.category);
        
        // Style definition
        const style = new Style({
            image: new CircleStyle({
                radius: isPlanned ? 12 : 8,
                fill: new Fill({ color: color }),
                stroke: new Stroke({
                    color: isPlanned ? '#facc15' : '#fff', // Gold stroke if planned
                    width: isPlanned ? 4 : 2
                })
            }),
            text: new Text({
                text: poi.name,
                offsetY: isPlanned ? -20 : -15,
                font: isPlanned ? 'bold 14px sans-serif' : '12px sans-serif',
                fill: new Fill({ color: '#374151' }),
                stroke: new Stroke({ color: '#fff', width: 3 }),
                scale: 1,
                backgroundFill: isPlanned ? new Fill({ color: 'rgba(255,255,255,0.8)' }) : undefined,
                padding: isPlanned ? [2, 4, 2, 4] : undefined,
            })
        });
        
        feature.setStyle(style);
        return feature;
    });

    const vectorSource = new VectorSource({ features: features });
    const vectorLayer = new VectorLayer({ source: vectorSource, zIndex: 10 });
    map.addLayer(vectorLayer);

  }, [pois, activeCategory, plannedPoiIds]);


  const getCategoryColor = (cat: Category) => {
    switch(cat) {
        case Category.CULTURE: return '#ef4444';
        case Category.NATURE: return '#22c55e';
        case Category.FOOD: return '#f59e0b';
        case Category.RURAL: return '#8b5cf6';
        default: return '#3b82f6';
    }
  };

  const getCategoryLabel = (cat: string) => {
    switch(cat) {
        case Category.CULTURE: return '文化古迹';
        case Category.NATURE: return '自然风光';
        case Category.FOOD: return '特色美食';
        case Category.RURAL: return '乡村旅游';
        case 'All': return '全部显示';
        default: return cat;
    }
  };

  const handleZoom = (delta: number) => {
      if(mapInstanceRef.current) {
          const view = mapInstanceRef.current.getView();
          const zoom = view.getZoom();
          if (zoom !== undefined) {
            view.animate({ zoom: zoom + delta, duration: 250 });
          }
      }
  };

  return (
    <div className="relative w-full h-full bg-slate-100 group">
      <div ref={mapContainerRef} className="w-full h-full z-0" />
      
      {/* Popup Element */}
      <div ref={popupContainerRef} className="ol-popup">
        {popupContent && (
            <div className="p-0 min-w-[280px] max-w-[320px] font-sans overflow-hidden rounded-2xl bg-white shadow-xl border-2 border-slate-900">
                {/* Popup Image */}
                <div className="h-36 w-full bg-slate-100 relative overflow-hidden">
                     <img 
                        src={getPoiThumbnail(popupContent)} 
                        alt={popupContent.name}
                        className="w-full h-full object-cover"
                     />
                     <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
                     
                     <button 
                        onClick={() => {
                            if(overlayRef.current) overlayRef.current.setPosition(undefined);
                            setPopupContent(null);
                        }}
                        className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white rounded-full p-1 transition-colors backdrop-blur-sm"
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                    
                    <div className="absolute bottom-2 left-3 right-3">
                        <h3 className="font-black text-lg text-white drop-shadow-md truncate">{popupContent.name}</h3>
                    </div>
                </div>

                <div className="p-3">
                    <div className="flex items-center gap-2 mb-3">
                        <span 
                            className="px-2 py-0.5 rounded text-[10px] font-bold text-white shadow-sm border border-black/10"
                            style={{backgroundColor: getCategoryColor(popupContent.category)}}
                        >
                            {getCategoryLabel(popupContent.category)}
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold bg-slate-100 px-1.5 py-0.5 rounded">
                            ID: {popupContent.id.toUpperCase()}
                        </span>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-3 font-medium">
                        {popupContent.description}
                    </p>
                    
                    {onTogglePlan && (
                        <button 
                            className={`w-full flex items-center justify-center gap-1 text-xs font-bold py-2.5 rounded-lg border-2 transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,0.1)] active:scale-[0.98] active:shadow-none ${
                                plannedPoiIds.includes(popupContent.id)
                                ? 'bg-green-50 text-green-700 border-green-500 hover:bg-green-100'
                                : 'bg-indigo-600 text-white border-slate-900 hover:bg-indigo-500'
                            }`}
                            onClick={(e) => {
                                e.stopPropagation();
                                onTogglePlan(popupContent.id);
                            }}
                        >
                            {plannedPoiIds.includes(popupContent.id) ? (
                                <> <Check className="w-3.5 h-3.5" /> 已在行程中 </>
                            ) : (
                                <> <Plus className="w-3.5 h-3.5" /> 加入行程单 </>
                            )}
                        </button>
                    )}
                </div>
            </div>
        )}
      </div>

      {/* Zoom Controls */}
      <div className="absolute bottom-8 right-4 z-[400] flex flex-col gap-2">
         <button onClick={() => handleZoom(1)} className="p-2 bg-white rounded-xl shadow-[3px_3px_0px_0px_rgba(0,0,0,0.1)] border-2 border-slate-900 text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 active:translate-y-[2px] active:shadow-none transition-all">
            <ZoomIn className="w-5 h-5" />
         </button>
         <button onClick={() => handleZoom(-1)} className="p-2 bg-white rounded-xl shadow-[3px_3px_0px_0px_rgba(0,0,0,0.1)] border-2 border-slate-900 text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 active:translate-y-[2px] active:shadow-none transition-all">
            <ZoomOut className="w-5 h-5" />
         </button>
      </div>

      {/* Filter */}
      <div className="absolute top-4 right-4 z-[400] bg-white p-3 rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)] border-2 border-slate-900">
        <div className="flex items-center gap-2 mb-2 text-slate-800 border-b border-slate-100 pb-1">
            <Filter className="w-4 h-4" />
            <span className="text-xs font-black uppercase tracking-wider">图层筛选</span>
        </div>
        <div className="flex flex-col gap-1">
            {(['All', ...Object.values(Category)] as const).map(cat => (
                <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`text-xs text-left px-3 py-2 rounded-lg transition-all flex items-center justify-between w-32 font-bold ${
                        activeCategory === cat 
                        ? 'bg-indigo-100 text-indigo-800' 
                        : 'hover:bg-slate-50 text-slate-500'
                    }`}
                >
                    <span>{getCategoryLabel(cat)}</span>
                    {activeCategory === cat && <div className="w-2 h-2 rounded-full bg-indigo-600"></div>}
                </button>
            ))}
        </div>
      </div>

      <div className="absolute bottom-4 left-4 z-[400] bg-white/90 backdrop-blur px-3 py-1.5 rounded-lg border border-slate-200 text-[10px] text-slate-500 flex items-center gap-2 font-mono">
        <Info className="w-3 h-3" />
        <span>OpenLayers v8 | WGS84</span>
      </div>
    </div>
  );
};

export default MapBoard;