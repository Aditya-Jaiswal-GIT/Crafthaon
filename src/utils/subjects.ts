const SUBJECT_STORAGE_KEY = 'saas_subjects';
const DEFAULT_SUBJECTS = ['Mathematics', 'Science', 'English', 'Computer'];
const SUBJECTS_UPDATED_EVENT = 'saas-subjects-updated';

function readCustomSubjects(): string[] {
  try {
    const raw = localStorage.getItem(SUBJECT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as string[];
    return Array.isArray(parsed) ? parsed.filter((subject) => typeof subject === 'string') : [];
  } catch {
    return [];
  }
}

function writeCustomSubjects(subjects: string[]) {
  localStorage.setItem(SUBJECT_STORAGE_KEY, JSON.stringify(subjects));
  window.dispatchEvent(new Event(SUBJECTS_UPDATED_EVENT));
}

export function getSubjects() {
  return Array.from(new Set([...DEFAULT_SUBJECTS, ...readCustomSubjects()]));
}

export function addSubject(subjectName: string) {
  const next = subjectName.trim();
  if (!next) return getSubjects();

  const merged = Array.from(new Set([...getSubjects(), next]));
  writeCustomSubjects(merged.filter((subject) => !DEFAULT_SUBJECTS.includes(subject)));
  return merged;
}

export function removeSubject(subjectName: string) {
  const nextSubjects = getSubjects().filter((subject) => subject !== subjectName);
  writeCustomSubjects(nextSubjects.filter((subject) => !DEFAULT_SUBJECTS.includes(subject)));
  return nextSubjects;
}

export function clearSubjects() {
  writeCustomSubjects([]);
  return DEFAULT_SUBJECTS;
}

export function getDefaultSubjects() {
  return [...DEFAULT_SUBJECTS];
}

export function onSubjectsUpdated(handler: () => void) {
  window.addEventListener(SUBJECTS_UPDATED_EVENT, handler);
  return () => window.removeEventListener(SUBJECTS_UPDATED_EVENT, handler);
}
