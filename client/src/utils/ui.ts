import type { AlertType, AttendanceStatus, ExamType, GradeLetter, Role } from '../types'

export type BadgeTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger' | 'purple'

export const ROLE_TONE: Record<Role, BadgeTone> = {
  admin: 'purple',
  teacher: 'info',
  student: 'success',
  parent: 'warning',
}

export const ALERT_TONE: Record<AlertType, BadgeTone> = {
  'low-attendance': 'warning',
  'low-grade': 'danger',
  behaviour: 'info',
}

export const ALERT_LABEL: Record<AlertType, string> = {
  'low-attendance': 'Low attendance',
  'low-grade': 'Low grade',
  behaviour: 'Behaviour',
}

/** Recharts needs real colour values, not CSS variables. */
export const CHART_COLORS = {
  primary: '#3b82f6',
  grid: '#e2e8f0',
  axis: '#64748b',
}

export const GRADE_COLORS: Record<GradeLetter, string> = {
  A: '#22c55e',
  B: '#3b82f6',
  C: '#f59e0b',
  D: '#f97316',
  F: '#ef4444',
}

export const GRADE_TONE: Record<GradeLetter, BadgeTone> = {
  A: 'success',
  B: 'success',
  C: 'info',
  D: 'warning',
  F: 'danger',
}

export const STATUS_TONE: Record<AttendanceStatus, BadgeTone> = {
  present: 'success',
  late: 'warning',
  absent: 'danger',
}

export const EXAM_LABEL: Record<ExamType, string> = {
  midterm: 'Midterm',
  final: 'Final',
  assignment: 'Assignment',
  quiz: 'Quiz',
}

export const ROLE_LABEL: Record<Role, string> = {
  admin: 'Admin',
  teacher: 'Teacher',
  student: 'Student',
  parent: 'Parent',
}
