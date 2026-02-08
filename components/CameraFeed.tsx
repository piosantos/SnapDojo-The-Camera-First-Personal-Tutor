import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Camera, Upload, RefreshCw, AlertCircle } from 'lucide-react';

interface CameraFeedProps {
  onCapture: (dataUrl: string, source: 'camera' | 'upload') => void;
}

export const CameraFeed: React.FC<CameraFeedProps> = ({ onCapture }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [streamActive, setStreamActive] = useState<boolean>(false);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setStreamActive(true);
        setError(null);
      }
    } catch (err) {
      console.error("Camera access error:", err);
      setError("Camera offline. Check permissions.");
      setStreamActive(false);
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      // Cleanup tracks
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [startCamera]);

  const handleSnap = () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    // Set canvas dimensions to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      onCapture(dataUrl, 'camera');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          onCapture(reader.result, 'upload');
        }
      };
      reader.readAsDataURL(file);
      // Reset the input value so the same file can be selected again
      e.target.value = '';
    }
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="relative group w-full h-64 md:h-80 bg-slate-900 rounded-lg border-2 border-cyan-900/50 overflow-hidden shadow-[0_0_15px_rgba(8,145,178,0.2)]">
      {/* Hidden Canvas for processing */}
      <canvas ref={canvasRef} className="hidden" />
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
        accept="image/*" 
        className="hidden" 
      />

      {/* Video Feed */}
      {error ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-red-400 bg-slate-950/90">
          <AlertCircle className="w-10 h-10 mb-2" />
          <p className="text-sm font-mono">{error}</p>
          <button 
            onClick={startCamera}
            className="mt-4 px-4 py-2 border border-red-500/50 hover:bg-red-500/20 rounded transition-colors"
          >
            Retry
          </button>
        </div>
      ) : (
        <video 
          ref={videoRef}
          autoPlay 
          playsInline 
          muted 
          className="w-full h-full object-cover opacity-90"
        />
      )}

      {/* Overlay UI */}
      <div className="absolute inset-0 pointer-events-none border border-cyan-500/20 rounded-lg">
        {/* Corner Brackets */}
        <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-cyan-400" />
        <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-cyan-400" />
        <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-cyan-400" />
        <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-cyan-400" />
        
        {/* Crosshair */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 opacity-50">
           <div className="absolute top-1/2 left-0 w-full h-[1px] bg-cyan-400" />
           <div className="absolute left-1/2 top-0 h-full w-[1px] bg-cyan-400" />
        </div>
      </div>

      {/* Controls */}
      <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4 items-center pointer-events-auto z-10">
        <button 
          onClick={triggerFileUpload}
          className="p-3 rounded-full bg-slate-900/80 border border-cyan-500/50 text-cyan-400 hover:bg-cyan-900/50 transition-all backdrop-blur-sm"
          title="Upload File"
        >
          <Upload className="w-5 h-5" />
        </button>

        <button 
          onClick={handleSnap}
          disabled={!streamActive}
          className="group/btn relative flex items-center justify-center w-16 h-16 rounded-full border-2 border-cyan-400 bg-slate-950/50 hover:bg-cyan-500/20 active:scale-95 transition-all shadow-[0_0_20px_rgba(34,211,238,0.3)] hover:shadow-[0_0_30px_rgba(34,211,238,0.6)]"
          title="SNAP"
        >
          <div className="w-12 h-12 rounded-full bg-cyan-400/20 group-hover/btn:bg-cyan-400/40 transition-colors" />
          <Camera className="absolute w-6 h-6 text-cyan-50" />
        </button>

        <button 
          onClick={startCamera}
          className="p-3 rounded-full bg-slate-900/80 border border-cyan-500/50 text-cyan-400 hover:bg-cyan-900/50 transition-all backdrop-blur-sm"
          title="Reset Camera"
        >
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};