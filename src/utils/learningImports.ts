import type {LearningPlan,LearningTask,LearningExercise,LessonSection} from './learningApi';
import type {PhaseImportTask,PhaseImportPayload,PlanImportPayload} from '../types/learningManagement';
export function normalizePlanImport(value: unknown): PlanImportPayload | { error: string } {
  if (!value || typeof value !== 'object') {
    return { error: 'JSON must be an object with title and phases.' };
  }

  const root = value as Record<string, unknown>;
  const planSource = root.plan && typeof root.plan === 'object'
    ? { ...(root.plan as Record<string, unknown>), phases: root.phases ?? (root.plan as Record<string, unknown>).phases }
    : root;

  const title = typeof planSource.title === 'string' ? planSource.title.trim() : '';
  if (!title) return { error: 'Plan title is required.' };

  const rawPhases = Array.isArray(planSource.phases) ? planSource.phases : [];
  if (rawPhases.length === 0) return { error: 'At least one phase is required in phases[].' };

  const phases = rawPhases.map((rawPhase, index) => {
    const phase = normalizePhaseImport(rawPhase);
    if ('error' in phase) return { error: `Phase ${index + 1}: ${phase.error}` };
    return {
      ...phase,
      order: rawPhase && typeof rawPhase === 'object' && Number.isFinite(Number((rawPhase as Record<string, unknown>).order))
        ? Number((rawPhase as Record<string, unknown>).order)
        : index + 1,
    };
  });

  const invalidPhase = phases.find((phase) => 'error' in phase);
  if (invalidPhase && 'error' in invalidPhase && invalidPhase.error) return {error:invalidPhase.error};

  return {
    title,
    description: typeof planSource.description === 'string' ? planSource.description.trim() : '',
    goals: Array.isArray(planSource.goals) ? planSource.goals.filter((goal): goal is string => typeof goal === 'string' && !!goal.trim()) : [],
    status: isPlanStatus(planSource.status) ? planSource.status : 'active',
    targetEndDate: typeof planSource.targetEndDate === 'string' ? planSource.targetEndDate : undefined,
    phases: phases as Array<PhaseImportPayload & { order: number }>,
  };
}

export function normalizePhaseImport(value: unknown): PhaseImportPayload | { error: string } {
  if (!value || typeof value !== 'object') {
    return { error: 'JSON must be an object with title and tasks.' };
  }

  const root = value as Record<string, unknown>;
  const phaseSource = root.phase && typeof root.phase === 'object'
    ? { ...(root.phase as Record<string, unknown>), tasks: root.tasks ?? (root.phase as Record<string, unknown>).tasks }
    : root;

  const title = typeof phaseSource.title === 'string' ? phaseSource.title.trim() : '';
  if (!title) return { error: 'Phase title is required.' };

  const rawTasks = Array.isArray(phaseSource.tasks) ? phaseSource.tasks : [];
  if (rawTasks.length === 0) return { error: 'At least one task is required in tasks[].' };

  const tasks = rawTasks.map((rawTask, index) => normalizePhaseImportTask(rawTask, index));
  const invalidTask = tasks.find((task) => 'error' in task);
  if (invalidTask && 'error' in invalidTask) return invalidTask;

  return {
    title,
    description: typeof phaseSource.description === 'string' ? phaseSource.description.trim() : '',
    tasks: tasks as PhaseImportTask[],
  };
}

function normalizePhaseImportTask(value: unknown, index: number): PhaseImportTask | { error: string } {
  if (!value || typeof value !== 'object') {
    return { error: `Task ${index + 1} must be an object.` };
  }

  const task = value as Record<string, unknown>;
  const title = typeof task.title === 'string' ? task.title.trim() : '';
  if (!title) return { error: `Task ${index + 1} is missing title.` };

  const status = isTaskStatus(task.status) ? task.status : 'not-started';
  const priority = isTaskPriority(task.priority) ? task.priority : 'medium';
  const lessonSections = Array.isArray(task.lessonSections)
    ? normalizeLessonSections(task.lessonSections as LessonSection[])
    : [];
  const exercises = Array.isArray(task.exercises)
    ? normalizeImportedExercises(task.exercises)
    : task.exercise && typeof task.exercise === 'object'
      ? normalizeImportedExercises([task.exercise])
      : [];

  return {
    title,
    description: typeof task.description === 'string' ? task.description.trim() : '',
    aim: typeof task.aim === 'string' ? task.aim.trim() : undefined,
    lessonSections,
    pythonConcept: typeof task.pythonConcept === 'string' ? task.pythonConcept : undefined,
    tradingConcept: typeof task.tradingConcept === 'string' ? task.tradingConcept : undefined,
    projectConnection: typeof task.projectConnection === 'string' ? task.projectConnection : undefined,
    exercises,
    exercise: exercises[0],
    resources: Array.isArray(task.resources) ? task.resources.filter((item): item is string => typeof item === 'string' && !!item.trim()) : [],
    flashcards: Array.isArray(task.flashcards) ? normalizeFlashcards(task.flashcards) : [],
    confidenceScore: Number.isFinite(Number(task.confidenceScore)) ? Math.min(5, Math.max(1, Math.round(Number(task.confidenceScore)))) : undefined,
    status,
    priority,
    dueDate: typeof task.dueDate === 'string' ? task.dueDate : undefined,
    order: Number.isFinite(Number(task.order)) ? Number(task.order) : index + 1,
  };
}

function normalizeImportedExercises(values: unknown[]): LearningExercise[] {
  return values
    .map((value, index): LearningExercise|null => {
      if (!value || typeof value !== 'object') return null;
      const exercise = value as Record<string, unknown>;
      const type = isExerciseType(exercise.type) ? exercise.type : 'reading';
      const language = isExerciseLanguage(exercise.language) ? exercise.language : 'javascript';
      const prompt = typeof exercise.prompt === 'string' ? exercise.prompt.trim() : '';
      const starterCode = typeof exercise.starterCode === 'string' ? exercise.starterCode : undefined;
      const expectedOutput = typeof exercise.expectedOutput === 'string' ? exercise.expectedOutput : undefined;
      const hints = Array.isArray(exercise.hints) ? exercise.hints.filter((hint): hint is string => typeof hint === 'string' && !!hint.trim()) : [];
      const solution = typeof exercise.solution === 'string' ? exercise.solution : undefined;
      const hasContent = [prompt, starterCode, expectedOutput, solution, ...hints].some((item) => typeof item === 'string' && !!item.trim());
      if (!hasContent) return null;
      return {
        type,
        language: type === 'coding' ? language : undefined,
        prompt: prompt || 'Practice exercise',
        starterCode: type === 'coding' ? starterCode : undefined,
        expectedOutput: type === 'coding' ? expectedOutput : undefined,
        hints,
        testCases: Array.isArray(exercise.testCases) ? exercise.testCases.filter((x): x is {input:string;expectedOutput:string} => !!x && typeof x === 'object' && typeof x.input === 'string' && typeof x.expectedOutput === 'string') : undefined,
        solution,
        difficulty: isExerciseDifficulty(exercise.difficulty) ? exercise.difficulty : 'easy',
        order: Number.isFinite(Number(exercise.order)) ? Number(exercise.order) : index + 1,
      } satisfies LearningExercise;
    })
    .filter((exercise): exercise is LearningExercise => exercise !== null)
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((exercise, index) => ({ ...exercise, order: index + 1 }));
}

function normalizeFlashcards(values: unknown[]) {
  return values
    .map((value) => {
      if (!value || typeof value !== 'object') return null;
      const card = value as Record<string, unknown>;
      const question = typeof card.question === 'string' ? card.question.trim() : '';
      const answer = typeof card.answer === 'string' ? card.answer.trim() : '';
      return question && answer ? { question, answer } : null;
    })
    .filter((card): card is { question: string; answer: string } => card !== null);
}

function isTaskStatus(value: unknown): value is LearningTask['status'] {
  return value === 'pending' || value === 'not-started' || value === 'in-progress' || value === 'learning' || value === 'practiced' || value === 'revised' || value === 'completed';
}

function isTaskPriority(value: unknown): value is 'low' | 'medium' | 'high' {
  return value === 'low' || value === 'medium' || value === 'high';
}

function isPlanStatus(value: unknown): value is LearningPlan['status'] {
  return value === 'active' || value === 'completed' || value === 'paused' || value === 'archived';
}

function isExerciseType(value: unknown): value is LearningExercise['type'] {
  return value === 'coding' || value === 'reading' || value === 'quiz' || value === 'project' || value === 'debugging';
}

function isExerciseLanguage(value: unknown): value is 'javascript' | 'python' {
  return value === 'javascript' || value === 'python';
}

function isExerciseDifficulty(value: unknown): value is 'easy' | 'medium' | 'hard' {
  return value === 'easy' || value === 'medium' || value === 'hard';
}

function normalizeLessonSections(sections: LessonSection[]): LessonSection[] {
  return sections
    .filter(section=>section && typeof section.title==="string" && typeof section.content==="string")
    .map((section, index) => ({
      title: section.title.trim(),
      content: section.content.trim(),
      order: Number.isFinite(section.order) && section.order > 0 ? section.order : index + 1,
    }))
    .filter((section) => section.title && section.content)
    .sort((a, b) => a.order - b.order)
    .map((section, index) => ({ ...section, order: index + 1 }));
}

