export type TemplateCategory =
  | "Minimalist"
  | "Floral"
  | "Luxury"
  | "Traditional Vietnamese"
  | "Modern"
  | "Romantic"
  | "Watercolor"
  | "Vietnamese Heritage";

/** Hand-drawn SVG illustration that gives a heritage template its identity. */
export type HeritageScene =
  | "dong-son"
  | "sen-hong"
  | "gom-lam"
  | "hoi-an"
  | "mai-vang"
  | "cung-dinh"
  | "non-la"
  | "phuong-do"
  | "lua-chin"
  | "dong-ho";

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
  | "barcode"
  | "sakura"
  | "line-art";

/** Subtle background pattern rendered behind the invitation content. */
export type TemplatePattern = "none" | "dots" | "petals" | "stripes" | "damask" | "lace";

/** How ornate the card frame is. */
export type FrameStyle = "single" | "double" | "triple" | "gold" | "lace";

export type FontSize = "sm" | "md" | "lg";
export type FontFamily =
  | "serif"
  | "sans"
  | "cormorant"
  | "lora"
  | "prata"
  | "eb-garamond"
  | "crimson-pro"
  | "noto-serif-display"
  | "spectral"
  | "fraunces"
  | "yeseva-one"
  | "trirong"
  | "gentium-book-plus"
  | "dancing"
  | "great-vibes"
  | "alex-brush"
  | "quicksand";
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
  /** Optional Google Maps link; takes precedence over the address text on the public page. */
  mapUrl: string;
  notes: string;
  photoDataUrl: string;
  /** Optional overrides for the template's top script line, title, and opening invite line. */
  scriptLine?: string;
  cardTitle?: string;
  inviteLine?: string;
  /** Letters stamped on the wax seal. Unset keeps the couple's initials. */
  waxSealText?: string;
}

/** Built-in parts of the card that the user can hide (decorations are toggled separately). */
export type CardElement =
  | "title"
  | "invite-line"
  | "names"
  | "ampersand"
  | "photo"
  | "divider"
  | "date"
  | "reception"
  | "address"
  | "parents"
  | "notes"
  | "brand"
  | "scene"
  | "pattern"
  | "texture"
  | "layout-accent";

export interface DesignSettings {
  themeColor: string;
  background: string;
  /** Overall font applied to the card body and details. */
  fontFamily: FontFamily;
  /** Accent font applied only to the couple's names. */
  headingFontFamily: FontFamily;
  /** Couple names size in px, measured on a 400px-wide card (scales with the card). */
  nameSize: number;
  /** Body text size in px, measured on a 400px-wide card (scales with the card). */
  textSize: number;
  alignment: TextAlignment;
  decorations: Decoration[];
  hiddenElements: CardElement[];
}

/** Design as stored before custom sizes, heading font, and hidden elements existed. */
export type StoredDesignSettings = Omit<
  DesignSettings,
  "headingFontFamily" | "nameSize" | "textSize" | "hiddenElements"
> &
  Partial<Pick<DesignSettings, "headingFontFamily" | "nameSize" | "textSize" | "hiddenElements">> & {
    fontSize?: FontSize;
  };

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
  /** Always-on illustration drawn around the edges of the card. */
  scene?: HeritageScene;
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
  userId?: string | null;
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  passed: boolean;
}
