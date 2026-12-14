import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { TeacherDashboardData } from '../../types'
import { formatShortDate } from '../../utils/format'
import { CHART_COLORS } from '../../utils/ui'
import ChartCard from './ChartCard'
import StatCard from './StatCard'

const TeacherView = ({ data }: { data: TeacherDashboardData }) => {
  const { stats, attendanceTrend } = data

  return (
    <>
      <div className="stat-grid">
        <StatCard label="My courses" value={stats.myCourses} />
        <StatCard
          label="Today's attendance marked"
          value={stats.myCourses === 0 ? '—' : stats.markedToday ? 'Yes' : 'No'}
          hint={stats.myCourses === 0 ? undefined : `${stats.coursesMarkedToday} of ${stats.myCourses} courses`}
          tone={stats.myCourses === 0 ? 'default' : stats.markedToday ? 'success' : 'warning'}
        />
        <StatCard label="Pending grades" value={stats.pendingGrades} hint="Students with no grade yet" />
      </div>

      <div className="chart-grid chart-grid--single">
        <ChartCard
          title="Attendance trend, last 30 days"
          empty={attendanceTrend.length === 0}
          emptyMessage="No attendance recorded in the last 30 days"
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={attendanceTrend} margin={{ top: 8, right: 16, bottom: 0, left: -16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} vertical={false} />
              <XAxis dataKey="date" tickFormatter={formatShortDate} stroke={CHART_COLORS.axis} fontSize={12} minTickGap={24} />
              <YAxis domain={[0, 100]} unit="%" stroke={CHART_COLORS.axis} fontSize={12} />
              <Tooltip
                labelFormatter={(label) => formatShortDate(String(label))}
                formatter={(value) => [`${value}%`, 'Attendance']}
              />
              <Line
                type="monotone"
                dataKey="percentage"
                stroke={CHART_COLORS.primary}
                strokeWidth={2}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </>
  )
}

export default TeacherView
