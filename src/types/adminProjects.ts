export interface ProjectCaseStudy {
  problem?: string;
  architecture?: string;
  decisions?: string;
  results?: string;
  limitations?: string;
}
export interface ProjectTaxonomy {
  _id: string; key: string; label: string; usageCount: number;
}
export interface ProjectDraft {
  title:string; description:string; techStack:string[]; projectTypes:string[];
  startDate:string; endDate:string|null; isCurrentProject:boolean;
  status:string; featured:boolean; isPublic:boolean; isVisible:boolean;
  slug:string; githubUrl:string; liveUrl:string; imageUrl:string;
  tags:string[]; caseStudy:ProjectCaseStudy|null;
}
export interface ProjectUndo {token:string;expiresAt:string;count:number}
