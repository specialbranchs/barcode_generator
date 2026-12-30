'use client';

import { forwardRef, useEffect } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Barcode from 'react-barcode';
import { jetbrainsMono, plusJakartaSans } from '@/app/fonts';

interface BarcodeLabelProps {
  name: string;
  bpNumber: string;
  widthMm?: number;
  heightMm?: number;
  onErrorChange?: (error: string | null) => void;
}

const MM_TO_CSS_PX = 3.7795275591;
const CODE128_ASCII_REGEX = /^[\x00-\x7F]+$/;
const INVALID_BP_MESSAGE =
  'BP Number contains unsupported characters. Use standard letters, numbers, or symbols (e.g., -, _, /).';

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

const BarcodeLabel = forwardRef<HTMLDivElement, BarcodeLabelProps>(
  function BarcodeLabel(
    { name, bpNumber, widthMm = 76.2, heightMm = 50.8, onErrorChange },
    ref
  ) {
    const trimmedName = name.trim();
    const trimmedBpNumber = bpNumber.trim();
    const isValidCode128 =
      trimmedBpNumber.length > 0 && CODE128_ASCII_REGEX.test(trimmedBpNumber);

    useEffect(() => {
      if (!trimmedBpNumber || isValidCode128) {
        onErrorChange?.(null);
      } else {
        onErrorChange?.(INVALID_BP_MESSAGE);
      }
    }, [trimmedBpNumber, isValidCode128, onErrorChange]);

    // Safe inner margins for Rongta RP400H 203 DPI thermal head alignment
    const padYMm = heightMm <= 26 ? 1.2 : heightMm <= 35 ? 1.8 : 3.0;
    const padXMm = widthMm <= 42 ? 1.8 : widthMm <= 60 ? 2.5 : 3.5;
    const innerHeightMm = Math.max(10, heightMm - padYMm * 2);

    // Proportional high-contrast thermal typography
    const baseNamePt = clamp(heightMm * 0.26, 7, 13);
    const nameFontPt =
      trimmedName.length > 26
        ? Math.max(6.5, baseNamePt * 0.82)
        : trimmedName.length > 18
          ? Math.max(7, baseNamePt * 0.9)
          : baseNamePt;
    const bpFontPt = clamp(heightMm * 0.23, 7, 11.5);

    // Reserve space for upper name & lower BP number and keep barcode sleek (capped at 19mm)
    const upperReserveMm = trimmedName ? (heightMm >= 30 && trimmedName.length > 22 ? 7.5 : 5.2) : 0;
    const lowerReserveMm = heightMm >= 45 ? 5.2 : 4.0;
    const gapReserveMm = trimmedName ? (heightMm >= 45 ? 3.2 : 1.6) : 1.2;
    const maxBarcodeHeightMm = heightMm >= 45 ? 19 : 16;
    const targetBarcodeHeightMm = clamp(
      innerHeightMm - upperReserveMm - lowerReserveMm - gapReserveMm,
      8,
      maxBarcodeHeightMm
    );
    const barcodeHeightPx = Math.round(targetBarcodeHeightMm * MM_TO_CSS_PX);
    const barModuleWidth = widthMm >= 70 ? 2 : widthMm >= 48 ? 1.5 : 1.2;
    const quietZonePx = widthMm <= 42 ? 5 : 8;

    return (
      <Box
        ref={ref}
        className={`${plusJakartaSans.variable} ${jetbrainsMono.variable} barcode-print-label`}
        sx={{
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          width: `${widthMm}mm`,
          height: `${heightMm}mm`,
          maxWidth: '100%',
          overflow: 'hidden',
          bgcolor: '#FFFFFF',
          color: '#000000',
          px: `${padXMm}mm`,
          py: `${padYMm}mm`,
          gap: heightMm >= 45 ? '1.6mm' : '0.6mm',
          textAlign: 'center',
          border: '1px solid #CBD5E1',
          borderRadius: '4px',
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.08)',
          '@media print': {
            maxWidth: 'none',
            border: 'none',
            borderRadius: 0,
            boxShadow: 'none',
          },
        }}
      >
        {/* Part 1 (Upper): Name */}
        {trimmedName && (
          <Typography
            component="div"
            data-testid="barcode-upper-name"
            sx={{
              flexShrink: 0,
              width: '100%',
              fontFamily: plusJakartaSans.style.fontFamily,
              fontSize: `${nameFontPt.toFixed(1)}pt`,
              fontWeight: 700,
              lineHeight: 1.12,
              color: '#000000',
              letterSpacing: '-0.01em',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitBoxOrient: 'vertical',
              WebkitLineClamp: heightMm >= 30 ? 2 : 1,
              wordBreak: 'break-word',
            }}
          >
            {trimmedName}
          </Typography>
        )}

        {/* Part 2 (Middle): react-barcode SVG generated strictly from bp_number */}
        <Box
          data-testid="barcode-middle-svg-wrapper"
          aria-label={`Barcode for BP Number ${trimmedBpNumber}`}
          sx={{
            flex: '0 1 auto',
            minHeight: 0,
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            '& svg': {
              display: 'block',
              maxWidth: '100%',
              maxHeight: '100%',
              width: 'auto',
              height: 'auto',
              shapeRendering: 'crispEdges',
            },
          }}
        >
          {isValidCode128 && (
            <Barcode
              value={trimmedBpNumber}
              format="CODE128"
              renderer="svg"
              displayValue={false}
              background="#FFFFFF"
              lineColor="#000000"
              width={barModuleWidth}
              height={barcodeHeightPx}
              margin={0}
              marginTop={0}
              marginBottom={0}
              marginLeft={quietZonePx}
              marginRight={quietZonePx}
            />
          )}
        </Box>

        {/* Part 3 (Lower): BP Number */}
        <Typography
          component="div"
          data-testid="barcode-lower-bp"
          sx={{
            flexShrink: 0,
            width: '100%',
            fontFamily: jetbrainsMono.style.fontFamily,
            fontSize: `${bpFontPt.toFixed(1)}pt`,
            fontWeight: 700,
            lineHeight: 1.12,
            color: '#000000',
            letterSpacing: widthMm <= 42 ? '0.04em' : '0.08em',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {trimmedBpNumber}
        </Typography>
      </Box>
    );
  }
);

export default BarcodeLabel;
