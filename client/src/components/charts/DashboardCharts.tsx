import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import type { ProjectAnalysis } from '@/types/analysis.types'

interface DashboardChartsProps {
  analyses: ProjectAnalysis[]
}

export function DashboardCharts({ analyses }: DashboardChartsProps) {
  // 1. Project Score Distribution
  const scoreBuckets = [
    { range: '0–39', count: analyses.filter((a) => a.completenessScore < 40).length },
    { range: '40–59', count: analyses.filter((a) => a.completenessScore >= 40 && a.completenessScore < 60).length },
    { range: '60–79', count: analyses.filter((a) => a.completenessScore >= 60 && a.completenessScore < 80).length },
    { range: '80–100', count: analyses.filter((a) => a.completenessScore >= 80).length },
  ]

  // 2. Monthly Analysis Activity (derived from analyses + baseline recent months for context)
  const monthNames = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const monthMap = new Map<string, { analyzed: number; totalScore: number }>()
  monthNames.forEach((m) => monthMap.set(m, { analyzed: 0, totalScore: 0 }))

  analyses.forEach((item) => {
    const date = new Date(item.createdAt)
    const label = new Intl.DateTimeFormat('en-US', { month: 'short' }).format(date)
    const existing = monthMap.get(label)
    if (existing) {
      existing.analyzed += 1
      existing.totalScore += item.completenessScore
    }
  })

  const monthlyData = monthNames.map((month) => {
    const entry = monthMap.get(month)!
    return {
      month,
      analyzed: entry.analyzed,
      avgScore: entry.analyzed > 0 ? Math.round(entry.totalScore / entry.analyzed) : 0,
    }
  })

  // 3. Project Completeness Breakdown across recent projects
  const completenessData = analyses.slice(0, 5).map((a) => ({
    name: a.title.length > 16 ? `${a.title.slice(0, 16)}...` : a.title,
    score: a.completenessScore,
  }))

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      {/* Score Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Score Distribution</CardTitle>
          <CardDescription>Projects grouped by clarity score range</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scoreBuckets} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="range" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: '#F8FAFC' }}
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #E2E8F0',
                    fontSize: 12,
                    boxShadow: 'none',
                  }}
                />
                <Bar dataKey="count" name="Projects" fill="#1E1B4B" radius={[6, 6, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Monthly Analysis Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Activity</CardTitle>
          <CardDescription>Requests analyzed over the last 6 months</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #E2E8F0',
                    fontSize: 12,
                    boxShadow: 'none',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="analyzed"
                  name="Analyses"
                  stroke="#1E1B4B"
                  strokeWidth={2}
                  fill="#E0E7FF"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Project Completeness Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Project Completeness</CardTitle>
          <CardDescription>Completeness score across recent briefs</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={completenessData}
                layout="vertical"
                margin={{ top: 4, right: 12, left: 4, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={100}
                  tick={{ fontSize: 11, fill: '#334155' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F8FAFC' }}
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #E2E8F0',
                    fontSize: 12,
                    boxShadow: 'none',
                  }}
                />
                <Bar dataKey="score" name="Score (/100)" fill="#312E81" radius={[0, 6, 6, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
