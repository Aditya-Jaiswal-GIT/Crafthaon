import React, { useState } from 'react';
import Button from './Button';
import { Download, FileText, Loader2 } from 'lucide-react';
import { useToast } from './Toast';

interface PDFDownloadButtonProps {
  onDownload: () => Promise<any>;
  label?: string;
  filename?: string;
  className?: string;
  variant?: 'primary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

const PDFDownloadButton: React.FC<PDFDownloadButtonProps> = ({
  onDownload,
  label = 'Download Dossier',
  filename = 'report.pdf',
  className = '',
  variant = 'primary',
  size = 'md'
}) => {
  const [downloading, setDownloading] = useState(false);
  const { addToast } = useToast();

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const response = await onDownload();
      
      // Handle the blob
      const blob = new Blob([response], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      addToast('Document synthesized and downloaded', 'success');
    } catch (error) {
      console.error('PDF Download Error:', error);
      addToast('Synthesis Failure: Internal Logic Error', 'error');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Button
      onClick={handleDownload}
      isLoading={downloading}
      variant={variant}
      size={size}
      className={`rounded-2xl flex items-center justify-center gap-3 font-black uppercase tracking-[0.2em] text-[10px] shadow-xl ${className}`}
    >
      {downloading ? <Loader2 className="animate-spin" size={18} /> : <FileText size={18} />}
      {label}
    </Button>
  );
};

export default PDFDownloadButton;
