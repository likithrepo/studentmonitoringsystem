import { Types } from 'mongoose'
import { Alert, IAlert } from '../models/Alert'
import { Attendance, toUtcDay } from '../models/Attendance'
import { Course } from '../models/Course'
import { GRADE_LETTERS, Grade, GradeLetter } from '../models/Grade'
import { Student } from '../models/Student'
import { APPROVED_FILTER, User } from '../models/User'
import { AppError } from '../utils/AppError'
import { studentName } from './accessScope'
import { attendanceByStudent, gradesByStudent } from './statsService'

// ─── Response shapes (mirrored in client/src/types) ──────────────────────────

export interface StudentStatsBlock {
  attendancePercentage: number | null
  averageGrade: number | null
  unreadAlerts: number
}

export interface SubjectAverage {
  subject: string
  average: number
}

export interface AdminDashboardData {
  role: 'admin'
  stats: {
    totalStudents: number
    totalTeachers: number
    totalCourses: number
    activeAlerts: number
    pendingApprovals: number
  }
  attendanceByClass: { class: string; percentage: number; total: number }[]
  gradeDistribution: { letter: GradeLetter; count: number }[]
}

export interface TeacherDashboardData {
  role: 'teacher'
  stats: { myCourses: number; coursesMarkedToday: number; markedToday: boolean; pendingGrades: number }
  attendanceTrend: { date: string; percentage: number }[]
}

export interface StudentDashboardData {
  role: 'student'
  /** False when the account has no student profile yet, so there is nothing to show. */
  hasProfile: boolean
  stats: StudentStatsBlock
  gradesBySubject: SubjectAverage[]
}

export interface ParentChild {
  studentId: string
  name: string
  rollNumber: string
  class: string
  section: string
}

export interface ParentDashboardData {
  role: 'parent'
  children: ParentChild[]
  selectedStudentId: string | null
  stats: StudentStatsBlock
  gradesBySubject: SubjectAverage[]
  /** Unread first, then newest. */
  alerts: IAlert[]
}

export type DashboardData =
  | AdminDashboardData
  | TeacherDashboardData
  | StudentDashboardData
  | ParentDashboardData

// ─── Helpers ─────────────────────────────────────────────────────────────────

const round1 = (n: number): number => Math.round(n * 10) / 10
const pct = (attended: number, total: number): number => (total === 0 ? 0 : round1((attended / total) * 100))

/** Late counts as attended, the same rule used everywhere else. */
const attendedSum = { $sum: { $cond: [{ $in: ['$status', ['present', 'late']] }, 1, 0] } }

const DAY_MS = 24 * 60 * 60 * 1000
const TREND_DAYS = 30

const emptyStats: StudentStatsBlock = { attendancePercentage: null, averageGrade: null, unreadAlerts: 0 }

// ─── Admin ───────────────────────────────────────────────────────────────────

export const adminDashboard = async (): Promise<AdminDashboardData> => {
  const [totalStudents, totalTeachers, totalCourses, activeAlerts, pendingApprovals, byClass, letters] = await Promise.all([
    Student.countDocuments({ isActive: true }),
    User.countDocuments({ role: 'teacher', isActive: true, ...APPROVED_FILTER }),
    Course.countDocuments({}),
    Alert.countDocuments({ isRead: false }),
    User.countDocuments({ status: 'pending' }),
    // Group by course first so the $lookup runs on a handful of courses, not every attendance row
    Attendance.aggregate<{ _id: { class: string; section: string }; total: number; attended: number }>([
      { $group: { _id: '$courseId', total: { $sum: 1 }, attended: attendedSum } },
      { $lookup: { from: Course.collection.name, localField: '_id', foreignField: '_id', as: 'course' } },
      { $unwind: '$course' },
      {
        $group: {
          _id: { class: '$course.class', section: '$course.section' },
          total: { $sum: '$total' },
          attended: { $sum: '$attended' },
        },
      },
      { $sort: { '_id.class': 1, '_id.section': 1 } },
    ]),
    Grade.aggregate<{ _id: GradeLetter; count: number }>([
      { $group: { _id: '$gradeLetter', count: { $sum: 1 } } },
    ]),
  ])

  const counts = new Map(letters.map((l) => [l._id, l.count]))

  return {
    role: 'admin',
    stats: { totalStudents, totalTeachers, totalCourses, activeAlerts, pendingApprovals },
    attendanceByClass: byClass.map((r) => ({
      class: `${r._id.class}-${r._id.section}`,
      percentage: pct(r.attended, r.total),
      total: r.total,
    })),
    // Always all five letters, so the chart legend does not change shape with the data
    gradeDistribution: GRADE_LETTERS.map((letter) => ({ letter, count: counts.get(letter) ?? 0 })),
  }
}

// ─── Teacher ─────────────────────────────────────────────────────────────────

export const teacherDashboard = async (userId: string): Promise<TeacherDashboardData> => {
  const courses = await Course.find({ teacherId: userId }).select('class section')
  if (courses.length === 0) {
    return {
      role: 'teacher',
      stats: { myCourses: 0, coursesMarkedToday: 0, markedToday: false, pendingGrades: 0 },
      attendanceTrend: [],
    }
  }

  const courseIds = courses.map((c) => c._id)
  const today = toUtcDay(new Date())
  const since = new Date(today.getTime() - (TREND_DAYS - 1) * DAY_MS)

  const pairKey = (c: { class: string; section: string }) => `${c.class}|${c.section}`
  const pairs = [...new Map(courses.map((c) => [pairKey(c), { class: c.class, section: c.section }])).values()]

  const [markedCourseIds, trend, enrolled, graded] = await Promise.all([
    Attendance.distinct('courseId', { courseId: { $in: courseIds }, date: today }),
    Attendance.aggregate<{ _id: Date; total: number; attended: number }>([
      { $match: { courseId: { $in: courseIds }, date: { $gte: since } } },
      { $group: { _id: '$date', total: { $sum: 1 }, attended: attendedSum } },
      { $sort: { _id: 1 } },
    ]),
    Student.aggregate<{ _id: { class: string; section: string }; count: number }>([
      { $match: { isActive: true, $or: pairs } },
      { $group: { _id: { class: '$class', section: '$section' }, count: { $sum: 1 } } },
    ]),
    // Distinct (course, student) pairs that have at least one grade, counted per course
    Grade.aggregate<{ _id: Types.ObjectId; graded: number }>([
      { $match: { courseId: { $in: courseIds } } },
      { $group: { _id: { courseId: '$courseId', studentId: '$studentId' } } },
      { $group: { _id: '$_id.courseId', graded: { $sum: 1 } } },
    ]),
  ])

  // "Pending grades" = students in a course's class who have no grade in that course yet
  const enrolledByPair = new Map(enrolled.map((e) => [pairKey(e._id), e.count]))
  const gradedByCourse = new Map(graded.map((g) => [g._id.toString(), g.graded]))
  let pendingGrades = 0
  for (const c of courses) {
    const students = enrolledByPair.get(pairKey(c)) ?? 0
    pendingGrades += Math.max(0, students - (gradedByCourse.get(c._id.toString()) ?? 0))
  }

  return {
    role: 'teacher',
    stats: {
      myCourses: courses.length,
      coursesMarkedToday: markedCourseIds.length,
      markedToday: markedCourseIds.length === courses.length,
      pendingGrades,
    },
    // Days with no classes are left out, so the line does not drop to zero on weekends
    attendanceTrend: trend.map((d) => ({
      date: d._id.toISOString().slice(0, 10),
      percentage: pct(d.attended, d.total),
    })),
  }
}

// ─── Student and parent ──────────────────────────────────────────────────────

const studentMetrics = async (
  studentId: Types.ObjectId
): Promise<{ stats: StudentStatsBlock; gradesBySubject: SubjectAverage[] }> => {
  const key = studentId.toString()
  const [attendance, grades, unreadAlerts, bySubject] = await Promise.all([
    attendanceByStudent({ studentId }),
    gradesByStudent({ studentId }),
    Alert.countDocuments({ studentId, isRead: false }),
    Grade.aggregate<SubjectAverage>([
      { $match: { studentId } },
      {
        $group: {
          _id: '$courseId',
          average: { $avg: { $multiply: [{ $divide: ['$marks', '$maxMarks'] }, 100] } },
        },
      },
      { $lookup: { from: Course.collection.name, localField: '_id', foreignField: '_id', as: 'course' } },
      { $unwind: '$course' },
      { $project: { _id: 0, subject: '$course.name', average: { $round: ['$average', 1] } } },
      { $sort: { subject: 1 } },
    ]),
  ])

  return {
    stats: {
      attendancePercentage: attendance.get(key)?.percentage ?? null,
      averageGrade: grades.get(key)?.average ?? null,
      unreadAlerts,
    },
    gradesBySubject: bySubject,
  }
}

export const studentDashboard = async (userId: string): Promise<StudentDashboardData> => {
  const student = await Student.findOne({ userId, isActive: true })
  if (!student) {
    return { role: 'student', hasProfile: false, stats: emptyStats, gradesBySubject: [] }
  }
  const metrics = await studentMetrics(student._id)
  return { role: 'student', hasProfile: true, ...metrics }
}

export const parentDashboard = async (
  userId: string,
  requestedStudentId?: string
): Promise<ParentDashboardData> => {
  const children = await Student.find({ parentId: userId, isActive: true })
    .populate('userId', 'name')
    .sort({ rollNumber: 1 })

  const list: ParentChild[] = children.map((c) => ({
    studentId: c._id.toString(),
    name: studentName(c),
    rollNumber: c.rollNumber,
    class: c.class,
    section: c.section,
  }))

  if (children.length === 0) {
    return { role: 'parent', children: [], selectedStudentId: null, stats: emptyStats, gradesBySubject: [], alerts: [] }
  }

  // A parent can only ever select one of their own children
  const selected = requestedStudentId
    ? children.find((c) => c._id.toString() === requestedStudentId)
    : children[0]
  if (!selected) throw new AppError('Student not found', 404, 'NOT_FOUND')

  const [metrics, alerts] = await Promise.all([
    studentMetrics(selected._id),
    Alert.find({ studentId: selected._id }).sort({ isRead: 1, createdAt: -1 }).limit(10),
  ])

  return {
    role: 'parent',
    children: list,
    selectedStudentId: selected._id.toString(),
    ...metrics,
    alerts,
  }
}
