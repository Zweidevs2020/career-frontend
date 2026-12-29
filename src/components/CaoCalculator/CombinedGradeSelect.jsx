import { useEffect, useState } from "react"
import { Button, Select } from "antd"
import { getApiWithAuth } from "../../utils/api"

export function combinedGradeLabel(level, grade) {
  let label = String(grade ?? "")
  const prefix = /higher/i.test(level) ? "H" : /ordinary/i.test(level) ? "O" : /foundation/i.test(level) ? "F" : ""
  if (prefix && /^[1-8]$/.test(label.trim())) label = prefix + label.trim()
  const match = label.match(/^[HO]([1-8])$/i)
  if (match) {
    const bands = ["90–100%", "80–89%", "70–79%", "60–69%", "50–59%", "40–49%", "30–39%", "0–29%"]
    return `${label.toUpperCase()} (${bands[Number(match[1]) - 1]})`
  }
  return label
}

export default function CombinedGradeSelect({ subject, levels, level, grade, onChange, disabled, selectedId, label = "Target grade and level", placeholder = "Select target grade" }) {
  const [groups, setGroups] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    setGroups([])
    setError(false)
    setLoading(false)
    if (!subject || !levels?.length) return
    setLoading(true)
    Promise.all(levels.map(async (item) => {
      const name = item.level__subjectlevel
      const response = await getApiWithAuth(`calculator/check-level-grade/?level=${encodeURIComponent(name)}&subject=${encodeURIComponent(subject)}`)
      if (response?.data?.status !== 200 || !Array.isArray(response.data.data)) throw new Error("Grades unavailable")
      return { label: name, options: response.data.data.filter((entry) => entry.pk != null).map((entry) => ({
        value: String(entry.pk), label: combinedGradeLabel(name, entry.grade), level: name, grade: entry.grade, pk: entry.pk,
      })) }
    })).then((items) => { if (active) setGroups(items) })
      .catch(() => { if (active) setError(true) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [subject, levels, attempt])
  const options = groups.flatMap((group) => group.options)
  const selected = options.find((item) => selectedId != null ? String(item.pk) === String(selectedId) : item.level === level && String(item.grade) === String(grade))
  const value = selected ? { value: selected.value, label: selected.label } : grade != null ? { value: "saved", label: combinedGradeLabel(level, grade) } : undefined
  return <div className="cao-combined-grade">
    <Select aria-label={label} labelInValue value={value} options={groups}
      placeholder={subject ? placeholder : "Select a subject first"}
      disabled={disabled || !subject || loading || error || !options.length} loading={loading}
      showSearch optionFilterProp="label" popupClassName="cao-combined-grade-menu"
      onChange={(choice) => { const option = options.find((item) => item.value === choice.value); if (option) onChange(option) }} />
    {error && <div className="cao-grade-error" role="alert">Could not load grades. <Button type="link" onClick={() => setAttempt((value) => value + 1)}>Retry</Button></div>}
  </div>
}
