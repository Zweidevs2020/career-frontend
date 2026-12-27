import { useState } from "react";
import { Alert, Button, Modal } from "antd";
import { useSubscribe } from "../../context/subscribe";
import { getToken } from "../../utils/LocalStorage";
import SchoolYearSelect from "./SchoolYearSelect";
import { saveSchoolYear, schoolYearError } from "./schoolYearApi";

export default function SchoolYearGate({ children }) {
  const { schoolYearProfile, updateSchoolYear, refreshUserData } = useSubscribe();
  const [year, setYear] = useState();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  if (!getToken() || schoolYearProfile?.requires_school_year_selection !== true) return children;
  const save = async () => {
    setSaving(true);
    setError("");
    try {
      const result = await saveSchoolYear(year);
      updateSchoolYear(result);
      setYear(undefined);
      await refreshUserData();
    } catch (failure) { setError(schoolYearError(failure)); }
    finally { setSaving(false); }
  };
  return <Modal className="mg-app-content" open centered title="What year are you in?" closable={false} maskClosable={false} keyboard={false}
    footer={<Button type="primary" size="large" style={{ backgroundColor: year ? "#1476b7" : "#e2e8f0", borderColor: year ? "#1476b7" : "#cbd5e1", color: year ? "#fff" : "#64748b" }} loading={saving} disabled={!year} onClick={save}>Save and continue</Button>}>
    <p style={{ marginBottom: 16 }}>Select your current year in school. Once saved, only your guidance counsellor can change it.</p>
    <SchoolYearSelect value={year} onChange={setYear} disabled={saving} />
    {error && <Alert style={{ marginTop: 16 }} type="error" showIcon message={error} />}
  </Modal>;
}
