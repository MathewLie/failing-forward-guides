import type { ComponentType, SVGProps } from 'react'

/**
 * A product pick. NOT used in v1 — the card renders a "Picks" section only when
 * a part has a non-empty `picks` array, so adding them later is data-only.
 */
export interface Pick {
  name: string
  /** Why this pick, in one or two sentences. */
  why: string
  /** e.g. "$", "$$", "$$$" or "~$40" */
  priceRange?: string
  url?: string
  /** e.g. "Budget", "Best value", "Splurge" */
  tag?: string
}

/** One entry in a topic's parts.json. */
export interface Part {
  /** URL-safe id. Used for the hash deep link (/bikes#rear-derailleur) and the SVG group id. */
  id: string
  name: string
  /** Primary system id (must match a system in topic.json). */
  system: string
  /** Extra systems this part also belongs to for filtering (e.g. levers = braking + drivetrain). */
  secondarySystems?: string[]
  /** True if the part only appears when the topic's add-on overlay is on (e.g. Tri Add-ons). */
  addon?: boolean
  /** Hotspot position in the illustration's viewBox coordinates. */
  hotspot: { x: number; y: number }
  oneLiner: string
  whyItMatters: string
  signsOfTrouble: string[]
  quickMaintenanceTip: string
  buyingTips: string[]
  /** Your personal "how I failed at this" line. Empty string shows a placeholder. */
  myFailureNote: string
  /** Future: product picks. Leave out or [] in v1. */
  picks?: Pick[]
}

export interface System {
  id: string
  label: string
  description: string
}

export interface ChecklistGroup {
  title: string
  items: string[]
}

/** The shape of a topic's topic.json. */
export interface TopicMeta {
  slug: string
  /** e.g. "Biking for Failures" */
  title: string
  /** Short label for nav and cards, e.g. "Biking" */
  shortTitle: string
  eyebrow: string
  tagline: string
  /** Meta description for SEO + social cards. */
  description: string
  heroBlurb: string
  /** SVG viewBox the illustration and hotspots are drawn in, "minX minY width height". */
  viewBox: string
  /** Accessible description of the illustration. */
  illustrationLabel: string
  systems: System[]
  /** Optional: a system id that acts as an overlay toggle (e.g. "tri"). */
  addonSystem?: string
  addonToggleLabel?: string
  checklist?: {
    title: string
    subtitle: string
    groups: ChecklistGroup[]
  }
}

/** Props the explorer passes into an illustration. */
export interface IllustrationProps {
  /**
   * Spread onto each part's <g>. `tone` picks the base color:
   * light | mid | dark | tire. Highlight / dim states are handled for you.
   */
  part: (id: string, tone?: Tone) => SVGProps<SVGGElement>
  showAddons: boolean
}

export type Tone = 'light' | 'mid' | 'dark' | 'tire'

export interface Topic {
  meta: TopicMeta
  parts: Part[]
  Illustration: ComponentType<IllustrationProps>
}

/** Registry entry for the hub page. Live topics carry the full Topic. */
export type TopicEntry =
  | { status: 'live'; slug: string; topic: Topic; icon: TopicIconName }
  | { status: 'coming-soon'; slug: string; title: string; blurb: string; icon: TopicIconName }

export type TopicIconName = 'bike' | 'swim' | 'run' | 'nutrition'
