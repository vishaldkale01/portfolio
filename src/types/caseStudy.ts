export interface ArchitectureStage {
  title: string;
  detail: string;
}

export interface DesignDecision {
  title: string;
  rationale: string;
  tradeoff: string;
}

export interface CaseStudy {
  slug: string;
  title: string;
  domain: string;
  summary: string;
  context: string;
  stack: readonly string[];
  architecture: readonly ArchitectureStage[];
  decisions: readonly DesignDecision[];
  outcomes: readonly string[];
  limitations: string;
  sources: readonly { label: string; href: string }[];
}
