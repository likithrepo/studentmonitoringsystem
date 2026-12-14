import type { ReactNode } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { StudentStats, SubjectAverage } from '../../types'
import { formatPercent } from '../../utils/format'
import { CHART_COLORS } from '../../utils/ui'
import ChartCard from './ChartCard'
import StatCard from './StatCard'

interface StudentViewProps {
  stats: StudentStats
  gradesBySubject: readonly SubjectAverage[]
  /** Rendered below the chart. The parent view puts its alert list here. */
  children?: ReactNode
}

/** Shared by the student dashboard and the parent dashboard (which shows one child). */
const StudentView = ({ stats, gradesBySubject, children }: StudentViewProps) => (
  <>
    <div className="stat-grid">
      <StatCard
        label="Attendance"
        value={formatPercent(stats.attendancePercentage)}
        tone={stats.attendancePercentage !== null && stats.attendancePercentage < 75 ? 'warning' : 'default'}
        hint={stats.attendancePercentage !== null && stats.attendancePercentage < 75 ? 'Below the 75% minimum' : undefined}
      />
      <StatCard
        label="Average grade"
        value={formatPercent(stats.averageGrade)}
        tone={stats.averageGrade !== null && stats.averageGrade < 40 ? 'danger' : 'default'}
      />
      <StatCard
        label="Unread alerts"
        value={stats.unreadAlerts}
        tone={stats.unreadAlerts > 0 ? 'warning' : 'default'}
      />
    </div>

    <div className="chart-grid chart-grid--single">
      <ChartCard
        title="Average grade by subject"
        empty={gradesBySubject.length === 0}
        emptyMessage="No grades have been entered yet"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={[...gradesBySubject]} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} vertical={false} />
            <XAxis dataKey="subject" stroke={CHART_COLORS.axis} fontSize={12} />
            <YAxis domain={[0, 100]} unit="%" stroke={CHART_COLORS.axis} fontSize={12} />
            <Tooltip formatter={(value) => [`${value}%`, 'Average']} />
            <Bar dataKey="average" fill={CHART_COLORS.primary} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>

    {children}
  </>
)

export default StudentView
