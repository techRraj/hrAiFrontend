import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [requirements, setRequirements] = useState('')
  const [parsedData, setParsedData] = useState(null)
  const [screenedCandidates, setScreenedCandidates] = useState([])
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [dashboardData, setDashboardData] = useState(null)
  
  const [retentionData, setRetentionData] = useState([])
  const [retentionLoading, setRetentionLoading] = useState(false)
  const [retentionError, setRetentionError] = useState('')

  useEffect(() => {
    fetch('http://localhost:8000/api/dashboard-data')
      .then(res => res.json())
      .then(data => setDashboardData(data))
      .catch(err => console.error("Failed to load dashboard data:", err))
  }, [])

  const handleScreen = async () => {
    if (!requirements.trim()) return
    setLoading(true)
    setErrorMessage('')
    setParsedData(null)
    setScreenedCandidates([])

    try {
      const response = await fetch('http://localhost:8000/api/screen-candidates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: requirements })
      })
      const data = await response.json()
      if (data.error) { setErrorMessage(data.error); return }
      setParsedData(data.requirements || null)
      setScreenedCandidates(data.candidates || [])
    } catch (error) {
      setErrorMessage("Failed to connect to the backend. Is the Python server running?")
    } finally {
      setLoading(false)
    }
  }

  const handleAnalyzeRetention = async () => {
    setRetentionLoading(true)
    setRetentionError('')
    setRetentionData([])
    try {
      const response = await fetch('http://localhost:8000/api/analyze-retention', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })
      const data = await response.json()
      if (data.error) { setRetentionError(data.error); return }
      setRetentionData(data.analysis || [])
    } catch (error) {
      setRetentionError("Failed to connect to the backend for retention analysis.")
    } finally {
      setRetentionLoading(false)
    }
  }

  return (
    <div className="app">
      <header>
        <h1> AI HR Transformation Platform</h1>
        <p>Agentic AI Workflow powered by claude & Pinecone</p>
      </header>

      <main>
        {/* 1. Input Section */}
        <section className="card">
          <h2> Define Role Requirements</h2>
          <textarea 
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
            placeholder="e.g., Looking for a Senior Python Developer with 5+ years experience in FastAPI, AI/ML pipelines, and cloud deployment..."
          />
          <button onClick={handleScreen} disabled={loading}>
            {loading ? '⏳ Processing with AI Agents...' : ' Parse & Screen Candidates'}
          </button>
        </section>

        {/* Error Message Display */}
        {errorMessage && (
          <div className="error-box">
            <strong>⚠️ Backend Error:</strong> {errorMessage}
            <br />
            <small>Check your Python terminal for more details.</small>
          </div>
        )}

        {/* 2. Parsed Job Requirements (Fixed Section) */}
        {parsedData && (
          <section className="card">
            <h2>Parsed Job Requirements (Agent 1)</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
              {Object.entries(parsedData).map(([key, value]) => (
                <div key={key} style={{ 
                  border: '1px solid var(--border)',
                  padding: '1rem',
                  borderRadius: '8px',
                  background: '#f8fafc'
                }}>
                  <strong style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-main)' }}>
                    {key.replace(/_/g, ' ').toUpperCase()}
                  </strong>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {Array.isArray(value) 
                      ? value.map((item, i) => <span key={i} className="skill-tag">{item}</span>)
                      : <span style={{ color: 'var(--text-muted)' }}>{value}</span>
                    }
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 3. Screened Candidates */}
        {screenedCandidates.length > 0 && (
          <section className="card">
            <h2> AI-Screened Candidates</h2>
            <div className="candidates-grid">
              {screenedCandidates.map((cand, index) => {
                const scoreColor = cand.ai_score >= 80 ? 'var(--success)' : cand.ai_score >= 60 ? 'var(--warning)' : 'var(--danger)';
                return (
                  <div key={index} className="candidate-card" style={{ borderLeftColor: scoreColor }}>
                    <h3>{cand.name}</h3>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>AI Match Score</span>
                      <span style={{ fontWeight: '700', color: scoreColor }}>{cand.ai_score}/100</span>
                    </div>
                    <div className="score-bar">
                      <div className="score-fill" style={{ width: `${cand.ai_score}%`, backgroundColor: scoreColor }}></div>
                    </div>
                    <p style={{ fontSize: '0.9rem', marginTop: '1rem', color: 'var(--text-main)' }}>
                      <em>{cand.reason}</em>
                    </p>
                    {cand.missing && cand.missing.length > 0 && (
                      <div style={{ marginTop: '1rem' }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>Missing Skills:</span>
                        {cand.missing.map((skill, i) => (
                          <span key={i} className="skill-tag" style={{ background: '#fee2e2', color: '#991b1b', borderColor: '#fecaca' }}>{skill}</span>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {/* 4. System Integrations */}
        {dashboardData && (
          <section className="card">
            <h2>🔌 Connected Systems (Mock Data)</h2>
            <div className="integrations">
              <div>
                <h3 style={{ fontSize: '1rem', marginBottom: '1rem', color: 'var(--primary)' }}>ATS Talent Pool</h3>
                <ul style={{ listStyle: 'none', padding: 0 }}>
                  {dashboardData.ats_candidates.map(c => (
                    <li key={c.id} style={{ padding: '0.75rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--success)' }}></div>
                      {c.name}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 style={{ fontSize: '1rem', marginBottom: '1rem', color: 'var(--primary)' }}>HRIS Employee Roster</h3>
                <ul style={{ listStyle: 'none', padding: 0 }}>
                  {dashboardData.hris_employees.map(e => {
                    const riskBadge = e.retention_risk === 'High' ? 'badge-danger' : e.retention_risk === 'Medium' ? 'badge-warning' : 'badge-success';
                    return (
                      <li key={e.id} style={{ padding: '0.75rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>{e.name} <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>({e.role})</span></span>
                        <span className={`badge ${riskBadge}`}>{e.retention_risk || 'Unknown'} Risk</span>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </div>
          </section>
        )}

        {/* 5. Retention Analytics */}
        <section className="card">
          <h2> AI Retention Risk Analytics</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', fontSize: '0.95rem' }}>
            Analyze current employee data to predict attrition risk and generate proactive intervention plans.
          </p>
          <button onClick={handleAnalyzeRetention} disabled={retentionLoading}>
            {retentionLoading ? '⏳ claude is analyzing HRIS data...' : ' Run Retention Analysis'}
          </button>

          {retentionError && <div className="error-box"> {retentionError}</div>}

          {retentionData.length > 0 && (
            <div className="candidates-grid" style={{ marginTop: '1.5rem' }}>
              {retentionData.map((emp, index) => {
                const riskColor = emp.risk_level === 'High' ? 'var(--danger)' : emp.risk_level === 'Medium' ? 'var(--warning)' : 'var(--success)';
                const riskBadge = emp.risk_level === 'High' ? 'badge-danger' : emp.risk_level === 'Medium' ? 'badge-warning' : 'badge-success';
                
                return (
                  <div key={index} className="candidate-card" style={{ borderLeftColor: riskColor }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.75rem' }}>
                      <h3 style={{ margin: 0 }}>{emp.name}</h3>
                      <span className={`badge ${riskBadge}`}>{emp.risk_level} Risk</span>
                    </div>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>{emp.role}</p>
                    
                    <p style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}><strong>💡 Reasoning:</strong> {emp.reasoning}</p>
                    
                    <div style={{ marginTop: '1rem' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>Risk Factors:</span>
                      {emp.risk_factors.map((factor, i) => (
                        <span key={i} className="skill-tag" style={{ background: '#fef2f2', color: '#991b1b', borderColor: '#fecaca' }}>⚠️ {factor}</span>
                      ))}
                    </div>

                    <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px dashed var(--border)' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>Recommended Actions:</span>
                      <ul style={{ paddingLeft: '1.2rem', margin: 0, fontSize: '0.9rem', color: 'var(--primary)' }}>
                        {emp.recommended_interventions.map((action, i) => <li key={i} style={{ marginBottom: '0.25rem' }}>{action}</li>)}
                      </ul>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default App