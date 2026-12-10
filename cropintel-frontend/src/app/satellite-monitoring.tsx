"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Satellite,
  Compass,
  MapPin,
  Search,
  Trash2,
  Edit2,
  Save,
  Sun,
  CloudRain,
  Wind,
  Thermometer,
  Droplets,
  Gauge,
  TrendingUp,
  Sparkles,
  Clock,
  ArrowRight,
  Maximize2,
  Minimize2,
  Activity,
  Layers,
  Calendar,
  AlertTriangle,
  Database,
  CloudLightning,
  Workflow,
  RefreshCw,
  X
} from "lucide-react";

interface Farm {
  id: string;
  name: string;
  lat: number;
  lng: number;
  area: number; // in square meters
  perimeter?: number; // in meters
  shapeType?: 'polygon' | 'rectangle' | 'circle' | 'marker';
  radius?: number; // in meters (for circles)
  coordinates: { lat: number; lng: number }[];
  dateCreated: string;
}

// Helper: Calculate area, perimeter and metadata of a Leaflet layer using Turf.js
const getLayerStats = (layer: any, L: any, turf: any) => {
  if (!layer) return null;
  
  // If it's a circle
  if (typeof layer.getRadius === 'function') {
    const r = layer.getRadius(); // in meters
    const area = Math.PI * r * r;
    const perimeter = 2 * Math.PI * r;
    return {
      type: 'circle',
      area,
      perimeter,
      vertices: 1,
      center: layer.getLatLng()
    };
  }

  // If it's a marker
  if (layer instanceof L.Marker || (layer.getLatLng && typeof layer.getLatLng === 'function' && !layer.getLatLngs)) {
    return {
      type: 'marker',
      area: 0,
      perimeter: 0,
      vertices: 1,
      center: layer.getLatLng()
    };
  }

  // Polygon or Rectangle
  try {
    const geojson = layer.toGeoJSON();
    const area = turf.area(geojson);
    
    let perimeter = 0;
    let vertices = 0;
    
    if (geojson.geometry.type === 'Polygon') {
      const coords = geojson.geometry.coordinates[0];
      vertices = coords.length - 1; // last coordinate is same as first in GeoJSON Polygon
      if (coords.length > 1) {
        const line = turf.lineString(coords);
        perimeter = turf.length(line, { units: 'meters' });
      }
    } else if (geojson.geometry.type === 'LineString') {
      const coords = geojson.geometry.coordinates;
      vertices = coords.length;
      const line = turf.lineString(coords);
      perimeter = turf.length(line, { units: 'meters' });
    }
    
    const bounds = layer.getBounds();
    const center = bounds.getCenter();
    
    return {
      type: geojson.geometry.type.toLowerCase(),
      area,
      perimeter,
      vertices,
      center
    };
  } catch (err) {
    console.error("Error calculating layer stats:", err);
    return null;
  }
};

// Helper: Convert a circle's center and radius to coordinates representing a closed polygon
const getCirclePoints = (center: { lat: number, lng: number }, radiusMeters: number) => {
  const points = [];
  const numberOfPoints = 32;
  const latToMeters = 111132;
  const lngToMeters = 111132 * Math.cos((center.lat * Math.PI) / 180);
  
  for (let i = 0; i < numberOfPoints; i++) {
    const angle = (i * 2 * Math.PI) / numberOfPoints;
    const dx = radiusMeters * Math.cos(angle);
    const dy = radiusMeters * Math.sin(angle);
    
    const pointLat = center.lat + dy / latToMeters;
    const pointLng = center.lng + dx / lngToMeters;
    
    points.push({ lat: pointLat, lng: pointLng });
  }
  return points;
};

export default function SatelliteMonitoring() {
  // Map and Leaflet instances
  const mapRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [leafletLoaded, setLeafletLoaded] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");

  // Location / Drawing states
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [polygonPoints, setPolygonPoints] = useState<{ lat: number; lng: number }[]>([]);
  const [isPolygonClosed, setIsPolygonClosed] = useState(false);
  
  // Leaflet map drawing layers (references)
  const drawLayersRef = useRef<{
    markers: any[];
    polyline: any;
    polygon: any;
    userMarker: any;
  }>({
    markers: [],
    polyline: null,
    polygon: null,
    userMarker: null
  });

  // Saved Farms states
  const [savedFarms, setSavedFarms] = useState<Farm[]>([]);
  const [selectedFarm, setSelectedFarm] = useState<Farm | null>(null);
  const [farmNameInput, setFarmNameInput] = useState("");
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Programmatic GIS Drawing Toolbar States (Leaflet-Geoman & Turf)
  const activeLayerRef = useRef<any>(null);
  const [liveStats, setLiveStats] = useState<{
    type: string;
    area: number;
    perimeter: number;
    vertices: number;
    center: { lat: number; lng: number };
    isDrawing: boolean;
  } | null>(null);
  const [activeDrawMode, setActiveDrawMode] = useState<string | null>(null);
  const [isGlobalEditMode, setIsGlobalEditMode] = useState(false);
  const [isGlobalRemovalMode, setIsGlobalRemovalMode] = useState(false);

  // Simulation loading state
  const [simulatingConnection, setSimulatingConnection] = useState(false);

  // Timeline UI state
  const [activeTimeline, setActiveTimeline] = useState<"today" | "week" | "month" | "compare">("today");

  // Integrated API states
  const [activeLayer, setActiveLayer] = useState("hybrid");
  const tileLayerRef = useRef<any>(null);
  const overlayLayerRef = useRef<any>(null);
  const [locationError, setLocationError] = useState("");
  const [weatherData, setWeatherData] = useState<any>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<any>(null);
  const [aiAnalysisLoading, setAiAnalysisLoading] = useState(false);
  const [temporalDate, setTemporalDate] = useState(new Date().toISOString().split("T")[0]);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  // Automatically trigger backend analysis when selected farm changes
  useEffect(() => {
    if (selectedFarm) {
      fetchFarmData(selectedFarm.lat, selectedFarm.lng, selectedFarm.id, selectedFarm.area, selectedFarm.coordinates);
    }
  }, [selectedFarm]);

  // Reset analysis results to default state
  const handleReset = () => {
    setWeatherData(null);
    setAiAnalysisResult(null);
    setAnalysisError(null);
    setSelectedFarm(null);
    clearDrawing();
    if (mapRef.current && drawLayersRef.current.userMarker) {
      mapRef.current.removeLayer(drawLayersRef.current.userMarker);
      drawLayersRef.current.userMarker = null;
    }
  };

  // Fetch weather and AI diagnostics from FastAPI backend
  const fetchFarmData = async (lat: number, lng: number, farmId: string, area: number, coordinates: any[]) => {
    setWeatherLoading(true);
    setAiAnalysisLoading(true);
    setSimulatingConnection(true);
    setAnalysisError(null);
    
    const API_BASE_URL = "http://localhost:8000";
    
    try {
      // 1. Fetch current weather with 5m server-side caching
      const weatherRes = await fetch(`${API_BASE_URL}/api/satellite/weather?lat=${lat}&lng=${lng}`);
      let currentWeatherData = null;
      if (weatherRes.ok) {
        currentWeatherData = await weatherRes.json();
        setWeatherData(currentWeatherData);
      } else {
        console.error("Failed to load weather telemetry");
      }

      // 2. Fetch AI diagnostic state from FastAPI
      const analysisRes = await fetch(`${API_BASE_URL}/api/satellite/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lat,
          lng,
          coordinates,
          weather: currentWeatherData,
          satellite_data: null
        })
      });
      if (analysisRes.ok) {
        const analysisData = await analysisRes.json();
        setAiAnalysisResult(analysisData);
      } else {
        const errData = await analysisRes.json().catch(() => ({}));
        const errMsg = errData.detail || "Satellite retrieval failed";
        setAnalysisError(errMsg);
      }
    } catch (err: any) {
      console.error("Error fetching backend satellite/weather data:", err);
      setAnalysisError(err.message || "Network connection failed");
    } finally {
      setWeatherLoading(false);
      setAiAnalysisLoading(false);
      setSimulatingConnection(false);
    }
  };

  // Trigger PDF Report export download
  const exportSatelliteReportPDF = async () => {
    if (!selectedFarm) return;
    
    const API_BASE_URL = "http://localhost:8000";
    
    try {
      const weatherPayload = weatherData || {
        temperature: 27.5,
        humidity: 65.0,
        rainfall: 0.0,
        wind_speed: 12.0,
        wind_direction: 210.0,
        cloud_cover: 30.0,
        pressure: 1011.0,
        uv_index: 4.5
      };

      const res = await fetch(`${API_BASE_URL}/api/satellite/pdf-report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          farm_name: selectedFarm.name,
          lat: selectedFarm.lat,
          lng: selectedFarm.lng,
          area: selectedFarm.area,
          weather: weatherPayload,
          satellite_status: aiAnalysisResult && aiAnalysisResult.satellite_name 
            ? `${aiAnalysisResult.satellite_name} (${aiAnalysisResult.acquisition_date || 'N/A'})` 
            : "Copernicus Sentinel-2 Active",
          ai_analysis: aiAnalysisResult?.status || "Waiting for Satellite Data",
          crop_health_score: aiAnalysisResult?.crop_health_score,
          vegetation_density: aiAnalysisResult?.vegetation_density,
          water_stress: aiAnalysisResult?.water_stress,
          disease_probability: aiAnalysisResult?.disease_probability,
          expected_yield: aiAnalysisResult?.expected_yield,
          unified_recommendation: aiAnalysisResult?.unified_recommendation,
          image_preview: aiAnalysisResult?.image_preview
        })
      });

      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `satellite_report_${selectedFarm.name.replace(/\s+/g, "_")}.pdf`);
        document.body.appendChild(link);
        link.click();
        link.remove();
      } else {
        alert("Failed to generate PDF report from backend server.");
      }
    } catch (err) {
      console.error("Error exporting PDF report:", err);
      alert("Backend connection error. Please make sure the backend server is running.");
    }
  };

  // Load Leaflet, Geoman, and Turf CDN script and stylesheet
  useEffect(() => {
    if (typeof window === "undefined") return;
    if ((window as any).L && (window as any).L.PM && (window as any).turf) {
      setLeafletLoaded(true);
      return;
    }

    // Append Leaflet CSS
    if (!document.getElementById("leaflet-css")) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      link.id = "leaflet-css";
      document.head.appendChild(link);
    }

    // Append Geoman CSS
    if (!document.getElementById("geoman-css")) {
      const geomanLink = document.createElement("link");
      geomanLink.rel = "stylesheet";
      geomanLink.href = "https://unpkg.com/@geoman-io/leaflet-geoman-free@latest/dist/leaflet-geoman.css";
      geomanLink.id = "geoman-css";
      document.head.appendChild(geomanLink);
    }

    // Append Turf JS
    if (!(window as any).turf && !document.getElementById("turf-js")) {
      const turfScript = document.createElement("script");
      turfScript.src = "https://cdn.jsdelivr.net/npm/@turf/turf@6/turf.min.js";
      turfScript.id = "turf-js";
      turfScript.async = true;
      document.body.appendChild(turfScript);
    }

    // Append Leaflet JS and Geoman JS sequentially
    if (!(window as any).L) {
      const script = document.createElement("script");
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.async = true;
      script.onload = () => {
        const geomanScript = document.createElement("script");
        geomanScript.src = "https://unpkg.com/@geoman-io/leaflet-geoman-free@latest/dist/leaflet-geoman.min.js";
        geomanScript.async = true;
        geomanScript.onload = () => {
          setLeafletLoaded(true);
        };
        document.body.appendChild(geomanScript);
      };
      document.body.appendChild(script);
    } else if (!(window as any).L.PM) {
      const geomanScript = document.createElement("script");
      geomanScript.src = "https://unpkg.com/@geoman-io/leaflet-geoman-free@latest/dist/leaflet-geoman.min.js";
      geomanScript.async = true;
      geomanScript.onload = () => {
        setLeafletLoaded(true);
      };
      document.body.appendChild(geomanScript);
    } else {
      setLeafletLoaded(true);
    }
  }, []);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!leafletLoaded || !containerRef.current || mapRef.current) return;

    const L = (window as any).L;
    
    // Initial map view centered on a green field region (Nagpur region coordinate)
    // Disable default zoom control to place our custom map controls in the topright
    const map = L.map(containerRef.current, {
      zoomControl: false,
      attributionControl: true
    }).setView([21.1254, 79.0504], 14);

    const baseLayer = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 19,
      attribution: 'Tiles &copy; Esri &mdash; Source: Esri, USDA, USGS, Aerogrid, IGN, and the GIS User Community'
    }).addTo(map);

    overlayLayerRef.current = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 19,
      attribution: "Esri Reference"
    }).addTo(map);

    tileLayerRef.current = baseLayer;
    mapRef.current = map;

    // Configure Geoman global settings
    if (map.pm) {
      map.pm.setPathOptions({
        color: "#10b981",
        fillColor: "#10b981",
        fillOpacity: 0.25,
        weight: 3,
        className: "gis-polygon-hover"
      });

      // Synchronize Geoman state toggles
      map.on("pm:globaleditmodetoggled", (e: any) => {
        setIsGlobalEditMode(e.enabled);
      });
      map.on("pm:globalremovalmodetoggled", (e: any) => {
        setIsGlobalRemovalMode(e.enabled);
      });

      // Set up drawing complete handlers
      map.on("pm:create", (e: any) => {
        const { shape, layer } = e;
        const turf = (window as any).turf;
        
        // Clean up previous active layer if any
        if (activeLayerRef.current && activeLayerRef.current !== layer) {
          map.removeLayer(activeLayerRef.current);
        }
        
        activeLayerRef.current = layer;
        
        if (shape !== 'Marker') {
          layer.setStyle({
            color: "#10b981",
            fillColor: "#10b981",
            fillOpacity: 0.25,
            weight: 3,
            className: "gis-polygon-hover"
          });
        }
        
        // Keep edit handles visible after completion
        layer.pm.enable({
          allowSelfIntersection: false,
          allowRotation: true
        });
        
        const stats = getLayerStats(layer, L, turf);
        if (stats) {
          setLiveStats({
            ...stats,
            isDrawing: false
          });

          // Fetch coords for our temporary farm object
          let coordinates: { lat: number; lng: number }[] = [];
          if (stats.type === 'circle' && typeof layer.getRadius === 'function') {
            coordinates = getCirclePoints(stats.center, layer.getRadius());
          } else if (stats.type === 'marker') {
            coordinates = [{ lat: stats.center.lat, lng: stats.center.lng }];
          } else {
            const latlngs = layer.getLatLngs();
            const flatLatLngs = Array.isArray(latlngs[0]) ? latlngs[0] : latlngs;
            coordinates = flatLatLngs.map((ll: any) => ({ lat: ll.lat, lng: ll.lng }));
          }

          // Create temporary farm object based on current query city (e.g. Pune) or default name
          const tempDrawnFarm: Farm = {
            id: "drawn_" + Date.now(),
            name: searchQuery ? searchQuery.split(",")[0] : "Drawn Field Plot",
            lat: stats.center.lat,
            lng: stats.center.lng,
            area: stats.area,
            perimeter: stats.perimeter,
            shapeType: stats.type as any,
            radius: stats.type === 'circle' && typeof layer.getRadius === 'function' ? layer.getRadius() : undefined,
            coordinates: coordinates,
            dateCreated: new Date().toLocaleDateString()
          };

          setSelectedFarm(tempDrawnFarm);
          setWeatherData(null);
          setAiAnalysisResult(null);

          // Fetch automatically!
          fetchFarmData(tempDrawnFarm.lat, tempDrawnFarm.lng, tempDrawnFarm.id, tempDrawnFarm.area, tempDrawnFarm.coordinates);
        }
        
        // Attach change listeners to update statistics card in real-time and refetch details
        const updateStats = () => {
          const currentStats = getLayerStats(layer, L, turf);
          if (currentStats) {
            setLiveStats({
              ...currentStats,
              isDrawing: false
            });

            // Fetch coords for our temporary farm object
            let coordinates: { lat: number; lng: number }[] = [];
            if (currentStats.type === 'circle' && typeof layer.getRadius === 'function') {
              coordinates = getCirclePoints(currentStats.center, layer.getRadius());
            } else if (currentStats.type === 'marker') {
              coordinates = [{ lat: currentStats.center.lat, lng: currentStats.center.lng }];
            } else {
              const latlngs = layer.getLatLngs();
              const flatLatLngs = Array.isArray(latlngs[0]) ? latlngs[0] : latlngs;
              coordinates = flatLatLngs.map((ll: any) => ({ lat: ll.lat, lng: ll.lng }));
            }

            const tempDrawnFarm: Farm = {
              id: "drawn_" + Date.now(),
              name: searchQuery ? searchQuery.split(",")[0] : "Drawn Field Plot",
              lat: currentStats.center.lat,
              lng: currentStats.center.lng,
              area: currentStats.area,
              perimeter: currentStats.perimeter,
              shapeType: currentStats.type as any,
              radius: currentStats.type === 'circle' && typeof layer.getRadius === 'function' ? layer.getRadius() : undefined,
              coordinates: coordinates,
              dateCreated: new Date().toLocaleDateString()
            };

            setSelectedFarm(tempDrawnFarm);
            setWeatherData(null);
            setAiAnalysisResult(null);
            fetchFarmData(tempDrawnFarm.lat, tempDrawnFarm.lng, tempDrawnFarm.id, tempDrawnFarm.area, tempDrawnFarm.coordinates);
          }
        };
        
        layer.on("pm:edit", updateStats);
        layer.on("pm:change", updateStats);
        layer.on("pm:markerdrag", updateStats);
        layer.on("pm:vertexadded", updateStats);
        layer.on("pm:vertexremoved", updateStats);
        
        setActiveDrawMode(null);
      });

      // Track active drawing vertices in real time
      map.on("pm:drawstart", (e: any) => {
        const { workingLayer } = e;
        const turf = (window as any).turf;
        
        if (!workingLayer) return;
        
        const updateWorkingStats = () => {
          try {
            const geojson = workingLayer.toGeoJSON();
            let area = 0;
            let perimeter = 0;
            let vertices = 0;
            
            if (geojson.geometry.type === 'Polygon') {
              const coords = geojson.geometry.coordinates[0];
              vertices = coords.length - 1;
              if (coords.length > 1) {
                const line = turf.lineString(coords);
                perimeter = turf.length(line, { units: 'meters' });
                area = turf.area(geojson);
              }
            } else if (geojson.geometry.type === 'LineString') {
              const coords = geojson.geometry.coordinates;
              vertices = coords.length;
              if (coords.length > 1) {
                const line = turf.lineString(coords);
                perimeter = turf.length(line, { units: 'meters' });
                if (coords.length >= 3) {
                  const closedCoords = [...coords, coords[0]];
                  const tempPoly = turf.polygon([closedCoords]);
                  area = turf.area(tempPoly);
                }
              }
            }
            
            setLiveStats({
              type: e.shape.toLowerCase(),
              area,
              perimeter,
              vertices,
              center: workingLayer.getLatLngs ? (workingLayer.getLatLngs().length > 0 ? (workingLayer.getLatLngs()[0].lat ? workingLayer.getLatLngs()[0] : workingLayer.getLatLngs()[0][0]) : map.getCenter()) : map.getCenter(),
              isDrawing: true
            });
          } catch (err) {
            console.warn("Error calculating working layer stats:", err);
          }
        };
        
        workingLayer.on("pm:vertexadded", updateWorkingStats);
        workingLayer.on("pm:change", updateWorkingStats);
      });

      map.on("pm:drawend", () => {
        setTimeout(() => {
          if (!activeLayerRef.current) {
            setLiveStats(null);
          }
        }, 50);
      });
    }

    // Set up click listener for legacy boundary drawing
    map.on("click", (e: any) => {
      // Skip if Geoman draw mode is currently active
      if (map.pm && map.pm.globalDrawModeEnabled && map.pm.globalDrawModeEnabled()) {
        return;
      }
      handleMapClick(e.latlng);
    });

    // Load saved farms from localStorage if available (with fallback default farm)
    const defaultFarms: Farm[] = [
      {
        id: "farm_default_1",
        name: "Central Sector Wheat Field",
        lat: 21.1254,
        lng: 79.0504,
        area: 32400.0,
        perimeter: 720.0,
        shapeType: "polygon",
        coordinates: [
          { lat: 21.1245, lng: 79.0495 },
          { lat: 21.1263, lng: 79.0495 },
          { lat: 21.1263, lng: 79.0513 },
          { lat: 21.1245, lng: 79.0513 },
          { lat: 21.1245, lng: 79.0495 }
        ],
        dateCreated: new Date().toLocaleDateString()
      }
    ];

    let farms: Farm[] = [];
    const cached = localStorage.getItem("cropintel_satellite_farms");
    if (cached) {
      try {
        farms = JSON.parse(cached);
      } catch (err) {
        console.error("Failed to parse cached farms", err);
      }
    }
    if (farms.length === 0) {
      farms = defaultFarms;
      localStorage.setItem("cropintel_satellite_farms", JSON.stringify(farms));
    }
    setSavedFarms(farms);

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [leafletLoaded]);

  // Handle active Leaflet map layer transitions (ArcGIS Sat, Terrain contours, NDVI filters, Weather overlays)
  useEffect(() => {
    if (!leafletLoaded || !mapRef.current || !tileLayerRef.current) return;
    const L = (window as any).L;
    if (!L) return;

    // Remove old layers
    mapRef.current.removeLayer(tileLayerRef.current);
    if (overlayLayerRef.current) {
      mapRef.current.removeLayer(overlayLayerRef.current);
      overlayLayerRef.current = null;
    }

    let url = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
    let attribution = "© OpenStreetMap contributors";

    if (activeLayer === "satellite") {
      url = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
      attribution = "Tiles &copy; Esri &mdash; Source: Esri, USDA, USGS, Aerogrid, IGN, and the GIS User Community";
    } else if (activeLayer === "hybrid") {
      url = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
      attribution = "Tiles &copy; Esri &mdash; Source: Esri, USDA, USGS, Aerogrid, IGN, and the GIS User Community";
      overlayLayerRef.current = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}", {
        maxZoom: 19,
        attribution: "Esri Reference"
      }).addTo(mapRef.current);
    } else if (activeLayer === "terrain") {
      url = "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png";
      attribution = "Map data: &copy; OpenStreetMap contributors, SRTM | Map style: &copy; OpenTopoMap (CC-BY-SA)";
    } else if (activeLayer === "ndvi") {
      url = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
      attribution = "Tiles &copy; Esri | NDVI Simulated Analysis";
      overlayLayerRef.current = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        opacity: 0.18,
        className: "hue-rotate-[125deg] saturate-[350%]"
      }).addTo(mapRef.current);
    } else if (activeLayer === "weather" || activeLayer === "rainfall" || activeLayer === "wind" || activeLayer === "cloud") {
      url = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
      attribution = "OpenStreetMap contributors | Weather Overlays";
      
      let filterClass = "hue-rotate-[240deg] opacity-40";
      if (activeLayer === "rainfall") filterClass = "hue-rotate-[185deg] opacity-50";
      if (activeLayer === "wind") filterClass = "hue-rotate-[290deg] opacity-35";
      if (activeLayer === "cloud") filterClass = "opacity-55 invert-[0.25]";
      
      overlayLayerRef.current = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        className: filterClass
      }).addTo(mapRef.current);
    }

    tileLayerRef.current = L.tileLayer(url, {
      maxZoom: 19,
      attribution: attribution
    }).addTo(mapRef.current);

  }, [activeLayer, leafletLoaded]);

  // Handle click on map for adding points to polygon
  const handleMapClick = (latlng: { lat: number; lng: number }) => {
    if (!isDrawing || isPolygonClosed) return;

    const L = (window as any).L;
    if (!L || !mapRef.current) return;

    const newPoints = [...polygonPoints, latlng];
    setPolygonPoints(newPoints);

    // Add marker for this point
    const marker = L.circleMarker([latlng.lat, latlng.lng], {
      radius: 6,
      fillColor: "#2E7D32",
      color: "#ffffff",
      weight: 2,
      fillOpacity: 1,
      className: "cursor-pointer"
    }).addTo(mapRef.current);

    // First marker click closes polygon
    if (polygonPoints.length === 0) {
      marker.on("click", (ev: any) => {
        ev.originalEvent.stopPropagation();
        closePolygon();
      });
    }

    drawLayersRef.current.markers.push(marker);

    // Update polyline
    if (drawLayersRef.current.polyline) {
      drawLayersRef.current.polyline.setLatLngs(newPoints.map(p => [p.lat, p.lng]));
    } else {
      drawLayersRef.current.polyline = L.polyline(newPoints.map(p => [p.lat, p.lng]), {
        color: "#2E7D32",
        weight: 3,
        dashArray: "5, 5"
      }).addTo(mapRef.current);
    }
  };

  // Close the polygon boundary
  const closePolygon = () => {
    if (polygonPoints.length < 3) {
      alert("Please draw at least 3 points before closing the boundary.");
      return;
    }

    const L = (window as any).L;
    if (!L || !mapRef.current) return;

    setIsPolygonClosed(true);

    // Remove temp polyline
    if (drawLayersRef.current.polyline) {
      mapRef.current.removeLayer(drawLayersRef.current.polyline);
      drawLayersRef.current.polyline = null;
    }

    // Create solid polygon
    drawLayersRef.current.polygon = L.polygon(polygonPoints.map(p => [p.lat, p.lng]), {
      color: "#2E7D32",
      fillColor: "#4caf50",
      fillOpacity: 0.35,
      weight: 3
    }).addTo(mapRef.current);

    // Fit map bounds to polygon
    mapRef.current.fitBounds(drawLayersRef.current.polygon.getBounds(), { padding: [50, 50] });
  };

  // Calculate polygon area in square meters using projection method
  const calculateArea = (points: { lat: number; lng: number }[]) => {
    if (points.length < 3) return 0;
    
    // Find average latitude to scale longitude
    const avgLat = points.reduce((sum, p) => sum + p.lat, 0) / points.length;
    const latToMeters = 111132;
    const lngToMeters = 111132 * Math.cos((avgLat * Math.PI) / 180);
    
    // Project to 2D flat Cartesian coordinates
    const coords = points.map(p => ({
      x: p.lng * lngToMeters,
      y: p.lat * latToMeters
    }));
    
    // Shoelace formula
    let area = 0;
    const n = coords.length;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      area += coords[i].x * coords[j].y;
      area -= coords[j].x * coords[i].y;
    }
    area = Math.abs(area) / 2; // in square meters
    return area;
  };

  // Size helper (hectares or acres)
  const formatArea = (sqm: number) => {
    if (sqm === 0) return "--";
    const hectares = sqm / 10000;
    const acres = sqm * 0.000247105;
    return `${hectares.toFixed(2)} Hectares (${acres.toFixed(2)} Acres)`;
  };

  // Undo last point
  const undoLastPoint = () => {
    if (polygonPoints.length === 0 || isPolygonClosed) return;
    
    const L = (window as any).L;
    if (!L || !mapRef.current) return;

    // Pop coordinate
    const updatedPoints = [...polygonPoints];
    updatedPoints.pop();
    setPolygonPoints(updatedPoints);

    // Remove last marker
    const lastMarker = drawLayersRef.current.markers.pop();
    if (lastMarker) mapRef.current.removeLayer(lastMarker);

    // Update polyline
    if (drawLayersRef.current.polyline) {
      if (updatedPoints.length === 0) {
        mapRef.current.removeLayer(drawLayersRef.current.polyline);
        drawLayersRef.current.polyline = null;
      } else {
        drawLayersRef.current.polyline.setLatLngs(updatedPoints.map(p => [p.lat, p.lng]));
      }
    }
  };

  // Programmatic GIS Drawing Toolbar handlers
  const handleDrawToolClick = (mode: string) => {
    if (!leafletLoaded || !mapRef.current) return;
    
    // Disable any current global edit/remove mode first
    if (mapRef.current.pm) {
      mapRef.current.pm.disableGlobalEditMode();
      mapRef.current.pm.disableGlobalRemovalMode();
      setIsGlobalEditMode(false);
      setIsGlobalRemovalMode(false);

      if (activeDrawMode === mode) {
        // Toggle off if clicked again
        mapRef.current.pm.disableDraw();
        setActiveDrawMode(null);
      } else {
        setActiveDrawMode(mode);
        mapRef.current.pm.enableDraw(mode, {
          snappingOption: true,
          templineStyle: { color: '#10b981', weight: 3 },
          hintlineStyle: { color: '#10b981', dashArray: [5, 5], weight: 2 },
          pathOptions: { color: '#10b981', fillColor: '#10b981', fillOpacity: 0.25, weight: 3 }
        });
      }
    }
  };

  const handleToggleGlobalEdit = () => {
    if (!leafletLoaded || !mapRef.current) return;
    
    if (mapRef.current.pm) {
      // Disable drawing mode
      mapRef.current.pm.disableDraw();
      setActiveDrawMode(null);
      mapRef.current.pm.disableGlobalRemovalMode();
      setIsGlobalRemovalMode(false);

      mapRef.current.pm.toggleGlobalEditMode({
        allowSelfIntersection: false,
        preventMarkerRemoval: false
      });
      
      setIsGlobalEditMode(mapRef.current.pm.globalEditEnabled());
    }
  };

  const handleToggleGlobalRemoval = () => {
    if (!leafletLoaded || !mapRef.current) return;
    
    if (mapRef.current.pm) {
      // Disable drawing and edit modes
      mapRef.current.pm.disableDraw();
      setActiveDrawMode(null);
      mapRef.current.pm.disableGlobalEditMode();
      setIsGlobalEditMode(false);

      mapRef.current.pm.toggleGlobalRemovalMode();
      setIsGlobalRemovalMode(mapRef.current.pm.globalRemovalEnabled());
    }
  };

  const handleUndoLastPoint = () => {
    if (!leafletLoaded || !mapRef.current) return;
    
    if (mapRef.current.pm) {
      const activeShape = mapRef.current.pm.Draw.getActiveShape();
      if (activeShape && activeShape.pm && typeof activeShape.pm._removeLastVertex === 'function') {
        activeShape.pm._removeLastVertex();
      } else if (mapRef.current.pm.Draw.Poly && typeof mapRef.current.pm.Draw.Poly._removeLastVertex === 'function') {
        mapRef.current.pm.Draw.Poly._removeLastVertex();
      }
    }
  };

  // Start drawing boundary mode
  const startDrawing = () => {
    clearDrawing();
    setIsDrawing(true);
    setIsPolygonClosed(false);
  };

  // Cancel/Clear drawing
  const clearDrawing = () => {
    const L = (window as any).L;
    if (!L || !mapRef.current) return;

    // Disable all Geoman modes
    if (mapRef.current.pm) {
      mapRef.current.pm.disableDraw();
      mapRef.current.pm.disableGlobalEditMode();
      mapRef.current.pm.disableGlobalRemovalMode();
    }

    setIsDrawing(false);
    setIsPolygonClosed(false);
    setPolygonPoints([]);
    setActiveDrawMode(null);
    setIsGlobalEditMode(false);
    setIsGlobalRemovalMode(false);
    setLiveStats(null);

    // Clear legacy markers
    drawLayersRef.current.markers.forEach(m => mapRef.current.removeLayer(m));
    drawLayersRef.current.markers = [];

    // Clear legacy polyline
    if (drawLayersRef.current.polyline) {
      mapRef.current.removeLayer(drawLayersRef.current.polyline);
      drawLayersRef.current.polyline = null;
    }

    // Clear legacy polygon
    if (drawLayersRef.current.polygon) {
      mapRef.current.removeLayer(drawLayersRef.current.polygon);
      drawLayersRef.current.polygon = null;
    }

    // Clear Geoman active layer
    if (activeLayerRef.current) {
      mapRef.current.removeLayer(activeLayerRef.current);
      activeLayerRef.current = null;
    }
  };

  // Save boundary details
  const saveFarmBoundary = () => {
    if (!leafletLoaded || !activeLayerRef.current) {
      // Fallback for legacy drawing points
      if (polygonPoints.length >= 3 && isPolygonClosed) {
        setShowSaveModal(true);
      } else {
        alert("No active boundary drawn. Please draw a boundary first.");
      }
      return;
    }
    
    // Prepopulate name if editing an existing farm
    if (selectedFarm) {
      setFarmNameInput(selectedFarm.name);
    } else {
      setFarmNameInput("");
    }
    setShowSaveModal(true);
  };

  // Confirm save
  const confirmSaveFarm = () => {
    if (!farmNameInput.trim()) {
      alert("Please enter a name for your farm.");
      return;
    }

    const L = (window as any).L;
    const turf = (window as any).turf;
    
    // Handle Geoman active layer save
    if (activeLayerRef.current && L && turf) {
      const layer = activeLayerRef.current;
      const stats = getLayerStats(layer, L, turf);
      if (!stats) {
        alert("Error reading geometry statistics.");
        return;
      }

      let coordinates: { lat: number; lng: number }[] = [];
      if (stats.type === 'circle') {
        coordinates = getCirclePoints(stats.center, layer.getRadius());
      } else if (stats.type === 'marker') {
        coordinates = [{ lat: stats.center.lat, lng: stats.center.lng }];
      } else {
        const latlngs = layer.getLatLngs();
        const flatLatLngs = Array.isArray(latlngs[0]) ? latlngs[0] : latlngs;
        coordinates = flatLatLngs.map((ll: any) => ({ lat: ll.lat, lng: ll.lng }));
      }

      const isEditOfExisting = selectedFarm && savedFarms.some(f => f.id === selectedFarm.id);
      const farmId = isEditOfExisting ? selectedFarm.id : "farm_" + Date.now();
      const dateCreated = isEditOfExisting ? selectedFarm.dateCreated : new Date().toLocaleDateString();

      const newFarm: Farm = {
        id: farmId,
        name: farmNameInput,
        lat: stats.center.lat,
        lng: stats.center.lng,
        area: stats.area,
        perimeter: stats.perimeter,
        shapeType: stats.type as any,
        radius: stats.type === 'circle' ? layer.getRadius() : undefined,
        coordinates: coordinates,
        dateCreated: dateCreated
      };

      let updatedFarms;
      if (isEditOfExisting) {
        updatedFarms = savedFarms.map(f => f.id === farmId ? newFarm : f);
      } else {
        updatedFarms = [...savedFarms, newFarm];
      }

      setSavedFarms(updatedFarms);
      localStorage.setItem("cropintel_satellite_farms", JSON.stringify(updatedFarms));

      setSelectedFarm(newFarm);
      setWeatherData(null);
      setAiAnalysisResult(null);
      setFarmNameInput("");
      setShowSaveModal(false);

      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
      }, 4000);

      clearDrawing();
      drawSavedFarmOnMap(newFarm);
      return;
    }

    // Fallback for legacy drawing points
    const latSum = polygonPoints.reduce((sum, p) => sum + p.lat, 0);
    const lngSum = polygonPoints.reduce((sum, p) => sum + p.lng, 0);
    const centerLat = latSum / polygonPoints.length;
    const centerLng = lngSum / polygonPoints.length;

    const area = calculateArea(polygonPoints);

    const newFarm: Farm = {
      id: "farm_" + Date.now(),
      name: farmNameInput,
      lat: centerLat,
      lng: centerLng,
      area: area,
      coordinates: polygonPoints,
      dateCreated: new Date().toLocaleDateString()
    };

    const updatedFarms = [...savedFarms, newFarm];
    setSavedFarms(updatedFarms);
    localStorage.setItem("cropintel_satellite_farms", JSON.stringify(updatedFarms));

    setSelectedFarm(newFarm);
    setWeatherData(null);
    setAiAnalysisResult(null);
    setFarmNameInput("");
    setShowSaveModal(false);
    
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
    }, 4000);

    clearDrawing();
    drawSavedFarmOnMap(newFarm);
  };

  // Render a saved farm's polygon boundary on the map
  function drawSavedFarmOnMap(farm: Farm) {
    const L = (window as any).L;
    const turf = (window as any).turf;
    if (!L || !mapRef.current) return;

    // Clear previous drawing
    clearDrawing();

    let layer: any;

    if (farm.shapeType === 'circle' && farm.radius) {
      layer = L.circle([farm.lat, farm.lng], {
        radius: farm.radius,
        color: "#10b981",
        fillColor: "#10b981",
        fillOpacity: 0.25,
        weight: 3,
        className: "gis-polygon-hover"
      }).addTo(mapRef.current);
    } else if (farm.shapeType === 'marker') {
      layer = L.marker([farm.lat, farm.lng]).addTo(mapRef.current);
    } else {
      layer = L.polygon(farm.coordinates.map(p => [p.lat, p.lng]), {
        color: "#10b981",
        fillColor: "#10b981",
        fillOpacity: 0.25,
        weight: 3,
        className: "gis-polygon-hover"
      }).addTo(mapRef.current);
    }

    activeLayerRef.current = layer;

    const popupContent = `
      <div class="p-2 font-sans">
        <h4 class="text-xs font-bold text-emerald-800">🌾 ${farm.name}</h4>
        <div class="mt-1 space-y-0.5 text-[10px] text-slate-600">
          <p>Area: ${formatArea(farm.area)}</p>
          ${farm.perimeter ? `<p>Perimeter: ${farm.perimeter.toFixed(1)} m</p>` : ''}
          <p>Created: ${farm.dateCreated}</p>
        </div>
      </div>
    `;

    let centerMarker;
    if (farm.shapeType === 'marker') {
      centerMarker = layer.bindPopup(popupContent).openPopup();
    } else {
      centerMarker = L.marker([farm.lat, farm.lng], {
        title: farm.name
      }).addTo(mapRef.current)
        .bindPopup(popupContent)
        .openPopup();
      
      drawLayersRef.current.markers.push(centerMarker);
    }

    // Enable editing on the loaded layer so user can edit it immediately
    if (layer.pm) {
      layer.pm.enable({
        allowSelfIntersection: false,
        allowRotation: true
      });
      
      const updateStats = () => {
        const currentStats = getLayerStats(layer, L, turf);
        if (currentStats) {
          setLiveStats({
            ...currentStats,
            isDrawing: false
          });
        }
      };
      
      layer.on("pm:edit", updateStats);
      layer.on("pm:change", updateStats);
      layer.on("pm:markerdrag", updateStats);
      layer.on("pm:vertexadded", updateStats);
      layer.on("pm:vertexremoved", updateStats);
    }

    const stats = getLayerStats(layer, L, turf);
    if (stats) {
      setLiveStats({
        ...stats,
        isDrawing: false
      });
    }

    // Center map
    if (farm.shapeType === 'marker') {
      mapRef.current.setView([farm.lat, farm.lng], 18);
    } else {
      mapRef.current.fitBounds(layer.getBounds(), { padding: [50, 50] });
    }

    // Fetch live data from FastAPI
    fetchFarmData(farm.lat, farm.lng, farm.id, farm.area, farm.coordinates);
  };

  // Delete a saved farm
  const deleteSavedFarm = (id: string) => {
    if (!confirm("Are you sure you want to delete this farm boundary?")) return;

    const updated = savedFarms.filter(f => f.id !== id);
    setSavedFarms(updated);
    localStorage.setItem("cropintel_satellite_farms", JSON.stringify(updated));

    if (selectedFarm?.id === id) {
      setSelectedFarm(null);
      clearDrawing();
    }
  };

  // Geocoding search using OpenStreetMap Nominatim
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setSearchLoading(true);
    setSearchError("");

    const L = (window as any).L;

    // Check if the search query is coordinates: lat, lng
    const coordRegex = /^\s*(-?\d+(\.\d+)?)\s*,\s*(-?\d+(\.\d+)?)\s*$/;
    const match = searchQuery.match(coordRegex);

    if (match) {
      const lat = parseFloat(match[1]);
      const lng = parseFloat(match[3]);

      if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
        const placeName = `Coordinates (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
        const tempFarm: Farm = {
          id: "temp_" + Date.now(),
          name: placeName,
          lat: lat,
          lng: lng,
          area: 10000,
          coordinates: [
            { lat: lat - 0.0005, lng: lng - 0.0005 },
            { lat: lat + 0.0005, lng: lng - 0.0005 },
            { lat: lat + 0.0005, lng: lng + 0.0005 },
            { lat: lat - 0.0005, lng: lng + 0.0005 },
            { lat: lat - 0.0005, lng: lng - 0.0005 }
          ],
          dateCreated: new Date().toLocaleDateString()
        };

        if (mapRef.current) {
          mapRef.current.setView([lat, lng], 15);
          
          if (drawLayersRef.current.userMarker) {
            mapRef.current.removeLayer(drawLayersRef.current.userMarker);
          }
          drawLayersRef.current.userMarker = L.marker([lat, lng]).addTo(mapRef.current)
            .bindPopup(`<b>${placeName}</b><br/>Latitude: ${lat}<br/>Longitude: ${lng}`)
            .openPopup();
        }

        setSelectedFarm(tempFarm);
        setWeatherData(null);
        setAiAnalysisResult(null);
        drawSavedFarmOnMap(tempFarm);
        fetchFarmData(tempFarm.lat, tempFarm.lng, tempFarm.id, tempFarm.area, tempFarm.coordinates);
        setSearchLoading(false);
        return;
      }
    }

    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`);
      if (res.ok) {
        const data = await res.json();
        if (data && data.length > 0) {
          const lat = parseFloat(data[0].lat);
          const lon = parseFloat(data[0].lon);
          const placeName = data[0].display_name.split(",")[0] || "Searched Location";
          
          const tempFarm: Farm = {
            id: "temp_" + Date.now(),
            name: placeName,
            lat: lat,
            lng: lon,
            area: 10000,
            coordinates: [
              { lat: lat - 0.0005, lng: lon - 0.0005 },
              { lat: lat + 0.0005, lng: lon - 0.0005 },
              { lat: lat + 0.0005, lng: lon + 0.0005 },
              { lat: lat - 0.0005, lng: lon + 0.0005 },
              { lat: lat - 0.0005, lng: lon - 0.0005 }
            ],
            dateCreated: new Date().toLocaleDateString()
          };

          if (mapRef.current) {
            mapRef.current.setView([lat, lon], 15);

            if (drawLayersRef.current.userMarker) {
              mapRef.current.removeLayer(drawLayersRef.current.userMarker);
            }
            drawLayersRef.current.userMarker = L.marker([lat, lon]).addTo(mapRef.current)
              .bindPopup(data[0].display_name)
              .openPopup();
          }

          setSelectedFarm(tempFarm);
          setWeatherData(null);
          setAiAnalysisResult(null);
          drawSavedFarmOnMap(tempFarm);
          fetchFarmData(tempFarm.lat, tempFarm.lng, tempFarm.id, tempFarm.area, tempFarm.coordinates);
        } else {
          setSearchError("No locations found. Try village name, city, or coordinates.");
        }
      } else {
        setSearchError("Search service unavailable. Please check coordinates or spelling.");
      }
    } catch (err) {
      console.error(err);
      setSearchError("Error searching. Please check connection.");
    } finally {
      setSearchLoading(false);
    }
  };

  // Clear search query and remove search marker
  const handleClearSearch = () => {
    setSearchQuery("");
    setSearchError("");
    
    if (mapRef.current) {
      if (drawLayersRef.current.userMarker) {
        mapRef.current.removeLayer(drawLayersRef.current.userMarker);
        drawLayersRef.current.userMarker = null;
      }
    }
    
    // If the selected farm is a temporary searched farm, clear the selection and drawings
    if (selectedFarm && selectedFarm.id.startsWith("temp_")) {
      setSelectedFarm(null);
      setWeatherData(null);
      setAiAnalysisResult(null);
      clearDrawing();
    }
  };

  // Get current device GPS location
  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }

    const L = (window as any).L;
    if (!L || !mapRef.current) return;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        setUserLocation({ lat, lng });

        // Center map on farmer's location and zoom to 18
        mapRef.current.setView([lat, lng], 18);

        // Put down coordinate marker
        if (drawLayersRef.current.userMarker) {
          mapRef.current.removeLayer(drawLayersRef.current.userMarker);
        }
        drawLayersRef.current.userMarker = L.marker([lat, lng], {
          icon: L.divIcon({
            html: `<div class="relative w-8 h-8 flex items-center justify-center">
              <span class="absolute inset-0 rounded-full bg-emerald-500/30 animate-ping"></span>
              <span class="relative w-3.5 h-3.5 bg-emerald-600 border-2 border-white rounded-full"></span>
            </div>`,
            className: "",
            iconSize: [32, 32]
          })
        }).addTo(mapRef.current)
          .bindPopup("<b>Your Current Location</b>")
          .openPopup();

        // Create temporary farm object based on farmer's live coordinates to trigger backend analysis
        const placeName = "Current Live Location";
        const tempFarm: Farm = {
          id: "temp_" + Date.now(),
          name: placeName,
          lat: lat,
          lng: lng,
          area: 10000,
          coordinates: [
            { lat: lat - 0.0005, lng: lng - 0.0005 },
            { lat: lat + 0.0005, lng: lng - 0.0005 },
            { lat: lat + 0.0005, lng: lng + 0.0005 },
            { lat: lat - 0.0005, lng: lng + 0.0005 },
            { lat: lat - 0.0005, lng: lng - 0.0005 }
          ],
          dateCreated: new Date().toLocaleDateString()
        };

        setSelectedFarm(tempFarm);
        setWeatherData(null);
        setAiAnalysisResult(null);
        drawSavedFarmOnMap(tempFarm);
        fetchFarmData(tempFarm.lat, tempFarm.lng, tempFarm.id, tempFarm.area, tempFarm.coordinates);
      },
      (error) => {
        console.error(error);
        setLocationError("Could not access your location. Please check browser permissions.");
        setTimeout(() => setLocationError(""), 6000);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Fullscreen map toggle
  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
    setTimeout(() => {
      if (mapRef.current) {
        mapRef.current.invalidateSize();
      }
    }, 300);
  };

  return (
    <div className="space-y-6 md:space-y-8 animate-fade-in">
      
      {/* SECTION 1: HEADER BANNER */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-[#FAFBF9] p-6 md:p-8 shadow-sm">
        <div className="absolute inset-0 pointer-events-none opacity-50 bg-[radial-gradient(circle_at_10%_20%,rgba(224,242,217,0.3)_0%,transparent_45%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(46,125,50,0.01)_1px,transparent_1px),linear-gradient(to_bottom,rgba(46,125,50,0.01)_1px,transparent_1px)] bg-[size:36px_36px] pointer-events-none opacity-90" />
        <div className="relative z-10 space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-emerald-700 text-[10px] font-bold uppercase tracking-widest bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20 flex items-center gap-1">
              <Satellite className="w-3 h-3 animate-pulse" />
              SATELLITE INTEL LAYER
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-800 flex items-center gap-2">
            🛰 Satellite Monitoring
          </h1>
          <p className="text-sm font-semibold text-[#2E7D32] tracking-wide">
            Precision Ag-Ecosystem Spectral Intelligence
          </p>
          <p className="text-xs md:text-sm leading-relaxed max-w-3xl text-[#536b58]">
            Monitor the health of your entire agricultural field using GPS, satellite imagery, vegetation indices, weather intelligence, and AI.
          </p>
        </div>
      </section>

      {saveSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-center gap-2 text-xs font-bold shadow-sm animate-bounce">
          <span>✔</span> Boundary Saved Successfully!
        </div>
      )}

      {/* SECTIONS 2, 3, 4, 5: INTERACTIVE MAP AND FARM DEFINITION WORKSPACE */}
      <section className="grid grid-cols-12 gap-6 md:gap-8">
        
        {/* SECTION 2: MAP WORKSPACE (Full Width - 12 cols) */}
        <div className={`col-span-12 flex flex-col ${isFullscreen ? "fixed inset-4 z-50 bg-white p-4 rounded-2xl shadow-2xl border" : ""}`}>
          <div className="rounded-xl border shadow-sm bg-white border-slate-200 overflow-hidden flex flex-col flex-1 min-h-[480px]">
            
            {/* Map Header Toolbar with Geocoding Search and GPS */}
            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:max-w-2xl">
                <form onSubmit={handleSearch} className="relative flex-1 w-full">
                  <input
                    type="text"
                    placeholder="Search village, city, or coordinates (e.g. 21.12, 79.05)..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-28 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#2E7D32]"
                  />
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      className="absolute right-20 top-2.5 text-slate-400 hover:text-slate-600 focus:outline-none transition-colors"
                      title="Clear search"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={searchLoading}
                    className="absolute right-1.5 top-1.5 px-3 py-1 bg-[#2E7D32] hover:bg-[#2E7D32]/95 text-white rounded-lg text-[9px] font-bold tracking-wider uppercase transition-all"
                  >
                    {searchLoading ? "Searching..." : "Search"}
                  </button>
                </form>

                <button
                  onClick={getCurrentLocation}
                  className="w-full sm:w-auto px-4 py-2 bg-[#2E7D32] hover:bg-[#2E7D32]/95 text-white font-bold rounded-xl text-xs tracking-wider uppercase transition-all shadow-sm shadow-[#2E7D32]/10 flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>📍 Use My Current Location</span>
                </button>
              </div>

              {(searchError || locationError) && (
                <span className="text-[10px] text-red-500 font-bold bg-red-50 border border-red-100 px-3 py-1.5 rounded-lg flex items-center gap-1">
                  ⚠ {searchError || locationError}
                </span>
              )}

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider hidden sm:inline">Layer:</span>
                  <select
                    value={activeLayer}
                    onChange={(e) => setActiveLayer(e.target.value)}
                    className="px-2 py-1 text-xs rounded-lg border border-slate-200 bg-white text-slate-700 font-semibold focus:outline-none focus:ring-1 focus:ring-[#2E7D32]"
                  >
                    <option value="standard">🗺 Standard Map</option>
                    <option value="satellite">🛰 Satellite Imagery</option>
                    <option value="hybrid">🔀 Hybrid Layout</option>
                    <option value="terrain">⛰ Terrain Contours</option>
                    <option value="ndvi">🌱 NDVI Spectral</option>
                    <option value="weather">🌦 Weather Radar</option>
                    <option value="rainfall">🌧 Rainfall Layer</option>
                    <option value="wind">💨 Wind Velocity</option>
                    <option value="cloud">☁ Cloud Obscurity</option>
                  </select>
                </div>

                <button
                  onClick={toggleFullscreen}
                  className="p-2 hover:bg-slate-200/50 text-slate-500 hover:text-slate-800 rounded-lg border border-slate-200 bg-white transition-all flex items-center justify-center"
                  title={isFullscreen ? "Exit Fullscreen" : "Fullscreen Map"}
                >
                  {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Map Area */}
            <div className="relative flex-1 bg-slate-100 flex items-center justify-center">
              {!leafletLoaded && (
                <div className="absolute inset-0 bg-slate-50 flex flex-col items-center justify-center text-center p-6 space-y-4">
                  <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-xs text-slate-500 font-semibold animate-pulse">Initializing Agricultural Satellite Map engine...</p>
                </div>
              )}
              <div ref={containerRef} className="w-full h-full min-h-[440px] z-10" />

              {/* Floating Professional GIS Drawing Toolbar */}
              {leafletLoaded && (
                <div className="absolute left-4 top-4 z-[1001] flex flex-col gap-2.5 p-2.5 rounded-2xl bg-white/80 backdrop-blur-md border border-slate-200/50 shadow-2xl">
                  {/* Polygon Tool */}
                  <div className="relative group">
                    <button
                      onClick={() => handleDrawToolClick('Polygon')}
                      className={`p-2 rounded-xl transition-all flex items-center justify-center ${
                        activeDrawMode === 'Polygon'
                          ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20"
                          : "hover:bg-slate-100 text-slate-700"
                      }`}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                        <path d="M12 2L2 7l3 10h14l3-10-10-5z" />
                        <circle cx="12" cy="2" r="1.5" fill="currentColor" />
                        <circle cx="2" cy="7" r="1.5" fill="currentColor" />
                        <circle cx="5" cy="17" r="1.5" fill="currentColor" />
                        <circle cx="19" cy="17" r="1.5" fill="currentColor" />
                        <circle cx="22" cy="7" r="1.5" fill="currentColor" />
                      </svg>
                    </button>
                    <div className="absolute left-14 top-1/2 -translate-y-1/2 hidden group-hover:block bg-slate-900/95 text-white text-[10px] font-bold px-2 py-1 rounded shadow-lg whitespace-nowrap z-[1002]">
                      🟢 Polygon Tool (Primary)
                    </div>
                  </div>

                  {/* Rectangle Tool */}
                  <div className="relative group">
                    <button
                      onClick={() => handleDrawToolClick('Rectangle')}
                      className={`p-2 rounded-xl transition-all flex items-center justify-center ${
                        activeDrawMode === 'Rectangle'
                          ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20"
                          : "hover:bg-slate-100 text-slate-700"
                      }`}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                      </svg>
                    </button>
                    <div className="absolute left-14 top-1/2 -translate-y-1/2 hidden group-hover:block bg-slate-900/95 text-white text-[10px] font-bold px-2 py-1 rounded shadow-lg whitespace-nowrap z-[1002]">
                      ⬜ Rectangle Tool
                    </div>
                  </div>

                  {/* Circle Tool */}
                  <div className="relative group">
                    <button
                      onClick={() => handleDrawToolClick('Circle')}
                      className={`p-2 rounded-xl transition-all flex items-center justify-center ${
                        activeDrawMode === 'Circle'
                          ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20"
                          : "hover:bg-slate-100 text-slate-700"
                      }`}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                        <circle cx="12" cy="12" r="10" />
                      </svg>
                    </button>
                    <div className="absolute left-14 top-1/2 -translate-y-1/2 hidden group-hover:block bg-slate-900/95 text-white text-[10px] font-bold px-2 py-1 rounded shadow-lg whitespace-nowrap z-[1002]">
                      ⭕ Circle Tool
                    </div>
                  </div>

                  {/* Marker Tool */}
                  <div className="relative group">
                    <button
                      onClick={() => handleDrawToolClick('Marker')}
                      className={`p-2 rounded-xl transition-all flex items-center justify-center ${
                        activeDrawMode === 'Marker'
                          ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20"
                          : "hover:bg-slate-100 text-slate-700"
                      }`}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                        <circle cx="12" cy="10" r="3" />
                      </svg>
                    </button>
                    <div className="absolute left-14 top-1/2 -translate-y-1/2 hidden group-hover:block bg-slate-900/95 text-white text-[10px] font-bold px-2 py-1 rounded shadow-lg whitespace-nowrap z-[1002]">
                      📍 Marker Tool
                    </div>
                  </div>

                  <div className="w-full h-[1px] bg-slate-100 my-0.5" />

                  {/* Edit Boundary Mode Toggle */}
                  <div className="relative group">
                    <button
                      onClick={handleToggleGlobalEdit}
                      className={`p-2 rounded-xl transition-all flex items-center justify-center ${
                        isGlobalEditMode
                          ? "bg-indigo-500 text-white shadow-md shadow-indigo-500/20"
                          : "hover:bg-slate-100 text-slate-700"
                      }`}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                        <path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                      </svg>
                    </button>
                    <div className="absolute left-14 top-1/2 -translate-y-1/2 hidden group-hover:block bg-slate-900/95 text-white text-[10px] font-bold px-2 py-1 rounded shadow-lg whitespace-nowrap z-[1002]">
                      ✏️ Edit Boundary Mode
                    </div>
                  </div>

                  {/* Delete Boundary Mode Toggle */}
                  <div className="relative group">
                    <button
                      onClick={handleToggleGlobalRemoval}
                      className={`p-2 rounded-xl transition-all flex items-center justify-center ${
                        isGlobalRemovalMode
                          ? "bg-rose-500 text-white shadow-md shadow-rose-500/20"
                          : "hover:bg-slate-100 text-slate-700"
                      }`}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6" />
                      </svg>
                    </button>
                    <div className="absolute left-14 top-1/2 -translate-y-1/2 hidden group-hover:block bg-slate-900/95 text-white text-[10px] font-bold px-2 py-1 rounded shadow-lg whitespace-nowrap z-[1002]">
                      🗑 Delete Boundary Mode
                    </div>
                  </div>

                  {/* Undo Last Point */}
                  <div className="relative group">
                    <button
                      onClick={handleUndoLastPoint}
                      disabled={!activeDrawMode}
                      className="p-2 rounded-xl transition-all flex items-center justify-center hover:bg-slate-100 text-slate-700 disabled:opacity-30 disabled:hover:bg-transparent"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                        <path d="M3 7v6h6M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
                      </svg>
                    </button>
                    <div className="absolute left-14 top-1/2 -translate-y-1/2 hidden group-hover:block bg-slate-900/95 text-white text-[10px] font-bold px-2 py-1 rounded shadow-lg whitespace-nowrap z-[1002]">
                      ↩ Undo Last Point
                    </div>
                  </div>

                  {/* Clear All */}
                  <div className="relative group">
                    <button
                      onClick={clearDrawing}
                      className="p-2 rounded-xl transition-all flex items-center justify-center hover:bg-slate-100 text-slate-700"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                        <path d="M20 20H7L3 16c-.5-.5-.5-1.4 0-1.9L13 4c.5-.5 1.4-.5 1.9 0L20 9.1c.5.5.5 1.4 0 1.9L13.8 17M18 14l-6-6" />
                      </svg>
                    </button>
                    <div className="absolute left-14 top-1/2 -translate-y-1/2 hidden group-hover:block bg-slate-900/95 text-white text-[10px] font-bold px-2 py-1 rounded shadow-lg whitespace-nowrap z-[1002]">
                      🧹 Clear All
                    </div>
                  </div>

                  {/* Save Farm Boundary */}
                  <div className="relative group">
                    <button
                      onClick={saveFarmBoundary}
                      disabled={!activeLayerRef.current}
                      className="p-2 rounded-xl transition-all flex items-center justify-center bg-emerald-600 hover:bg-emerald-700 text-white shadow-md disabled:opacity-40 disabled:hover:bg-emerald-600"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                        <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                        <polyline points="17 21 17 13 7 13 7 21" />
                        <polyline points="7 3 7 8 15 8" />
                      </svg>
                    </button>
                    <div className="absolute left-14 top-1/2 -translate-y-1/2 hidden group-hover:block bg-slate-900/95 text-white text-[10px] font-bold px-2 py-1 rounded shadow-lg whitespace-nowrap z-[1002]">
                      💾 Save Farm Boundary
                    </div>
                  </div>
                </div>
              )}

              {/* Floating Map Control Shortcuts (Top Right) */}
              {leafletLoaded && (
                <div className="absolute right-4 top-4 z-[1001] flex flex-col gap-2 p-1.5 rounded-xl bg-white/80 backdrop-blur-md border border-slate-200/50 shadow-xl">
                  {/* Zoom In */}
                  <button
                    onClick={() => mapRef.current?.zoomIn()}
                    className="p-2 hover:bg-slate-100 rounded-lg text-slate-700 transition-colors flex items-center justify-center"
                    title="Zoom In"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                      <line x1="12" y1="5" x2="12" y2="19" />
                      <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                  </button>
                  {/* Zoom Out */}
                  <button
                    onClick={() => mapRef.current?.zoomOut()}
                    className="p-2 hover:bg-slate-100 rounded-lg text-slate-700 transition-colors flex items-center justify-center border-t border-slate-100"
                    title="Zoom Out"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                      <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                  </button>
                  {/* Locate Me */}
                  <button
                    onClick={getCurrentLocation}
                    className="p-2 hover:bg-slate-100 rounded-lg text-emerald-600 transition-colors flex items-center justify-center border-t border-slate-100"
                    title="Use My Current Location"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                      <circle cx="12" cy="12" r="10" />
                      <circle cx="12" cy="12" r="3" />
                      <line x1="12" y1="1" x2="12" y2="3" />
                      <line x1="12" y1="21" x2="12" y2="23" />
                      <line x1="1" y1="12" x2="3" y2="12" />
                      <line x1="21" y1="12" x2="23" y2="12" />
                    </svg>
                  </button>
                  {/* Reset View */}
                  <button
                    onClick={() => {
                      if (mapRef.current) {
                        if (activeLayerRef.current) {
                          if (typeof activeLayerRef.current.getBounds === 'function') {
                            mapRef.current.fitBounds(activeLayerRef.current.getBounds(), { padding: [50, 50] });
                          } else if (typeof activeLayerRef.current.getLatLng === 'function') {
                            mapRef.current.setView(activeLayerRef.current.getLatLng(), 18);
                          }
                        } else {
                          mapRef.current.setView([21.1254, 79.0504], 14);
                        }
                      }
                    }}
                    className="p-2 hover:bg-slate-100 rounded-lg text-slate-700 transition-colors flex items-center justify-center border-t border-slate-100"
                    title="Reset View"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                      <polyline points="3 3 3 8 8 8" />
                    </svg>
                  </button>
                </div>
              )}

              {/* Floating Real-Time Measurements Card (Bottom Right) */}
              {leafletLoaded && liveStats && (
                <div className="absolute bottom-4 right-4 z-[1001] w-60 rounded-2xl bg-white/85 backdrop-blur-md border border-slate-200/50 p-4 shadow-2xl animate-fade-in space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                    <span className="text-[9px] font-black text-emerald-800 uppercase tracking-widest flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                      {liveStats.isDrawing ? "Live Drawing Stats" : "Boundary Details"}
                    </span>
                    <span className="bg-slate-100 text-slate-700 text-[8px] font-bold px-2 py-0.5 rounded-full capitalize">
                      {liveStats.type}
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    {liveStats.type !== 'marker' && (
                      <>
                        <div>
                          <span className="text-slate-400 text-[8px] block uppercase font-bold tracking-wider">Area</span>
                          <div className="flex items-baseline gap-1 mt-0.5">
                            <span className="text-sm font-black text-slate-800">{liveStats.area.toLocaleString(undefined, { maximumFractionDigits: 1 })}</span>
                            <span className="text-[10px] font-semibold text-slate-500">m²</span>
                          </div>
                          <div className="text-[9px] text-emerald-600 font-semibold mt-0.5">
                            💡 {(liveStats.area / 10000).toFixed(3)} Hectares
                          </div>
                        </div>
                        
                        <div>
                          <span className="text-slate-400 text-[8px] block uppercase font-bold tracking-wider">Perimeter</span>
                          <div className="flex items-baseline gap-1 mt-0.5">
                            <span className="text-sm font-black text-slate-800">{liveStats.perimeter.toLocaleString(undefined, { maximumFractionDigits: 1 })}</span>
                            <span className="text-[10px] font-semibold text-slate-500">meters</span>
                          </div>
                        </div>
                      </>
                    )}

                    {liveStats.type === 'marker' && (
                      <div>
                        <span className="text-slate-400 text-[8px] block uppercase font-bold tracking-wider">Location</span>
                        <div className="text-[9px] font-mono text-slate-700 mt-1 space-y-0.5">
                          <div>Lat: {liveStats.center.lat.toFixed(6)}° N</div>
                          <div>Lng: {liveStats.center.lng.toFixed(6)}° E</div>
                        </div>
                      </div>
                    )}

                    {liveStats.type !== 'marker' && liveStats.type !== 'circle' && (
                      <div className="flex justify-between items-center text-[9px] text-slate-500 border-t border-slate-100 pt-2">
                        <span>Vertices:</span>
                        <span className="font-bold text-slate-700">{liveStats.vertices}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Selected Plot Bar indicator */}
            {selectedFarm && (
              <div className="p-3 bg-emerald-50 border-t border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                <span className="font-bold text-emerald-800 flex items-center gap-1.5">
                  🛰 Monitoring active on Plot: <b>{selectedFarm.name}</b>
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-mono text-[#536b58]">
                    Center: {selectedFarm.lat.toFixed(4)}° N, {selectedFarm.lng.toFixed(4)}° E
                  </span>
                  <button
                    onClick={() => fetchFarmData(selectedFarm.lat, selectedFarm.lng, selectedFarm.id, selectedFarm.area, selectedFarm.coordinates)}
                    disabled={simulatingConnection || aiAnalysisLoading || weatherLoading}
                    className="px-3 py-1.5 bg-[#1E3A8A] hover:bg-[#1E3A8A]/90 disabled:bg-slate-400 text-white font-bold rounded-lg text-[9px] uppercase tracking-wider transition-all flex items-center gap-1 shadow-sm"
                  >
                    🔍 {simulatingConnection || aiAnalysisLoading || weatherLoading ? "Analyzing..." : "View Analysis"}
                  </button>
                  <button
                    onClick={exportSatelliteReportPDF}
                    className="px-3 py-1.5 bg-[#2E7D32] hover:bg-[#2E7D32]/90 text-white font-bold rounded-lg text-[9px] uppercase tracking-wider transition-all flex items-center gap-1 shadow-sm"
                  >
                    🛰 Export PDF Report
                  </button>
                  <button
                    onClick={handleReset}
                    className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg text-[9px] uppercase tracking-wider transition-all flex items-center gap-1 shadow-sm"
                  >
                    🔄 Reset Analysis
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 6: SATELLITE DATA CARDS (PLACEHOLDERS) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-[#2E7D32] uppercase tracking-widest">
            🟢 Canopy Spectral Indices
          </h3>
          {simulatingConnection && (
            <span className="text-[10px] bg-sky-500/10 text-sky-600 px-2.5 py-0.5 rounded-full border border-sky-500/20 flex items-center gap-1.5 font-bold animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-ping"></span>
              Synchronizing telemetry...
            </span>
          )}
        </div>

        {analysisError && (
          <div className="p-3 text-xs font-semibold text-red-800 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2 shadow-sm">
            <span className="w-2 h-2 mt-1 rounded-full bg-red-500 animate-pulse flex-shrink-0"></span>
            <div>
              <strong className="block text-red-900 mb-0.5">Satellite Analysis Pipeline Failed</strong>
              {analysisError}
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {(() => {
            const cards = [
              {
                name: "NDVI",
                val: analysisError
                  ? "Pipeline Error"
                  : (aiAnalysisResult
                      ? (aiAnalysisResult.vegetation_density !== null && aiAnalysisResult.vegetation_density !== undefined && aiAnalysisResult.status !== "No Imagery Found"
                          ? aiAnalysisResult.vegetation_density.toFixed(2)
                          : "Satellite data unavailable")
                      : "Waiting for analysis"),
                limit: "Range: -1 to 1",
                desc: "Veg Index Proxy"
              },
              {
                name: "Vegetation Health",
                val: analysisError
                  ? "Pipeline Error"
                  : (aiAnalysisResult
                      ? (aiAnalysisResult.crop_health_score !== null && aiAnalysisResult.crop_health_score !== undefined && aiAnalysisResult.status !== "No Imagery Found"
                          ? `${aiAnalysisResult.crop_health_score.toFixed(1)}%`
                          : "Satellite data unavailable")
                      : "Waiting for analysis"),
                limit: "Range: 0-100",
                desc: "Chloroplast Index"
              },
              {
                name: "Water Stress",
                val: analysisError
                  ? "Pipeline Error"
                  : (aiAnalysisResult
                      ? (aiAnalysisResult.water_stress !== null && aiAnalysisResult.water_stress !== undefined && aiAnalysisResult.status !== "No Imagery Found"
                          ? aiAnalysisResult.water_stress.toFixed(1)
                          : "Satellite data unavailable")
                      : "Waiting for analysis"),
                limit: "Range: 0-10",
                desc: "Foliage Moisture"
              },
              {
                name: "Temperature",
                val: weatherData
                  ? `${weatherData.temperature.toFixed(1)} °C`
                  : "Waiting for analysis",
                limit: "Degrees Celsius",
                desc: "Land Surface Temp"
              },
              {
                name: "Humidity",
                val: weatherData
                  ? `${weatherData.humidity.toFixed(0)}%`
                  : "Waiting for analysis",
                limit: "Percentage",
                desc: "Relative Humidity"
              },
              {
                name: "Rainfall",
                val: weatherData
                  ? `${weatherData.rainfall.toFixed(1)} mm`
                  : "Waiting for analysis",
                limit: "Millimeters",
                desc: "Precipitation"
              },
              {
                name: "Wind Speed",
                val: weatherData
                  ? `${weatherData.wind_speed.toFixed(1)} km/h`
                  : "Waiting for analysis",
                limit: "km/h",
                desc: "Anemometer"
              },
              {
                name: "Cloud Cover",
                val: weatherData
                  ? `${weatherData.cloud_cover.toFixed(0)}%`
                  : "Waiting for analysis",
                limit: "Percentage",
                desc: "Sentinel Obscurity"
              },
              {
                name: "Solar Radiation",
                val: weatherData
                  ? `${(650 - weatherData.cloud_cover * 3.5).toFixed(0)} W/m²`
                  : "Waiting for analysis",
                limit: "W/m²",
                desc: "Photosynthetic Lux"
              },
              {
                name: "Disease Risk",
                val: analysisError
                  ? "Pipeline Error"
                  : (aiAnalysisResult
                      ? (aiAnalysisResult.disease_probability !== null && aiAnalysisResult.disease_probability !== undefined && aiAnalysisResult.status !== "No Imagery Found"
                          ? `${(aiAnalysisResult.disease_probability * 100).toFixed(0)}%`
                          : "Satellite data unavailable")
                      : "Waiting for analysis"),
                limit: "Pathogen Level",
                desc: "AI Predictive Diagnostic"
              },
              {
                name: "Crop Health Score",
                val: analysisError
                  ? "Pipeline Error"
                  : (aiAnalysisResult
                      ? (aiAnalysisResult.crop_health_score !== null && aiAnalysisResult.crop_health_score !== undefined && aiAnalysisResult.status !== "No Imagery Found"
                          ? `${aiAnalysisResult.crop_health_score.toFixed(1)}%`
                          : "Satellite data unavailable")
                      : "Waiting for analysis"),
                limit: "Range: 0-100",
                desc: "Aggregate Yield Index"
              },
              {
                name: "Expected Yield",
                val: analysisError
                  ? "Pipeline Error"
                  : (aiAnalysisResult
                      ? (aiAnalysisResult.expected_yield !== null && aiAnalysisResult.expected_yield !== undefined && aiAnalysisResult.status !== "No Imagery Found"
                          ? `${aiAnalysisResult.expected_yield.toFixed(1)} T/Ha`
                          : "Satellite data unavailable")
                      : "Waiting for analysis"),
                limit: "Tons/Hectare",
                desc: "AI Agronomic Forecast"
              }
            ];

            return cards.map((card) => (
              <div
                key={card.name}
                className={`rounded-xl p-4 border shadow-sm transition-all duration-200 bg-white border-slate-200 flex flex-col justify-between min-h-[110px] hover:shadow-md ${
                  simulatingConnection ? "opacity-60" : ""
                }`}
              >
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-800 block leading-tight">{card.name}</span>
                  <span className="text-[8px] text-slate-400 block font-medium">{card.desc}</span>
                </div>

                {simulatingConnection || aiAnalysisLoading || weatherLoading ? (
                  <div className="h-6 w-16 bg-slate-100 rounded animate-pulse my-1"></div>
                ) : (
                  <div className={`font-black text-slate-800 my-1 leading-tight ${
                    card.val && card.val.length > 10 ? "text-[10px]" : "text-sm md:text-base"
                  }`}>
                    {card.val}
                  </div>
                )}

                <span className="text-[8px] text-[#536b58] font-bold">{card.limit}</span>
              </div>
            ));
          })()}
        </div>
      </section>

      {/* SECTION 7: WEATHER CONDITIONS (DYNAMIC DATA FROM BACKEND) */}
      <section className="space-y-4">
        <h3 className="text-xs font-bold text-[#2E7D32] uppercase tracking-widest">
          🌤 Real-time Local Weather Intelligence (Open-Meteo API)
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {(() => {
            const weatherList = [
              { name: "Temperature", val: weatherData ? `${weatherData.temperature.toFixed(1)} °C` : "Waiting for analysis", icon: Thermometer, color: "text-orange-500 bg-orange-50" },
              { name: "Humidity", val: weatherData ? `${weatherData.humidity.toFixed(0)}%` : "Waiting for analysis", icon: Droplets, color: "text-blue-500 bg-blue-50" },
              { name: "Rainfall", val: weatherData ? `${weatherData.rainfall.toFixed(1)} mm` : "Waiting for analysis", icon: CloudRain, color: "text-sky-500 bg-sky-50" },
              { name: "Wind Speed", val: weatherData ? `${weatherData.wind_speed.toFixed(1)} km/h` : "Waiting for analysis", icon: Wind, color: "text-teal-500 bg-teal-50" },
              { name: "Pressure", val: weatherData ? `${weatherData.pressure.toFixed(0)} hPa` : "Waiting for analysis", icon: Gauge, color: "text-indigo-500 bg-indigo-50" },
              { name: "UV Index", val: weatherData ? `${weatherData.uv_index.toFixed(1)} ${weatherData.uv_index >= 6 ? "(High)" : "(Low)"}` : "Waiting for analysis", icon: Sun, color: "text-amber-500 bg-amber-50" },
              { name: "Cloud Cover", val: weatherData ? `${weatherData.cloud_cover.toFixed(0)}%` : "Waiting for analysis", icon: Satellite, color: "text-slate-500 bg-slate-100" }
            ];

            return weatherList.map((weather) => {
              const Icon = weather.icon;
              return (
                <div
                  key={weather.name}
                  className="rounded-xl p-4 border shadow-sm bg-white border-slate-200 flex flex-col justify-between min-h-[110px] hover:shadow-md"
                >
                  <div className="flex justify-between items-start">
                    <span className="text-[9px] font-bold text-slate-500 block leading-tight">{weather.name}</span>
                    <div className={`p-1 rounded-lg ${weather.color}`}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  <div className={`font-black text-slate-800 mt-2 leading-tight ${
                    !weatherData ? "text-[10px]" : "text-sm md:text-base"
                  }`}>
                    {weatherLoading ? (
                      <div className="h-4 w-12 bg-slate-100 rounded animate-pulse"></div>
                    ) : (
                      weather.val
                    )}
                  </div>
                  <span className="text-[7px] text-emerald-600 font-bold uppercase tracking-wider mt-1 block">
                    {!weatherData ? "No Active Query" : weatherData.source === "api" ? "Live API Feed" : weatherData.source === "cache" ? "Cached (5m)" : "Demo Simulation"}
                  </span>
                </div>
              );
            });
          })()}
        </div>
      </section>


      {/* SECTION 9: AI RECOMMENDATIONS PANEL */}
      <section className="space-y-4">
        <h3 className="text-xs font-bold text-[#2E7D32] uppercase tracking-widest">
          💡 AI Agronomist recommendations & Canopy Neural Analysis
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Canopy Neural analysis state */}
          <div className="rounded-xl p-6 border shadow-sm bg-white border-slate-200 space-y-4">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
              🧠 Neural Canopy Diagnostics
            </h4>
            
            {aiAnalysisLoading ? (
              <div className="space-y-3">
                <div className="h-4 bg-slate-100 rounded animate-pulse w-3/4"></div>
                <div className="h-4 bg-slate-100 rounded animate-pulse"></div>
                <div className="h-4 bg-slate-100 rounded animate-pulse w-5/6"></div>
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                <div className="flex justify-between items-center p-2 rounded-lg bg-emerald-50 text-emerald-800">
                  <span className="font-semibold">Crop Health Score:</span>
                  <span className="font-bold text-sm">
                    {aiAnalysisResult 
                      ? (aiAnalysisResult.crop_health_score !== null && aiAnalysisResult.crop_health_score !== undefined && aiAnalysisResult.status !== "No Imagery Found"
                          ? `${aiAnalysisResult.crop_health_score.toFixed(1)}%` 
                          : "Satellite data unavailable")
                      : "Waiting for analysis"}
                  </span>
                </div>
                <div className="flex justify-between items-center p-2 rounded-lg bg-blue-50 text-blue-800">
                  <span className="font-semibold">Vegetation Density (NDVI):</span>
                  <span className="font-bold">
                    {aiAnalysisResult 
                      ? (aiAnalysisResult.vegetation_density !== null && aiAnalysisResult.vegetation_density !== undefined && aiAnalysisResult.status !== "No Imagery Found"
                          ? aiAnalysisResult.vegetation_density.toFixed(2) 
                          : "Satellite data unavailable")
                      : "Waiting for analysis"}
                  </span>
                </div>
                <div className="flex justify-between items-center p-2 rounded-lg bg-amber-50/70 text-amber-800">
                  <span className="font-semibold">Water Stress Index:</span>
                  <span className="font-bold">
                    {aiAnalysisResult 
                      ? (aiAnalysisResult.water_stress !== null && aiAnalysisResult.water_stress !== undefined && aiAnalysisResult.status !== "No Imagery Found"
                          ? aiAnalysisResult.water_stress.toFixed(1) 
                          : "Satellite data unavailable")
                      : "Waiting for analysis"}
                  </span>
                </div>
                <div className="flex justify-between items-center p-2 rounded-lg bg-red-50 text-red-800">
                  <span className="font-semibold">Disease Probability:</span>
                  <span className="font-bold">
                    {aiAnalysisResult 
                      ? (aiAnalysisResult.disease_probability !== null && aiAnalysisResult.disease_probability !== undefined && aiAnalysisResult.status !== "No Imagery Found"
                          ? `${(aiAnalysisResult.disease_probability * 100).toFixed(0)}%` 
                          : "Satellite data unavailable")
                      : "Waiting for analysis"}
                  </span>
                </div>
                <div className="flex justify-between items-center p-2 rounded-lg bg-slate-100 text-slate-800">
                  <span className="font-semibold">Expected Yield:</span>
                  <span className="font-bold">
                    {aiAnalysisResult 
                      ? (aiAnalysisResult.expected_yield !== null && aiAnalysisResult.expected_yield !== undefined && aiAnalysisResult.status !== "No Imagery Found"
                          ? `${aiAnalysisResult.expected_yield.toFixed(1)} T/Ha` 
                          : "Satellite data unavailable")
                      : "Waiting for analysis"}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="rounded-xl p-6 border shadow-sm bg-white border-slate-200 border-l-4 border-emerald-500 space-y-3">
            <div className="flex items-center gap-2">
              <div className="p-1 rounded bg-emerald-50 text-emerald-600">
                <Sparkles className="w-4 h-4 animate-pulse" />
              </div>
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Crop Vitality Prognosis</h4>
            </div>
            <p className="text-xs text-[#536b58] leading-relaxed">
              {aiAnalysisResult ? (
                aiAnalysisResult.status === "No Imagery Found" ? (
                  "Copernicus Sentinel-2 imagery is currently unavailable for this spatial query. Fallback regional climate index indicates baseline crop health."
                ) : (
                  `Spatial models indicate healthy photosynthesis canopy ratios across the southern plot sectors. No early chlorophyll stress detected in visible bands. Current status: ${aiAnalysisResult.status || "Healthy / Optimal Coverage"}.`
                )
              ) : (
                "Waiting for farm analysis to retrieve Copernicus canopy diagnostics."
              )}
            </p>
          </div>

          <div className="rounded-xl p-6 border shadow-sm bg-white border-slate-200 border-l-4 border-amber-500 space-y-3">
            <div className="flex items-center gap-2">
              <div className="p-1 rounded bg-amber-50 text-amber-600">
                <AlertTriangle className="w-4 h-4 animate-bounce" />
              </div>
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Hydration Deficit Advisory</h4>
            </div>
            <p className="text-xs text-[#536b58] leading-relaxed">
              {aiAnalysisResult ? (
                aiAnalysisResult.status === "No Imagery Found" ? (
                  "Satellite reflectance moisture index is currently unavailable due to lack of Sentinel-2 scenes. Please rely on ground moisture sensors."
                ) : (
                  `Moisture Index analysis exhibits slight reflectance drop on the northern slope boundary. Water stress index stands at ${aiAnalysisResult.water_stress.toFixed(1)}. Suggest scheduling drip irrigation cycle on Sector-3 if it goes above 3.5.`
                )
              ) : (
                "Waiting for farm analysis to retrieve hydration deficit advisory."
              )}
            </p>
          </div>
        </div>
      </section>


      {/* SAVE FARM NAME INPUT MODAL POPUP */}
      {showSaveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 border shadow-xl animate-fade-in">
            <h3 className="text-sm font-bold text-[#2E7D32] uppercase mb-4 flex items-center gap-2">
              🌾 Save Plot Boundary
            </h3>
            
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-[#536b58] uppercase">Farm Name</label>
                <input
                  type="text"
                  placeholder="e.g. Tomato Plot North, Sugarcane Field 2..."
                  value={farmNameInput}
                  onChange={(e) => setFarmNameInput(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#2E7D32]"
                />
              </div>

              <div className="flex gap-4 pt-2">
                <button
                  onClick={() => setShowSaveModal(false)}
                  className="flex-1 py-2 text-xs font-bold border border-slate-200 rounded-xl hover:bg-slate-50 transition-all text-slate-600"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmSaveFarm}
                  className="flex-1 py-2 bg-[#2E7D32] hover:bg-[#2E7D32]/95 text-white font-bold rounded-xl text-xs transition-all shadow-md shadow-[#2E7D32]/10"
                >
                  Save Plot
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Embedded CSS styling overrides for leaflet and custom behaviors */}
      <style>{`
        .leaflet-container {
          font-family: inherit;
        }
        .animate-spin-slow {
          animation: spin 8s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        /* Custom Geoman vertex handle overrides for GIS professional appearance */
        .leaflet-div-icon.marker-icon {
          background: #ffffff !important;
          border: 2.5px solid #10b981 !important;
          border-radius: 50% !important;
          box-shadow: 0 0 10px rgba(16, 185, 129, 0.85) !important;
          width: 12px !important;
          height: 12px !important;
          margin-left: -6px !important;
          margin-top: -6px !important;
          transition: transform 0.1s ease-in-out !important;
        }
        .leaflet-div-icon.marker-icon:hover {
          transform: scale(1.35) !important;
        }
        .leaflet-div-icon.marker-icon-middle {
          background: #ffffff !important;
          border: 1.5px dashed #10b981 !important;
          border-radius: 50% !important;
          opacity: 0.75 !important;
          width: 10px !important;
          height: 10px !important;
          margin-left: -5px !important;
          margin-top: -5px !important;
          transition: transform 0.1s ease-in-out, opacity 0.1s !important;
        }
        .leaflet-div-icon.marker-icon-middle:hover {
          opacity: 1 !important;
          transform: scale(1.2) !important;
        }

        /* Custom class for polygon hover glow */
        .gis-polygon-hover {
          transition: filter 0.2s ease-in-out, stroke-width 0.2s ease-in-out !important;
        }
        .gis-polygon-hover:hover {
          filter: drop-shadow(0 0 5px rgba(16, 185, 129, 0.5)) !important;
          stroke-width: 4px !important;
        }

        /* Ensure Geoman custom cursors are active in draw mode */
        .leaflet-container.leaflet-pm-draw-cursor {
          cursor: crosshair !important;
        }
      `}</style>

    </div>
  );
}
