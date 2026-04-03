import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, CheckCircle2, XCircle, MapPin, Loader2 } from 'lucide-react';
import Button from '../ui/Button';
import { attendanceApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

interface QRScannerProps {
  studentId: string; // The student's record ID (not user ID)
}

type ScanState = 'idle' | 'starting' | 'scanning' | 'submitting' | 'success' | 'error';

const QRScanner: React.FC<QRScannerProps> = ({ studentId }) => {
  const { user } = useAuth();
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [scanState, setScanState] = useState<ScanState>('idle');
  const [message, setMessage] = useState('');
  const [locationStatus, setLocationStatus] = useState<'unknown' | 'getting' | 'got' | 'denied'>('unknown');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const scannedRef = useRef(false); // prevent double-fire

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        const state = scannerRef.current.getState();
        // 2 = SCANNING
        if (state === 2) {
          await scannerRef.current.stop();
        }
      } catch {
        // ignore
      }
    }
  };

  const getLocation = (): Promise<{ lat: number; lng: number } | null> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) return resolve(null);
      setLocationStatus('getting');
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const c = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setCoords(c);
          setLocationStatus('got');
          resolve(c);
        },
        () => {
          setLocationStatus('denied');
          resolve(null);
        },
        { timeout: 8000 }
      );
    });
  };

  const handleQRResult = async (decodedText: string) => {
    if (scannedRef.current) return;
    scannedRef.current = true;

    await stopScanner();
    setScanState('submitting');
    setMessage('');

    // Get GPS coords
    const location = await getLocation();

    try {
      const payload: any = { qrToken: decodedText, studentId };
      if (location) {
        payload.lat = location.lat;
        payload.lng = location.lng;
      }
      const res = await attendanceApi.markAttendance(payload);
      setScanState('success');
      setMessage(res.message || 'Attendance marked successfully!');
    } catch (err: any) {
      setScanState('error');
      setMessage(err.message || 'Failed to mark attendance.');
    }
  };

  const startScanner = async () => {
    scannedRef.current = false;
    setScanState('starting');
    setMessage('');

    // Small delay to let DOM render the `qr-reader` div
    await new Promise((r) => setTimeout(r, 100));

    try {
      const cameras = await Html5Qrcode.getCameras();
      if (!cameras || cameras.length === 0) {
        setScanState('error');
        setMessage('No camera found on this device.');
        return;
      }

      const config = { fps: 10, qrbox: { width: 220, height: 220 } };
      scannerRef.current = new Html5Qrcode('qr-reader');
      await scannerRef.current.start(
        { facingMode: 'environment' },
        config,
        handleQRResult,
        () => {} // silent error during scan attempts
      );
      setScanState('scanning');
    } catch (err: any) {
      setScanState('error');
      setMessage(err.message || 'Failed to start camera.');
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, []);

  const reset = () => {
    scannedRef.current = false;
    setCoords(null);
    setLocationStatus('unknown');
    setMessage('');
    setScanState('idle');
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="text-center">
        <p className="text-neutral-gray-700 text-sm">
          Scanning as <span className="font-semibold text-primary-navy">{user?.name}</span>. Point your camera at the teacher's QR code.
        </p>
      </div>

      {/* GPS indicator */}
      <div className={`flex items-center gap-2 text-xs px-3 py-1.5 rounded-full border ${
        locationStatus === 'got' ? 'bg-green-50 border-green-200 text-green-700'
        : locationStatus === 'getting' ? 'bg-blue-50 border-blue-200 text-blue-600'
        : locationStatus === 'denied' ? 'bg-yellow-50 border-yellow-200 text-yellow-700'
        : 'bg-neutral-gray-100 border-neutral-gray-300 text-neutral-gray-500'
      }`}>
        <MapPin size={12} />
        {locationStatus === 'got' && `GPS: ${coords?.lat.toFixed(4)}, ${coords?.lng.toFixed(4)}`}
        {locationStatus === 'getting' && 'Getting location…'}
        {locationStatus === 'denied' && 'Location denied (geo-fence may reject)'}
        {locationStatus === 'unknown' && 'Location not yet acquired'}
      </div>

      {/* QR viewfinder box */}
      {(scanState === 'starting' || scanState === 'scanning') && (
        <div className="relative w-72 h-72 rounded-xl overflow-hidden border-4 border-primary-navy shadow-lg bg-black">
          <div id="qr-reader" className="w-full h-full" />
          {/* Corner brackets overlay */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-4 left-4 w-8 h-8 border-t-4 border-l-4 border-white rounded-tl-sm" />
            <div className="absolute top-4 right-4 w-8 h-8 border-t-4 border-r-4 border-white rounded-tr-sm" />
            <div className="absolute bottom-4 left-4 w-8 h-8 border-b-4 border-l-4 border-white rounded-bl-sm" />
            <div className="absolute bottom-4 right-4 w-8 h-8 border-b-4 border-r-4 border-white rounded-br-sm" />
            {scanState === 'scanning' && (
              <div className="absolute left-8 right-8 h-0.5 bg-primary-blue opacity-80 animate-bounce"
                   style={{ top: '50%' }} />
            )}
          </div>
          {scanState === 'starting' && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60">
              <Loader2 size={36} className="text-white animate-spin" />
            </div>
          )}
        </div>
      )}

      {/* Idle state */}
      {scanState === 'idle' && (
        <div className="flex flex-col items-center gap-4 py-6">
          <div className="w-24 h-24 rounded-full bg-blue-50 flex items-center justify-center border-2 border-dashed border-primary-blue">
            <Camera size={40} className="text-primary-blue" />
          </div>
          <Button onClick={startScanner} size="lg">
            <Camera size={18} className="mr-2" />
            Start Camera & Scan
          </Button>
        </div>
      )}

      {/* Submitting */}
      {scanState === 'submitting' && (
        <div className="flex flex-col items-center gap-3 py-6">
          <Loader2 size={48} className="text-primary-blue animate-spin" />
          <p className="text-neutral-gray-600 text-sm">Marking attendance…</p>
        </div>
      )}

      {/* Success */}
      {scanState === 'success' && (
        <div className="flex flex-col items-center gap-4 py-6">
          <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center border-2 border-green-300">
            <CheckCircle2 size={40} className="text-green-500" />
          </div>
          <p className="text-green-700 font-semibold text-lg text-center">{message}</p>
          <Button onClick={reset} variant="outline">
            <Camera size={16} className="mr-2" />
            Scan Again
          </Button>
        </div>
      )}

      {/* Error */}
      {scanState === 'error' && (
        <div className="flex flex-col items-center gap-4 py-6">
          <div className="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center border-2 border-red-300">
            <XCircle size={40} className="text-red-400" />
          </div>
          <p className="text-red-600 font-semibold text-center max-w-xs">{message}</p>
          <Button onClick={reset} variant="outline">
            Try Again
          </Button>
        </div>
      )}

      {scanState === 'scanning' && (
        <Button variant="danger" size="sm" onClick={async () => { await stopScanner(); reset(); }}>
          Cancel
        </Button>
      )}
    </div>
  );
};

export default QRScanner;
