import { encode } from "uqr";

type QrCodeProps = {
  value: string;
  className?: string;
};

export function QrCode({ value, className = "" }: QrCodeProps) {
  const qrCode = encode(value, { ecc: "M", border: 0 });
  const darkSquares: string[] = [];

  qrCode.data.forEach((row, y) => {
    row.forEach((isDark, x) => {
      if (isDark) {
        darkSquares.push(`M${x} ${y}h1v1h-1z`);
      }
    });
  });

  return (
    <svg
      viewBox={`0 0 ${qrCode.size} ${qrCode.size}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={`QR code for ${value}`}
      className={className}
    >
      <path d={darkSquares.join("")} fill="currentColor" />
    </svg>
  );
}
