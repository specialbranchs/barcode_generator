export interface LabelPreset {
  id: string;
  label: string;
  widthMm: number;
  heightMm: number;
}

export const RONGTA_MAX_PRINT_WIDTH_MM = 104;
export const RONGTA_MIN_WIDTH_MM = 20;
export const RONGTA_MIN_HEIGHT_MM = 15;
export const RONGTA_MAX_HEIGHT_MM = 150;

export const LABEL_PRESETS: LabelPreset[] = [
  { id: '38x25', label: '38 × 25 mm (1.5" × 1")', widthMm: 38, heightMm: 25 },
  { id: '40x30', label: '40 × 30 mm', widthMm: 40, heightMm: 30 },
  { id: '50x25', label: '50 × 25 mm (2" × 1")', widthMm: 50, heightMm: 25 },
  { id: '50x30', label: '50 × 30 mm (2" × 1.2")', widthMm: 50, heightMm: 30 },
  { id: '58x40', label: '58 × 40 mm', widthMm: 58, heightMm: 40 },
  { id: '60x40', label: '60 × 40 mm', widthMm: 60, heightMm: 40 },
  { id: '76x51', label: '76.2 × 50.8 mm (3" × 2")', widthMm: 76.2, heightMm: 50.8 },
  { id: '100x50', label: '100 × 50 mm (4" × 2")', widthMm: 100, heightMm: 50 },
];

export const DEFAULT_LABEL_PRESET_ID = '76x51';
export const CUSTOM_LABEL_PRESET_ID = 'custom';

export function clampLabelWidthMm(value: number): number {
  if (!Number.isFinite(value)) return 76.2;
  return Math.min(RONGTA_MAX_PRINT_WIDTH_MM, Math.max(RONGTA_MIN_WIDTH_MM, value));
}

export function clampLabelHeightMm(value: number): number {
  if (!Number.isFinite(value)) return 50.8;
  return Math.min(RONGTA_MAX_HEIGHT_MM, Math.max(RONGTA_MIN_HEIGHT_MM, value));
}

export function getBarcodePageStyle(widthMm: number, heightMm: number): string {
  const safeWidth = clampLabelWidthMm(widthMm);
  const safeHeight = clampLabelHeightMm(heightMm);

  return `
    @page {
      size: ${safeWidth}mm ${safeHeight}mm landscape;
      margin: 0 !important;
    }

    @media print {
      *,
      *::before,
      *::after {
        box-sizing: border-box !important;
      }

      html,
      body {
        width: ${safeWidth}mm !important;
        height: ${safeHeight}mm !important;
        min-height: 0 !important;
        max-height: ${safeHeight}mm !important;
        margin: 0 !important;
        padding: 0 !important;
        overflow: hidden !important;
        background: #ffffff !important;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }

      body {
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
      }

      .barcode-print-label {
        width: ${safeWidth}mm !important;
        height: ${safeHeight}mm !important;
        margin: 0 !important;
        border: none !important;
        border-radius: 0 !important;
        box-shadow: none !important;
        overflow: hidden !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
        page-break-after: avoid !important;
        break-after: avoid !important;
      }

      .barcode-print-label svg {
        shape-rendering: crispEdges !important;
      }
    }
  `;
}

export const barcodePageStyle = getBarcodePageStyle(76.2, 50.8);
