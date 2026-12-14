import { Link } from 'react-router-dom'
import type { ParentDashboardData } from '../../types'
import AlertList from './AlertList'
import StudentView from './StudentView'

interface ParentViewProps {
  data: ParentDashboardData
  onSelectChild: (studentId: string) => void
}

const ParentView = ({ data, onSelectChild }: ParentViewProps) => {
  if (data.children.length === 0) {
    return (
      <p className="dashboard-note">
        No student is linked to your account yet. Ask the school administrator to link your child.
      </p>
    )
  }

  return (
    <>
      {data.children.length > 1 && (
        <div className="child-select">
          <label htmlFor="child-select">Viewing</label>
          <select
            id="child-select"
            value={data.selectedStudentId ?? ''}
            onChange={(e) => onSelectChild(e.target.value)}
          >
            {data.children.map((c) => (
              <option key={c.studentId} value={c.studentId}>
                {c.name} (Class {c.class}-{c.section}, roll {c.rollNumber})
              </option>
            ))}
          </select>
        </div>
      )}

      {data.children.length === 1 && (
        <p className="dashboard-note">
          {data.children[0].name} · Class {data.children[0].class}-{data.children[0].section} · Roll{' '}
          {data.children[0].rollNumber}
        </p>
      )}

      {data.selectedStudentId && (
        // Parents have no student list, so this is how they reach the full record
        <Link to={`/students/${data.selectedStudentId}`} className="back-link">
          View full attendance, grades and alerts →
        </Link>
      )}
      {data.selectedStudentId && (
        <Link to={`/students/${data.selectedStudentId}/report-card`} className="back-link">
          Printable report card →
        </Link>
      )}

      <StudentView stats={data.stats} gradesBySubject={data.gradesBySubject}>
        <AlertList alerts={data.alerts} />
      </StudentView>
    </>
  )
}

export default ParentView
