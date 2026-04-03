import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import anime from 'animejs';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
}

const Modal: React.FC<ModalProps> = ({ 
  isOpen, 
  onClose, 
  title, 
  children, 
  size = 'md' 
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      
      anime({
        targets: backdropRef.current,
        opacity: [0, 1],
        duration: 300,
        easing: 'easeOutQuad'
      });

      anime({
        targets: modalRef.current,
        translateY: [20, 0],
        opacity: [0, 1],
        scale: [0.95, 1],
        duration: 400,
        easing: 'spring(1, 80, 15, 0)'
      });
    } else {
      document.body.style.overflow = 'auto';
    }
  }, [isOpen]);

  const handleClose = () => {
    anime({
      targets: modalRef.current,
      translateY: [0, 10],
      opacity: [1, 0],
      scale: [1, 0.98],
      duration: 200,
      easing: 'easeInQuad',
      complete: onClose
    });
    
    anime({
      targets: backdropRef.current,
      opacity: [1, 0],
      duration: 200,
      easing: 'easeInQuad'
    });
  };

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-2xl',
    lg: 'max-w-4xl',
    xl: 'max-w-6xl',
    full: 'max-w-[calc(100vw-2rem)] h-[calc(100vh-2rem)]'
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-hidden">
      {/* Backdrop */}
      <div 
        ref={backdropRef}
        className="absolute inset-0 bg-md-on-background/40 backdrop-blur-md opacity-0"
        onClick={handleClose}
      />
      
      {/* Modal Content */}
      <div 
        ref={modalRef}
        className={`relative w-full ${sizeClasses[size]} bg-white rounded-[40px] shadow-2xl border border-white/20 flex flex-col opacity-0 max-h-full`}
      >
        {/* Header */}
        <div className="px-8 py-6 flex items-center justify-between border-b border-md-outline/5">
          <h2 className="text-2xl font-display font-bold text-md-on-background">{title}</h2>
          <button 
            onClick={handleClose}
            className="p-2 rounded-full hover:bg-md-surface-container-high transition-colors text-md-outline"
          >
            <X size={24} />
          </button>
        </div>
        
        {/* Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;
