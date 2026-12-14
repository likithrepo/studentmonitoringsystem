import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { AdminDashboardData } from '../../types'
import { CHART_COLORS, GRADE_COLORS } from '../../utils/ui'
import ChartCard from './ChartCard'
import StatCard from './StatCard'

const AdminView = ({ data }: { data: AdminDashboardData }) => {
  const { stats, attendanceByClass, gradeDistribution } = data
  const gradedTotal = gradeDistribution.reduce((sum, g) => sum + g.count, 0)

  return (
    <>
      <div className="stat-grid">
        <StatCard label="Total students" value={stats.totalStudents} />
        <StatCard label="Total teachers" value={stats.totalTeachers} />
        <StatCard label="Courses" value={stats.totalCourses} />
        <StatCard
          label="Active alerts"
          value={stats.activeAlerts}
          hint="Unread"
          tone={stats.activeAlerts > 0 ? 'warning' : 'default'}
        />
        <StatCard
          label="Pending approvals"
          value={stats.pendingApprovals}
          hint={stats.pendingApprovals > 0 ? 'Review them on the Approvals page' : 'No sign-ups waiting'}
          tone={stats.pendingApprovals > 0 ? 'warning' : 'default'}
        />
      </div>

      <div className="chart-grid">
        <ChartCard
          title="Attendance by class"
          empty={attendanceByClass.length === 0}
          emptyMessage="No attendance has been recorded yet"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={attendanceByClass} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} vertical={false} />
              <XAxis dataKey="class" stroke={CHART_COLORS.axis} fontSize={12} />
              <YAxis domain={[0, 100]} unit="%" stroke={CHART_COLORS.axis} fontSize={12} />
              <Tooltip formatter={(value) => [`${value}%`, 'Attendance']} />
              <Bar dataKey="percentage" fill={CHART_COLORS.primary} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Grade distribution" empty={gradedTotal === 0} emptyMessage="No grades have been entered yet">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={gradeDistribution.filter((g) => g.count > 0)}
                dataKey="count"
                nameKey="letter"
                innerRadius="45%"
                outerRadius="75%"
                paddingAngle={2}
              >
                {gradeDistribution
                  .filter((g) => g.count > 0)
                  .map((g) => (
                    <Cell key={g.letter} fill={GRADE_COLORS[g.letter]} />
                  ))}
              </Pie>
              <Tooltip formatter={(value, name) => [value, `Grade ${name}`]} />
              <Legend formatter={(letter) => `Grade ${letter}`} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </>
  )
}

export default AdminView
