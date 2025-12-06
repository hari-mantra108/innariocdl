import React, { useRef, useState } from 'react';
import { Upload, Loader2, FolderInput } from 'lucide-react';
import { analyzePdf } from '../services/geminiService';
import { Song } from '../types';

interface FileUploadProps {
  onSongAdded: (song: Song) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onSongAdded }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const processFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    setIsProcessing(true);
    setStatusMessage(`Trovati ${files.length} file. Inizio analisi...`);

    // Process files sequentially
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.type !== 'application/pdf') {
        continue;
      }

      setStatusMessage(`(${i + 1}/${files.length}) Analisi: ${file.name}...`);

      try {
        const base64 = await fileToBase64(file);
        const analysis = await analyzePdf(base64);

        // Auto-generate tags
        const autoTags: string[] = [];
        
        // 1. Author Tag
        if (analysis.author && analysis.author.toLowerCase() !== "sconosciuto" && analysis.author.toLowerCase() !== "autore sconosciuto") {
          autoTags.push(analysis.author);
        }

        // 2. First Letter Tag (for A-Z filtering)
        if (analysis.title) {
          const firstLetter = analysis.title.charAt(0).toUpperCase();
          if (/[A-Z]/.test(firstLetter)) {
             autoTags.push(firstLetter);
          } else {
             autoTags.push("#"); // For numbers or symbols
          }
        }

        const newSong: Song = {
          id: crypto.randomUUID(),
          fileName: file.name,
          title: analysis.title,
          author: analysis.author,
          lyrics: "",
          tags: autoTags, // Apply auto tags here
          pdfDataUrl: base64,
          addedAt: Date.now(),
        };

        onSongAdded(newSong);
      } catch (error) {
        console.error(`Errore con ${file.name}:`, error);
      }
    }

    setIsProcessing(false);
    setStatusMessage('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (folderInputRef.current) folderInputRef.current.value = '';
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    processFiles(event.target.files);
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  return (
    <div className="w-full space-y-3">
      {/* Hidden Inputs */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="application/pdf"
        multiple
        className="hidden"
      />
      <input
        type="file"
        ref={folderInputRef}
        onChange={handleFileChange}
        {...({ webkitdirectory: "", directory: "" } as any)}
        multiple
        className="hidden"
      />
      
      {/* Main Action Area */}
      <div 
        className={`w-full flex flex-col items-center justify-center gap-4 p-8 border-2 border-dashed rounded-xl transition-all duration-300 ${
          isProcessing 
            ? 'bg-blue-50 border-blue-300 cursor-wait' 
            : 'border-slate-300 bg-white'
        }`}
      >
        {isProcessing ? (
          <>
            <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
            <div className="text-center">
              <p className="font-medium text-blue-700 text-lg">Lettura in corso...</p>
              <p className="text-sm text-blue-500 mt-1">{statusMessage}</p>
            </div>
          </>
        ) : (
          <div className="w-full flex flex-col gap-4">
             <div className="text-center mb-2">
                <h3 className="font-semibold text-slate-700">Importa Spartiti</h3>
                <p className="text-sm text-slate-500">Seleziona una cartella Drive o file singoli</p>
             </div>
             
             <div className="flex gap-4">
                <button
                  onClick={() => folderInputRef.current?.click()}
                  className="flex-1 flex flex-col items-center justify-center gap-2 p-4 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors group"
                >
                  <FolderInput className="w-8 h-8 text-indigo-600 group-hover:scale-110 transition-transform" />
                  <span className="font-medium text-indigo-700">Carica Cartella</span>
                </button>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 flex flex-col items-center justify-center gap-2 p-4 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors group"
                >
                  <Upload className="w-8 h-8 text-slate-600 group-hover:scale-110 transition-transform" />
                  <span className="font-medium text-slate-700">Seleziona File</span>
                </button>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};