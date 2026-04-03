import React from 'react';
import Modal from './Modal';
import Button from './Button';
import { AlertCircle, HelpCircle } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'info' | 'warning';
  isLoading?: boolean;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm Action',
  cancelLabel = 'Cancel',
  variant = 'danger',
  isLoading = false,
}) => {
  const getIcon = () => {
    switch (variant) {
      case 'danger':
        return <AlertCircle size={48} className="text-red-500" />;
      case 'warning':
        return <AlertCircle size={48} className="text-amber-500" />;
      default:
        return <HelpCircle size={48} className="text-md-primary" />;
    }
  };

  const getConfirmColor = () => {
    switch (variant) {
      case 'danger':
        return 'bg-red-600 hover:bg-red-700 shadow-red-500/20';
      case 'warning':
        return 'bg-amber-600 hover:bg-amber-700 shadow-amber-500/20';
      default:
        return 'bg-md-primary hover:bg-primary-navy shadow-md-primary/20';
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <div className="flex flex-col items-center text-center space-y-6">
        <div className={`p-4 rounded-[32px] ${variant === 'danger' ? 'bg-red-500/10' : variant === 'warning' ? 'bg-amber-500/10' : 'bg-md-primary/10'}`}>
          {getIcon()}
        </div>
        
        <div className="space-y-2">
          <h3 className="text-xl font-bold text-md-on-background">{title}</h3>
          <p className="text-sm text-md-on-surface-variant font-medium leading-relaxed italic opacity-80">
            {message}
          </p>
        </div>

        <div className="flex gap-4 w-full pt-4">
          <Button 
            variant="outline" 
            className="flex-1 rounded-2xl h-14 font-black uppercase tracking-widest text-[10px]" 
            onClick={onClose}
          >
            {cancelLabel}
          </Button>
          <Button 
            className={`flex-1 rounded-2xl h-14 font-black uppercase tracking-widest text-[10px] shadow-xl ${getConfirmColor()}`} 
            onClick={onConfirm}
            isLoading={isLoading}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmDialog;
