import React, { useState, useEffect, useRef } from 'react';
import { X, ChevronLeft, ChevronRight, Loader2, ZoomIn, ZoomOut } from 'lucide-react';
import { Song } from '../types';
import * as pdfjsLib from 'pdfjs-dist';

// IMPORTANTE: Fissiamo la versione del worker alla 4.4.168 per allinearla a quella nel package.json.
// Utilizziamo unpkg che è affidabile per questo tipo di distribuzione.
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@4.4.168/build/pdf.worker.min.mjs`;

interface SongViewerProps {
  songs: Song[];
  initialSongId: string;
  onClose: () => void;
}

export const SongViewer: React.FC<SongViewerProps> = ({ songs, initialSongId, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(() => {
    const idx = songs.findIndex(s => s.id === initialSongId);
    return idx !== -1 ? idx : 0;
  });

  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [scale, setScale] = useState(1.5);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  
  const currentSong = songs[currentIndex];

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      if (containerRef.current) containerRef.current.scrollTop = 0;
    }
  };

  const handleNext = () => {
    if (currentIndex < songs.length - 1) {
      setCurrentIndex(prev => prev + 1);
      if (containerRef.current) containerRef.current.scrollTop = 0;
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, songs.length]);


  useEffect(() => {
    if (!currentSong) return;

    const loadPdf = async () => {
      try {
        setLoading(true);
        setError(null);
        setPdfDoc(null);
        
        // Pulizia stringa Base64: rimuove intestazioni data: se presenti
        let cleanBase64 = currentSong.pdfDataUrl;
        if (cleanBase64.includes(',')) {
            cleanBase64 = cleanBase64.split(',')[1];
        }

        // Fix per spazi o caratteri newline indesiderati
        cleanBase64 = cleanBase64.replace(/\s/g, '');

        const binaryString = atob(cleanBase64);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }

        const loadingTask = pdfjsLib.getDocument({ data: bytes });
        const doc = await loadingTask.promise;
        setPdfDoc(doc);
        setLoading(false);
      } catch (err: any) {
        console.error("Error loading PDF:", err);
        setError(err.message || "Errore sconosciuto caricando il PDF");
        setLoading(false);
      }
    };

    loadPdf();
  }, [currentSong?.id]);

  useEffect(() => {
    if (!pdfDoc) return;

    const renderPages = async () => {
      for (let i = 1; i <= pdfDoc.numPages; i++) {
        try {
            const page = await pdfDoc.getPage(i);
            const viewport = page.getViewport({ scale });
            const canvas = canvasRefs.current[i - 1];
            
            if (canvas) {
              const context = canvas.getContext('2d');
              if (context) {
                canvas.height = viewport.height;
                canvas.width = viewport.width;

                await page.render({
                  canvasContext: context,
                  viewport: viewport
                }).promise;
              }
            }
        } catch (renderError) {
            console.error(`Errore render pagina ${i}:`, renderError);
        }
      }
    };

    renderPages();
  }, [pdfDoc, scale]);

  if (!currentSong) return null;

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-slate-900 text-white animate-in fade-in duration-200">
      <div className="flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-slate-800 shrink-0 shadow-md">
        
        <div className="flex items-center gap-4 flex-1 overflow-hidden mr-4">
           <div className="flex items-center gap-1 shrink-0">
              <button 
                onClick={handlePrev}
                disabled={currentIndex === 0}
                className="p-2 hover:bg-slate-800 disabled:opacity-30 rounded-full transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <span className="text-xs font-mono text-slate-400 w-16 text-center">
                {currentIndex + 1} / {songs.length}
              </span>
              <button 
                onClick={handleNext}
                disabled={currentIndex === songs.length - 1}
                className="p-2 hover:bg-slate-800 disabled:opacity-30 rounded-full transition-colors"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
           </div>

           <div className="flex flex-col truncate">
             <h2 className="text-sm font-medium truncate text-white">{currentSong.title}</h2>
             <span className="text-xs text-slate-400 truncate">{currentSong.author}</span>
           </div>
        </div>
        
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center bg-slate-800 rounded-lg p-1 mr-2 hidden sm:flex">
            <button 
              onClick={() => setScale(s => Math.max(0.5, s - 0.2))}
              className="p-1.5 hover:bg-slate-700 rounded-md transition-colors"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs w-12 text-center font-mono">{Math.round(scale * 100)}%</span>
            <button 
              onClick={() => setScale(s => Math.min(3.0, s + 0.2))}
              className="p-1.5 hover:bg-slate-700 rounded-md transition-colors"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>

          <button 
            onClick={onClose}
            className="bg-red-500/10 hover:bg-red-500 hover:text-white text-red-400 p-2 rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      </div>

      <div 
        ref={containerRef}
        className="flex-1 overflow-auto bg-slate-900 flex flex-col items-center py-8 px-4"
      >
        {loading && (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-slate-400">
            <Loader2 className="w-10 h-10 animate-spin text-indigo-500" />
            <p>Caricamento spartito...</p>
          </div>
        )}

        {!loading && pdfDoc && (
          <div className="flex flex-col gap-4 shadow-2xl pb-10">
            {Array.from({ length: pdfDoc.numPages }, (_, index) => (
              <div key={index} className="relative bg-white shadow-lg">
                <canvas
                  ref={(el) => canvasRefs.current[index] = el}
                  className="block max-w-full"
                />
              </div>
            ))}
          </div>
        )}
        
        {!loading && !pdfDoc && (
          <div className="flex flex-col items-center justify-center mt-20 p-8 bg-slate-800 rounded-xl text-center max-w-md">
            <p className="text-red-400 font-bold mb-2">Impossibile caricare il PDF</p>
            <p className="text-slate-400 text-sm">{error}</p>
          </div>
        )}
      </div>
    </div>
  );
};