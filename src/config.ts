/**
 * Single source of truth for shared constants, types, defaults and pure
 * derivations (margins, timings, JSON-schema fragments).
 *
 * Everything that was previously duplicated across index.ts, validator.ts,
 * render.js and the tool schemas now lives here exactly once.
 */

import { THEME_NAMES } from './themes.js';

export const PAPER_FORMATS = ['letter', 'a4', 'a3', 'a5', 'legal', 'tabloid'] as const;
export const PAPER_ORIENTATIONS = ['portrait', 'landscape'] as const;
export const WATERMARK_SCOPES = ['all-pages', 'first-page'] as const;
export const FOOTER_LOCALES = ['en', 'zh'] as const;

export interface MarginSettings {
  top?: string;
  right?: string;
  bottom?: string;
  left?: string;
}

export interface ConvertOptions {
  markdown?: string;
  inputPath?: string;
  outputFilename?: string;
  paperFormat?: string;
  paperOrientation?: string;
  paperBorder?: string;
  margin?: MarginSettings;
  watermark?: string;
  watermarkScope?: 'all-pages' | 'first-page';
  showPageNumbers?: boolean;
  theme?: string;
  customCss?: string;
  headerText?: string;
  footerText?: string;
  locale?: 'en' | 'zh';
  overwrite?: boolean;
  debug?: boolean;
}

/** The one place default values are defined. */
export const DEFAULTS = {
  outputFilename: 'output.pdf',
  paperFormat: 'letter',
  paperOrientation: 'portrait',
  paperBorder: '20mm',
  watermark: '',
  watermarkScope: 'all-pages',
  theme: 'default',
  customCss: '',
  showPageNumbers: false,
  headerText: '',
  footerText: '',
  locale: 'en',
  overwrite: false,
  debug: false,
} as const;

export type ResolvedOptions = {
  outputFilename: string;
  paperFormat: string;
  paperOrientation: string;
  paperBorder: string;
  margin?: MarginSettings;
  watermark: string;
  watermarkScope: 'all-pages' | 'first-page';
  theme: string;
  customCss: string;
  showPageNumbers: boolean;
  headerText: string;
  footerText: string;
  locale: 'en' | 'zh';
  overwrite: boolean;
  debug: boolean;
};

/** Apply DEFAULTS to a partial option object (single caller per tool path). */
export function resolveOptions(o: Partial<ConvertOptions> = {}): ResolvedOptions {
  return {
    outputFilename: o.outputFilename ?? DEFAULTS.outputFilename,
    paperFormat: o.paperFormat ?? DEFAULTS.paperFormat,
    paperOrientation: o.paperOrientation ?? DEFAULTS.paperOrientation,
    paperBorder: o.paperBorder ?? DEFAULTS.paperBorder,
    margin: o.margin,
    watermark: o.watermark ?? DEFAULTS.watermark,
    watermarkScope: o.watermarkScope ?? DEFAULTS.watermarkScope,
    theme: o.theme ?? DEFAULTS.theme,
    customCss: o.customCss ?? DEFAULTS.customCss,
    showPageNumbers: o.showPageNumbers ?? DEFAULTS.showPageNumbers,
    headerText: o.headerText ?? DEFAULTS.headerText,
    footerText: o.footerText ?? DEFAULTS.footerText,
    locale: o.locale ?? DEFAULTS.locale,
    overwrite: o.overwrite ?? DEFAULTS.overwrite,
    debug: o.debug ?? DEFAULTS.debug,
  };
}

/** Effective page margins: explicit margin wins per side, else paperBorder. */
export function resolveMargins(margin: MarginSettings | undefined, paperBorder: string) {
  return {
    top: margin?.top || paperBorder,
    right: margin?.right || paperBorder,
    bottom: margin?.bottom || paperBorder,
    left: margin?.left || paperBorder,
  };
}

export const TIMINGS = {
  baseLoadTimeout: 60000,
  maxLoadTimeout: 300000,
  baseRenderDelay: 7000,
  maxRenderDelay: 30000,
} as const;

/** Browser load timeout / render delay scaled by document size. */
export function computeTimings(charCount: number, lineCount: number) {
  return {
    loadTimeout: Math.min(
      TIMINGS.baseLoadTimeout + Math.floor(charCount / 10000) * 1000,
      TIMINGS.maxLoadTimeout
    ),
    renderDelay: Math.min(
      TIMINGS.baseRenderDelay + Math.floor(lineCount / 100) * 1000,
      TIMINGS.maxRenderDelay
    ),
  };
}

/**
 * Per-document JSON-schema fragments, shared by create_pdf_from_markdown,
 * batch_create_pdf documents[] and sharedConfig so descriptions, enums and
 * defaults can never drift apart.
 */
export const DOC_PROPERTIES = {
  markdown: {
    type: 'string',
    description: 'Markdown content to convert to PDF',
  },
  inputPath: {
    type: 'string',
    description:
      'Path to a local markdown file on disk to convert. Alternative to passing raw markdown string.',
  },
  outputFilename: {
    type: 'string',
    description:
      'Filename or path for the PDF (default: "output.pdf"). Absolute paths are used as-is; relative paths are placed under M2P_OUTPUT_DIR or HOME.',
  },
  paperFormat: {
    type: 'string',
    description: `Paper format for the PDF (default: ${DEFAULTS.paperFormat})`,
    enum: [...PAPER_FORMATS],
    default: DEFAULTS.paperFormat,
  },
  paperOrientation: {
    type: 'string',
    description: `Paper orientation for the PDF (default: ${DEFAULTS.paperOrientation})`,
    enum: [...PAPER_ORIENTATIONS],
    default: DEFAULTS.paperOrientation,
  },
  paperBorder: {
    type: 'string',
    description: `Uniform border margin for the PDF (default: ${DEFAULTS.paperBorder}). Use CSS units (cm, mm, in, px).`,
    pattern: '^[0-9]+(\\.[0-9]+)?(cm|mm|in|px)$',
    default: DEFAULTS.paperBorder,
  },
  margin: {
    type: 'object',
    description:
      'Asymmetric margins for the PDF (top, right, bottom, left). Overrides paperBorder when provided.',
    properties: {
      top: { type: 'string', description: 'Top margin (e.g. "25mm", "1in")' },
      right: { type: 'string', description: 'Right margin (e.g. "20mm", "0.75in")' },
      bottom: { type: 'string', description: 'Bottom margin (e.g. "25mm", "1in")' },
      left: { type: 'string', description: 'Left margin (e.g. "20mm", "0.75in")' },
    },
  },
  theme: {
    type: 'string',
    description:
      'Visual styling theme: "default" (modern clean), "github" (GitHub markdown), "academic" (formal paper), "report" (executive report), "minimal" (lightweight minimalist), "cjk" (Chinese paper style: SimSun body, SimHei headings, 2em first-line indent).',
    enum: [...THEME_NAMES],
    default: DEFAULTS.theme,
  },
  customCss: {
    type: 'string',
    description: 'Optional custom CSS to inject into the document for custom styling.',
  },
  watermark: {
    type: 'string',
    description:
      'Optional watermark text (max 15 characters, uppercase), e.g. "DRAFT", "CONFIDENTIAL".',
    maxLength: 15,
    pattern: '^[A-Z0-9\\s-]+$',
  },
  watermarkScope: {
    type: 'string',
    description: `Control watermark visibility: "all-pages" repeats on every page, "first-page" displays on first page only (default: ${DEFAULTS.watermarkScope}).`,
    enum: [...WATERMARK_SCOPES],
    default: DEFAULTS.watermarkScope,
  },
  showPageNumbers: {
    type: 'boolean',
    description: `Include page numbers in the PDF footer (default: ${DEFAULTS.showPageNumbers})`,
    default: DEFAULTS.showPageNumbers,
  },
  headerText: {
    type: 'string',
    description: 'Optional custom text to display in the header.',
  },
  footerText: {
    type: 'string',
    description: 'Optional custom text to display in the footer.',
  },
  locale: {
    type: 'string',
    description: `Language of the page-number footer: "en" ("Page X of Y") or "zh" ("第 X 页 / 共 Y 页"). Default: ${DEFAULTS.locale}.`,
    enum: [...FOOTER_LOCALES],
    default: DEFAULTS.locale,
  },
  overwrite: {
    type: 'boolean',
    description: `Replace an existing file at outputFilename instead of appending a numeric suffix (default: ${DEFAULTS.overwrite}).`,
    default: DEFAULTS.overwrite,
  },
  debug: {
    type: 'boolean',
    description: `Keep the intermediate HTML file and report its path in the result, for troubleshooting (default: ${DEFAULTS.debug}).`,
    default: DEFAULTS.debug,
  },
} as const;

const SHARED_CONFIG_KEYS = [
  'paperFormat',
  'paperOrientation',
  'paperBorder',
  'theme',
  'showPageNumbers',
  'watermark',
  'watermarkScope',
  'locale',
  'overwrite',
  'debug',
] as const;

export function sharedConfigProperties(): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const key of SHARED_CONFIG_KEYS) {
    out[key] = DOC_PROPERTIES[key];
  }
  return out;
}