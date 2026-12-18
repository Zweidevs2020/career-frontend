import CounsellorSchoolYear from "../SchoolYear/CounsellorSchoolYear";
// import React, { useState, useEffect } from "react";
// import Table from "./table";

// const Spinner = () => (
//   <div
//     style={{
//       display: "inline-block",
//       width: "1rem",
//       height: "1rem",
//       border: "2px solid #fff",
//       borderBottomColor: "transparent",
//       borderRadius: "50%",
//       animation: "spin 1s linear infinite",
//     }}
//   >
//     <style>{`
//       @keyframes spin {
//         to { transform: rotate(360deg); }
//       }
//     `}</style>
//   </div>
// );

// const AdvancedTable = ({ initialData, columns, onViewDetails, cvDetails }) => {
//   const [data, setData] = useState([]);
//   const [filteredData, setFilteredData] = useState([]);
//   const [searchTerm, setSearchTerm] = useState("");

//   useEffect(() => {
//     setData(initialData);
//     setFilteredData(initialData);
//   }, [initialData]);

//   useEffect(() => {
//     if (!searchTerm) {
//       setFilteredData(data);
//       return;
//     }
//     const lowercasedFilter = searchTerm.toLowerCase();
//     const filtered = data.filter((item) =>
//       Object.values(item).some(
//         (val) =>
//           val &&
//           typeof val === "string" &&
//           val.toLowerCase().includes(lowercasedFilter)
//       )
//     );
//     setFilteredData(filtered);
//   }, [searchTerm, data]);

//   const highlightText = (text) => {
//     if (!text || typeof text !== "string") return text;
//     if (!searchTerm) return text;
//     const parts = text.toString().split(new RegExp(`(${searchTerm})`, "gi"));
//     return parts.map((part, index) =>
//       part.toLowerCase() === searchTerm.toLowerCase() ? (
//         <span key={index} style={{ backgroundColor: "#fef08a" }}>
//           {part}
//         </span>
//       ) : (
//         part
//       )
//     );
//   };

//   return (
//     <div style={{ width: "100%", padding: "1rem" }}>
//       <div
//         style={{
//           marginBottom: "1rem",
//           display: "flex",
//           justifyContent: "space-between",
//         }}
//       >
//         <h3 className="md:text-xl sm:text-sm font-semibold mb-6 text-black text-start">
//           Students List
//         </h3>
//         <input
//           type="text"
//           placeholder="Search..."
//           value={searchTerm}
//           onChange={(e) => setSearchTerm(e.target.value)}
//           className="md:w-[14.75rem] sm:w-full"
//           style={{
//             // width: "14.75rem",
//             height: "2.4375rem",
//             padding: "0.5rem",
//             border: "1px solid #d1d5db",
//             borderRadius: "0.25rem",
//             transition: "all 0.3s",
//             color: "black",
//           }}
//         />
//       </div>
//       <Table
//         columns={columns}
//         data={filteredData}
//         renderCell={(key, value) => highlightText(value)}
//         onViewDetails={onViewDetails}
//         cvDetails={cvDetails}
//       />
//     </div>
//   );
// };

// export default AdvancedTable;

import React, { useState, useEffect } from "react";
import Table from "./table";

const Spinner = () => (
  <div
    style={{
      display: "inline-block",
      width: "1rem",
      height: "1rem",
      border: "2px solid #fff",
      borderBottomColor: "transparent",
      borderRadius: "50%",
      animation: "spin 1s linear infinite",
    }}
  >
    <style>{`
      @keyframes spin {
        to { transform: rotate(360deg); }
      }
    `}</style>
  </div>
);

const AdvancedTable = ({
  initialData,
  columns,
  onViewDetails,
  cvDetails,
  onToggleStudentSelection,
  onSelectAllStudents,
  selectedStudentIds,
  onDeleteSelected,
  selectedCount,
  onDeleteSingleStudent, // New prop
}) => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    setData(initialData);
    setFilteredData(initialData);
  }, [initialData]);

  useEffect(() => {
    if (!searchTerm) {
      setFilteredData(data);
      return;
    }
    const lowercasedFilter = searchTerm.toLowerCase();
    const filtered = data.filter((item) =>
      [...columns, { key: "email" }].some((column) => {
        const key = typeof column === "object" && column.key ? column.key : column;
        const value = item[key];
        return (
          value && value.toString().toLowerCase().includes(lowercasedFilter)
        );
      })
    );
    setFilteredData(filtered);
  }, [searchTerm, data, columns]);

  const highlightText = (text) => {
    if (!text || typeof text !== "string") return text;
    if (!searchTerm) return text;
    const parts = text.toString().split(new RegExp(`(${searchTerm})`, "gi"));
    return parts.map((part, index) =>
      part.toLowerCase() === searchTerm.toLowerCase() ? (
        <span key={index} style={{ backgroundColor: "#fef08a" }}>
          {part}
        </span>
      ) : (
        part
      )
    );
  };

  const hasWritableStudents = data.some((student) => !student.is_read_only);

  return (
    <div style={{ width: "100%", padding: "1rem" }}>
      <div
        style={{
          marginBottom: "1rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center", // Align items vertically in the middle
        }}
      >
        <h3 className="md:text-xl sm:text-sm font-semibold mb-6 text-black text-start">
          Students List
        </h3>
        <div className="flex items-center space-x-4">
          {" "}
          {/* Container for search and delete button */}
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="md:w-[14.75rem] sm:w-full"
            style={{
              height: "2.4375rem",
              padding: "0.5rem",
              border: "1px solid #d1d5db",
              borderRadius: "0.25rem",
              transition: "all 0.3s",
              color: "black",
            }}
          />
          {hasWritableStudents && (
            <button
              onClick={onDeleteSelected}
              disabled={selectedCount === 0}
              className={`px-4 py-2 rounded ${
                selectedCount === 0
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-red-500 text-white hover:bg-red-600"
              }`}
            >
              Delete Selected ({selectedCount})
            </button>
          )}
        </div>
      </div>
      <Table
        columns={columns}
        data={filteredData}
        renderCell={(key, value, row) => key === "school_year_label" ? (
          <CounsellorSchoolYear studentId={row.id} year={row.school_year} readOnly={row.is_read_only === true}
            onUpdated={(result) => setData((previous) => previous.map((student) => student.id === row.id ? { ...student, ...result } : student))} />
        ) : highlightText(value)}
        onViewDetails={onViewDetails}
        cvDetails={cvDetails}
        onToggleStudentSelection={onToggleStudentSelection}
        onSelectAllStudents={onSelectAllStudents}
        selectedStudentIds={selectedStudentIds}
        onDeleteSingleStudent={onDeleteSingleStudent} // Pass down the new prop
      />
    </div>
  );
};

export default AdvancedTable;
