"use client";

import React, { useEffect, useState, useRef } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Camera, CameraOff, AlertTriangle } from "lucide-react";

interface QRScannerProps {
  onScanSuccess: (decodedText: string) => void;
  onScanError?: (errorMessage: string) => void;
}

export const QRScanner: React.FC<QRScannerProps> = ({
  onScanSuccess,
  onScanError,
}) => {
  const [scannerActive, setScannerActive] = useState(false);
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
  const qrReaderId = "qr-reader-target";

  useEffect(() => {
    // Cleanup scanner on unmount
    return () => {
      stopScanner();
    };
  }, []);

  const startScanner = async () => {
    setPermissionError(null);
    setScannerActive(true);

    // Wait a brief tick for the DOM element to render
    setTimeout(async () => {
      try {
        const html5QrCode = new Html5Qrcode(qrReaderId);
        html5QrCodeRef.current = html5QrCode;

        const qrCodeSuccessCallback = (decodedText: string) => {
          onScanSuccess(decodedText);
          stopScanner();
        };

        const qrCodeErrorCallback = (errorMessage: string) => {
          if (onScanError) onScanError(errorMessage);
        };

        await html5QrCode.start(
          { facingMode: "environment" }, // Back camera by default
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
          },
          qrCodeSuccessCallback,
          qrCodeErrorCallback
        );
      } catch (err: any) {
        console.error("Error starting camera scanner:", err);
        setPermissionError(
          "Camera access denied or device has no camera. Please grant camera permission or enter asset tags manually."
        );
        setScannerActive(false);
      }
    }, 100);
  };

  const stopScanner = async () => {
    if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
      try {
        await html5QrCodeRef.current.stop();
      } catch (err) {
        console.error("Error stopping scanner:", err);
      }
    }
    setScannerActive(false);
    html5QrCodeRef.current = null;
  };

  return (
    <Card className="border border-slate-800 bg-slate-950/40 backdrop-blur-md shadow-glass max-w-md mx-auto">
      <CardHeader className="text-center pb-2">
        <CardTitle className="text-white font-semibold flex items-center justify-center space-x-2">
          <Camera className="h-5 w-5 text-blue-400" />
          <span>Scan Asset Tag / QR Code</span>
        </CardTitle>
        <CardDescription>
          Position the asset's QR code within the highlighted camera frame.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center p-6 space-y-4">
        {/* Scanner Feed Container */}
        {scannerActive ? (
          <div className="relative w-full aspect-square max-w-[280px] rounded-xl overflow-hidden border border-blue-500/30 bg-black shadow-[0_0_25px_rgba(59,130,246,0.15)]">
            <div id={qrReaderId} className="w-full h-full object-cover" />
            
            {/* Visual Guide Border */}
            <div className="absolute inset-0 border-[30px] border-slate-950/70 pointer-events-none flex items-center justify-center">
              <div className="w-[180px] h-[180px] border-2 border-dashed border-blue-400 animate-pulse rounded" />
            </div>
            
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-slate-950/80 border border-slate-800 px-2.5 py-1 rounded text-[10px] text-slate-300 font-medium whitespace-nowrap">
              Scanning live...
            </div>
          </div>
        ) : (
          <div className="w-full aspect-square max-w-[280px] rounded-xl border border-slate-850 bg-slate-950/60 flex flex-col items-center justify-center text-center p-6 relative">
            <CameraOff className="h-12 w-12 text-slate-700 mb-3" />
            <span className="text-xs text-slate-400 font-medium">Camera feed is inactive.</span>
            <span className="text-[10px] text-slate-600 mt-1 max-w-[200px]">Click below to activate your system camera.</span>
          </div>
        )}

        {/* Permission Error Message */}
        {permissionError && (
          <div className="flex items-start space-x-2 text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 p-3.5 rounded-lg max-w-xs">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <p className="leading-normal">{permissionError}</p>
          </div>
        )}

        {/* Trigger Controls */}
        <div className="w-full pt-2">
          {scannerActive ? (
            <Button
              variant="outline"
              onClick={stopScanner}
              className="w-full border-slate-800 text-slate-300 hover:bg-slate-900 text-xs font-semibold h-9"
            >
              Cancel Scan
            </Button>
          ) : (
            <Button
              onClick={startScanner}
              className="w-full text-xs font-semibold h-9 shadow-glass-glow"
            >
              Activate Camera Scan
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default QRScanner;
