export const PHASE_JSON_PROMPT = `Create one learning roadmap phase as valid JSON only. Do not include markdown fences or explanation.

The JSON must match this shape:
{
  "title": "Phase title",
  "description": "Short phase goal",
  "tasks": [
    {
      "title": "Task title",
      "description": "Short overview",
      "priority": "medium",
      "status": "not-started",
      "lessonSections": [
        { "title": "Concept", "content": "What to learn", "order": 1 },
        { "title": "Practice Goal", "content": "What to do", "order": 2 },
        { "title": "Project Connection", "content": "How it connects to project work", "order": 3 }
      ],
      "exercises": [
        {
          "type": "coding",
          "language": "python",
          "difficulty": "easy",
          "prompt": "Practice instruction",
          "starterCode": "# starter code",
          "expectedOutput": "Expected result",
          "hints": ["Hint 1"],
          "solution": "Short solution or explanation",
          "order": 1
        }
      ],
      "flashcards": [
        { "question": "Question?", "answer": "Answer." }
      ]
    }
  ]
}

Rules:
- Return valid JSON only.
- Create 3 to 7 tasks.
- Use generic learning fields, not app-specific IDs.
- Supported exercise types: coding, reading, quiz, project, debugging.
- Supported coding languages: javascript, python.
- Supported difficulty: easy, medium, hard.
- Keep content concise and practical.`;

export const PLAN_JSON_PROMPT = `Create one complete learning roadmap plan as valid JSON only. Do not include markdown fences or explanation.

The JSON must match this shape:
{
  "title": "Plan title",
  "description": "What this roadmap helps the learner achieve",
  "goals": ["Goal 1", "Goal 2"],
  "status": "active",
  "targetEndDate": "2026-12-31",
  "phases": [
    {
      "title": "Phase title",
      "description": "Short phase goal",
      "order": 1,
      "tasks": [
        {
          "title": "Task title",
          "description": "Short overview",
          "priority": "medium",
          "status": "not-started",
          "lessonSections": [
            { "title": "Concept", "content": "What to learn", "order": 1 },
            { "title": "Practice Goal", "content": "What to do", "order": 2 },
            { "title": "Project Connection", "content": "How it connects to project work", "order": 3 }
          ],
          "exercises": [
            {
              "type": "coding",
              "language": "python",
              "difficulty": "easy",
              "prompt": "Practice instruction",
              "starterCode": "# starter code",
              "expectedOutput": "Expected result",
              "hints": ["Hint 1"],
              "solution": "Short solution or explanation",
              "order": 1
            }
          ],
          "flashcards": [
            { "question": "Question?", "answer": "Answer." }
          ]
        }
      ]
    }
  ]
}

Rules:
- Return valid JSON only.
- Create 3 to 6 phases.
- Create 3 to 7 tasks per phase.
- Use generic learning fields, not app-specific IDs.
- Supported plan status: active, completed, paused, archived.
- Supported task status: not-started, learning, practiced, revised, completed.
- Supported priority: low, medium, high.
- Supported exercise types: coding, reading, quiz, project, debugging.
- Supported coding languages: javascript, python.
- Supported difficulty: easy, medium, hard.
- Keep content practical and concise.`;

