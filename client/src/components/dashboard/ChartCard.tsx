import type { ReactNode } from 'react'

interface ChartCardProps {
  title: string
  /** When true, the message replaces the chart. */
  empty?: boolean
  emptyMessage?: string
  children: ReactNode
}

/** Titled panel with a fixed-height body, which Recharts' ResponsiveContainer needs to size itself. */
const ChartCard = ({ title, empty = false, emptyMessage = 'No data yet', children }: ChartCardProps) => (
  <section className="chart-card">
    <h2 className="chart-card__title">{title}</h2>
    {empty ? <p className="chart-card__empty">{emptyMessage}</p> : <div className="chart-card__body">{children}</div>}
  </section>
)

export default ChartCard
