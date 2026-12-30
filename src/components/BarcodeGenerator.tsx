'use client';

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import Alert from '@mui/material/Alert';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import ClearRoundedIcon from '@mui/icons-material/ClearRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import PrintRoundedIcon from '@mui/icons-material/PrintRounded';
import QrCode2RoundedIcon from '@mui/icons-material/QrCode2Rounded';
import StraightenRoundedIcon from '@mui/icons-material/StraightenRounded';
import BarcodeLabel from './BarcodeLabel';
import {
  CUSTOM_LABEL_PRESET_ID,
  DEFAULT_LABEL_PRESET_ID,
  LABEL_PRESETS,
  RONGTA_MAX_HEIGHT_MM,
  RONGTA_MAX_PRINT_WIDTH_MM,
  RONGTA_MIN_HEIGHT_MM,
  RONGTA_MIN_WIDTH_MM,
  clampLabelHeightMm,
  clampLabelWidthMm,
  getBarcodePageStyle,
} from './utils';

const LABEL_STORAGE_KEY = 'rongta_rp400h_label_size_v2';

interface StoredLabelConfig {
  presetId: string;
  customWidthMm: number;
  customHeightMm: number;
}

export default function BarcodeGenerator() {
  const [name, setName] = useState('');
  const [bpNumber, setBpNumber] = useState('');
  const [barcodeError, setBarcodeError] = useState<string | null>(null);

  const [presetId, setPresetId] = useState<string>(DEFAULT_LABEL_PRESET_ID);
  const [customWidthInput, setCustomWidthInput] = useState<string>('76.2');
  const [customHeightInput, setCustomHeightInput] = useState<string>('50.8');

  const printRef = useRef<HTMLDivElement | null>(null);
  const bpInputRef = useRef<HTMLInputElement | null>(null);

  // Restore saved Rongta RP400H label size after hydration
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(LABEL_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<StoredLabelConfig>;
      if (
        typeof parsed.presetId === 'string' &&
        (parsed.presetId === CUSTOM_LABEL_PRESET_ID ||
          LABEL_PRESETS.some((p) => p.id === parsed.presetId))
      ) {
        setPresetId(parsed.presetId);
      }
      if (typeof parsed.customWidthMm === 'number') {
        setCustomWidthInput(String(clampLabelWidthMm(parsed.customWidthMm)));
      }
      if (typeof parsed.customHeightMm === 'number') {
        setCustomHeightInput(String(clampLabelHeightMm(parsed.customHeightMm)));
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  const activeDimensions = useMemo(() => {
    if (presetId === CUSTOM_LABEL_PRESET_ID) {
      return {
        widthMm: clampLabelWidthMm(Number(customWidthInput)),
        heightMm: clampLabelHeightMm(Number(customHeightInput)),
      };
    }
    const preset =
      LABEL_PRESETS.find((item) => item.id === presetId) ??
      LABEL_PRESETS.find((item) => item.id === DEFAULT_LABEL_PRESET_ID) ??
      LABEL_PRESETS[0];
    return {
      widthMm: preset.widthMm,
      heightMm: preset.heightMm,
    };
  }, [presetId, customWidthInput, customHeightInput]);

  const persistLabelConfig = useCallback(
    (nextPresetId: string, nextWidthInput: string, nextHeightInput: string) => {
      try {
        const config: StoredLabelConfig = {
          presetId: nextPresetId,
          customWidthMm: clampLabelWidthMm(Number(nextWidthInput)),
          customHeightMm: clampLabelHeightMm(Number(nextHeightInput)),
        };
        window.localStorage.setItem(LABEL_STORAGE_KEY, JSON.stringify(config));
      } catch {
        // Ignore storage write errors
      }
    },
    []
  );

  const trimmedName = name.trim();
  const trimmedBpNumber = bpNumber.trim();
  const hasInputs = Boolean(name || bpNumber);
  const canPrint = Boolean(trimmedBpNumber) && !barcodeError;

  const pageStyle = useMemo(
    () => getBarcodePageStyle(activeDimensions.widthMm, activeDimensions.heightMm),
    [activeDimensions.widthMm, activeDimensions.heightMm]
  );

  const handleErrorChange = useCallback((error: string | null) => {
    setBarcodeError(error);
  }, []);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: trimmedBpNumber ? `Barcode_${trimmedBpNumber}` : 'Finance_Barcode',
    pageStyle,
  });

  const handleClear = () => {
    setName('');
    setBpNumber('');
    setBarcodeError(null);
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (canPrint) {
      handlePrint();
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.default',
      }}
    >
      {/* Top Application Bar */}
      <AppBar
        position="static"
        color="inherit"
        elevation={0}
        sx={{
          bgcolor: 'background.paper',
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <Toolbar sx={{ maxWidth: 680, width: '100%', mx: 'auto', px: { xs: 2, sm: 3 } }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 38,
              height: 38,
              borderRadius: '8px',
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              mr: 1.5,
              flexShrink: 0,
            }}
          >
            <QrCode2RoundedIcon fontSize="small" />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h6" component="h1" sx={{ lineHeight: 1.2, color: 'text.primary' }}>
              SB Barcode Generator
            </Typography>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Main Single-Page Workspace */}
      <Container
        component="main"
        maxWidth="sm"
        sx={{
          flex: 1,
          py: { xs: 3, sm: 5 },
          px: { xs: 2, sm: 3 },
        }}
      >
        <Stack spacing={3}>
          {/* Input Section */}
          <Paper
            variant="outlined"
            sx={{
              p: { xs: 2.5, sm: 3.5 },
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                mb: 2.5,
              }}
            >
              <Box>
                <Typography variant="subtitle1" component="h2" color="text.primary">
                  Barcode Details
                </Typography>
              </Box>
              <Button
                size="small"
                color="secondary"
                startIcon={<ClearRoundedIcon fontSize="small" />}
                onClick={handleClear}
                disabled={!hasInputs}
                sx={{ flexShrink: 0, ml: 1 }}
              >
                Clear
              </Button>
            </Box>

            <Box component="form" onSubmit={handleFormSubmit} noValidate>
              <Stack spacing={2.5}>
                <TextField
                  id="name-input"
                  label="Name"
                  placeholder="Enter full name (e.g., Md. Faridul Islam)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      bpInputRef.current?.focus();
                    }
                  }}
                  helperText="Displayed on the upper section of the barcode"
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonOutlineRoundedIcon fontSize="small" color="action" />
                        </InputAdornment>
                      ),
                    },
                  }}
                />

                <TextField
                  id="bp-number-input"
                  inputRef={bpInputRef}
                  label="BP Number"
                  placeholder="Enter BP Number (e.g., BP-202600145)"
                  value={bpNumber}
                  onChange={(e) => {
                    const nextValue = e.target.value;
                    setBpNumber(nextValue);
                    if (!nextValue.trim()) {
                      setBarcodeError(null);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (canPrint) {
                        handlePrint();
                      }
                    }
                  }}
                  required
                  error={Boolean(barcodeError)}
                  helperText={
                    barcodeError ??
                    'Barcode is generated strictly from BP Number and displayed below it'
                  }
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <BadgeOutlinedIcon fontSize="small" color="action" />
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              </Stack>
            </Box>
          </Paper>

          {/* Barcode Preview & Print Section (Below Inputs) */}
          <Paper
            variant="outlined"
            sx={{
              p: { xs: 2.5, sm: 3.5 },
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                mb: 2,
              }}
            >
              <Typography variant="subtitle1" component="h2" color="text.primary">
                Generated Barcode
              </Typography>
              <Stack direction="row" spacing={1} alignItems="center">
                <Chip
                  label="Rongta RP400H"
                  size="small"
                  variant="outlined"
                  sx={{ fontWeight: 500, fontSize: '0.7rem' }}
                />
                <Chip
                  label="CODE 128"
                  size="small"
                  variant="outlined"
                  color={canPrint ? 'primary' : 'default'}
                  sx={{ fontWeight: 600, fontSize: '0.7rem', letterSpacing: '0.04em' }}
                />
              </Stack>
            </Box>

            <Divider sx={{ mb: 2.5 }} />

            {/* Label Size Selector (Rongta RP400H) */}
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.5}
              sx={{ mb: 2.5 }}
            >
              <TextField
                select
                size="small"
                id="label-size-select"
                label="Label Paper Size"
                value={presetId}
                onChange={(e) => {
                  const nextPreset = e.target.value;
                  setPresetId(nextPreset);
                  persistLabelConfig(nextPreset, customWidthInput, customHeightInput);
                }}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <StraightenRoundedIcon fontSize="small" color="action" />
                      </InputAdornment>
                    ),
                  },
                }}
              >
                {LABEL_PRESETS.map((preset) => (
                  <MenuItem key={preset.id} value={preset.id}>
                    {preset.label}
                  </MenuItem>
                ))}
                <MenuItem value={CUSTOM_LABEL_PRESET_ID}>Custom Size (mm)</MenuItem>
              </TextField>

              {presetId === CUSTOM_LABEL_PRESET_ID && (
                <Stack direction="row" spacing={1.5} sx={{ flexShrink: 0 }}>
                  <TextField
                    size="small"
                    type="number"
                    label="Width (mm)"
                    value={customWidthInput}
                    onChange={(e) => {
                      const nextWidth = e.target.value;
                      setCustomWidthInput(nextWidth);
                      persistLabelConfig(presetId, nextWidth, customHeightInput);
                    }}
                    onBlur={() => {
                      const clamped = String(clampLabelWidthMm(Number(customWidthInput)));
                      setCustomWidthInput(clamped);
                      persistLabelConfig(presetId, clamped, customHeightInput);
                    }}
                    slotProps={{
                      htmlInput: {
                        min: RONGTA_MIN_WIDTH_MM,
                        max: RONGTA_MAX_PRINT_WIDTH_MM,
                        step: 0.1,
                      },
                    }}
                    sx={{ width: { xs: '100%', sm: 112 } }}
                  />
                  <TextField
                    size="small"
                    type="number"
                    label="Height (mm)"
                    value={customHeightInput}
                    onChange={(e) => {
                      const nextHeight = e.target.value;
                      setCustomHeightInput(nextHeight);
                      persistLabelConfig(presetId, customWidthInput, nextHeight);
                    }}
                    onBlur={() => {
                      const clamped = String(clampLabelHeightMm(Number(customHeightInput)));
                      setCustomHeightInput(clamped);
                      persistLabelConfig(presetId, customWidthInput, clamped);
                    }}
                    slotProps={{
                      htmlInput: {
                        min: RONGTA_MIN_HEIGHT_MM,
                        max: RONGTA_MAX_HEIGHT_MM,
                        step: 0.1,
                      },
                    }}
                    sx={{ width: { xs: '100%', sm: 112 } }}
                  />
                </Stack>
              )}
            </Stack>

            {/* Preview Frame (1:1 Thermal Label Proportions) */}
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: 196,
                borderRadius: '10px',
                border: '1px dashed',
                borderColor: barcodeError ? 'error.main' : '#CBD5E1',
                bgcolor: '#F8FAFC',
                p: 2.5,
                overflowX: 'auto',
                transition: 'background-color 0.2s ease, border-color 0.2s ease',
              }}
            >
              {trimmedBpNumber ? (
                <>
                  <Box
                    sx={{
                      display: barcodeError ? 'none' : 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      width: '100%',
                    }}
                  >
                    <BarcodeLabel
                      ref={printRef}
                      name={name}
                      bpNumber={bpNumber}
                      widthMm={activeDimensions.widthMm}
                      heightMm={activeDimensions.heightMm}
                      onErrorChange={handleErrorChange}
                    />
                  </Box>
                  {barcodeError && (
                    <Alert severity="error" variant="outlined" sx={{ width: '100%' }}>
                      {barcodeError}
                    </Alert>
                  )}
                </>
              ) : (
                <Stack spacing={1} alignItems="center" sx={{ py: 2, textAlign: 'center' }}>
                  <QrCode2RoundedIcon sx={{ fontSize: 40, color: '#94A3B8' }} />
                  <Typography variant="body2" fontWeight={500} color="text.secondary">
                    Enter a BP Number above to generate the barcode
                  </Typography>
                  <Typography variant="caption" color="text.disabled">
                    Preview displays Name (upper), Barcode (middle), and BP Number (lower)
                  </Typography>
                </Stack>
              )}
            </Box>

            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: 'block', textAlign: 'center', mt: 1.5 }}
            >
              Print paper: {activeDimensions.widthMm} × {activeDimensions.heightMm} mm · In
              print dialog set Margins to <strong>None</strong>, Scale to{' '}
              <strong>100%</strong>, and match the label size in Rongta RP400H preferences.
            </Typography>

            {canPrint && !trimmedName && (
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: 'block', textAlign: 'center', mt: 0.75 }}
              >
                Tip: Add a Name above if you want it printed above the barcode.
              </Typography>
            )}

            {/* Print Action */}
            <Box sx={{ mt: 2.5 }}>
              <Button
                variant="contained"
                color="primary"
                size="large"
                fullWidth
                startIcon={<PrintRoundedIcon />}
                onClick={() => handlePrint()}
                disabled={!canPrint}
              >
                Print Barcode ({activeDimensions.widthMm} × {activeDimensions.heightMm} mm)
              </Button>
            </Box>
          </Paper>
        </Stack>
      </Container>

      {/* Footer */}
      <Box
        component="footer"
        sx={{
          bgcolor: 'background.paper',
          borderTop: 1,
          borderColor: 'divider',
          py: 2,
          px: { xs: 2, sm: 3 },
          textAlign: 'center',
        }}
      >
        <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.825rem' }}>
          Maintained and Developed by{' '}
          <Box component="span" sx={{ fontWeight: 600, color: 'text.primary' }}>
            AME, Md Faridul Islam. SB, ICT.
          </Box>
        </Typography>
      </Box>
    </Box>
  );
}
