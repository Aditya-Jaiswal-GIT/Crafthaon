import React, { useState, useRef, useCallback } from 'react';
import Card from './Card';
import Button from './Button';
import { Upload, X, FileSpreadsheet, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import anime from 'animejs';

interface FileUploaderProps {
  onUpload: (file: File) => Promise<any>;
  accept?: string;
  maxSize?: number; // in MB
  label?: string;
  subtitle?: string;
  className?: string;
}

const FileUploader: React.FC<FileUploaderProps> = ({
  onUpload,
  accept = '.csv,.xlsx,.xls',
  maxSize = 10,
  label = 'Batch Spreadsheet Ingestion',
  subtitle = 'Institutional Class Cluster Migration Format (.XLSX, .CSV)',
  className = ''
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragging(true);
    } else if (e.type === 'dragleave') {
      setDragging(false);
    }
  }, []);

  const validateFile = (file: File) => {
    setError(null);
    if (!file) return false;
    
    // Check extension
    const ext = file.name.split('.').pop()?.toLowerCase();
    const allowed = accept.split(',').map(a => a.replace('.', '').toLowerCase());
    if (!allowed.includes(ext || '')) {
      setError(`Format Void: Expected ${accept}`);
      return false;
    }
    
    // Check size
    if (file.size > maxSize * 1024 * 1024) {
      setError(`Buffer Overload: Max ${maxSize}MB allowed`);
      return false;
    }
    
    return true;
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    
    const droppedFile = e.dataTransfer.files[0];
    if (validateFile(droppedFile)) {
      setFile(droppedFile);
    }
  }, [accept, maxSize]);

  const handleSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && validateFile(selectedFile)) {
      setFile(selectedFile);
    }
  };

  const clearFile = () => {
    setFile(null);
    setError(null);
    setProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async () => {
    if (!file) return;
    setLoading(true);
    
    // Simulating progress
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval);
          return prev;
        }
        return prev + 10;
      });
    }, 100);

    try {
      await onUpload(file);
      setProgress(100);
      anime({
        targets: '.success-badge',
        translateY: [20, 0],
        opacity: [0, 1],
        scale: [0.8, 1],
        duration: 800,
        easing: 'spring(1, 80, 12, 0)'
      });
    } catch (err: any) {
      setError(err.message || 'Transmission Synthesis Failure');
      setProgress(0);
    } finally {
      setLoading(false);
      clearInterval(interval);
    }
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <div 
        className={`relative h-64 border-2 border-dashed rounded-[40px] flex flex-col items-center justify-center p-8 transition-all duration-300 group overflow-hidden ${
          dragging ? 'border-md-primary bg-md-primary/5 scale-[1.02]' : 
          error ? 'border-red-500/30 bg-red-500/5' : 
          file ? 'border-green-500/30 bg-green-500/5' : 
          'border-md-outline/20 hover:border-md-primary/50'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input 
          ref={fileInputRef}
          type="file" 
          accept={accept} 
          onChange={handleSelect}
          className="absolute inset-0 opacity-0 cursor-pointer z-10"
        />

        {!file ? (
          <div className="flex flex-col items-center text-center">
            <div className={`w-16 h-16 rounded-[24px] flex items-center justify-center transition-all ${dragging ? 'scale-110 rotate-12 bg-md-primary text-white' : 'bg-md-primary/10 text-md-primary'}`}>
              <FileSpreadsheet size={32} />
            </div>
            <h4 className="mt-4 text-sm font-black text-md-on-background uppercase tracking-widest leading-loose">
               {label}
            </h4>
            <p className="text-[10px] uppercase font-black tracking-widest text-md-outline/60 mt-1">
              {subtitle}
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center relative z-20">
             <div className="w-16 h-16 rounded-[24px] bg-green-500/10 text-green-600 flex items-center justify-center shadow-lg success-indicator">
                <CheckCircle2 size={32} />
             </div>
             <p className="mt-4 text-xs font-black text-md-on-background italic">{file.name}</p>
             <p className="text-[10px] font-bold text-md-outline/60">{(file.size / (1024 * 1024)).toFixed(2)} MB Payload</p>
             <button 
               onClick={clearFile}
               className="mt-4 p-2 rounded-full hover:bg-black/5 text-md-outline transition-colors"
             >
               <X size={20} />
             </button>
          </div>
        )}

        {/* Backdrop Glow */}
        <div className="absolute top-[-20%] right-[-10%] w-32 h-32 bg-md-primary/5 rounded-full blur-3xl group-hover:scale-150 transition-all duration-1000"></div>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-600 animate-fadeIn">
          <AlertCircle size={18} />
          <span className="text-[10px] font-black uppercase tracking-widest">{error}</span>
        </div>
      )}

      {progress > 0 && progress < 100 && (
         <div className="h-1 w-full bg-md-surface-container rounded-full overflow-hidden">
            <div className="h-full bg-md-primary transition-all duration-300" style={{ width: `${progress}%` }}></div>
         </div>
      )}

      {file && !loading && progress < 100 && (
        <Button 
          className="w-full h-14 rounded-2xl shadow-xl shadow-md-primary/20 font-black uppercase tracking-[0.2em] text-[10px]"
          onClick={handleSubmit}
        >
          <Upload size={18} className="mr-2" />
          Synchronize Dossier
        </Button>
      )}

      {loading && (
        <Button disabled className="w-full h-14 rounded-2xl opacity-60 font-black uppercase tracking-widest text-[10px]">
          <Loader2 className="animate-spin mr-2" size={18} />
          Transmitting Data Frames...
        </Button>
      )}
    </div>
  );
};

export default FileUploader;
