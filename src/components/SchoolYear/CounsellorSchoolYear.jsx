import { useEffect, useState } from "react";
import { Button, message } from "antd";
import SchoolYearSelect from "./SchoolYearSelect";
import { saveSchoolYear, schoolYearError, schoolYearLabel } from "./schoolYearApi";

export default function CounsellorSchoolYear({ studentId, year, readOnly, onUpdated }) {
  const [savedYear, setSavedYear] = useState(year);
  const [selected, setSelected] = useState(year);
  const [saving, setSaving] = useState(false);
  useEffect(() => { setSavedYear(year); setSelected(year); }, [year, studentId]);
  if (readOnly) return <span>{schoolYearLabel(year)}</span>;
  const save = async () => {
    setSaving(true);
    try {
      const result = await saveSchoolYear(selected, studentId);
      setSavedYear(result.school_year);
      onUpdated?.(result);
      message.success("School year updated.");
    } catch (error) { message.error(schoolYearError(error)); }
    finally { setSaving(false); }
  };
  return <div className="school-year-editor">
    <SchoolYearSelect counsellor value={selected ?? undefined} onChange={setSelected} disabled={saving} aria-label="Student school year" />
    {selected != null && selected !== savedYear && <div className="school-year-editor-actions">
      <Button type="primary" style={{ backgroundColor: "#1476b7", borderColor: "#1476b7", color: "#fff" }} loading={saving} onClick={save}>Save year</Button>
      <Button className="school-year-cancel" disabled={saving} onClick={() => setSelected(savedYear)}>Cancel</Button>
    </div>}
  </div>;
}
