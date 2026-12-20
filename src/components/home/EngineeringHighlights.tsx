import { caseStudies } from '../../constants/caseStudies';
import { CaseStudyCard } from '../projects/CaseStudyCard';

export function EngineeringHighlights() {
  return <div className="grid gap-4 sm:grid-cols-2">{caseStudies.map(study => <CaseStudyCard key={study.slug} study={study} />)}</div>;
}
