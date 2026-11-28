export type TemplateCategory =
  | "Minimalist"
  | "Floral"
  | "Luxury"
  | "Traditional Vietnamese"
  | "Modern"
  | "Romantic"
  | "Watercolor";

export type TemplateLayout =
  | "classic"
  | "floral"
  | "luxury"
  | "modern"
  | "arch"
  | "minimal"
  | "watercolor"
  | "traditional"
  | "arch-window"
  | "illustrated-sky"
  | "boarding-pass";

export type Decoration =
  | "flourish"
  | "frame"
  | "monogram"
  | "hearts"
  | "leaves"
  | "song-hy"
  | "arch"
  | "watercolor-wash"
  | "wax-seal"
  | "ribbon"
  | "corner-bouquet"
  | "filigree"
  | "lace"
  | "damask"
  | "gold-band"
  | "script-accent"
  | "baby-breath"
  | "clouds"
  | "barcode"
  | "sakura"
  | "line-art";

/** Subtle background pattern rendered behind the invitation content. */
export type TemplatePattern = "none" | "dots" | "petals" | "stripes" | "damask" | "lace";

/** How ornate the card frame is. */
export type FrameStyle = "single" | "double" | "triple" | "gold" | "lace";

export type FontSize = "sm" | "md" | "lg";
export type TextAlignment = "left" | "center" | "right";

export interface InvitationContent {
  groomName: string;
  brideName: string;
  groomParents: string;
  brideParents: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  ceremonyLocation: string;
  receptionLocation: string;
  address: string;
  notes: string;
  photoDataUrl: string;
}

export interface DesignSettings {
  themeColor: string;
  background: string;
  fontFamily: "serif" | "sans";
  fontSize: FontSize;
  alignment: TextAlignment;
  decorations: Decoration[];
}

export interface TemplateColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
}

export interface Template {
  id: string;
  slug: string;
  name: string;
  category: TemplateCategory;
  description: string;
  colors: TemplateColors;
  layout: TemplateLayout;
  decorations: Decoration[];
  defaultContent: InvitationContent;
  popular: boolean;
  /** Optional ornate extras; the shared renderer supplies layout defaults. */
  pattern?: TemplatePattern;
  frameStyle?: FrameStyle;
  /** Elegant script line shown above "Thiệp mời cưới", e.g. "Save the Date". */
  scriptLine?: string;
}

export interface InvitationDraft {
  id: string;
  templateSlug: string;
  content: InvitationContent;
  design: DesignSettings;
  updatedAt: string;
}

export interface PublicInvitation {
  slug: string;
  templateSlug: string;
  content: InvitationContent;
  design: DesignSettings;
  createdAt: string;
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  passed: boolean;
}
