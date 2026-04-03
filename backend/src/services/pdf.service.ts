import fs from 'fs';
import path from 'path';

const puppeteer = require('puppeteer') as any;
const TEMPLATE_PATH = path.join(process.cwd(), 'templates', 'report-card.html');

export interface ReportCardData {
  studentName: string;
  rollNumber: string;
  className: string;
  schoolName: string;
  academicYear: number;
  term: string;
  grades: Array<{
    subject: string;
    marks: number;
    maxMarks: number;
    grade: string;
    credits: number;
  }>;
  cgpa: number;
  attendance: { present: number; total: number; percentage: number };
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function generateReportCardPDF(data: ReportCardData): Promise<Buffer> {
  let html = await fs.promises.readFile(TEMPLATE_PATH, 'utf-8');

  const replacements: Record<string, string> = {
    '{{STUDENT_NAME}}': escapeHtml(data.studentName),
    '{{ROLL_NUMBER}}': escapeHtml(data.rollNumber || 'N/A'),
    '{{CLASS_NAME}}': escapeHtml(data.className),
    '{{SCHOOL_NAME}}': escapeHtml(data.schoolName),
    '{{ACADEMIC_YEAR}}': String(data.academicYear),
    '{{TERM}}': escapeHtml(data.term),
    '{{CGPA}}': data.cgpa.toFixed(2),
    '{{ATT_PRESENT}}': String(data.attendance.present),
    '{{ATT_TOTAL}}': String(data.attendance.total),
    '{{ATT_PERCENT}}': data.attendance.percentage.toFixed(1),
  };

  for (const [key, value] of Object.entries(replacements)) {
    html = html.split(key).join(value);
  }

  const gradeRows = data.grades
    .map(
      (grade) =>
        `<tr><td>${escapeHtml(grade.subject)}</td><td>${grade.marks}</td><td>${grade.maxMarks}</td><td>${escapeHtml(
          grade.grade
        )}</td><td>${grade.credits}</td></tr>`
    )
    .join('');

  html = html.replace('{{GRADE_ROWS}}', gradeRows);

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '0.4in', right: '0.4in', bottom: '0.4in', left: '0.4in' },
    });

    return Buffer.from(pdf);
  } finally {
    await browser.close();
  }
}

export interface FeeReceiptData {
  schoolName: string;
  studentName: string;
  rollNumber: string;
  className: string;
  amount: number;
  paidAmount: number;
  dueDate: Date;
  paidDate: Date | null;
  status: string;
  term: string;
  academicYear: number;
  description: string | null;
  feeId: string;
}

export async function generateFeeReceiptPDF(data: FeeReceiptData): Promise<Buffer> {
  const RECEIPT_TEMPLATE_PATH = path.join(process.cwd(), 'templates', 'fee-receipt.html');
  let html = '';
  try {
    html = await fs.promises.readFile(RECEIPT_TEMPLATE_PATH, 'utf-8');
  } catch (e) {
    html = `<html><body><h1>Fee Receipt</h1><p>Failed to load template.</p></body></html>`;
  }

  const replacements: Record<string, string> = {
    '{{SCHOOL_NAME}}': escapeHtml(data.schoolName),
    '{{STUDENT_NAME}}': escapeHtml(data.studentName),
    '{{ROLL_NUMBER}}': escapeHtml(data.rollNumber),
    '{{CLASS_NAME}}': escapeHtml(data.className),
    '{{TERM}}': escapeHtml(data.term),
    '{{ACADEMIC_YEAR}}': String(data.academicYear),
    '{{AMOUNT}}': String(data.amount),
    '{{PAID_AMOUNT}}': String(data.paidAmount),
    '{{STATUS}}': escapeHtml(data.status),
    '{{DESCRIPTION}}': escapeHtml(data.description || 'N/A'),
    '{{DUE_DATE}}': new Date(data.dueDate).toLocaleDateString(),
    '{{PAID_DATE}}': data.paidDate ? new Date(data.paidDate).toLocaleDateString() : 'N/A',
    '{{FEE_ID}}': escapeHtml(data.feeId),
  };

  for (const [key, value] of Object.entries(replacements)) {
    html = html.split(key).join(value);
  }

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '0.4in', right: '0.4in', bottom: '0.4in', left: '0.4in' },
    });

    return Buffer.from(pdf);
  } finally {
    await browser.close();
  }
}
