import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QrCodeViewProps {
  value: string;
  size?: number;
  className?: string;
  onDataUrlReady?: (dataUrl: string) => void;
}

export const QrCodeView: React.FC<QrCodeViewProps> = ({
  value,
  size = 180,
  className = '',
  onDataUrlReady,
}) => {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value, {
      width: Math.max(240, size * 2),
      margin: 2,
      color: {
        dark: '#161a32',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (!active) return;
        setDataUrl(url);
        onDataUrlReady?.(url);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [value, size, onDataUrlReady]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`rounded-xl bg-[#efeef9] animate-pulse flex items-center justify-center ${className}`}
      >
        <span className="material-symbols-outlined text-[#574140]">qr_code_2</span>
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt={`QR code for ${value}`}
      width={size}
      height={size}
      className={`rounded-xl bg-white ${className}`}
    />
  );
};
