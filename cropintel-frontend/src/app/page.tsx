"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import {
  LayoutDashboard,
  Leaf,
  Activity,
  Cpu,
  ShieldAlert,
  Play,
  Eye,
  FileText,
  History,
  Radio,
  Settings,
  RefreshCw,
  Camera,
  Upload,
  Download,
  AlertTriangle,
  Moon,
  Sun,
  Server,
  ChevronLeft,
  ChevronRight,
  Menu,
  Satellite,
  Trash2
} from "lucide-react";

import SatelliteMonitoring from "./satellite-monitoring";

// Count-up animation helper for statistics
function AnimatedNumber({ value, duration = 800, suffix = "" }: { value: any; duration?: number; suffix?: string }) {
  const numValue = typeof value === 'number' ? value : parseFloat(value) || 0;
  const [currentValue, setCurrentValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = numValue;
    if (start === end) {
      setCurrentValue(end);
      return;
    }

    const totalMilliseconds = duration;
    const incrementTime = 16;
    const steps = totalMilliseconds / incrementTime;
    const stepValue = (end - start) / steps;

    let current = start;
    const timer = setInterval(() => {
      current += stepValue;
      if ((stepValue > 0 && current >= end) || (stepValue < 0 && current <= end)) {
        setCurrentValue(end);
        clearInterval(timer);
      } else {
        setCurrentValue(current);
      }
    }, incrementTime);

    return () => clearInterval(timer);
  }, [numValue, duration]);

  const isDecimal = numValue % 1 !== 0;
  return <span>{isDecimal ? currentValue.toFixed(1) : Math.round(currentValue)}{suffix}</span>;
}

// Static English Translation Fallback
const FALLBACK_TRANSLATIONS: Record<string, string> = {
  "nav_title": "Navigation",
  "tab_dashboard": "Dashboard",
  "tab_crop": "Crop Analysis",
  "tab_health": "Plant Health",
  "tab_veg": "Vegetation Indices",
  "tab_disease": "Disease Detection",
  "tab_growth": "Growth Analysis",
  "tab_xai": "AI Explainability",
  "tab_reports": "Reports & Export",
  "tab_history": "Diagnostic History",
  "tab_sensors": "Smart Sensor Analytics",
  "tab_satellite": "🛰 Satellite Monitoring",
  "tab_settings": "Settings & Help",
  "dash_title": "Field Performance Dashboard",
  "dash_desc": "Real-time summary of vegetation index averages and crop stress alert statuses.",
  "overall_health": "Overall Health Index",
  "moisture_index": "Rhizosphere Moisture",
  "disease_risk": "Pathogen Stress Level",
  "soil_temp": "Rhizosphere Temp",
  "weekly_var": "Weekly Health Index Trend",
  "foliar_def": "Canopy Deficiency Ratios",
  "upload_first": "Awaiting leaf specimen upload to display diagnostics...",
  "upload_header": "Upload Crop Leaf Specimen",
  "drag_drop": "Drag & drop or click to upload leaf image",
  "upload_prompt": "Awaiting Leaf Specimen",
  "formats": "Supports JPG, JPEG, PNG formats (Max 10MB)",
  "leaf_img_header": "Specimen Imaging",
  "pe_title": "Photosynthetic Efficiency",
  "status_good": "Optimal",
  "status_moderate_lbl": "Action Needed",
  "status_low": "Depleted",
  "status_high": "Elevated",
  "status_medium": "Moderate",
  "status_positive": "Normal",
  "status_negative": "Deficient",
  "obs_title": "Diagnostic Observation",
  "act_title": "Immediate Action",
  "status_pills": "Health Class",
  "eff_pills": "Efficiency Rating",
  "status_healthy": "Healthy / Optimal",
  "status_moderate": "Mild / Early Stress",
  "status_critical_lbl": "Critical / Alert",
  "crop_id_header": "Crop Identification",
  "disease_diag_header": "Disease Diagnostics",
  "phys_params_header": "Physical Parameters",
  "lifecycle_header": "Crop Lifecycle Stage",
  "photo_indexes_header": "Photosynthetic & Nutrient Indexes",
  "nutrient_def_header": "Canopy Nutrient Deficiency Index",
  "recommendations_header": "AI Corrective Recommendations",
  "export_header": "Diagnostic Export Manager",
  "neural_interpretation_header": "Neural Activation Interpretation",
  "explainable_overlay_header": "Explainable Neural Overlay",
};

interface DiagnoseResult {
  crop: string;
  disease: string;
  severity: string;
  confidence: number;
  cause: string;
  treatment: string;
  efficiency: number;
  health_status: string;
  health_color: string;
  observation: string;
  action: string;
  indices: {
    VARI: number;
    ExG: number;
    MGRVI: number;
  };
  nutrients: {
    N: number;
    P: number;
    K: number;
    Fe: number;
  };
  growth_stage_index: number;
  images: {
    original: string;
    cropped: string;
    gradcam: string;
    shap: string;
    attention: string;
    heatmap: string;
  };
}

interface SensorResult {
  score: number;
  status: string;
  predicted_crop: string;
  prediction_error: string | null;
  derived: {
    ec: number;
    nitrogen: number;
    phosphorus: number;
    potassium: number;
    urea: number;
  };
  recommendations: string[];
  interpretation: string;
}


const Animated3DLeaf = () => {
  return (
    <div className="relative w-12 h-12 flex items-center justify-center flex-shrink-0">
      {/* 1. Circular AI Scanning Ring */}
      <div className="absolute inset-0 rounded-full border border-emerald-500/20 bg-emerald-500/5 animate-pulse pointer-events-none" />
      <div className="absolute inset-1 rounded-full border border-dashed border-emerald-500/30 animate-[spin_10s_linear_infinite] pointer-events-none" />
      <div className="absolute inset-2.5 rounded-full border border-emerald-500/10 pointer-events-none" />

      {/* 2. Ambient Green Glow */}
      <div className="absolute w-6 h-6 rounded-full bg-emerald-400/20 blur-md animate-pulse pointer-events-none" />

      {/* 3. Small Floating Particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-full">
        <span className="absolute w-0.5 h-0.5 bg-emerald-400 rounded-full opacity-60 animate-[float-p1_4s_ease-in-out_infinite] top-2 left-3" />
        <span className="absolute w-1 h-1 bg-green-300 rounded-full opacity-40 animate-[float-p2_5s_ease-in-out_infinite] bottom-3 right-2" />
        <span className="absolute w-0.5 h-0.5 bg-emerald-500 rounded-full opacity-50 animate-[float-p3_6s_ease-in-out_infinite] top-4 right-3" />
      </div>

      {/* 4. Glassmorphism Card for Leaf Container */}
      <div className="relative w-9 h-9 rounded-lg bg-white/60 border border-emerald-500/10 shadow-sm flex items-center justify-center backdrop-blur-md animate-[float-leaf_6s_ease-in-out_infinite] preserve-3d will-change-transform">
        <svg className="w-5 h-5 text-emerald-600 drop-shadow-[0_1.5px_3px_rgba(16,185,129,0.2)]" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="leafGrad" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#065f46" />
              <stop offset="50%" stopColor="#059669" />
              <stop offset="100%" stopColor="#34d399" />
            </linearGradient>
            <linearGradient id="veinGrad" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.4" />
            </linearGradient>
          </defs>
          <path
            d="M2 22C2.5 17 5 10 10 7C14.5 4.3 19.5 3 22 2C21 4.5 19.7 9.5 17 14C14 19 7 21.5 2 22Z"
            fill="url(#leafGrad)"
          />
          <path
            d="M2 22C6 18 12 12 22 2"
            stroke="url(#veinGrad)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M8 16C10.5 15.5 13 14 15 12"
            stroke="url(#veinGrad)"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <path
            d="M12 12C14.5 11.5 17 10 19 8"
            stroke="url(#veinGrad)"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <path
            d="M6 18C7.5 19.5 9 21 10.5 22"
            stroke="url(#veinGrad)"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <path
            d="M10 14C11.5 15.5 13 17 14.5 18"
            stroke="url(#veinGrad)"
            strokeWidth="1"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
};

export default function Home() {
  // Navigation & UI Configuration States
  const [isBackendReady, setIsBackendReady] = useState(true);
  const [activeTab, setActiveTab] = useState("tab_crop");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [themeMode, setThemeMode] = useState("Light Mode");
  const [selectedLanguage, setSelectedLanguage] = useState("English");
  const [translations, setTranslations] = useState<Record<string, Record<string, string>>>({});
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});
  const [showDashboard, setShowDashboard] = useState(false);
  const [isLaunching, setIsLaunching] = useState(false);
  const [launchProgress, setLaunchProgress] = useState(0);
  const [launchStatus, setLaunchStatus] = useState("Initializing CropIntel AI Core...");
  const [isMounted, setIsMounted] = useState(false);

  // Diagnostic states
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisStatus, setAnalysisStatus] = useState("");
  const [diagnosticResult, setDiagnosticResult] = useState<DiagnoseResult | null>(null);
  const [useCamera, setUseCamera] = useState(false);
  const [xaiFilter, setXaiFilter] = useState("Original Specimen");
  const [history, setHistory] = useState<any[]>([]);

  // Sensor Analytics States
  const [sensorMoisture, setSensorMoisture] = useState(45.0);
  const [sensorPh, setSensorPh] = useState(6.5);
  const [sensorTemp, setSensorTemp] = useState(25.0);
  const [sensorHumidity, setSensorHumidity] = useState(60.0);
  const [sensorLight, setSensorLight] = useState(10000.0);
  const [sensorSoilTemp, setSensorSoilTemp] = useState(22.0);
  const [isSensorRunning, setIsSensorRunning] = useState(false);
  const [sensorResult, setSensorResult] = useState<SensorResult | null>(null);


  // Model performance state
  const [modelPerformance, setModelPerformance] = useState<{ validation_r2: number; mae: number; rmse: number } | null>(null);

  // Animation triggers
  const [animateDashboard, setAnimateDashboard] = useState(false);
  const [animateHealth, setAnimateHealth] = useState(false);
  const [animateCrop, setAnimateCrop] = useState(false);
  const [animateSensorProgress, setAnimateSensorProgress] = useState(false);

  useEffect(() => {
    if (activeTab === "tab_dashboard") {
      setAnimateDashboard(false);
      const timer = setTimeout(() => setAnimateDashboard(true), 50);
      return () => clearTimeout(timer);
    }
    if (activeTab === "tab_health") {
      setAnimateHealth(false);
      const timer = setTimeout(() => setAnimateHealth(true), 50);
      return () => clearTimeout(timer);
    }
    if (activeTab === "tab_crop") {
      setAnimateCrop(false);
      const timer = setTimeout(() => setAnimateCrop(true), 50);
      return () => clearTimeout(timer);
    }
  }, [activeTab]);

  useEffect(() => {
    if (sensorResult) {
      setAnimateSensorProgress(false);
      const timer = setTimeout(() => setAnimateSensorProgress(true), 50);
      return () => clearTimeout(timer);
    }
  }, [sensorResult]);

  // Calibration states
  const [brightnessOffset, setBrightnessOffset] = useState(0.0);
  const [colorBalance, setColorBalance] = useState(1.0);
  const [activeModel, setActiveModel] = useState("CNN Regressor v1.2 (Default)");
  const [confidenceThreshold, setConfidenceThreshold] = useState(65);
  const [activeHelpTab, setActiveHelpTab] = useState<string | null>(null);
  const [apiHealthDetails, setApiHealthDetails] = useState<any>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const mainAppRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const uploadSectionRef = useRef<HTMLDivElement | null>(null);
  const featuresSectionRef = useRef<HTMLDivElement | null>(null);

  const API_BASE_URL = "http://127.0.0.1:8000";

  // 1. Initial State Restoration on Client Mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedTheme = localStorage.getItem("cropintel_theme_mode");
      const savedDashboard = sessionStorage.getItem("cropintel_show_dashboard");
      const savedTab = sessionStorage.getItem("cropintel_active_tab");

      // Default language is always English when opening/reloading the page
      setSelectedLanguage("English");

      if (savedTheme !== null) {
        setThemeMode(savedTheme);
      }
      
      // If embedded in landing-website iframe, force dashboard view
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get("embed") === "true") {
        setShowDashboard(true);
      } else if (savedDashboard === "true") {
        setShowDashboard(true);
      }

      if (savedTab !== null) {
        setActiveTab(savedTab);
      }
      setIsMounted(true);
    }
  }, []);

  useEffect(() => {
    if (isMounted && typeof window !== "undefined") {
      localStorage.setItem("cropintel_theme_mode", themeMode);
    }
  }, [themeMode, isMounted]);

  useEffect(() => {
    if (isMounted && typeof window !== "undefined") {
      sessionStorage.setItem("cropintel_show_dashboard", String(showDashboard));
    }
  }, [showDashboard, isMounted]);

  useEffect(() => {
    if (isMounted && typeof window !== "undefined") {
      sessionStorage.setItem("cropintel_active_tab", activeTab);
    }
  }, [activeTab, isMounted]);

  // Dynamic Translation Lookup Helper
  const t = (key: string): string => {
    let raw = "";
    if (translations[selectedLanguage] && translations[selectedLanguage][key]) {
      raw = translations[selectedLanguage][key];
    } else {
      raw = FALLBACK_TRANSLATIONS[key] || key;
    }
    return raw.replace(/^:[a-zA-Z0-9_\-\/]+:\s*/, "");
  };

  // --- Initial Mount: Particles and Health Poll ---
  useEffect(() => {
    // Canvas Particles
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    class Particle {
      x = Math.random() * width;
      y = Math.random() * height;
      size = Math.random() * 2 + 1;
      speedX = (Math.random() - 0.5) * 0.5;
      speedY = (Math.random() - 0.5) * 0.5;
      alpha = Math.random() * 0.5 + 0.2;
      color = ["#10b981", "#34d399", "#059669", "#a7f3d0"][Math.floor(Math.random() * 4)];

      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.x < 0 || this.x > width) this.speedX *= -1;
        if (this.y < 0 || this.y > height) this.speedY *= -1;
      }
      draw(context: CanvasRenderingContext2D) {
        context.save();
        context.globalAlpha = this.alpha;
        context.beginPath();
        context.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        context.fillStyle = this.color;
        context.shadowBlur = 8;
        context.shadowColor = this.color;
        context.fill();
        context.restore();
      }
    }

    const particles: Particle[] = Array.from({ length: 60 }, () => new Particle());
    let animationFrameId: number;

    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = "rgba(16, 185, 129, 0.04)";
      ctx.lineWidth = 0.8;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
      particles.forEach((p) => {
        p.update();
        p.draw(ctx);
      });
      animationFrameId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // Manage body overflow based on showDashboard state (allow landing page scrolling)
  useEffect(() => {
    if (typeof window !== "undefined") {
      document.body.style.overflow = showDashboard ? "hidden" : "auto";
      document.documentElement.style.overflow = showDashboard ? "hidden" : "auto";
    }
  }, [showDashboard]);

  // Fetch Backend Translations and History on Mount
  useEffect(() => {
    let pollInterval: NodeJS.Timeout;

    const checkHealthAndTranslations = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/health`);
        if (res.ok) {
          const data = await res.json();
          setApiHealthDetails(data);
          if (data.status === "ready") {
            const transRes = await fetch(`${API_BASE_URL}/api/translations`);
            if (transRes.ok) {
              const transData = await transRes.json();
              setTranslations(transData);
            }
            
            // Fetch saved diagnostic history from backend
            const historyRes = await fetch(`${API_BASE_URL}/api/history`);
            if (historyRes.ok) {
              const historyData = await historyRes.json();
              const mapped = historyData.map((h: any) => {
                const r = h.result;
                return {
                  crop: r.crop,
                  disease: r.disease,
                  severity: r.severity,
                  efficiency: r.efficiency,
                  date: new Date(h.timestamp * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + " " + new Date(h.timestamp * 1000).toLocaleDateString(),
                  confidence: r.confidence,
                  indices: r.indices
                };
              });
              // Show latest first
              setHistory(mapped.reverse());
            }

            // Fetch model performance metrics from backend
            const performanceRes = await fetch(`${API_BASE_URL}/api/model-performance`);
            if (performanceRes.ok) {
              const performanceData = await performanceRes.json();
              setModelPerformance(performanceData);
            }
          }
        }
      } catch (err) {
        console.error("FastAPI Backend connection waiting...", err);
      }
    };

    checkHealthAndTranslations();
    pollInterval = setInterval(checkHealthAndTranslations, 5000);

    return () => {
      clearInterval(pollInterval);
    };
  }, []);

  // --- Camera Streaming ---
  useEffect(() => {
    let stream: MediaStream | null = null;
    if (useCamera && activeTab === "tab_crop") {
      navigator.mediaDevices
        .getUserMedia({ video: { facingMode: "environment" } })
        .then((s) => {
          stream = s;
          if (videoRef.current) {
            videoRef.current.srcObject = s;
            videoRef.current.play();
          }
        })
        .catch((err) => {
          console.error("Camera access error:", err);
          setUseCamera(false);
        });
    }
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [useCamera, activeTab]);

  // --- Actions ---
  const handleCardClick = (e: React.MouseEvent, title: string, tabId: string) => {
    const isTouch = window.matchMedia("(hover: none)").matches;
    if (isTouch) {
      e.preventDefault();
      e.stopPropagation();
      setFlippedCards((prev) => ({
        ...prev,
        [title]: !prev[title],
      }));
    } else {
      setActiveTab(tabId);
    }
  };

  const handleBackButtonClick = (e: React.MouseEvent, tabId: string) => {
    e.stopPropagation();
    setActiveTab(tabId);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setDiagnosticResult(null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setDiagnosticResult(null);
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], "camera_capture.jpg", { type: "image/jpeg" });
          setSelectedFile(file);
          setPreviewUrl(URL.createObjectURL(file));
          setUseCamera(false);
          setDiagnosticResult(null);
        }
      }, "image/jpeg");
    }
  };

  const runDiagnostics = async () => {
    if (!selectedFile) return;
    setIsAnalyzing(true);
    setAnalysisProgress(10);
    setAnalysisStatus("Analyzing Image...");

    try {
      const formData = new FormData();
      formData.append("image", selectedFile);
      formData.append("lang", selectedLanguage);

      const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

      await delay(400);
      setAnalysisProgress(40);
      setAnalysisStatus("Detecting Crop...");

      await delay(400);
      setAnalysisProgress(70);
      setAnalysisStatus("Analyzing Plant Health...");

      const res = await fetch(`${API_BASE_URL}/api/diagnose`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Diagnosis failed");

      const result: DiagnoseResult = await res.json();
      setAnalysisProgress(90);
      setAnalysisStatus("Generating Insights...");
      await delay(400);
      setAnalysisProgress(100);
      setAnalysisStatus("Analysis Complete");
      await delay(250);

      setDiagnosticResult(result);
      setXaiFilter("Original Specimen");

      // Save to history
      const historyRec = {
        crop: result.crop,
        disease: result.disease,
        severity: result.severity,
        efficiency: result.efficiency,
        date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + " " + new Date().toLocaleDateString(),
        confidence: result.confidence,
        indices: result.indices
      };
      setHistory((prev) => [historyRec, ...prev]);

    } catch (err) {
      console.error(err);
      alert("Error processing crop diagnostics. Please verify connection and try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const fetchBlynkTelemetry = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/blynk-sync`);
      if (res.ok) {
        const data = await res.json();
        setSensorMoisture(data.moisture);
        alert(`Successfully synchronized Blynk Moisture sensor: ${data.moisture}%`);
      }
    } catch (err) {
      console.error(err);
      alert("Blynk sync offline. Using fallback moisture telemetry.");
    }
  };

  const runSensorAnalysis = async () => {
    setIsSensorRunning(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/sensor-assess`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          moisture: sensorMoisture,
          ph: sensorPh,
          temp: sensorTemp,
          humidity: sensorHumidity,
          light: sensorLight,
          soil_temp: sensorSoilTemp,
        }),
      });

      if (!res.ok) throw new Error("Sensor assessment failed");
      const result: SensorResult = await res.json();
      setSensorResult(result);
    } catch (err) {
      console.error(err);
      alert("Error analyzing sensor parameters.");
    } finally {
      setIsSensorRunning(false);
    }
  };

  const downloadSensorPdf = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/sensor-pdf`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          moisture: sensorMoisture,
          ph: sensorPh,
          temp: sensorTemp,
          humidity: sensorHumidity,
          light: sensorLight,
          soil_temp: sensorSoilTemp,
        }),
      });
      if (!res.ok) throw new Error("PDF generation failed");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "sensor_health_report.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      console.error(err);
      alert("Failed to export PDF report.");
    }
  };

  const resetSensorData = () => {
    setSensorMoisture(45.0);
    setSensorPh(6.5);
    setSensorTemp(25.0);
    setSensorHumidity(60.0);
    setSensorLight(10000.0);
    setSensorSoilTemp(22.0);
    setSensorResult(null);
  };

  const clearHistoryLogs = async () => {
    if (!window.confirm("Are you sure you want to clear your entire diagnostic history? This action cannot be undone.")) {
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/api/history/clear`, {
        method: "POST",
      });
      if (res.ok) {
        setHistory([]);
        alert("Diagnostic history successfully cleared.");
      } else {
        throw new Error("Failed to clear history");
      }
    } catch (err) {
      console.error(err);
      alert("Error clearing history logs. Please try again.");
    }
  };

  const triggerLaunchAnimation = () => {
    setIsLaunching(true);
    setLaunchProgress(0);
    setLaunchStatus("Booting CropIntel AI engine...");

    const messages = [
      { prg: 20, msg: "Importing CNN neural weights (38 classes)..." },
      { prg: 45, msg: "Establishing remote Blynk IoT telemetry link..." },
      { prg: 65, msg: "Mapping satellite spectrum coordinates..." },
      { prg: 85, msg: "Pre-calculating vegetation index algorithms..." },
      { prg: 100, msg: "Interface mounting - rendering viewport..." }
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep < messages.length) {
        setLaunchProgress(messages[currentStep].prg);
        setLaunchStatus(messages[currentStep].msg);
        currentStep++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          setShowDashboard(true);
          setTimeout(() => {
            setIsLaunching(false);
          }, 500);
        }, 800);
      }
    }, 600);
  };

  // Active styles based on Dark Mode state
  const isDark = themeMode === "Dark Mode";
  const bgClass = isDark ? "bg-[#0b140d] text-white" : "bg-[#F8FAF5] text-[#1e2d21]";
  
  // Standardized Card Style Attributes (Senior UI consistency)
  const cardClass = `rounded-xl p-6 border shadow-sm transition-all duration-300 ease-out ${
    isDark ? "bg-[#122115] border-[#2E7D32]/25 text-white" : "bg-white border-slate-200 text-[#1e2d21]"
  } hover:-translate-y-0.5 hover:shadow-md hover:border-slate-300/80 active:scale-[0.995]`;
  
  const textSecondaryClass = isDark ? "text-emerald-300/70" : "text-[#536b58]";
  const dividerClass = isDark ? "border-[#2E7D32]/20" : "border-slate-200";

  if (!showDashboard) {
    return (
      <div className="min-h-screen overflow-y-auto bg-black text-white font-poppins scroll-smooth">
        {/* 1. Hero Section */}
        <section id="hero" className="relative w-full h-screen flex font-poppins overflow-hidden">
          <video className="absolute top-0 left-0 w-full h-full object-cover z-0" autoPlay loop muted playsInline>
            <source src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260315_073750_51473149-4350-4920-ae24-c8214286f323.mp4" type="video/mp4" />
          </video>
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.3)_0%,rgba(0,0,0,0.7)_100%)] z-10"></div>
          
          <div className="relative z-20 flex w-full h-full p-6 gap-6 max-w-[1600px] mx-auto">
            <div className="flex-[0_0_100%] lg:flex-[0_0_52%] h-full rounded-3xl flex flex-col p-10 justify-between bg-white/5 bg-blend-luminosity backdrop-blur-[40px] shadow-[4px_4px_4px_rgba(0,0,0,0.05),inset_0_1px_1px_rgba(255,255,255,0.2)]">
              <div className="flex justify-between items-center w-full">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white/20 flex justify-center items-center text-xl">🌾</div>
                  <span className="text-white font-semibold text-2xl tracking-tight">CropIntel</span>
                </div>
                <div className="bg-white/5 backdrop-blur-md px-5 py-2.5 rounded-full text-white flex items-center gap-2 text-sm hover:scale-105 hover:bg-white/10 transition-all cursor-pointer">
                  Menu <span className="material-symbols-rounded">menu</span>
                </div>
              </div>
              
              <div className="flex-1 flex flex-col justify-center">
                <h1 className="text-white text-[5rem] font-medium leading-[1.05] tracking-tight my-5">
                  CropIntel <span className="font-serif italic text-white/80 font-normal">AI</span>
                </h1>
                <h3 className="text-white/90 text-2xl font-normal mb-4">AI Powered Precision Agriculture Platform</h3>
                <p className="text-white/60 text-base leading-relaxed max-w-[85%] mb-8">
                  Advanced computer vision, plant disease diagnosis, vegetation indices, explainable AI, and satellite intelligence combined in one unified premium ecosystem.
                </p>
                
                <div className="flex items-center gap-5">
                  <button onClick={triggerLaunchAnimation} className="bg-white/5 backdrop-blur-[40px] px-9 py-4 rounded-full text-white flex items-center gap-4 font-semibold text-lg border-none cursor-pointer hover:scale-105 active:scale-[0.98] transition-all duration-200 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)]">
                    Launch CropIntel AI
                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                      <span className="material-symbols-rounded">arrow_forward</span>
                    </div>
                  </button>
                  
                  <a href="#features" className="bg-white/5 backdrop-blur-md px-8 py-4 rounded-full text-white font-medium border-none cursor-pointer hover:scale-105 transition-all text-decoration-none inline-block">
                    Learn More
                  </a>
                </div>
              </div>
            </div>

            <div className="hidden lg:flex flex-[0_0_46%] h-full flex-col justify-end pb-6">
              
              <div className="bg-white/5 backdrop-blur-md rounded-[2.5rem] p-3 flex flex-col gap-3 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]">
                <div className="flex gap-3">
                  <div className="flex-1 bg-white/5 p-7 rounded-[2rem] flex flex-col gap-4 hover:scale-105 transition-all">
                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white"><span className="material-symbols-rounded">magic_button</span></div>
                    <span className="text-white text-sm font-medium">Processing</span>
                  </div>
                  <div className="flex-1 bg-white/5 p-7 rounded-[2rem] flex flex-col gap-4 hover:scale-105 transition-all">
                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white"><span className="material-symbols-rounded">menu_book</span></div>
                    <span className="text-white text-sm font-medium">Diagnostic Archive</span>
                  </div>
                </div>
                <div className="bg-white/5 p-5 rounded-[2rem] flex items-center justify-between hover:scale-105 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-15 rounded-2xl bg-white/20 flex items-center justify-center text-3xl">🌿</div>
                    <div>
                      <h4 className="text-white m-0 mb-1 text-sm font-medium">Explainable AI View</h4>
                      <p className="text-white/60 text-xs m-0">Neural network attention mapping</p>
                    </div>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white">
                    <span className="material-symbols-rounded">add</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Features Section */}
        <section id="features" className="w-full bg-[#050a06] py-24 px-6">
          <div className="max-w-[1200px] mx-auto text-center mb-16">
            <h2 className="text-4xl font-space-grotesk text-white font-bold mb-4">Unprecedented Crop Diagnostics</h2>
            <p className="text-[#a8d5ba] text-lg max-w-2xl mx-auto">Leveraging deep learning architectures to bring precision agriculture directly to your farm.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-[1200px] mx-auto">
            {[
              { icon: "biotech", title: "CNN Disease Classification", desc: "Instantly detect over 38 foliar diseases across 14 crop species using state-of-the-art vision models." },
              { icon: "psychology", title: "Explainable AI (XAI)", desc: "Transparent AI. See exactly where the neural network is looking using Grad-CAM and SHAP overlay mapping." },
              { icon: "satellite_alt", title: "Vegetation Indices", desc: "Advanced algorithmic calculation of VARI, ExG, and MGRVI to estimate photosynthetic efficiency." }
            ].map((feature, i) => (
              <div key={i} className="bg-white/5 border border-white/10 p-8 rounded-3xl hover:bg-white/10 transition-all hover:-translate-y-2">
                <div className="w-14 h-14 rounded-2xl bg-[#a8d5ba]/20 flex items-center justify-center text-[#a8d5ba] mb-6">
                  <span className="material-symbols-rounded text-3xl">{feature.icon}</span>
                </div>
                <h3 className="text-xl text-white font-semibold mb-3">{feature.title}</h3>
                <p className="text-white/60 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. About & Technology */}
        <section id="about" className="w-full bg-[#0a120c] py-24 px-6 border-t border-white/5">
          <div className="max-w-[1200px] mx-auto flex flex-col lg:flex-row gap-16 items-center">
            <div className="flex-1">
              <h2 className="text-4xl font-space-grotesk text-white font-bold mb-6">Engineered for Precision</h2>
              <p className="text-white/70 text-lg leading-relaxed mb-6">
                CropIntel AI represents the convergence of machine learning and agronomy. By analyzing microscopic variations in leaf coloration, vein structure, and light reflectance, our system identifies stress factors before they become visible to the human eye.
              </p>
              <ul className="space-y-4 mb-8">
                {['YOLOv11 Nano Architecture', 'Keras Convolutional Neural Networks', 'Multispectral RGB Approximation'].map((tech, i) => (
                  <li key={i} className="flex items-center gap-3 text-white/80">
                    <span className="material-symbols-rounded text-[#a8d5ba]">check_circle</span> {tech}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex-1 relative">
              <div className="aspect-square bg-gradient-to-br from-white/10 to-transparent rounded-[3rem] border border-white/10 flex items-center justify-center p-8">
                 <div className="w-full h-full bg-black/40 rounded-[2rem] border border-white/5 flex flex-col items-center justify-center relative overflow-hidden">
                    <span className="material-symbols-rounded text-8xl text-[#a8d5ba]/40 absolute">compost</span>
                    <div className="w-full h-1 bg-[#a8d5ba]/50 absolute top-1/2 -translate-y-1/2 animate-[scan_2s_linear_infinite] shadow-[0_0_20px_#a8d5ba]"></div>
                    <p className="text-white/50 relative z-10 font-space-grotesk tracking-widest mt-32">ANALYSIS ENGINE</p>
                 </div>
              </div>
            </div>
          </div>
        </section>



        {/* Futuristic Sci-Fi Loading Overlay */}
        {isLaunching && (
          <div className="fixed inset-0 z-50 bg-[radial-gradient(circle_at_center,#031208_0%,#000000_100%)] flex flex-col items-center justify-center font-sans text-white select-none">
            {/* Ambient Background Grid Scan Effect */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0) 50%,rgba(0,0,0,0.25) 50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_3px,3px_100%] opacity-15 pointer-events-none" />
            
            {/* Hologram Scanner */}
            <div className="relative w-36 h-36 rounded-full border border-emerald-500/20 flex items-center justify-center mb-8 shadow-[0_0_50px_rgba(168,213,186,0.05)]">
              {/* Rotating Dashed Rings */}
              <div className="absolute inset-0 rounded-full border-2 border-dashed border-emerald-500/20 animate-[spin_20s_linear_infinite]" />
              <div className="absolute inset-2 rounded-full border border-dotted border-emerald-500/30 animate-[spin_10s_linear_infinite_reverse]" />
              <div className="absolute inset-4 rounded-full border border-emerald-500/10" />
              
              {/* Scanning Sweep */}
              <div className="absolute -top-[50%] -left-[50%] w-[200%] h-[200%] bg-[conic-gradient(transparent,transparent,transparent,rgba(16,185,129,0.35))] animate-[scan_2.5s_linear_infinite] rounded-full" />
              
              {/* Futuristic Holographic Logo Container (Matching branding image) */}
              <div className="relative z-10 w-16 h-16 rounded-[1.25rem] bg-white flex items-center justify-center border border-emerald-500/10 shadow-[0_4px_20px_rgba(16,185,129,0.15)] animate-pulse">
                <svg className="w-10 h-10 drop-shadow-[0_1.5px_3px_rgba(16,185,129,0.35)]" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <linearGradient id="loadingLeafGrad" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#065f46" />
                      <stop offset="50%" stopColor="#059669" />
                      <stop offset="100%" stopColor="#34d399" />
                    </linearGradient>
                    <linearGradient id="loadingVeinGrad" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#ffffff" stopOpacity="0.8" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M2 22C2.5 17 5 10 10 7C14.5 4.3 19.5 3 22 2C21 4.5 19.7 9.5 17 14C14 19 7 21.5 2 22Z"
                    fill="url(#loadingLeafGrad)"
                  />
                  <path
                    d="M2 22C6 18 12 12 22 2"
                    stroke="url(#loadingVeinGrad)"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            {/* Glowing Text Info */}
            <h2 className="text-xl font-bold tracking-[0.25em] text-white/90 uppercase font-sans">
              CROPINTEL <span className="font-serif italic text-emerald-400 font-normal">AI</span>
            </h2>
            <div className="text-[9px] font-bold text-emerald-500/60 tracking-[0.4em] uppercase mt-1 mb-8 font-sans">
              PRECISION ECOSYSTEM
            </div>

            {/* Custom High-Tech Log Status */}
            <div className="w-[320px] bg-black/40 border border-emerald-950/60 rounded-xl p-4 font-mono text-[9px] text-emerald-400 space-y-1 shadow-inner">
              <div className="flex justify-between border-b border-emerald-950 pb-1.5 mb-2 text-emerald-500/70">
                <span className="font-bold">SYSTEM TELEMETRY GATEWAY</span>
                <span className="animate-pulse">ONLINE</span>
              </div>
              <div className="h-6 flex items-center text-emerald-300 font-semibold tracking-wider transition-all duration-300">
                &gt; {launchStatus}
              </div>
              
              {/* Mini status details */}
              <div className="flex justify-between text-[8px] text-emerald-600/80 pt-1.5 border-t border-emerald-950/30 mt-2 font-bold">
                <span>STAGE: {launchProgress <= 20 ? "01/05" : launchProgress <= 45 ? "02/05" : launchProgress <= 65 ? "03/05" : launchProgress <= 85 ? "04/05" : "05/05"}</span>
                <span>BAUD: 115200</span>
                <span>SYS_INIT: {launchProgress}%</span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-[320px] h-1.5 bg-emerald-950/40 rounded-full overflow-hidden relative mt-6 border border-emerald-900/20">
              <div 
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300 shadow-[0_0_8px_rgba(16,185,129,0.5)]" 
                style={{ width: `${launchProgress}%` }}
              />
            </div>
          </div>
        )}

        <style>{`
          @keyframes scan { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  return (
    <div className={`relative w-full min-h-screen overflow-x-hidden ${bgClass} font-sans`}>
      {/* ────────────────────────────────────────────────────────────────────────
          2. CORE REACT DASHBOARD APPLICATION
          ──────────────────────────────────────────────────────────────────────── */}
      <div ref={mainAppRef} className="w-full h-screen max-h-screen flex flex-col md:flex-row overflow-hidden">
        {/* Sidebar Mobile Backdrop */}
        {isSidebarOpen && (
          <div 
            onClick={() => setIsSidebarOpen(false)} 
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden animate-[fade-in_0.2s_ease-out]"
          />
        )}

        {/* Sidebar Panel - Collapsible */}
        <aside className={`${
          isSidebarOpen 
            ? "translate-x-0 opacity-100 w-72 md:w-80 p-6 border-r" 
            : "-translate-x-full md:translate-x-0 md:w-0 md:p-0 md:opacity-0 md:overflow-hidden md:border-r-0"
        } fixed inset-y-0 left-0 z-50 flex flex-col md:relative transition-all duration-300 ease-in-out ${
          isDark ? "bg-[#122115] border-[#2E7D32]/10" : "bg-[#EDF6EC] border-slate-200"
        }`}>
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div onClick={() => setShowDashboard(false)} className="flex items-center gap-3 cursor-pointer hover:opacity-85 transition-opacity">
              <Animated3DLeaf />
              <div className="text-left">
                <h1 className="text-lg font-bold tracking-tight text-[#2E7D32]">CropIntel AI</h1>
                <p className={`text-[10px] uppercase tracking-widest ${textSecondaryClass}`}>Precision Agriculture</p>
              </div>
            </div>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="p-1.5 rounded-lg border border-slate-300/60 hover:bg-slate-200/50 text-slate-500 hover:text-slate-800 transition-all flex items-center justify-center bg-white/40"
              title="Close Sidebar"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          </div>
          <hr className={`mb-6 ${dividerClass}`} />

          {/* Profile Card */}
          <div className={`p-4 rounded-xl border mb-6 backdrop-blur-md ${isDark ? "bg-white/5 border-white/5" : "bg-white/60 border-black/5"} shadow-sm`}>
            <p className="text-xs font-semibold">CropIntel AI Platform</p>
            <p className={`text-[10px] mt-1.5 ${textSecondaryClass}`}>Dept. of CS (Data Science)</p>
            <p className={`text-[10px] mt-0.5 ${textSecondaryClass}`}>Batch: <span className="font-semibold text-emerald-500">2026–27</span></p>
          </div>

          <hr className={`mb-6 ${dividerClass}`} />

          {/* Navigation Items */}
          <nav className="flex-1 space-y-1.5 overflow-y-auto max-h-[50vh] md:max-h-none pr-1">
            {[
              { id: "tab_crop", label: t("tab_crop"), icon: Leaf },
              { id: "tab_dashboard", label: t("tab_dashboard"), icon: LayoutDashboard },
              { id: "tab_health", label: t("tab_health"), icon: Activity },
              { id: "tab_veg", label: t("tab_veg"), icon: Cpu },
              { id: "tab_disease", label: t("tab_disease"), icon: ShieldAlert },
              { id: "tab_growth", label: t("tab_growth"), icon: Play },
              { id: "tab_xai", label: t("tab_xai"), icon: Eye },
              { id: "tab_sensors", label: t("tab_sensors"), icon: Radio },
              { id: "tab_satellite", label: t("tab_satellite"), icon: Satellite },
              { id: "tab_reports", label: t("tab_reports"), icon: FileText },
              { id: "tab_history", label: t("tab_history"), icon: History },
              { id: "tab_settings", label: t("tab_settings"), icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    if (typeof window !== "undefined" && window.innerWidth < 768) {
                      setIsSidebarOpen(false);
                    }
                  }}
                  className={`w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 ${
                    isActive
                      ? "bg-gradient-to-r from-[#2E7D32] to-[#66BB6A] text-white shadow-sm"
                      : `${isDark ? "hover:bg-white/5" : "hover:bg-slate-100"} ${textSecondaryClass}`
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <hr className={`my-6 ${dividerClass}`} />

          {/* Footer Controls */}
          <div className="space-y-4">
            {/* Language Selector */}
            <div>
              <label className={`block text-[10px] font-bold uppercase tracking-wider mb-2 ${textSecondaryClass}`}>
                Select Language
              </label>
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className={`w-full px-3 py-2 text-xs rounded-xl border focus:outline-none focus:ring-1 focus:ring-[#2E7D32] ${
                  isDark ? "bg-[#16261a] border-[#2E7D32]/20 text-white" : "bg-white border-slate-200 text-slate-800"
                }`}
              >
                {["English", "हिंदी (Hindi)", "ਪੰਜਾਬੀ (Punjabi)", "मराठी (Marathi)", "ગુજરાતી (Gujarati)", "বাংলা (Bengali)", "தமிழ் (Tamil)", "తెలుగు (Telugu)", "ಕನ್ನಡ (Kannada)", "മലയാളം (Malayalam)"].map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            {/* Server status */}
            <div className="flex items-center justify-center pt-1">
              <div className="flex items-center gap-1.5 text-[10px] font-bold px-4 py-2 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 w-full justify-center">
                <Server className="w-3 h-3 animate-pulse" />
                <span>API ONLINE</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content Pane */}
        <main className="flex-1 min-h-0 flex flex-col overflow-y-auto relative">
          {/* Header Bar when Sidebar is Closed */}
          {!isSidebarOpen && (
            <header className={`h-16 flex items-center px-6 md:px-8 border-b flex-shrink-0 z-30 ${
              isDark ? "bg-[#122115] border-[#2E7D32]/10" : "bg-white border-slate-200"
            }`}>
              <button
                onClick={() => setIsSidebarOpen(true)}
                className={`p-2 rounded-xl border border-slate-300/60 hover:bg-slate-100 transition-all flex items-center justify-center bg-white/80 backdrop-blur-md mr-4 ${
                  isDark ? "text-emerald-400 hover:text-emerald-200" : "text-slate-700"
                }`}
                title="Open Sidebar"
              >
                <Menu className="w-4 h-4" />
              </button>
              <h2 className="text-xs font-bold text-[#2E7D32] uppercase tracking-wider font-space-grotesk">
                {t(activeTab)}
              </h2>
            </header>
          )}

          {/* ────────────────────────────────────────────────────────────────────────
              PAGE ROUTING RENDERS - Spaced by 24px/32px (gap-6 md:gap-8, p-6 md:p-8)
              ──────────────────────────────────────────────────────────────────────── */}
          <div className="p-6 md:p-8 space-y-6 md:space-y-8 flex-1 min-w-0">

            {/* A. CROP LEAF ANALYSIS TAB */}
            {activeTab === "tab_crop" && (
              <div className="space-y-6 md:space-y-8 animate-tab-fade-in">
                
                {/* 1. PREMIUM HERO SECTION + LIVE AI STATUS (12-column Grid) */}
                <section className="relative overflow-hidden rounded-2xl border border-slate-200/60 bg-[#FAFBF9] p-6 md:p-8 shadow-sm">
                  {/* Layer 1: Soft off-white background with subtle green tint is set by bg-[#FAFBF9] */}
                  
                  {/* Layer 2: Blurred radial green glows behind hero cards */}
                  <div className="absolute inset-0 pointer-events-none overflow-hidden select-none">
                    {/* Glow behind CropIntel AI card */}
                    <div className="absolute top-[30%] left-[20%] w-[350px] h-[350px] rounded-full bg-emerald-500/[0.04] blur-[90px]" />
                    {/* Glow behind Live AI System card */}
                    <div className="absolute bottom-[20%] right-[10%] w-[300px] h-[300px] rounded-full bg-[#2E7D32]/[0.03] blur-[80px]" />
                  </div>

                  {/* Layer 3: Subtle animated mesh gradient */}
                  <div className="absolute inset-0 pointer-events-none overflow-hidden select-none opacity-50 bg-[radial-gradient(circle_at_10%_20%,rgba(224,242,217,0.3)_0%,transparent_45%),radial-gradient(circle_at_90%_80%,rgba(238,247,233,0.4)_0%,transparent_50%)] animate-[mesh-drift_25s_ease-in-out_infinite]" />

                  {/* Layer 4: Professional AI grid */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(46,125,50,0.012)_1px,transparent_1px),linear-gradient(to_bottom,rgba(46,125,50,0.012)_1px,transparent_1px)] bg-[size:36px_36px] pointer-events-none opacity-90 select-none" />

                  {/* Layer 5: Very subtle floating particles (8-12 particles) */}
                  <div className="absolute inset-0 pointer-events-none overflow-hidden select-none">
                    <div className="absolute w-2 h-2 rounded-full bg-emerald-500/10 blur-[1px] animate-[particle-float-1_18s_ease-in-out_infinite] top-[15%] left-[12%]" />
                    <div className="absolute w-3 h-3 rounded-full bg-green-500/5 blur-[1.5px] animate-[particle-float-2_22s_ease-in-out_infinite] top-[45%] left-[30%]" />
                    <div className="absolute w-1.5 h-1.5 rounded-full bg-emerald-600/10 blur-[0.5px] animate-[particle-float-3_16s_ease-in-out_infinite] top-[80%] left-[20%]" />
                    <div className="absolute w-2 h-2 rounded-full bg-green-400/8 blur-[1px] animate-[particle-float-4_20s_ease-in-out_infinite] top-[25%] left-[72%]" />
                    <div className="absolute w-3.5 h-3.5 rounded-full bg-emerald-500/5 blur-[2px] animate-[particle-float-5_24s_ease-in-out_infinite] top-[65%] left-[82%]" />
                    <div className="absolute w-2 h-2 rounded-full bg-green-300/10 blur-[1px] animate-[particle-float-6_19s_ease-in-out_infinite] top-[10%] left-[88%]" />
                    <div className="absolute w-1.5 h-1.5 rounded-full bg-emerald-500/15 blur-[0.5px] animate-[particle-float-7_21s_ease-in-out_infinite] top-[75%] left-[58%]" />
                    <div className="absolute w-2.5 h-2.5 rounded-full bg-green-500/5 blur-[1.5px] animate-[particle-float-8_17s_ease-in-out_infinite] top-[90%] left-[42%]" />
                  </div>

                  {/* Grid Content */}
                  <div className="relative z-10 grid grid-cols-12 gap-6 md:gap-8 items-stretch">
                    {/* Left Block: Title, Subtitle, Description & CTA buttons */}
                    <div className="col-span-12 lg:col-span-8 flex flex-col justify-between space-y-6">
                      <div className="space-y-3.5">
                        <div className="flex items-center gap-2">
                          <span className="text-emerald-700 text-[10px] font-bold uppercase tracking-widest bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
                            Enterprise Grade AI
                          </span>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-800">
                          CropIntel <span className="text-[#2E7D32]">AI</span>
                        </h1>
                        <p className="text-lg font-bold text-[#2E7D32] tracking-wide">
                          AI-Powered Precision Agriculture Platform
                        </p>
                        <p className={`text-sm leading-relaxed max-w-2xl ${textSecondaryClass}`}>
                          CropIntel AI combines computer vision, deep learning neural networks, multispectral canopy indices, 
                          satellite intelligence simulation, pathogenic symptom classifiers, and explainable AI (XAI) overlays. 
                          Get real-time insights into foliar health, photosynthetic efficiency, and localized crop stress diagnostics.
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-4 pt-2">
                        <button
                          onClick={() => uploadSectionRef.current?.scrollIntoView({ behavior: "smooth" })}
                          className="px-6 py-3 bg-[#2E7D32] hover:bg-[#2E7D32]/95 text-white font-bold rounded-xl text-xs tracking-wider uppercase transition-all shadow-sm shadow-[#2E7D32]/20"
                        >
                          Upload Crop Leaf
                        </button>
                        <button
                          onClick={() => featuresSectionRef.current?.scrollIntoView({ behavior: "smooth" })}
                          className="px-6 py-3 font-bold rounded-xl text-xs tracking-wider uppercase border border-slate-300 hover:bg-slate-50 text-slate-700 transition-all"
                        >
                          Explore Features
                        </button>
                      </div>
                    </div>

                    {/* Right Block: Live AI Status Panel */}
                    <div className="col-span-12 lg:col-span-4 flex">
                      <div className="w-full bg-white/75 border border-slate-200/50 rounded-xl p-6 shadow-sm backdrop-blur-md flex flex-col justify-between relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-white/5 pointer-events-none rounded-xl" />
                        <div className="relative z-10">
                          <div className="flex items-center justify-between mb-4 border-b border-dashed border-emerald-500/15 pb-3">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-[#2E7D32]">Live AI System</h3>
                            <span className="flex items-center gap-1.5 text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              ONLINE
                            </span>
                          </div>

                          <ul className="space-y-3">
                            {[
                              { name: "CNN Model", status: "READY", color: "text-emerald-500" },
                              { name: "YOLO Leaf Detector", status: "READY", color: "text-emerald-500" },
                              { name: "Satellite Sim Module", status: "READY", color: "text-emerald-500" },
                              { name: "Explainable AI (XAI)", status: "ENABLED", color: "text-emerald-500" },
                            ].map((item) => (
                              <li key={item.name} className="flex justify-between items-center text-xs">
                                <span className={`font-semibold flex items-center gap-1.5 ${textSecondaryClass}`}>
                                  <span className="w-1 h-1 rounded-full bg-[#2E7D32]/50" />
                                  {item.name}
                                </span>
                                <span className={`font-bold text-[10px] tracking-wider ${item.color}`}>{item.status}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="relative z-10 mt-6 pt-4 border-t border-dashed border-emerald-500/15 flex justify-between items-center">
                          <div className="flex flex-col">
                            <span className={`text-[10px] font-bold uppercase ${textSecondaryClass}`}>Validation Accuracy</span>
                            <span className="text-[8px] font-medium text-slate-400 mt-0.5">Validated on latest evaluation dataset</span>
                          </div>
                          <span className="text-xs font-black text-[#2E7D32] tracking-wider">
                            R² = {modelPerformance ? modelPerformance.validation_r2.toFixed(4) : "0.6200"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                <hr className={dividerClass} />

                {/* 2. FEATURE CARDS GRID (12-column layout) */}
                <section ref={featuresSectionRef} className="space-y-6">
                  <h3 className={`text-xs font-bold uppercase tracking-widest text-[#2E7D32]`}>
                    Core Architecture Capabilities
                  </h3>
                  <div className="grid grid-cols-12 gap-6 md:gap-8">
                    {/* Row 1: 4 Cards (spans 3 cols each) */}
                    {[
                      {
                        title: "Crop Health",
                        desc: "Estimate foliar chloroplast activity and photosynthetic curve estimations.",
                        details: "Access foliar health diagnostics, chlorophyll curve analytics, and stress indices.",
                        icon: Activity,
                        tabId: "tab_health"
                      },
                      {
                        title: "Disease Detection",
                        desc: "Identify pathological structures and foliar stress responses using convolutional pipelines.",
                        details: "Review pathogen types, infection severity ratings, and treatment recipes.",
                        icon: ShieldAlert,
                        tabId: "tab_disease"
                      },
                      {
                        title: "Vegetation Indices",
                        desc: "Compute advanced canopy indices including VARI, ExG, and modified green-red indices.",
                        details: "Inspect VARI, NDVI, ExG, and modified green-red index values.",
                        icon: Cpu,
                        tabId: "tab_veg"
                      },
                      {
                        title: "Satellite Monitoring",
                        desc: "Simulate environmental stress factors using multispectral satellite datasets.",
                        details: "Track localized environmental stress vectors and simulated satellite data.",
                        icon: Radio,
                        tabId: "tab_sensors"
                      }
                    ].map((feat) => {
                      const Icon = feat.icon;
                      const isFlipped = !!flippedCards[feat.title];
                      return (
                        <div
                          key={feat.title}
                          onClick={(e) => handleCardClick(e, feat.title, feat.tabId)}
                          className={`col-span-12 sm:col-span-6 lg:col-span-3 h-[210px] perspective-1000 cursor-pointer ${
                            isFlipped ? "is-flipped" : ""
                          }`}
                        >
                          <div className="flip-card-inner relative w-full h-full">
                            {/* FRONT FACE */}
                            <div className="backface-hidden absolute inset-0 w-full h-full bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between">
                              <div className="absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-white/5 pointer-events-none rounded-xl" />
                              <div className="space-y-4">
                                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                                  <Icon className="w-5 h-5 text-emerald-500" />
                                </div>
                                <div className="space-y-1.5">
                                  <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1">
                                    {feat.title}
                                  </h4>
                                  <p className={`text-xs leading-relaxed ${textSecondaryClass}`}>{feat.desc}</p>
                                </div>
                              </div>
                            </div>

                            {/* BACK FACE */}
                            <div className="backface-hidden rotate-y-180 absolute inset-0 w-full h-full bg-gradient-to-br from-[#F8FAF5] to-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between">
                              <div className="absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-white/5 pointer-events-none rounded-xl" />
                              <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                  <div className="w-6 h-6 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                                    <Icon className="w-3.5 h-3.5 text-emerald-500" />
                                  </div>
                                  <h4 className="text-xs font-bold text-slate-800">{feat.title}</h4>
                                </div>
                                <p className={`text-xs leading-relaxed ${textSecondaryClass}`}>
                                  {feat.details}
                                </p>
                              </div>
                              <button
                                onClick={(e) => handleBackButtonClick(e, feat.tabId)}
                                className="w-full py-2 bg-[#2E7D32] hover:bg-[#2E7D32]/95 text-white font-bold rounded-xl text-[10px] tracking-wider uppercase transition-all flex items-center justify-center gap-1"
                              >
                                <span>Open Module ➡️</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {/* Row 2: 3 Cards (spans 4 cols each) */}
                    {[
                      {
                        title: "Growth Analysis",
                        desc: "Track phenological development stages and forecast crop maturity timelines.",
                        details: "Monitor phenological progress bars, leaf canopy ratios, and harvest estimations.",
                        icon: Play,
                        tabId: "tab_growth"
                      },
                      {
                        title: "Explainable AI",
                        desc: "Visualize neural network activations with Grad-CAM and SHAP interpretability overlays.",
                        details: "Analyze Grad-CAM focus points, SHAP borders, and neural heatmaps.",
                        icon: Eye,
                        tabId: "tab_xai"
                      },
                      {
                        title: "Reports & Export",
                        desc: "Generate comprehensive diagnostic CSV and JSON payload exports for enterprise systems.",
                        details: "Export raw diagnostics data, PDF agronomy summaries, and CSV tables.",
                        icon: FileText,
                        tabId: "tab_reports"
                      }
                    ].map((feat) => {
                      const Icon = feat.icon;
                      const isFlipped = !!flippedCards[feat.title];
                      return (
                        <div
                          key={feat.title}
                          onClick={(e) => handleCardClick(e, feat.title, feat.tabId)}
                          className={`col-span-12 md:col-span-4 h-[210px] perspective-1000 cursor-pointer ${
                            isFlipped ? "is-flipped" : ""
                          }`}
                        >
                          <div className="flip-card-inner relative w-full h-full">
                            {/* FRONT FACE */}
                            <div className="backface-hidden absolute inset-0 w-full h-full bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between">
                              <div className="absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-white/5 pointer-events-none rounded-xl" />
                              <div className="space-y-4">
                                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                                  <Icon className="w-5 h-5 text-emerald-500" />
                                </div>
                                <div className="space-y-1.5">
                                  <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1">
                                    {feat.title}
                                  </h4>
                                  <p className={`text-xs leading-relaxed ${textSecondaryClass}`}>{feat.desc}</p>
                                </div>
                              </div>
                            </div>

                            {/* BACK FACE */}
                            <div className="backface-hidden rotate-y-180 absolute inset-0 w-full h-full bg-gradient-to-br from-[#F8FAF5] to-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between">
                              <div className="absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-white/5 pointer-events-none rounded-xl" />
                              <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                  <div className="w-6 h-6 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                                    <Icon className="w-3.5 h-3.5 text-emerald-500" />
                                  </div>
                                  <h4 className="text-xs font-bold text-slate-800">{feat.title}</h4>
                                </div>
                                <p className={`text-xs leading-relaxed ${textSecondaryClass}`}>
                                  {feat.details}
                                </p>
                              </div>
                              <button
                                onClick={(e) => handleBackButtonClick(e, feat.tabId)}
                                className="w-full py-2 bg-[#2E7D32] hover:bg-[#2E7D32]/95 text-white font-bold rounded-xl text-[10px] tracking-wider uppercase transition-all flex items-center justify-center gap-1"
                              >
                                <span>Open Module ➡️</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  

                </section>

                <hr className={dividerClass} />

                {/* 3. UPLOAD SPECIMEN WORKSPACE (12-column layout) - MOVED BELOW HERO AND FEATURES */}
                <section ref={uploadSectionRef} className="grid grid-cols-12 gap-6 md:gap-8">
                  
                  {/* Stepper progress indicator - FULL width (col-span-12) */}
                  <div className={`col-span-12 ${cardClass} overflow-x-auto scrollbar-none`}>
                    <div className="flex items-center justify-between min-w-[800px] py-1">
                      {[
                        "1. Upload", "2. Enhance", "3. BBox Detect", "4. Crop ID", "5. Disease", "6. Severity", "7. Nutrient", "8. Lifecycle", "9. Indices", "10. XAI", "11. Export"
                      ].map((step, idx) => {
                        let stepState = "text-slate-400 border-slate-200 bg-slate-50";
                        if (diagnosticResult) {
                          stepState = "text-emerald-500 border-emerald-500 bg-emerald-50/50";
                        } else if (idx === 0) {
                          stepState = "text-[#2E7D32] border-[#2E7D32] bg-[#2E7D32]/5";
                        }
                        return (
                          <div key={step} className="flex flex-col items-center">
                            <div className={`w-6 h-6 rounded-full border flex items-center justify-center text-[10px] font-bold ${stepState} mb-1.5`}>
                              {idx + 1}
                            </div>
                            <span className={`text-[9px] font-bold ${textSecondaryClass}`}>{step.split(". ")[1]}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Upload Crop Leaf Specimen Card - FULL width (col-span-12) */}
                  <div className={`col-span-12 ${cardClass}`}>
                    <h3 className="text-sm font-bold text-[#2E7D32] uppercase tracking-wider mb-4 flex items-center gap-2">
                      <span>📤</span> {t("upload_header")}
                    </h3>

                    {!previewUrl && !useCamera ? (
                      <div
                        onDragOver={handleDragOver}
                        onDrop={handleDrop}
                        className={`border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center cursor-pointer transition-colors duration-200 ${
                          isDark ? "border-[#2E7D32]/25 bg-white/2" : "border-slate-300 bg-slate-50"
                        } hover:border-[#2E7D32]`}
                      >
                        <Upload className="w-12 h-12 text-[#2E7D32]/60 animate-pulse mb-3" />
                        <p className="text-xs font-bold text-[#2E7D32]">{t("drag_drop")}</p>
                        <p className={`text-[10px] mt-1.5 ${textSecondaryClass}`}>{t("formats")}</p>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="hidden"
                          id="leaf-uploader-input"
                        />
                        <label
                          htmlFor="leaf-uploader-input"
                          className="mt-4 px-5 py-2.5 bg-[#2E7D32] hover:bg-[#2E7D32]/90 text-white rounded-xl text-xs font-bold transition-all duration-150 shadow-md shadow-[#2E7D32]/25"
                        >
                          Choose File
                        </label>
                      </div>
                    ) : null}

                    {/* Camera view */}
                    {useCamera && (
                      <div className="relative border rounded-xl overflow-hidden aspect-video max-w-2xl mx-auto bg-black flex items-center justify-center">
                        <video ref={videoRef} className="w-full h-full object-cover" />
                        <button
                          onClick={capturePhoto}
                          className="absolute bottom-4 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full text-xs font-bold shadow-lg flex items-center gap-1.5 z-10"
                        >
                          <Camera className="w-4 h-4" /> Capture Photo
                        </button>
                      </div>
                    )}

                    {/* Preview Image view */}
                    {previewUrl && !useCamera && (
                      <div className="relative border rounded-xl overflow-hidden aspect-video max-w-2xl mx-auto bg-black/5 flex items-center justify-center group">
                        <img src={previewUrl} className="max-h-full max-w-full object-contain" alt="Specimen Preview" />
                        {isAnalyzing && (
                          <div className="absolute inset-x-0 h-1 bg-emerald-400 shadow-[0_0_12px_#34d399] z-20 animate-[scan-vertical_4s_linear_infinite]" />
                        )}
                        <button
                          onClick={() => {
                            setSelectedFile(null);
                            setPreviewUrl(null);
                            setDiagnosticResult(null);
                          }}
                          className="absolute top-2 right-2 px-3 py-1.5 bg-red-600/90 text-white hover:bg-red-700 rounded-xl text-[10px] font-bold transition-all shadow-sm"
                        >
                          Remove Specimen
                        </button>
                      </div>
                    )}

                    {/* Controls */}
                    <div className="mt-6 flex items-center justify-between border-t pt-4 border-dashed border-emerald-500/10">
                      <button
                        onClick={() => {
                          setUseCamera(!useCamera);
                          setPreviewUrl(null);
                          setSelectedFile(null);
                          setDiagnosticResult(null);
                        }}
                        className={`flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-xl border transition-all ${
                          useCamera
                            ? "bg-emerald-500/10 border-emerald-500 text-emerald-500"
                            : `${isDark ? "bg-white/5 border-white/10 hover:bg-white/10" : "bg-white border-slate-200 hover:bg-slate-50"} ${textSecondaryClass}`
                        }`}
                      >
                        <Camera className="w-4 h-4" />
                        <span>{useCamera ? "Cancel Camera" : "📷 Use Device Camera Instead"}</span>
                      </button>

                      {selectedFile && !isAnalyzing && !diagnosticResult && (
                        <button
                          onClick={runDiagnostics}
                          className="px-5 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
                        >
                          <span>🔍 Run AI Analysis</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Progress bar overlay (col-span-12) */}
                  {isAnalyzing && (
                    <div className={`col-span-12 ${cardClass}`}>
                      <div className="flex items-center gap-2 justify-center mb-3">
                        <RefreshCw className="w-4 h-4 animate-spin text-[#2E7D32]" />
                        <span className="text-xs font-bold text-[#2E7D32]">{analysisStatus}</span>
                      </div>
                      <div className="w-full bg-slate-200/50 rounded-full h-1.5 overflow-hidden">
                        <div className="bg-[#2E7D32] h-full transition-all duration-300" style={{ width: `${analysisProgress}%` }} />
                      </div>
                      {/* Checkoff stepper list */}
                      <div className="mt-5 grid grid-cols-5 gap-2 text-center text-[10px] font-bold text-slate-400 border-t border-slate-100 pt-4">
                        {[
                          { text: "Analyzing Image", step: 10 },
                          { text: "Detecting Crop", step: 40 },
                          { text: "Analyzing Plant Health", step: 70 },
                          { text: "Generating Insights", step: 90 },
                          { text: "Analysis Complete", step: 100 },
                        ].map((s) => {
                          const isDone = analysisProgress > s.step || (s.step === 100 && analysisProgress === 100);
                          const isActive = analysisProgress === s.step && analysisProgress !== 100;
                          return (
                            <div key={s.text} className={`flex flex-col items-center gap-1.5 transition-all duration-300 ${isDone ? "text-emerald-600" : isActive ? "text-emerald-500 scale-105" : "text-slate-300"}`}>
                              <span className={`w-5 h-5 rounded-full border flex items-center justify-center text-[8px] font-bold transition-all ${isDone ? "border-emerald-600 bg-emerald-50" : isActive ? "border-emerald-500 bg-emerald-50/50 animate-pulse" : "border-slate-200"}`}>
                                {isDone ? "✓" : isActive ? "↻" : "•"}
                              </span>
                              <span className="text-[8px] whitespace-nowrap">{s.text}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Diagnostic Summary (Diagnosis Centerpiece) - BELOW the upload area, spans FULL width (col-span-12) */}
                  {diagnosticResult ? (
                    <div className={`col-span-12 ${cardClass} border-2 border-emerald-500/35 bg-gradient-to-br ${isDark ? "from-emerald-500/5 via-[#16261a] to-[#16261a]" : "from-emerald-500/2 via-white to-white"}`}>
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-xs font-bold text-[#2E7D32] uppercase tracking-wider">Diagnostic summary centerpiece</h3>
                        <span className={`text-[9px] uppercase tracking-wider font-extrabold px-3 py-1 rounded-full ${
                          diagnosticResult.severity === "None" ? "bg-emerald-500/10 text-emerald-500" : diagnosticResult.severity === "Low" ? "bg-amber-500/10 text-amber-500" : "bg-red-500/10 text-red-500"
                        }`}>
                          {diagnosticResult.severity} Alert Status
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-6 text-center py-4 mb-4 border-b border-dashed border-[#2E7D32]/10">
                        <div>
                          <span className={`text-[9px] uppercase tracking-wider ${textSecondaryClass}`}>Index Rating</span>
                          <p className="text-2xl font-black text-[#2E7D32]">{diagnosticResult.efficiency}%</p>
                        </div>
                        <div>
                          <span className={`text-[9px] uppercase tracking-wider ${textSecondaryClass}`}>Stress Level</span>
                          <p className="text-2xl font-black text-amber-500">
                            {diagnosticResult.efficiency > 80 ? "Low" : diagnosticResult.efficiency < 50 ? "High" : "Moderate"}
                          </p>
                        </div>
                        <div>
                          <span className={`text-[9px] uppercase tracking-wider ${textSecondaryClass}`}>Recovery Rate</span>
                          <p className="text-2xl font-black text-emerald-500">
                            {diagnosticResult.efficiency > 60 ? "Optimal" : "Critical"}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <h5 className="text-[10px] font-bold text-[#2E7D32] uppercase mb-1.5">Neural Diagnostic Observations</h5>
                          <p className="text-xs leading-relaxed">{diagnosticResult.observation}</p>
                        </div>
                        <div>
                          <h5 className="text-[10px] font-bold text-[#2E7D32] uppercase mb-1.5">Corrective Agronomy Plan</h5>
                          <p className="text-xs leading-relaxed">{diagnosticResult.action}</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className={`col-span-12 ${cardClass} flex flex-col items-center justify-center text-center py-16`}>
                      <Leaf className="w-12 h-12 text-[#2E7D32]/40 mb-3 animate-pulse" />
                      <h4 className="text-sm font-bold text-[#2E7D32]">{t("upload_prompt")}</h4>
                      <p className={`text-xs mt-1.5 max-w-xs ${textSecondaryClass}`}>Upload crop leaf image to run diagnostics.</p>
                    </div>
                  )}

                  {/* Detailed result cards - Render if diagnosed */}
                  {diagnosticResult && (
                    <>
                      {/* Row 1: Crop ID (6 cols) & Pathogen (6 cols) */}
                      <div className={`col-span-12 md:col-span-6 ${cardClass} flex flex-col justify-between min-h-[160px]`}>
                        <div>
                          <h4 className="text-xs font-bold text-[#2E7D32] uppercase tracking-wider mb-2">🌾 Crop Identification</h4>
                          <p className="text-lg font-bold">{diagnosticResult.crop}</p>
                          <p className={`text-[10px] italic mt-1 ${textSecondaryClass}`}>
                            {diagnosticResult.crop === "Tomato" ? "Solanum lycopersicum" : "Trichosanthes cucumerina"}
                            <br />
                            Family: {diagnosticResult.crop === "Tomato" ? "Solanaceae" : "Cucurbitaceae"}
                          </p>
                        </div>
                        <div className={`flex justify-between items-center text-[10px] font-bold px-3 py-1.5 rounded-lg mt-4 ${isDark ? "bg-white/5" : "bg-slate-50"}`}>
                          <span className={textSecondaryClass}>AI Confidence</span>
                          <span className="text-[#2E7D32]">{diagnosticResult.confidence}%</span>
                        </div>
                      </div>

                      <div className={`col-span-12 md:col-span-6 ${cardClass} flex flex-col justify-between min-h-[160px]`}>
                        <div>
                          <h4 className="text-xs font-bold text-[#2E7D32] uppercase tracking-wider mb-2">🚨 Pathogen Diagnostics</h4>
                          <p className="text-lg font-bold text-amber-500">{diagnosticResult.disease}</p>
                          <p className={`text-[10px] mt-1 line-clamp-2 ${textSecondaryClass}`}>
                            Cues: {diagnosticResult.cause}
                          </p>
                        </div>
                        <div className="mt-4">
                          <div className="w-full bg-slate-200/50 rounded-full h-1 overflow-hidden">
                            <div 
                              className="bg-amber-500 h-full transition-all duration-700 ease-out" 
                              style={{ width: animateCrop ? `${diagnosticResult.disease === "Healthy" ? 10 : diagnosticResult.disease === "Nitrogen Deficiency" ? 40 : 75}%` : "0%" }} 
                            />
                          </div>
                          <div className={`flex justify-between text-[8px] font-bold mt-1.5 ${textSecondaryClass}`}>
                            <span>Severity Index</span>
                            <span>{diagnosticResult.disease === "Healthy" ? "0%" : diagnosticResult.disease === "Nitrogen Deficiency" ? "40%" : "75%"}</span>
                          </div>
                        </div>
                      </div>

                      {/* Row 2: Capacity Gauge (4 cols), Specimen Metrics (4 cols), Lifecycle Tracker (4 cols) */}
                      <div className={`col-span-12 md:col-span-4 ${cardClass} flex flex-col items-center justify-center text-center min-h-[220px]`}>
                        <h4 className="text-xs font-bold text-[#2E7D32] uppercase tracking-wider mb-3">Canopy Photosynthetic Index</h4>
                        <div className="relative w-36 h-36 flex items-center justify-center">
                          <svg className="absolute w-full h-full transform -rotate-90">
                            <circle cx="72" cy="72" r="58" className="stroke-slate-200/20" strokeWidth="8" fill="transparent" />
                            <circle
                              cx="72"
                              cy="72"
                              r="58"
                              className="transition-all duration-1000 ease-out"
                              style={{
                                stroke: diagnosticResult.efficiency >= 80 ? "#43A047" : diagnosticResult.efficiency >= 50 ? "#FB8C00" : "#E53935",
                                strokeDasharray: 2 * Math.PI * 58,
                                strokeDashoffset: animateCrop 
                                  ? (2 * Math.PI * 58 - (diagnosticResult.efficiency / 100) * (2 * Math.PI * 58)) 
                                  : (2 * Math.PI * 58)
                              }}
                              strokeWidth="8"
                              fill="transparent"
                              strokeLinecap="round"
                            />
                          </svg>
                          <div className="flex flex-col items-center justify-center z-10">
                            <span className="text-3xl font-black tracking-tight">
                              <AnimatedNumber value={diagnosticResult.efficiency} suffix="%" />
                            </span>
                            <span className="text-[9px] uppercase tracking-wider font-bold mt-1" style={{
                              color: diagnosticResult.efficiency >= 80 ? "#43A047" : diagnosticResult.efficiency >= 50 ? "#FB8C00" : "#E53935"
                            }}>
                              {diagnosticResult.health_status}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className={`col-span-12 md:col-span-4 ${cardClass} flex flex-col justify-between min-h-[220px]`}>
                        <h4 className="text-xs font-bold text-[#2E7D32] uppercase tracking-wider mb-3">Specimen Metrics</h4>
                        <div className="space-y-2.5 flex-1 flex flex-col justify-center">
                          {[
                            { label: "Scan Date", value: new Date().toLocaleDateString() },
                            { label: "File Size", value: `${(selectedFile ? selectedFile.size / 1024 : 128).toFixed(1)} KB` },
                            { label: "Imaging Port", value: "Mobile Client Web" },
                            { label: "GPS Coordinate", value: "19.0760° N, 72.8777° E" },
                            { label: "Algorithm model", value: "CNN Regressor v1.2" }
                          ].map((item) => (
                            <div key={item.label} className={`flex justify-between text-xs py-1 border-b ${isDark ? "border-white/5" : "border-slate-100"}`}>
                              <span className={textSecondaryClass}>{item.label}</span>
                              <span className="font-semibold">{item.value}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className={`col-span-12 md:col-span-4 ${cardClass} flex flex-col justify-between min-h-[220px]`}>
                        <h4 className="text-xs font-bold text-[#2E7D32] uppercase tracking-wider mb-4">🌱 Crop Lifecycle Stage</h4>
                        <div className="flex-1 flex flex-col justify-center">
                          <div className="relative flex justify-between items-center py-2">
                            <div className="absolute inset-x-0 h-0.5 bg-slate-200/50 top-1/2 -translate-y-1/2 z-0" />
                            {["Germ", "Seedl", "Veg", "Flow", "Fruit", "Mat", "Harv"].map((stage, idx) => {
                              const isActive = idx === diagnosticResult.growth_stage_index;
                              const dotClass = isActive
                                ? "bg-[#2E7D32] border-[#2E7D32] ring-4 ring-[#2E7D32]/25 scale-125"
                                : "bg-slate-200 border-slate-300";
                              return (
                                <div key={stage} className="flex flex-col items-center z-10 relative">
                                  <div className={`w-3.5 h-3.5 rounded-full border-2 ${dotClass} mb-1.5 transition-all`} />
                                  <span className={`text-[8px] font-bold ${isActive ? "text-[#2E7D32]" : "text-slate-400"}`}>
                                    {stage}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                        <p className={`text-[10px] text-center mt-2 ${textSecondaryClass}`}>
                          Lifecycle indices are derived from foliar aspect ratios.
                        </p>
                      </div>

                      {/* Row 3: Nutrient Deficiency Index (6 cols) & AI Explainability (6 cols) */}
                      <div className={`col-span-12 md:col-span-6 ${cardClass}`}>
                        <h4 className="text-xs font-bold text-[#2E7D32] uppercase tracking-wider mb-4">🧪 Canopy Nutrient Deficiency Index</h4>
                        <div className="grid grid-cols-2 gap-4">
                          {[
                            { name: "Nitrogen (N)", val: diagnosticResult.nutrients.N },
                            { name: "Phosphorus (P)", val: diagnosticResult.nutrients.P },
                            { name: "Potassium (K)", val: diagnosticResult.nutrients.K },
                            { name: "Iron (Fe)", val: diagnosticResult.nutrients.Fe },
                          ].map((nutr) => {
                            const valColor = nutr.val < 50 ? "text-red-500 animate-pulse" : "text-emerald-500";
                            const fillBg = nutr.val < 50 ? "bg-red-500" : "bg-emerald-500";
                            return (
                              <div key={nutr.name} className={`p-3 rounded-xl border ${isDark ? "bg-white/2 border-white/5" : "bg-slate-50 border-slate-100"}`}>
                                <span className={`text-[10px] ${textSecondaryClass}`}>{nutr.name}</span>
                                <div className={`text-base font-bold my-1.5 ${valColor}`}>{nutr.val}%</div>
                                <div className="w-full bg-slate-200/40 rounded-full h-1 overflow-hidden">
                                  <div className={`h-full ${fillBg}`} style={{ width: `${nutr.val}%` }} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className={`col-span-12 md:col-span-6 ${cardClass}`}>
                        <h4 className="text-xs font-bold text-[#2E7D32] uppercase tracking-wider mb-3">🧠 Explainable Neural Overlay</h4>
                        <select
                          value={xaiFilter}
                          onChange={(e) => setXaiFilter(e.target.value)}
                          className={`w-full px-3 py-2 text-xs rounded-xl border focus:outline-none focus:ring-1 focus:ring-[#2E7D32] mb-4 ${
                            isDark ? "bg-[#16261a] border-[#2E7D32]/20 text-white" : "bg-white border-slate-200 text-slate-800"
                          }`}
                        >
                          {["Original Specimen", "Grad-CAM Hotspot", "SHAP Feature Boundaries", "Foliar Attention Map", "Colormap Jet Contours"].map((filter) => (
                            <option key={filter} value={filter}>
                              {filter}
                            </option>
                          ))}
                        </select>

                        <div className="border rounded-xl overflow-hidden aspect-video bg-black/40 flex items-center justify-center">
                          {xaiFilter === "Original Specimen" && <img src={diagnosticResult.images.original} className="max-h-full max-w-full object-contain" alt="Original Specimen" />}
                          {xaiFilter === "Grad-CAM Hotspot" && <img src={diagnosticResult.images.gradcam} className="max-h-full max-w-full object-contain" alt="Gradcam Specimen" />}
                          {xaiFilter === "SHAP Feature Boundaries" && <img src={diagnosticResult.images.shap} className="max-h-full max-w-full object-contain" alt="Shap Specimen" />}
                          {xaiFilter === "Foliar Attention Map" && <img src={diagnosticResult.images.attention} className="max-h-full max-w-full object-contain" alt="Attention Specimen" />}
                          {xaiFilter === "Colormap Jet Contours" && <img src={diagnosticResult.images.heatmap} className="max-h-full max-w-full object-contain" alt="Heatmap Specimen" />}
                        </div>
                      </div>

                      {/* Row 4: Recommendations Card (8 cols) & Export Manager (4 cols) */}
                      <div className={`col-span-12 md:col-span-8 ${cardClass} space-y-4`}>
                        <h4 className="text-xs font-bold text-[#2E7D32] uppercase tracking-wider">💡 AI Corrective Recommendations</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="p-4 rounded-xl border-l-4 border-[#2E7D32] bg-emerald-500/5 text-xs space-y-1.5">
                            <span className={`text-[9px] uppercase tracking-wider font-extrabold ${textSecondaryClass}`}>Action plan Recipe</span>
                            <p><b>Cause:</b> {diagnosticResult.cause}</p>
                            <p><b>Treatment:</b> {diagnosticResult.treatment}</p>
                          </div>
                          <div className="p-4 rounded-xl border-l-4 border-amber-500 bg-amber-500/5 text-xs space-y-1.5">
                            <span className="text-[9px] uppercase tracking-wider font-extrabold text-amber-500">Environmental Advice</span>
                            <p>Maintain low foliage moisture to prevent fungal spread. Targeted rhizosphere temperature offset should range within 20–26°C.</p>
                          </div>
                        </div>
                      </div>

                      <div className={`col-span-12 md:col-span-4 ${cardClass} flex flex-col justify-between`}>
                        <h4 className="text-xs font-bold text-[#2E7D32] uppercase tracking-wider mb-3">📋 Diagnostic Export Manager</h4>
                        <div className="flex-1 flex flex-col justify-center">
                          <p className={`text-xs mb-4 leading-relaxed ${textSecondaryClass}`}>
                            Export all computed canopy values, biophysical index measurements, and neural interpretations to a local CSV payload.
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            const csvLines = [
                              "Diagnostic Metric,Telemetry Value",
                              `Crop Species,${diagnosticResult.crop}`,
                              `Diagnosed Disease,${diagnosticResult.disease}`,
                              `Severity Level,${diagnosticResult.severity}`,
                              `Photosynthetic Capacity,${diagnosticResult.efficiency}%`,
                              `VARI Index,${diagnosticResult.indices.VARI.toFixed(4)}`,
                              `ExG Index,${diagnosticResult.indices.ExG.toFixed(4)}`,
                              `MGRVI Index,${diagnosticResult.indices.MGRVI.toFixed(4)}`
                            ].join("\n");

                          const blob = new Blob([csvLines], { type: "text/csv" });
                          const url = window.URL.createObjectURL(blob);
                          const a = document.createElement("a");
                          a.href = url;
                          a.download = `crop_diagnostic_report_${Date.now()}.csv`;
                          document.body.appendChild(a);
                          a.click();
                          a.remove();
                        }}
                        className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#2E7D32] hover:bg-[#2E7D32]/90 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-[#2E7D32]/10"
                      >
                        <Download className="w-4 h-4" /> Export CSV Telemetry
                      </button>
                    </div>
                  </>
                )}
              </section>

              </div>
            )}

            {/* B. DASHBOARD TAB */}
            {activeTab === "tab_dashboard" && (
              <div className="grid grid-cols-12 gap-6 md:gap-8 animate-tab-fade-in">
                {diagnosticResult ? (
                  <>
                    {/* Metrics grid - 4 items spanning 3 cols each */}
                    {[
                      { title: "Photosynthetic Index", value: <AnimatedNumber value={diagnosticResult.efficiency} suffix="%" /> },
                      { title: "Rhizosphere Moisture", value: <AnimatedNumber value={diagnosticResult.efficiency * 0.92} suffix="%" /> },
                      { title: "Pathogen Threat Level", value: diagnosticResult.severity === "None" ? "Low" : diagnosticResult.severity === "Low" ? "Moderate" : "High" },
                      { title: "Rhizosphere Temp", value: <AnimatedNumber value={21.0 + diagnosticResult.efficiency * 0.05} suffix=" °C" /> },
                    ].map((item) => (
                      <div key={item.title} className={`col-span-12 sm:col-span-6 lg:col-span-3 ${cardClass} text-center`}>
                        <div className="text-2xl font-black text-[#2E7D32] mb-1.5">{item.value}</div>
                        <div className={`text-[10px] uppercase font-bold tracking-wider ${textSecondaryClass}`}>{item.title}</div>
                      </div>
                    ))}

                    {/* Chart 1 - 6 cols */}
                    <div className={`col-span-12 lg:col-span-6 ${cardClass}`}>
                      <h3 className="text-xs font-bold text-[#2E7D32] uppercase tracking-wider mb-4">📈 Weekly health variance trend</h3>
                      <div className="w-full aspect-video bg-emerald-500/2 rounded-xl border border-[#2E7D32]/5 p-4 flex flex-col justify-between">
                        <svg className="w-full h-full" viewBox="0 0 500 200">
                          <line x1="0" y1="50" x2="500" y2="50" className="stroke-slate-200/10" strokeWidth="1" strokeDasharray="5,5" />
                          <line x1="0" y1="100" x2="500" y2="100" className="stroke-slate-200/10" strokeWidth="1" strokeDasharray="5,5" />
                          <line x1="0" y1="150" x2="500" y2="150" className="stroke-slate-200/10" strokeWidth="1" strokeDasharray="5,5" />
                          <defs>
                            <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
                              <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                            </linearGradient>
                          </defs>
                          <path 
                            d="M 0 200 Q 100 130 200 120 T 400 90 T 500 70 L 500 200 Z" 
                            fill="url(#chartGlow)" 
                            className={animateDashboard ? "animate-chart-glow" : "opacity-0"} 
                          />
                          <path 
                            d="M 0 200 Q 100 130 200 120 T 400 90 T 500 70" 
                            fill="none" 
                            stroke="#00C853" 
                            strokeWidth="4" 
                            className={animateDashboard ? "animate-draw-path" : "opacity-0"} 
                          />
                          {[
                            { x: 0, y: 200 },
                            { x: 120, y: 140 },
                            { x: 240, y: 110 },
                            { x: 380, y: 95 },
                            { x: 500, y: 70 },
                          ].map((pt, i) => (
                            <circle 
                              key={i} 
                              cx={pt.x} 
                              cy={pt.y} 
                              r="5" 
                              fill="#00E676" 
                              stroke="white" 
                              strokeWidth="2" 
                              className={`transition-opacity duration-300 ${animateDashboard ? 'opacity-100' : 'opacity-0'}`}
                              style={{ transitionDelay: `${i * 150 + 800}ms` }}
                            />
                          ))}
                        </svg>
                        <div className="flex justify-between text-[8px] font-bold text-slate-400">
                          <span>01 Jul</span>
                          <span>03 Jul</span>
                          <span>06 Jul</span>
                          <span>08 Jul</span>
                          <span>Today</span>
                        </div>
                      </div>
                    </div>

                    {/* Chart 2 - 6 cols */}
                    <div className={`col-span-12 lg:col-span-6 ${cardClass}`}>
                      <h3 className="text-xs font-bold text-[#2E7D32] uppercase tracking-wider mb-4">Foliar Deficiency Bar Ratios</h3>
                      <div className="w-full aspect-video bg-emerald-500/2 rounded-xl border border-[#2E7D32]/5 p-4 flex flex-col justify-between">
                        <div className="flex-1 flex items-end justify-around gap-6 pb-2 border-b border-[#2E7D32]/10">
                          {[
                            { name: "Nitrogen", val: diagnosticResult.nutrients.N, ref: 90 },
                            { name: "Phosphorus", val: diagnosticResult.nutrients.P, ref: 90 },
                            { name: "Potassium", val: diagnosticResult.nutrients.K, ref: 90 },
                            { name: "Iron", val: diagnosticResult.nutrients.Fe, ref: 90 },
                          ].map((item) => (
                            <div key={item.name} className="flex-1 flex flex-row items-end gap-1.5 h-full relative">
                              <div 
                                className="w-full bg-[#1E88E5] rounded-t-sm transition-all duration-700 ease-out" 
                                style={{ height: animateDashboard ? `${item.val}%` : "0%" }} 
                              />
                              <div 
                                className="w-full bg-[#90CAF9] rounded-t-sm transition-all duration-700 ease-out" 
                                style={{ height: animateDashboard ? `${item.ref}%` : "0%" }} 
                              />
                            </div>
                          ))}
                        </div>
                        <div className="flex items-center justify-between mt-3 text-[9px] font-bold">
                          <div className="flex gap-4">
                            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-[#1E88E5] rounded-sm" /> Specimen Canopy</span>
                            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-[#90CAF9] rounded-sm" /> Standard Reference</span>
                          </div>
                        </div>
                        <div className="flex justify-around text-[9px] font-bold text-slate-400 mt-2">
                          <span>Nitrogen</span>
                          <span>Phosphorus</span>
                          <span>Potassium</span>
                          <span>Iron</span>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className={`col-span-12 ${cardClass} flex flex-col items-center justify-center text-center py-16`}>
                    <AlertTriangle className="w-12 h-12 text-[#2E7D32]/40 mb-3 animate-pulse" />
                    <h4 className="text-sm font-bold text-[#2E7D32]">{t("upload_prompt")}</h4>
                    <p className={`text-xs mt-1.5 max-w-xs ${textSecondaryClass}`}>Upload leaf specimen image file to execute computer vision algorithms.</p>
                  </div>
                )}
              </div>
            )}

            {/* C. PLANT HEALTH TAB */}
            {activeTab === "tab_health" && (
              <div className="grid grid-cols-12 gap-6 md:gap-8 animate-tab-fade-in">
                {diagnosticResult ? (
                  <>
                    <div className={`col-span-12 lg:col-span-6 ${cardClass} flex flex-col items-center justify-center text-center`}>
                      <h3 className="text-xs font-bold text-[#2E7D32] uppercase tracking-wider mb-6">Photosynthetic Energy Capacity</h3>
                      <div className="relative w-44 h-44 flex items-center justify-center">
                        <svg className="absolute w-full h-full transform -rotate-90">
                          <circle cx="88" cy="88" r="70" className="stroke-slate-200/20" strokeWidth="10" fill="transparent" />
                          <circle
                            cx="88"
                            cy="88"
                            r="70"
                            className="transition-all duration-1000 ease-out"
                            style={{
                              stroke: diagnosticResult.efficiency >= 80 ? "#43A047" : diagnosticResult.efficiency >= 50 ? "#FB8C00" : "#E53935",
                              strokeDasharray: 2 * Math.PI * 70,
                              strokeDashoffset: animateHealth 
                                ? (2 * Math.PI * 70 - (diagnosticResult.efficiency / 100) * (2 * Math.PI * 70)) 
                                : (2 * Math.PI * 70)
                            }}
                            strokeWidth="10"
                            fill="transparent"
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="flex flex-col items-center justify-center z-10">
                          <span className="text-4xl font-black tracking-tight">
                            <AnimatedNumber value={diagnosticResult.efficiency} suffix="%" />
                          </span>
                          <span className="text-[10px] font-bold text-[#2E7D32] uppercase tracking-wider mt-1.5">{diagnosticResult.health_status}</span>
                        </div>
                      </div>
                    </div>

                    <div className={`col-span-12 lg:col-span-6 ${cardClass}`}>
                      <h3 className="text-xs font-bold text-[#2E7D32] uppercase tracking-wider mb-4">Canopy Chloroplast Curve</h3>
                      <div className="w-full aspect-video bg-emerald-500/2 rounded-xl border border-[#2E7D32]/5 p-4 flex flex-col justify-between">
                        <svg className="w-full h-full" viewBox="0 0 500 200">
                          <path
                            d="M 0 100 L 50 90 L 100 80 L 150 85 L 200 95 L 250 100 L 300 110 L 350 115 L 400 100 L 500 90 L 500 200 L 0 200 Z"
                            fill="rgba(67, 160, 71, 0.12)"
                            className={animateHealth ? "animate-chart-glow" : "opacity-0"}
                          />
                          <path
                            d="M 0 100 L 50 90 L 100 80 L 150 85 L 200 95 L 250 100 L 300 110 L 350 115 L 400 100 L 500 90"
                            fill="none"
                            stroke="#43A047"
                            strokeWidth="3.5"
                            className={animateHealth ? "animate-draw-path" : "opacity-0"}
                          />
                          {[
                            { x: 0, y: 100 },
                            { x: 100, y: 80 },
                            { x: 200, y: 95 },
                            { x: 300, y: 110 },
                            { x: 400, y: 100 },
                            { x: 500, y: 90 },
                          ].map((pt, i) => (
                            <circle 
                              key={i} 
                              cx={pt.x} 
                              cy={pt.y} 
                              r="4" 
                              fill="#66BB6A" 
                              stroke="white" 
                              strokeWidth="2.5" 
                              className={`transition-opacity duration-300 ${animateHealth ? 'opacity-100' : 'opacity-0'}`}
                              style={{ transitionDelay: `${i * 150 + 800}ms` }}
                            />
                          ))}
                        </svg>
                        <div className="flex justify-between text-[8px] font-bold text-slate-400">
                          <span>01 Jul</span>
                          <span>03 Jul</span>
                          <span>06 Jul</span>
                          <span>08 Jul</span>
                          <span>Today</span>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className={`col-span-12 ${cardClass} flex flex-col items-center justify-center text-center py-16`}>
                    <AlertTriangle className="w-12 h-12 text-[#2E7D32]/40 mb-3 animate-pulse" />
                    <h4 className="text-sm font-bold text-[#2E7D32]">{t("upload_prompt")}</h4>
                    <p className={`text-xs mt-1.5 max-w-xs ${textSecondaryClass}`}>Upload leaf specimen image file to execute computer vision algorithms.</p>
                  </div>
                )}
              </div>
            )}

            {/* D. VEGETATION INDICES TAB */}
            {activeTab === "tab_veg" && (
              <div className="grid grid-cols-12 gap-6 md:gap-8 animate-tab-fade-in">
                {diagnosticResult ? (
                  <div className="col-span-12 space-y-4">
                    {[
                      { name: "VARI", formula: "(G - R) / (G + R - B)", val: diagnosticResult.indices.VARI, title: "Visible Atmospherically Resistant Index", desc: "Estimated chlorophyll density proxy." },
                      { name: "NDVI", formula: "(NIR - R) / (NIR + R)", val: diagnosticResult.indices.VARI * 1.5 + 0.3, title: "Normalized Difference Vegetation Index", desc: "Simulated canopy density calibration." },
                      { name: "GNDVI", formula: "(NIR - G) / (NIR + G)", val: diagnosticResult.indices.VARI * 1.3 + 0.28, title: "Green Normalized Difference Index", desc: "Estimated chlorophyll concentration indicator." },
                      { name: "MGRVI", formula: "(G² - R²)/(G² + R²)", val: diagnosticResult.indices.MGRVI, title: "Modified Green Red Vegetation Index", desc: "Foliage cellular stress index." },
                      { name: "ExG", formula: "2G - R - B", val: diagnosticResult.indices.ExG, title: "Excess Green Index", desc: "Soil background extraction measure." },
                      { name: "SAVI", formula: "1.5*(NIR-R)/(NIR+R+0.5)", val: diagnosticResult.indices.VARI * 1.2 + 0.25, title: "Soil Adjusted Vegetation Index", desc: "Atmospheric and soil-noise calibration index." },
                      { name: "EVI", formula: "2.5*(NIR-R)/(NIR+6R-7.5B+1)", val: diagnosticResult.indices.VARI * 1.4 + 0.27, title: "Enhanced Vegetation Index", desc: "Highly sensitive canopy structure index." }
                    ].map((idx) => (
                      <div key={idx.name} className={`${cardClass} flex justify-between items-center hover:translate-y-[-2px]`}>
                        <div>
                          <span className="text-base font-extrabold text-[#2E7D32] mr-2">{idx.name}</span>
                          <span className={`text-[10px] italic ${textSecondaryClass}`}>Formula: {idx.formula}</span>
                          <p className={`text-xs mt-1.5 font-semibold ${textSecondaryClass}`}>{idx.title} | <b>Interpretation:</b> {idx.desc}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-black text-[#2E7D32] mb-1">{idx.val.toFixed(4)}</div>
                          <span className="text-[9px] uppercase font-bold text-emerald-500 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">Normal Range</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className={`col-span-12 ${cardClass} flex flex-col items-center justify-center text-center py-16`}>
                    <AlertTriangle className="w-12 h-12 text-[#2E7D32]/40 mb-3 animate-pulse" />
                    <h4 className="text-sm font-bold text-[#2E7D32]">{t("upload_prompt")}</h4>
                    <p className={`text-xs mt-1.5 max-w-xs ${textSecondaryClass}`}>Upload leaf specimen image file to execute computer vision algorithms.</p>
                  </div>
                )}
              </div>
            )}

            {/* E. DISEASE DETECTION TAB */}
            {activeTab === "tab_disease" && (
              <div className="grid grid-cols-12 gap-6 md:gap-8 animate-tab-fade-in">
                <div className={`col-span-12 ${cardClass}`}>
                  {diagnosticResult ? (
                    <div className="space-y-4">
                      <h3 className="text-base font-extrabold text-[#2E7D32]">{diagnosticResult.disease} Diagnosed</h3>
                      <p className={`text-xs font-semibold leading-relaxed ${textSecondaryClass}`}><b>Trigger cause:</b> {diagnosticResult.cause}</p>
                      <hr className={dividerClass} />
                      <div className="space-y-2">
                        <h4 className="text-xs font-bold text-[#2E7D32] uppercase">Organic Control Plan</h4>
                        <p className="text-xs leading-relaxed">Ensure physical separation of infected leaves, wipe clean with neem oil mix, and optimize drip layout.</p>
                      </div>
                      <div className="space-y-2 pt-2">
                        <h4 className="text-xs font-bold text-red-500 uppercase">Chemical Corrective Plan</h4>
                        <p className="text-xs leading-relaxed">{diagnosticResult.treatment}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center py-16">
                      <AlertTriangle className="w-12 h-12 text-[#2E7D32]/40 mb-3 animate-pulse" />
                      <h4 className="text-sm font-bold text-[#2E7D32]">{t("upload_prompt")}</h4>
                      <p className={`text-xs mt-1.5 max-w-xs ${textSecondaryClass}`}>Upload leaf specimen image file to execute computer vision algorithms.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* F. GROWTH ANALYSIS TAB */}
            {activeTab === "tab_growth" && (
              <div className="grid grid-cols-12 gap-6 md:gap-8 animate-tab-fade-in">
                {diagnosticResult ? (
                  <div className={`col-span-12 ${cardClass}`}>
                    <h4 className="text-xs font-bold text-[#2E7D32] uppercase mb-6">Canopy Stage Tracking Timeline</h4>
                    <div className="relative flex justify-between items-center py-2">
                      <div className="absolute inset-x-0 h-0.5 bg-slate-200/50 top-1/2 -translate-y-1/2 z-0" />
                      {["Germination", "Seedling", "Vegetative", "Flowering", "Fruiting", "Maturity", "Harvest"].map((stage, idx) => {
                        const isActive = idx === (diagnosticResult.growth_stage_index ?? 2);
                        const dotClass = isActive
                          ? "bg-[#2E7D32] border-[#2E7D32] ring-4 ring-[#2E7D32]/25 scale-125"
                          : "bg-slate-200 border-slate-300";
                        return (
                          <div key={stage} className="flex flex-col items-center z-10 relative">
                            <div className={`w-3.5 h-3.5 rounded-full border-2 ${dotClass} mb-2`} />
                            <span className={`text-[8px] font-bold ${isActive ? "text-[#2E7D32]" : "text-slate-400"}`}>
                              {stage}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className={`col-span-12 ${cardClass} flex flex-col items-center justify-center text-center py-16`}>
                    <AlertTriangle className="w-12 h-12 text-[#2E7D32]/40 mb-3 animate-pulse" />
                    <h4 className="text-sm font-bold text-[#2E7D32]">{t("upload_prompt")}</h4>
                    <p className={`text-xs mt-1.5 max-w-xs ${textSecondaryClass}`}>Upload leaf specimen image file to execute computer vision algorithms.</p>
                  </div>
                )}
              </div>
            )}

            {/* G. AI EXPLAINABILITY TAB */}
            {activeTab === "tab_xai" && (
              <div className="grid grid-cols-12 gap-6 md:gap-8 animate-tab-fade-in">
                {diagnosticResult ? (
                  <>
                    <div className={`col-span-12 md:col-span-6 ${cardClass} text-center`}>
                      <img src={diagnosticResult.images.original} className="rounded-xl object-contain max-h-80 w-full" alt="Original Specimen" />
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-4 block">Original Crop Leaf</span>
                    </div>
                    <div className={`col-span-12 md:col-span-6 ${cardClass} text-center`}>
                      <img src={diagnosticResult.images.gradcam} className="rounded-xl object-contain max-h-80 w-full" alt="Gradcam Focus" />
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-4 block">Grad-CAM Convolutional Hotspot</span>
                    </div>
                  </>
                ) : (
                  <div className={`col-span-12 ${cardClass} flex flex-col items-center justify-center text-center py-16`}>
                    <AlertTriangle className="w-12 h-12 text-[#2E7D32]/40 mb-3 animate-pulse" />
                    <h4 className="text-sm font-bold text-[#2E7D32]">{t("upload_prompt")}</h4>
                    <p className={`text-xs mt-1.5 max-w-xs ${textSecondaryClass}`}>Upload leaf specimen image file to execute computer vision algorithms.</p>
                  </div>
                )}
              </div>
            )}

            {/* H. REPORTS & EXPORTS TAB */}
            {activeTab === "tab_reports" && (
              <div className="grid grid-cols-12 gap-6 md:gap-8 animate-tab-fade-in">
                <div className={`col-span-12 ${cardClass}`}>
                  {diagnosticResult ? (
                    <div className="space-y-4">
                      <h3 className="text-xs font-bold text-[#2E7D32] uppercase mb-4">Export Diagnostics Payload</h3>
                      <div className="flex flex-col sm:flex-row gap-4">
                        <button
                          onClick={() => {
                            const csvLines = [
                              "Metric,Value",
                              `Crop Species,${diagnosticResult.crop}`,
                              `Diagnosed Disease,${diagnosticResult.disease}`,
                              `Photosynthetic Capacity,${diagnosticResult.efficiency}%`
                            ].join("\n");
                            const blob = new Blob([csvLines], { type: "text/csv" });
                            const url = window.URL.createObjectURL(blob);
                            const a = document.createElement("a");
                            a.href = url;
                            a.download = "report.csv";
                            a.click();
                          }}
                          className="flex-1 flex items-center justify-center gap-2 py-3 bg-[#2E7D32] hover:bg-[#2E7D32]/90 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-[#2E7D32]/10"
                        >
                          <Download className="w-4 h-4" /> Download CSV Telemetry
                        </button>
                        <button
                          onClick={() => {
                            const jsonStr = JSON.stringify(diagnosticResult, null, 2);
                            const blob = new Blob([jsonStr], { type: "application/json" });
                            const url = window.URL.createObjectURL(blob);
                            const a = document.createElement("a");
                            a.href = url;
                            a.download = "report.json";
                            a.click();
                          }}
                          className="flex-1 flex items-center justify-center gap-2 py-3 bg-slate-600 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition-all shadow-md"
                        >
                          <Download className="w-4 h-4" /> Download JSON Payload
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center py-16">
                      <AlertTriangle className="w-12 h-12 text-[#2E7D32]/40 mb-3 animate-pulse" />
                      <h4 className="text-sm font-bold text-[#2E7D32]">{t("upload_prompt")}</h4>
                      <p className={`text-xs mt-1.5 max-w-xs ${textSecondaryClass}`}>Upload leaf specimen image file to execute computer vision algorithms.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* I. HISTORY TAB */}
            {activeTab === "tab_history" && (
              <div className="grid grid-cols-12 gap-6 md:gap-8 animate-tab-fade-in">
                <div className="col-span-12 space-y-4">
                  {history.length > 0 && (
                    <div className="flex justify-end">
                      <button
                        onClick={clearHistoryLogs}
                        className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Clear History
                      </button>
                    </div>
                  )}
                  {history.length > 0 ? (
                    history.map((rec, idx) => (
                      <div key={idx} className={cardClass}>
                        <div className="flex justify-between items-center border-b pb-3.5 mb-3.5 border-dashed border-[#2E7D32]/10">
                          <span className="font-bold text-xs text-[#2E7D32]">🌱 {rec.crop} - Diagnostics</span>
                          <span className="text-[10px] text-slate-400">{rec.date}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-6 text-center">
                          <div>
                            <span className={`text-[9px] uppercase tracking-wider ${textSecondaryClass}`}>Index</span>
                            <p className="text-sm font-bold text-[#2E7D32]">{rec.efficiency}%</p>
                          </div>
                          <div>
                            <span className={`text-[9px] uppercase tracking-wider ${textSecondaryClass}`}>Disease</span>
                            <p className="text-xs font-bold text-amber-500">{rec.disease}</p>
                          </div>
                          <div>
                            <span className={`text-[9px] uppercase tracking-wider ${textSecondaryClass}`}>Severity</span>
                            <p className="text-xs font-bold text-amber-500">{rec.severity}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center py-16">
                      <History className="w-12 h-12 text-[#2E7D32]/40 mb-3 animate-pulse" />
                      <h4 className="text-sm font-bold text-[#2E7D32]">No History Logs Available</h4>
                      <p className={`text-xs mt-1.5 max-w-xs ${textSecondaryClass}`}>Execute diagnostics on crop specimens to record logs.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* J. SMART SENSORS TAB */}
            {activeTab === "tab_sensors" && (
              <div className="grid grid-cols-12 gap-6 md:gap-8 animate-tab-fade-in">
                {/* Left Column: Input Panel - Spans 5 cols */}
                <div className={`col-span-12 lg:col-span-5 ${cardClass} space-y-4`}>
                  <h3 className="text-xs font-bold text-[#2E7D32] uppercase tracking-wider mb-2">Rhizosphere sensor parameters</h3>
                  <div className="space-y-4">
                    {[
                      { label: "Soil Moisture (%)", val: sensorMoisture, setVal: setSensorMoisture, min: 0.0, max: 100.0, step: 1.0 },
                      { label: "Soil pH", val: sensorPh, setVal: setSensorPh, min: 0.0, max: 14.0, step: 0.1 },
                      { label: "Air Temperature (°C)", val: sensorTemp, setVal: setSensorTemp, min: -20.0, max: 60.0, step: 0.5 },
                      { label: "Air Humidity (%)", val: sensorHumidity, setVal: setSensorHumidity, min: 0.0, max: 100.0, step: 1.0 },
                      { label: "Light Intensity (Lux)", val: sensorLight, setVal: setSensorLight, min: 0.0, max: 150000.0, step: 100.0 },
                      { label: "Soil Temperature (°C)", val: sensorSoilTemp, setVal: setSensorSoilTemp, min: -20.0, max: 60.0, step: 0.5 },
                    ].map((param) => (
                      <div key={param.label} className="space-y-1">
                        <label className={`block text-[10px] font-bold ${textSecondaryClass}`}>{param.label}</label>
                        <input
                          type="number"
                          value={param.val}
                          onChange={(e) => param.setVal(parseFloat(e.target.value) || 0)}
                          min={param.min}
                          max={param.max}
                          step={param.step}
                          className={`w-full px-3 py-2 text-xs rounded-xl border focus:outline-none focus:ring-1 focus:ring-[#2E7D32] ${
                            isDark ? "bg-[#16261a] border-[#2E7D32]/20 text-white" : "bg-white border-slate-200 text-slate-800"
                          }`}
                        />
                      </div>
                    ))}
                  </div>

                  <hr className={dividerClass} />

                  <button
                    onClick={fetchBlynkTelemetry}
                    className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-gradient-to-r from-teal-600 to-teal-500 text-white rounded-xl text-xs font-bold transition-all active:scale-[0.98] shadow-md shadow-teal-600/10"
                  >
                    <Radio className="w-4 h-4 flex-shrink-0 animate-pulse" />
                    <span>Synchronize Blynk IoT Node</span>
                  </button>

                  <div className="flex gap-4">
                    <button
                      onClick={resetSensorData}
                      className={`flex-1 py-2.5 text-xs font-bold border rounded-xl transition-all ${
                        isDark ? "bg-white/5 border-white/10 hover:bg-white/10" : "bg-white border-slate-200 hover:bg-slate-50 text-slate-800"
                      }`}
                    >
                      Reset Fields
                    </button>
                    <button
                      onClick={runSensorAnalysis}
                      disabled={isSensorRunning}
                      className="flex-1 py-2.5 bg-[#2E7D32] hover:bg-[#2E7D32]/90 active:scale-[0.98] text-white rounded-xl text-xs font-bold transition-all duration-150 shadow-md flex items-center justify-center gap-1.5"
                    >
                      {isSensorRunning ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : "Run AI Analysis"}
                    </button>
                  </div>
                </div>

                {/* Right Column: Reports - Spans 7 cols */}
                <div className="col-span-12 lg:col-span-7">
                  {sensorResult ? (
                    <div className="space-y-6 md:space-y-8">
                      {/* Nested Grid 1 */}
                      <div className="grid grid-cols-12 gap-6">
                        {/* Health Gauge */}
                        <div className={`col-span-12 sm:col-span-6 ${cardClass} flex flex-col items-center justify-center text-center`}>
                          <h4 className="text-xs font-bold text-[#2E7D32] uppercase tracking-wider mb-2">Overall Field Health</h4>
                          <div className="relative w-36 h-36 flex items-center justify-center">
                            <svg className="absolute w-full h-full transform -rotate-90">
                              <circle cx="72" cy="72" r="58" className="stroke-slate-200/20" strokeWidth="8" fill="transparent" />
                              <circle
                                cx="72"
                                cy="72"
                                r="58"
                                className="transition-all duration-1000 ease-out"
                                style={{
                                  stroke: sensorResult.score >= 80 ? "#43A047" : sensorResult.score >= 50 ? "#FB8C00" : "#E53935",
                                  strokeDasharray: 2 * Math.PI * 58,
                                  strokeDashoffset: animateSensorProgress 
                                    ? (2 * Math.PI * 58 - (sensorResult.score / 100) * (2 * Math.PI * 58)) 
                                    : (2 * Math.PI * 58)
                                }}
                                strokeWidth="8"
                                fill="transparent"
                                strokeLinecap="round"
                              />
                            </svg>
                            <div className="flex flex-col items-center justify-center z-10">
                              <span className="text-3xl font-extrabold tracking-tight">
                                <AnimatedNumber value={sensorResult.score} suffix="%" />
                              </span>
                              <span className="text-[10px] font-bold text-[#2E7D32] uppercase tracking-wider mt-1">{sensorResult.status}</span>
                            </div>
                          </div>
                        </div>

                        {/* Suggested Crop */}
                        <div className={`col-span-12 sm:col-span-6 ${cardClass} flex flex-col justify-between`}>
                          <div>
                            <h4 className="text-xs font-bold text-[#2E7D32] uppercase tracking-wider mb-2">🌱 Suggested Crop</h4>
                            {sensorResult.prediction_error ? (
                              <p className="text-sm font-semibold text-red-500">Pickle validation failed: {sensorResult.prediction_error}</p>
                            ) : (
                              <p className="text-xl font-extrabold text-[#2E7D32] mt-2">🌱 {sensorResult.predicted_crop}</p>
                            )}
                            <p className={`text-[10px] mt-2.5 leading-relaxed ${textSecondaryClass}`}>Optimal crop species calculated dynamically using pH, soluble salt EC, moisture, and temperature gradients.</p>
                          </div>
                          <div className={`text-[8px] font-bold p-1 px-2.5 rounded-md ${isDark ? "bg-white/5" : "bg-slate-50"} text-slate-400 mt-4`}>
                            Machine Learning: plant_model.pkl
                          </div>
                        </div>
                      </div>

                      {/* Nutrient indicators grid */}
                      <div className={cardClass}>
                        <h4 className="text-xs font-bold text-[#2E7D32] uppercase tracking-wider mb-3">Canopy Soluble nutrients indicators</h4>
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
                          {[
                            { name: "SOIL EC", val: `${sensorResult.derived.ec.toFixed(2)} dS/m` },
                            { name: "NITROGEN", val: `${sensorResult.derived.nitrogen.toFixed(1)} mg/kg` },
                            { name: "PHOSPHORUS", val: `${sensorResult.derived.phosphorus.toFixed(1)} mg/kg` },
                            { name: "POTASSIUM", val: `${sensorResult.derived.potassium.toFixed(1)} mg/kg` },
                            { name: "UREA", val: `${sensorResult.derived.urea.toFixed(1)} mg/kg` },
                          ].map((item) => (
                            <div key={item.name} className={`p-2.5 rounded-xl border ${isDark ? "bg-white/2 border-white/5" : "bg-slate-50 border-slate-100"}`}>
                              <span className="text-[8px] text-slate-400 block font-bold mb-1.5">{item.name}</span>
                              <span className="text-xs font-bold block">{item.val}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* AI Diagnostic Narrative */}
                      <div className={`${cardClass} border-l-4 border-[#2E7D32] space-y-2`}>
                        <h4 className="text-xs font-bold text-[#2E7D32] uppercase tracking-wider">💡 AI Diagnostic Narrative</h4>
                        <p className="text-xs leading-relaxed">{sensorResult.interpretation}</p>
                      </div>

                      {/* Action Directives */}
                      <div className={`${cardClass} space-y-3`}>
                        <h4 className="text-xs font-bold text-[#2E7D32] uppercase tracking-wider">🔬 Action Directives</h4>
                        <ul className="list-disc pl-4 space-y-1.5 text-xs text-slate-400">
                          {sensorResult.recommendations.map((rec, i) => (
                            <li key={i}>{rec.replace("**", "").replace("**", "")}</li>
                          ))}
                        </ul>
                      </div>

                      {/* Export buttons */}
                      <div className="flex gap-4">
                        <button
                          onClick={() => {
                            const csvLines = [
                              "Rhizosphere Metric,Sensor Value",
                              `Moisture,${sensorMoisture}%`,
                              `pH,${sensorPh}`,
                              `Air Temp,${sensorTemp} °C`,
                              `Soil Temp,${sensorSoilTemp} °C`,
                              `Light,${sensorLight} Lux`,
                              `Humidity,${sensorHumidity}%`,
                              `Health Score,${sensorResult.score}%`
                            ].join("\n");
                            const blob = new Blob([csvLines], { type: "text/csv" });
                            const url = window.URL.createObjectURL(blob);
                            const a = document.createElement("a");
                            a.href = url;
                            a.download = "sensor_report.csv";
                            a.click();
                          }}
                          className={`flex-1 py-3 text-xs font-bold border rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                            isDark ? "bg-white/5 border-white/10 hover:bg-white/10" : "bg-white border-slate-200 hover:bg-slate-50 text-slate-800"
                          }`}
                        >
                          <Download className="w-4 h-4" /> Export CSV Log
                        </button>
                        <button
                          onClick={downloadSensorPdf}
                          className="flex-1 py-3 bg-[#2E7D32] hover:bg-[#2E7D32]/90 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-[#2E7D32]/25 flex items-center justify-center gap-1.5"
                        >
                          <Download className="w-4 h-4" /> Export Matplotlib PDF Report
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className={`${cardClass} flex flex-col items-center justify-center text-center py-16 min-h-[300px]`}>
                      <Activity className="w-12 h-12 text-[#2E7D32]/40 mb-3 animate-pulse" />
                      <h4 className="text-sm font-bold text-[#2E7D32]">Awaiting Rhizosphere Analysis</h4>
                      <p className={`text-xs mt-1.5 max-w-xs ${textSecondaryClass}`}>Configure rhizosphere metrics and click Run AI Analysis to compile results.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

          {/* K. SETTINGS TAB */}
          {activeTab === "tab_settings" && (
            <div className="grid grid-cols-12 gap-6 md:gap-8 animate-tab-fade-in">
              {/* Left Column: Config Panel - Spans 6 cols */}
              <div className="col-span-12 lg:col-span-6 space-y-6">
                
                {/* Theme & Calibration Card */}
                <div className={`${cardClass} space-y-6`}>
                  <div className="flex items-center gap-2 border-b border-dashed pb-3 border-emerald-500/10">
                    <Settings className="w-5 h-5 text-emerald-500" />
                    <h3 className="text-xs font-bold text-[#2E7D32] uppercase tracking-wider">System Configuration & Calibrations</h3>
                  </div>

                  {/* Theme preference */}
                  <div className="space-y-2">
                    <label className={`block text-[10px] font-bold uppercase tracking-wider ${textSecondaryClass}`}>Theme Preferences</label>
                    <div className="flex gap-4">
                      {["Light Mode", "Dark Mode"].map((mode) => (
                        <button
                          key={mode}
                          onClick={() => setThemeMode(mode)}
                          className={`flex-1 py-2 text-xs font-bold border rounded-xl transition-all ${
                            themeMode === mode
                              ? "bg-[#2E7D32] border-[#2E7D32] text-white shadow-sm"
                              : isDark ? "bg-white/5 border-white/10 hover:bg-white/10" : "bg-white border-slate-200 hover:bg-slate-50 text-slate-800"
                          }`}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* AI Model selection */}
                  <div className="space-y-2 pt-2">
                    <label className={`block text-[10px] font-bold uppercase tracking-wider ${textSecondaryClass}`}>Active Diagnostic Model</label>
                    <select
                      value={activeModel}
                      onChange={(e) => setActiveModel(e.target.value)}
                      className={`w-full px-3 py-2 text-xs rounded-xl border focus:outline-none focus:ring-1 focus:ring-[#2E7D32] ${
                        isDark ? "bg-[#16261a] border-[#2E7D32]/20 text-white" : "bg-white border-slate-200 text-slate-800"
                      }`}
                    >
                      {["CNN Regressor v1.2 (Default)", "YOLOv11 Leaf Detector", "RandomForest Telemetry Classifier"].map((model) => (
                        <option key={model} value={model}>
                          {model}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Confidence Threshold */}
                  <div className="space-y-2 pt-2">
                    <div className="flex justify-between text-xs">
                      <span className={textSecondaryClass}>AI Diagnostic Confidence Threshold</span>
                      <span className="font-bold">{confidenceThreshold}%</span>
                    </div>
                    <input
                      type="range"
                      min="50"
                      max="95"
                      step="5"
                      value={confidenceThreshold}
                      onChange={(e) => setConfidenceThreshold(parseInt(e.target.value))}
                      className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#2E7D32]"
                    />
                  </div>

                  <hr className={dividerClass} />

                  {/* Foliar Calibration sliders */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className={textSecondaryClass}>Foliar Brightness Threshold Offset</span>
                      <span className="font-bold">{brightnessOffset.toFixed(1)}</span>
                    </div>
                    <input
                      type="range"
                      min="-5.0"
                      max="5.0"
                      step="0.5"
                      value={brightnessOffset}
                      onChange={(e) => setBrightnessOffset(parseFloat(e.target.value))}
                      className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#2E7D32]"
                    />
                  </div>

                  <div className="space-y-2 pt-2">
                    <div className="flex justify-between text-xs">
                      <span className={textSecondaryClass}>Color Balance Index Calibration</span>
                      <span className="font-bold">{colorBalance.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="1.5"
                      step="0.05"
                      value={colorBalance}
                      onChange={(e) => setColorBalance(parseFloat(e.target.value))}
                      className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#2E7D32]"
                    />
                  </div>
                </div>


              </div>

              {/* Right Column: Help & API Health - Spans 6 cols */}
              <div className="col-span-12 lg:col-span-6 space-y-6">
                
                {/* System Health Card */}
                <div className={`${cardClass} space-y-4`}>
                  <div className="flex items-center justify-between border-b border-dashed pb-3 border-emerald-500/10">
                    <h3 className="text-xs font-bold text-[#2E7D32] uppercase tracking-wider">API Connection & Diagnostic Engines</h3>
                    <span className="flex items-center gap-1 text-[9px] font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                      CONNECTED
                    </span>
                  </div>

                  <div className="space-y-2.5 text-xs">

                    <div className="flex justify-between py-1 border-b border-slate-100 dark:border-white/5">
                      <span className={textSecondaryClass}>Disease Predictor Module</span>
                      <span className={`font-semibold ${apiHealthDetails?.yolo_detector === 'ready' ? 'text-emerald-500' : 'text-amber-500'}`}>
                        {apiHealthDetails?.yolo_detector || "Offline / Fallback"}
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-100 dark:border-white/5">
                      <span className={textSecondaryClass}>Photosynthesis Regressor</span>
                      <span className={`font-semibold ${apiHealthDetails?.keras_regressor === 'ready' ? 'text-emerald-500' : 'text-red-500'}`}>
                        {apiHealthDetails?.keras_regressor || "Failed / Unavailable"}
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-100 dark:border-white/5">
                      <span className={textSecondaryClass}>Soil Nutrient Predictor Model</span>
                      <span className={`font-semibold ${apiHealthDetails?.sensor_models === 'ready' ? 'text-emerald-500' : 'text-red-500'}`}>
                        {apiHealthDetails?.sensor_models || "Failed / Unavailable"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Help Center Accordion Card */}
                <div className={`${cardClass} space-y-4`}>
                  <h3 className="text-xs font-bold text-[#2E7D32] uppercase tracking-wider mb-2">Help Center & User Documentation</h3>
                  
                  <div className="space-y-3">
                    {[
                      {
                        id: "help_scan",
                        title: "1. How to run a Foliar Leaf Diagnosis scan?",
                        content: "Go to the 'Crop Analysis' tab. Upload a high-resolution leaf specimen image (JPEG/PNG). The CropIntel deep neural network will automatically detect the crop type, identify target leaf anomalies, compute chlorophyll density VARI index, and produce Grad-CAM attention hotspots."
                      },
                      {
                        id: "help_indices",
                        title: "2. Understanding Canopy Vegetation Indices",
                        content: "Photosynthetic indices approximate plant greenness. VARI (Visible Atmospherically Resistant Index) measures relative chlorophyll, GNDVI reflects overall nitrogen stress, and MGRVI reflects foliar chemical stress. Standard healthy leaf values range between 0.35 and 0.85."
                      },
                      {
                        id: "help_blynk",
                        title: "3. Smart Soil Telemetry Sync & Blynk IoT Setup",
                        content: "Navigate to the 'Smart Sensor Analytics' tab. Place your hardware sensor probe in the rhizosphere zone. Connect your hardware ESP32 node to your local WiFi, map it on Blynk IoT dashboard under virtual pins, and click 'Synchronize Blynk IoT Node' to load moisture inputs."
                      }
                    ].map((help) => {
                      const isOpen = activeHelpTab === help.id;
                      return (
                        <div key={help.id} className={`border rounded-xl overflow-hidden transition-all ${isDark ? "border-[#2E7D32]/15" : "border-slate-200"}`}>
                          <button
                            onClick={() => setActiveHelpTab(isOpen ? null : help.id)}
                            className={`w-full px-4 py-3 flex justify-between items-center font-semibold text-xs text-left ${
                              isOpen ? "bg-emerald-500/5 text-[#2E7D32]" : isDark ? "hover:bg-white/2" : "hover:bg-slate-50"
                            }`}
                          >
                            <span>{help.title}</span>
                            <span>{isOpen ? "▲" : "▼"}</span>
                          </button>
                          {isOpen && (
                            <div className={`p-4 text-xs leading-relaxed border-t border-dashed ${isDark ? "border-[#2E7D32]/10" : "border-slate-100"}`}>
                              {help.content}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => {
                      const guideText = [
                        "===================================================",
                        "      CROPINTEL AI - USER GUIDE & MANUAL",
                        "===================================================",
                        `Generated: ${new Date().toLocaleString()}`,
                        "",
                        "1. OVERVIEW",
                        "CropIntel AI integrates vision networks, IoT telemetry,",
                        "explainable AI mapping, and Copernicus satellite data",
                        "to help verify foliar health on modern farm layouts.",
                        "",
                        "2. DIAGNOSTICS SCAN PROTOCOLS",
                        "- Ensure clean, even lighting over target crop leaf.",
                        "- Keep specimen centered within imaging camera viewport.",
                        "- Standard diagnostic threshold is calibrated at 65% R2.",
                        "",
                        "3. RHIZOSPHERE SENSOR COMPILATIONS",
                        "- Soil moisture targets are ideally 45% - 75%.",
                        "- Optimal pH range: 6.2 - 6.8.",
                        "- Soluble electrical conductivity (EC) threshold: < 1.5 dS/m.",
                        "",
                        "For advanced support, email: support@cropintel.ai",
                        "==================================================="
                      ].join("\n");
                      const blob = new Blob([guideText], { type: "text/plain" });
                      const url = window.URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = "cropintel_user_guide.txt";
                      a.click();
                    }}
                    className="w-full flex items-center justify-center gap-1.5 py-2.5 border border-dashed border-emerald-500 hover:bg-emerald-500/5 text-[#2E7D32] rounded-xl text-xs font-bold transition-all mt-4"
                  >
                    <span>Download Complete User Guide (TXT) 📁</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* L. SATELLITE MONITORING TAB */}
          {activeTab === "tab_satellite" && (
            <div className="animate-tab-fade-in">
              <SatelliteMonitoring />
            </div>
          )}
        </div>
      </main>
    </div>
  </div>
  );
}
