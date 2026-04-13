/**
 * Atlassian Design System (ADS) — hand-rolled token layer.
 * Color values from https://atlassian.design/foundations/color-new/
 * Dark-theme surface values from the ADS dark palette.
 */

export const ads = {
  // ─── Surfaces (light theme) ─────────────────────────────────────────────
  surface: '#FFFFFF',   // elevation.surface
  surfaceOverlay: '#FFFFFF',   // elevation.surface.overlay
  surfaceRaised: '#FFFFFF',   // elevation.surface.raised
  border: '#091E4224', // color.border

  // ─── Text ──────────────────────────────────────────────────────────────
  textPrimary: '#292929',   // color.text
  textSubtle: '#626F86',   // color.text.subtle
  textDisabled: '#091E424F', // color.text.disabled
  textInverse: '#f0f0f0',   // color.text.inverse

  // ─── Brand / Primary color ──────────────────────────────────────────────
  blue: '#015c2d',   // Primary brand
  blueHover: '#014522',   // Primary brand hover
  blueSubtle: '#E6F0EB',   // Subtle brand background
  blueText: '#015c2d',   // Brand text

  // ─── Status: Success ───────────────────────────────────────────────────
  greenBg: '#D3F1E7',   // color.background.success
  greenText: '#216E4E',   // color.text.success
  greenBold: '#1F845A',   // color.background.success.bold

  // ─── Status: Warning ───────────────────────────────────────────────────
  yellowBg: '#FFF7D6',   // color.background.warning
  yellowText: '#B38600',   // color.text.warning
  yellowBold: '#946F00',   // color.background.warning.bold

  // ─── Status: Danger ────────────────────────────────────────────────────
  redBg: '#FFEDEB',   // color.background.danger
  redText: '#AE2A19',   // color.text.danger
  redBold: '#C9372C',   // color.background.danger.bold

  // ─── Neutral ───────────────────────────────────────────────────────────
  neutralBg: '#091E420F',
  neutralText: '#44546F',

  // ─── Button subtle (ghost) ─────────────────────────────────────────────
  subtleBg: 'transparent',
  subtleHover: '#091E420F',
  subtleActive: '#091E4224',

  // ─── Radius ─────────────────────────────────────────────────────────────
  radius: '3px',
  radiusMd: '4px',

  // ─── Shadow / Elevation ─────────────────────────────────────────────────
  shadowOverlay: '0 8px 12px #0304045C, 0 0 1px #03040480',
  shadowRaised: '0 1px 1px #03040440, 0 0 1px #0304045C',
  shadowCard: '0 2px 4px #0304044D, 0 0 1px #03040433',

  // ─── Font ────────────────────────────────────────────────────────────────
  fontFamily: `Inter,-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif`,
};
