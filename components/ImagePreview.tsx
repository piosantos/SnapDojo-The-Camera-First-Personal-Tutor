import React from 'react';
import { Image as ImageIcon, XCircle } from 'lucide-react';
import { ImageState } from '../types';

interface ImagePreviewProps {
  imageState: ImageState | null;
  onClear: () => void;
}

export const ImagePreview: React.FC<ImagePreviewProps> = ({ imageState, onClear }) => {
  return (
    <div className="relative w-full h-64 md:h-80 bg-slate-900 rounded-lg border-2 border-dashed border-cyan-900/50 flex items-center justify-center overflow-hidden shadow-inner group">
      
      {imageState?.dataUrl ? (
        <>
          <img 
            src={imageState.dataUrl} 
            alt="Active Subject" 
            className="w-full h-full object-contain p-2"
          />
          <div className="absolute top-2 left-2 px-2 py-1 bg-black/70 border border-cyan-500/50 text-xs text-cyan-300 font-mono rounded">
            SOURCE: {imageState.source?.toUpperCase()}
          </div>
          <button 
            onClick={onClear}
            className="absolute top-2 right-2 text-red-400 hover:text-red-300 transition-colors bg-black/50 rounded-full p-1"
          >
            <XCircle className="w-5 h-5" />
          </button>
          
          {/* Cyberpunk Overlay Lines */}
          <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-10 bg-[length:100%_4px,3px_100%]" />
        </>
      ) : (
        <div className="flex flex-col items-center justify-center text-cyan-900">
          <ImageIcon className="w-16 h-16 mb-2 opacity-50" />
          <p className="text-sm font-mono tracking-widest uppercase">No Active Signal</p>
          <p className="text-xs text-cyan-900/50 mt-1">SNAP OR UPLOAD TO INITIALIZE</p>
        </div>
      )}
    </div>
  );
};