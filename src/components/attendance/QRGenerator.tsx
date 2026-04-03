import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { QrCode, RefreshCw, Clock, CheckCircle2 } from 'lucide-react';
import Button from '../ui/Button';
import { attendanceApi } from '../../services/api';

interface QRGeneratorProps {
  classId: string;
  className: string;
}

const QRGenerator: React.FC<QRGeneratorProps> = ({ classId, className }) => {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(900); // 15 min in seconds
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const generate = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await attendanceApi.generateQR(classId);
      setToken(res.token);
      setTimeLeft(res.expiresIn); // seconds

      // Render QR from token string
      const dataUrl = await QRCode.toDataURL(res.token, {
        width: 256,
        margin: 2,
        color: { dark: '#0A1628', light: '#FFFFFF' },
      });
      setQrDataUrl(dataUrl);

      // Start countdown
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            setQrDataUrl(null);
            setToken(null);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err: any) {
      setError(err.message || 'Failed to generate QR code');
    } finally {
      setIsLoading(false);
    }
  };

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const pct = (timeLeft / 900) * 100;
  const isExpired = timeLeft === 0 && token !== null;
  const isUrgent = timeLeft < 120 && timeLeft > 0;

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="text-center">
        <p className="text-neutral-gray-700 text-sm">
          Generate a QR code for <span className="font-semibold text-primary-navy">{className}</span>.
          Students scan it to mark attendance. Code expires in 15 minutes.
        </p>
      </div>

      {!qrDataUrl && !isLoading && (
        <div className="flex flex-col items-center gap-4 py-8">
          <div className="w-24 h-24 rounded-full bg-blue-50 flex items-center justify-center border-2 border-dashed border-primary-blue">
            <QrCode size={40} className="text-primary-blue" />
          </div>
          <Button onClick={generate} size="lg">
            <QrCode size={18} className="mr-2" />
            Generate QR Code
          </Button>
        </div>
      )}

      {isLoading && (
        <div className="flex flex-col items-center gap-3 py-8">
          <div className="w-20 h-20 border-4 border-primary-blue border-t-transparent rounded-full animate-spin" />
          <p className="text-neutral-gray-600 text-sm">Generating secure QR code…</p>
        </div>
      )}

      {qrDataUrl && !isExpired && (
        <div className="flex flex-col items-center gap-4">
          {/* QR Image */}
          <div className="relative p-3 bg-white border-4 border-primary-navy rounded-xl shadow-lg">
            <img src={qrDataUrl} alt="Attendance QR Code" className="w-56 h-56" />
            {isUrgent && (
              <div className="absolute inset-0 rounded-xl border-4 border-red-400 animate-pulse pointer-events-none" />
            )}
          </div>

          {/* Timer ring / bar */}
          <div className="w-full max-w-xs">
            <div className="flex justify-between text-xs text-neutral-gray-600 mb-1">
              <span className="flex items-center gap-1">
                <Clock size={12} />
                Time remaining
              </span>
              <span className={`font-mono font-bold ${isUrgent ? 'text-red-500' : 'text-primary-blue'}`}>
                {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
              </span>
            </div>
            <div className="w-full h-2 bg-neutral-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-2 rounded-full transition-all duration-1000 ${isUrgent ? 'bg-red-500' : 'bg-primary-blue'}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <Button onClick={generate} variant="outline" isLoading={isLoading}>
            <RefreshCw size={16} className="mr-2" />
            Refresh QR
          </Button>
        </div>
      )}

      {isExpired && (
        <div className="flex flex-col items-center gap-4 py-6">
          <div className="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center border-2 border-red-300">
            <Clock size={36} className="text-red-400" />
          </div>
          <p className="text-red-500 font-semibold">QR Code has expired</p>
          <Button onClick={generate}>
            <RefreshCw size={16} className="mr-2" />
            Generate New QR
          </Button>
        </div>
      )}

      {error && (
        <p className="text-red-500 text-sm text-center bg-red-50 border border-red-200 rounded-md px-4 py-2">
          {error}
        </p>
      )}

      {qrDataUrl && !isExpired && (
        <div className="flex items-center gap-2 text-xs text-green-700 bg-green-50 border border-green-200 rounded-md px-4 py-2">
          <CheckCircle2 size={14} />
          QR is active — display this on screen for students to scan
        </div>
      )}
    </div>
  );
};

export default QRGenerator;
