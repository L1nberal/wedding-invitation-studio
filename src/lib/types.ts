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
  | "traditional";

export type Decoration =
  | "flourish"
  | "frame"
  | "monogram"
  | "hearts"
  | "leaves"
  | "song-hy"
  | "arch"
  | "watercolor-wash";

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
