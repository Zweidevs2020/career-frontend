import { useEffect, useState } from "react";
import { Button, Select } from "antd";
import "./SchoolYear.css";
import { loadSchoolYears } from "./schoolYearApi";

export default function SchoolYearSelect({ counsellor = false, ...props }) {
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    loadSchoolYears(counsellor).then((items) => { if (active) setOptions(items); })
      .catch(() => { if (active) setError(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [counsellor, attempt]);
  return <div className="school-year-field">
    <Select {...props} className={`school-year-select ${props.className || ""}`} aria-label={props["aria-label"] || "School year"} placeholder={props.placeholder || "Select school year"} size="large"
      style={{ width: "100%", ...props.style }} options={options} loading={loading} disabled={props.disabled || loading || error} />
    {error && <div role="alert" style={{ color: "#b42318", whiteSpace: "normal" }}>
      Could not load school years. <Button type="link" onClick={() => setAttempt((value) => value + 1)}>Retry</Button>
    </div>}
  </div>;
}
