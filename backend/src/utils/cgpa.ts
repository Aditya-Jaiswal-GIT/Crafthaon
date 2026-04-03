export function gradeLetterToPoints(letter: string): number {
  const points: Record<string, number> = {
    'A+': 10,
    'A': 9,
    'B+': 8,
    'B': 7,
    'C': 6,
    'D': 5,
    'F': 0,
  };
  return points[letter.toUpperCase().replace('_PLUS', '+')] || 0;
}

export function marksToGrade(marks: number, maxMarks: number): string {
  const percent = (marks / maxMarks) * 100;
  if (percent >= 90) return 'A+';
  if (percent >= 80) return 'A';
  if (percent >= 70) return 'B+';
  if (percent >= 60) return 'B';
  if (percent >= 50) return 'C';
  if (percent >= 40) return 'D';
  return 'F';
}

export function calculateCGPA(grades: Array<{ gradeLetter: string; credits: number }>): number {
  if (grades.length === 0) return 0;
  
  let totalPoints = 0;
  let totalCredits = 0;
  
  grades.forEach(g => {
    const points = gradeLetterToPoints(g.gradeLetter);
    totalPoints += points * g.credits;
    totalCredits += g.credits;
  });
  
  return totalCredits > 0 ? totalPoints / totalCredits : 0;
}
