import { useEffect, useRef, useState } from "react"
import { Alert, Button, Modal, Select, Spin } from "antd"
import { AimOutlined, LineChartOutlined, PlusOutlined, SwapOutlined, TrophyOutlined } from "@ant-design/icons"
import CombinedGradeSelect from "../CombinedGradeSelect"
import { loadPointsTracking, savePointsTracking, trackingError } from "./pointsTrackingApi"
import "./PointsTracking.css"

const progressLabels = { not_entered: "Not entered", no_target: "No target", below_target: "Below target", met_target: "Met target" }
const displayPoints = (value, signed = false) => value == null ? "—" : signed && value > 0 ? `+${value}` : String(value)
export const createActualRows = (period) => period.subjects.map((row) => ({
  key: String(row.subject_id), subjectId: row.subject_id, subject: row.subject,
  gradeId: row.actual?.id ?? null, grade: row.actual?.grade ?? null, level: row.actual?.level ?? null,
}))
const gradeText = (grade) => grade ? <span className="cao-tracker-grade"><b>{grade.grade}</b><small>{grade.level}</small></span> : <span className="cao-tracker-missing">—</span>

export default function PointsTracking({ studentId, subjects = [], refreshKey = 0 }) {
  const readOnly = studentId != null
  const [tracker, setTracker] = useState(null)
  const [periodId, setPeriodId] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [retry, setRetry] = useState(0)
  const [editing, setEditing] = useState(false)
  const [rows, setRows] = useState([])
  const [notice, setNotice] = useState("")
  const savingRef = useRef(false)
  const refreshPending = useRef(false)
  const request = useRef(0)
  const nextRow = useRef(0)
  useEffect(() => {
    if (savingRef.current) { refreshPending.current = true; return }
    const version = ++request.current
    let active = true
    setLoading(true)
    setError("")
    loadPointsTracking(studentId).then((data) => {
      if (!active || version !== request.current) return
      setTracker(data)
      setPeriodId((previous) => data.periods.some((item) => item.period === previous) ? previous : data.periods[0].period)
    }).catch((failure) => { if (active && version === request.current) setError(trackingError(failure)) })
      .finally(() => { if (active && version === request.current) setLoading(false) })
    return () => { active = false }
  }, [studentId, refreshKey, retry])
  const period = tracker?.periods.find((item) => item.period === periodId)
  const save = async (actualRows) => {
    const version = ++request.current
    savingRef.current = true
    setSaving(true)
    setLoading(false)
    setError("")
    setNotice("")
    try {
      const data = await savePointsTracking(periodId, actualRows)
      if (version !== request.current) return
      setTracker(data)
      setEditing(false)
      setNotice("Exam results saved.")
    } catch (failure) { if (version === request.current) setError(trackingError(failure)) }
    finally {
      savingRef.current = false
      setSaving(false)
      if (refreshPending.current) { refreshPending.current = false; setRetry((value) => value + 1) }
    }
  }
  const changeRow = (key, changes) => setRows((previous) => previous.map((row) => row.key === key ? { ...row, ...changes } : row))
  const clearPeriod = () => Modal.confirm({
    title: `Clear ${period.label} results?`,
    content: "This clears actual grades for this exam period. Your targets and other exam periods are kept.",
    okText: "Clear results", cancelText: "Keep results",
    okButtonProps: { danger: true, style: { backgroundColor: "#b42318", borderColor: "#b42318", color: "#fff" } }, onOk: () => save([]),
  })
  return <section className="cao-tracker" aria-label="CAO points tracking" aria-busy={loading || saving}>
    <header className="cao-tracker-heading"><div className="cao-tracker-title-block"><span className="cao-tracker-title-icon" aria-hidden="true"><LineChartOutlined /></span><div><span className="cao-tracker-eyebrow">YOUR PROGRESS</span><h2>Points tracking</h2><p>Compare exam results with your current target grades.</p>
      {!readOnly && <p>Targets apply to all four periods. Use Calculate above to save target changes.</p>}</div></div>
      <Button onClick={() => setRetry((value) => value + 1)} disabled={editing || saving || loading}>Refresh</Button>
    </header>
    {error && <Alert type="error" showIcon message={error} action={!editing && <Button onClick={() => setRetry((value) => value + 1)} disabled={loading}>Retry</Button>} />}
    {notice && <p className="cao-tracker-notice" role="status">{notice}</p>}
    {!period ? (loading ? <div className="cao-tracker-loading"><Spin /><span>Loading points tracking…</span></div> : null) : <div className="cao-tracker-workspace">
      <aside className="cao-tracker-overview">
      <label className="cao-tracker-period"><span>Exam period</span>
        <Select aria-label="Exam period" value={periodId} disabled={editing || saving || loading} options={tracker.periods.map((item) => ({ value: item.period, label: item.label }))}
          onChange={(value) => { setPeriodId(value); setNotice(""); setError("") }} />
      </label>
      <div className="cao-tracker-totals">
        <div><span className="cao-tracker-metric-icon" aria-hidden="true"><AimOutlined /></span><span>Target points</span><strong>{displayPoints(tracker.target_points)}</strong></div>
        <div className="cao-tracker-achieved"><span className="cao-tracker-metric-icon" aria-hidden="true"><TrophyOutlined /></span><span>Achieved points {period.is_partial && <small>Partial</small>}</span><strong>{displayPoints(period.achieved_points)}</strong></div>
        <div><span className="cao-tracker-metric-icon" aria-hidden="true"><SwapOutlined /></span><span>Points difference</span><strong>{displayPoints(period.points_difference, true)}</strong></div>
      </div>
      {period.is_partial && <p className="cao-tracker-help">Partial results: achieved points reflect the grades entered so far.</p>}
      {period.points_difference == null && <p className="cao-tracker-help">A points difference is shown when targets and actual results cover the same subjects.</p>}
      </aside>
      <div className="cao-tracker-detail">
      <div className="cao-tracker-detail-heading"><h3>{editing ? "Actual exam results" : "Subject comparison"}</h3><p>{period.label}</p></div>
      {editing ? <div className="cao-tracker-editor">
        <p className="cao-tracker-help">Enter actual grades for {period.label}. Save results to update this comparison.</p>
        {rows.map((row) => <div className="cao-tracker-edit-row" key={row.key}>
          <label><span>Subject</span><Select aria-label={`Actual subject ${row.key}`} value={row.subjectId ?? undefined} disabled={saving} placeholder="Select subject"
            showSearch optionFilterProp="label" options={subjects.filter((item) => item.id === row.subjectId || !rows.some((other) => String(other.subjectId) === String(item.id))).map((item) => ({ value: item.id, label: item.name }))}
            onChange={(value) => { const subject = subjects.find((item) => item.id === value); changeRow(row.key, { subjectId: value, subject: subject.name, gradeId: null, grade: null, level: null }) }} /></label>
          <div><span className="cao-tracker-field-label">Actual grade</span><CombinedGradeSelect subject={row.subject} levels={subjects.find((item) => String(item.id) === String(row.subjectId))?.level}
            level={row.level} grade={row.grade} selectedId={row.gradeId} label="Actual grade and level" placeholder="Select actual grade" disabled={saving}
            onChange={(option) => changeRow(row.key, { gradeId: option.pk, grade: option.grade, level: option.level })} /></div>
          <Button disabled={saving} onClick={() => setRows((previous) => previous.filter((item) => item.key !== row.key))} aria-label={`Remove ${row.subject || "empty subject"}`}>Remove</Button>
        </div>)}
        <div className="cao-tracker-edit-actions">
          <Button icon={<PlusOutlined />} disabled={saving || rows.length >= 100 || rows.length >= subjects.length} onClick={() => setRows((previous) => [...previous, { key: `new-${++nextRow.current}`, subjectId: null, subject: null, gradeId: null }])}>Add subject</Button>
          <div><Button disabled={saving} onClick={() => { setEditing(false); setError("") }}>Cancel</Button><Button className="cao-tracker-primary" type="primary" loading={saving} onClick={() => save(rows)}>Save results</Button></div>
        </div>
      </div> : <>
        <div className="cao-tracker-table-wrap"><table><thead><tr><th>Subject</th><th>Target</th><th>Actual</th><th>Progress</th></tr></thead>
          <tbody>{period.subjects.map((row) => <tr key={row.subject_id}><td data-label="Subject">{row.subject}</td><td data-label="Target">{gradeText(row.target)}</td><td data-label="Actual">{gradeText(row.actual)}</td><td data-label="Progress"><span className={`cao-tracker-progress cao-tracker-${row.progress}`}>{progressLabels[row.progress] || "Not entered"}</span></td></tr>)}</tbody>
        </table>{!period.subjects.length && <p className="cao-tracker-help">No subjects yet. {readOnly ? "The student can add targets or enter exam results." : "Set your targets above or add actual exam results."}</p>}</div>
        {!readOnly && <div className="cao-tracker-view-actions"><Button danger disabled={saving || loading || !period.subjects.some((row) => row.actual)} onClick={clearPeriod}>Clear period</Button>
          <Button className="cao-tracker-primary" type="primary" disabled={loading || !subjects.length} onClick={() => { setRows(createActualRows(period)); setEditing(true); setNotice(""); setError("") }}>Enter / edit results</Button></div>}
      </>}
      </div>
    </div>}
  </section>
}
