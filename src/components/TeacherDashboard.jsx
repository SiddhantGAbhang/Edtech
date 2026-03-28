import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { Users, AlertTriangle, TrendingUp, Search } from 'lucide-react';
import './TeacherDashboard.css';

const performanceData = [
  { topic: 'Basic Math (Vectors)', passRate: 95 },
  { topic: 'Kinematics', passRate: 88 },
  { topic: 'Newton Laws', passRate: 82 },
  { topic: 'Work & Energy', passRate: 75 },
  { topic: 'Center of Mass', passRate: 35 },
  { topic: 'Rotational Dynamics', passRate: 60 },
  { topic: 'Fluid Mechanics', passRate: 40 },
];

export default function TeacherDashboard() {
  return (
    <div className="dashboard-container animate-fade-in">
      <header className="dashboard-header glass-panel">
        <div className="header-info">
          <h2>IIT-JEE Rankers Batch (Physics)</h2>
          <p>Class Overview & Actionable Intelligence</p>
        </div>
        <div className="search-bar">
          <Search size={18} className="text-muted" />
          <input type="text" placeholder="Search student or topic..." />
        </div>
      </header>

      <div className="metrics-grid">
        <div className="metric-card glass-panel">
          <div className="metric-icon bg-info">
            <Users size={20} />
          </div>
          <div className="metric-content">
            <p className="metric-label">Total Aspirants</p>
            <h3 className="metric-value">42</h3>
          </div>
        </div>

        <div className="metric-card glass-panel">
          <div className="metric-icon bg-success">
            <TrendingUp size={20} />
          </div>
          <div className="metric-content">
            <p className="metric-label">Avg Mains Score</p>
            <h3 className="metric-value">185</h3>
            <span className="metric-trend up">+15 from last mock test</span>
          </div>
        </div>

        <div className="metric-card glass-panel warning-glow">
          <div className="metric-icon bg-error">
            <AlertTriangle size={20} />
          </div>
          <div className="metric-content">
            <p className="metric-label">Critical Gap Detected</p>
            <h3 className="metric-value">Center of Mass</h3>
            <span className="metric-trend down">27 students failing Advanced PYQs</span>
          </div>
        </div>
      </div>

      <div className="dashboard-main">
        <div className="chart-section glass-panel">
          <div className="section-header">
            <h3>Class Concept Mastery</h3>
            <span className="badge">Real-time</span>
          </div>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={performanceData}
                margin={{ top: 20, right: 30, left: 0, bottom: 40 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis 
                  dataKey="topic" 
                  stroke="#94a3b8" 
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  tickMargin={10}
                  angle={-45}
                  textAnchor="end"
                />
                <YAxis 
                  stroke="#94a3b8" 
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  tickFormatter={(val) => `${val}%`}
                  domain={[0, 100]}
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ 
                    background: 'rgba(18, 18, 26, 0.9)', 
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
                    color: '#fff'
                  }}
                  itemStyle={{ color: '#fff' }}
                />
                <Bar dataKey="passRate" radius={[4, 4, 0, 0]}>
                  {performanceData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.passRate < 50 ? '#ef4444' : entry.passRate < 70 ? '#f59e0b' : '#10b981'} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="action-section glass-panel">
          <div className="section-header">
            <h3>AI Recommendations for Faculty</h3>
          </div>
          
          <div className="recommendation-card critical">
            <div className="rec-icon">
              <AlertTriangle size={20} />
            </div>
            <div className="rec-details">
              <h4>Remediation Needed: Center of Mass</h4>
              <p>27 students incorrectly calculated the COM for varying continuous bodies, preventing them from understanding Torque in <strong>Rotational Dynamics</strong>.</p>
              <div className="action-buttons">
                <button className="btn-primary">Generate Targeted Assignment</button>
                <button className="btn-secondary">Notify AI Mentors</button>
              </div>
            </div>
          </div>

          <div className="recommendation-card success">
            <div className="rec-icon">
              <TrendingUp size={20} />
            </div>
            <div className="rec-details">
              <h4>Top Percentile Ready</h4>
              <p>12 students have &gt;90% mastery on Mechanics and are ready for **Electromagnetism Integration** problem sets.</p>
              <div className="action-buttons">
                <button className="btn-secondary">Assign I.E. Irodov Problems</button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
