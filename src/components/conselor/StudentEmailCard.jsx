import React, { useState } from "react";
import axios from "axios";
import { Modal, message } from "antd";
import { EditOutlined, MailOutlined } from "@ant-design/icons";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const getCookie = (name) => {
  const cookies = document.cookie.split("; ");
  for (const cookie of cookies) {
    const [key, value] = cookie.split("=");
    if (key === name) return value;
  }
  return null;
};

// First readable message from a DRF-style error body.
const apiError = (data, fallback) => {
  if (!data) return fallback;
  if (typeof data === "string") return data;
  const pick = (value) => (Array.isArray(value) ? value[0] : value);
  if (typeof pick(data.message) === "string") return pick(data.message);
  if (typeof pick(data.detail) === "string") return pick(data.detail);
  if (typeof pick(data.email) === "string") return pick(data.email);
  if (data.errors && typeof data.errors === "object") {
    const first = Object.values(data.errors)[0];
    if (typeof pick(first) === "string") return pick(first);
  }
  return fallback;
};

/**
 * Student login email on the counsellor Account Settings page, with a Change form
 * (PATCH /user/counselor/students/<id>/email/) and an explicit confirmation step.
 */
const StudentEmailCard = ({ studentId, email, onUpdated }) => {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const startEdit = () => {
    setValue(email || "");
    setError("");
    setEditing(true);
  };

  const cancelEdit = () => {
    setEditing(false);
    setError("");
  };

  const save = async (newEmail) => {
    const token = getCookie("conselorToken");
    if (!token) {
      message.error("Unauthorized access. Please log in.");
      return;
    }
    setSaving(true);
    try {
      const response = await axios.patch(
        `${process.env.REACT_APP_BASE_URL}/user/counselor/students/${studentId}/email/`,
        { email: newEmail },
        { headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } }
      );
      const updated = response?.data?.email || newEmail;
      onUpdated?.(updated);
      setEditing(false);
      setError("");
      if (response?.data?.stripe_sync_status === "pending") {
        message.success("Email updated; billing email sync pending.");
      } else {
        message.success(response?.data?.message || "Student email updated.");
      }
    } catch (err) {
      const status = err?.response?.status;
      const fallback =
        status === 403
          ? "This student's email can't be changed."
          : status === 404
          ? "Student not found."
          : "Unable to update the email. Please try again.";
      const text = apiError(err?.response?.data, fallback);
      setError(text);
      message.error(text);
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const newEmail = value.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(newEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (newEmail === String(email || "").trim().toLowerCase()) {
      setError("This is already the student's email address.");
      return;
    }
    setError("");
    Modal.confirm({
      title: "Change student email?",
      centered: true,
      content: (
        <div className="text-sm text-[#475569]">
          <p>
            The student will log in with <strong className="text-[#1E293B] break-all">{newEmail}</strong> from now on.
          </p>
          <p className="mt-2">
            Their CV contact email is updated too, and a security notice is sent to both the old and new addresses.
          </p>
        </div>
      ),
      okText: "Yes, change email",
      cancelText: "Cancel",
      okButtonProps: { style: { background: "#1476B7" } },
      onOk: () => save(newEmail),
    });
  };

  return (
    <div className="w-full md:w-1/2 mb-8 rounded-xl border border-[#DCE6F4] bg-[#F5F9FD] px-4 py-4 sm:px-5">
      <div className="flex items-center gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1476B7] text-white">
          <MailOutlined style={{ fontSize: 20 }} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">Student Email Address</p>
          {email ? (
            <p className="mt-0.5 break-all text-base font-semibold text-[#1E293B] sm:text-lg" title={email}>
              {email}
            </p>
          ) : (
            <p className="mt-0.5 text-base italic text-[#94A3B8]">Not provided</p>
          )}
        </div>
        {!editing && (
          <button
            type="button"
            onClick={startEdit}
            className="flex shrink-0 items-center gap-1.5 rounded-lg border border-[#1476B7] bg-white px-3 py-2 text-sm font-semibold text-[#1476B7] transition-colors hover:bg-[#1476B7] hover:text-white"
          >
            <EditOutlined />
            Change
          </button>
        )}
      </div>

      {editing && (
        <form onSubmit={handleSubmit} className="mt-4 border-t border-[#DCE6F4] pt-4" noValidate>
          <label htmlFor="student_new_email" className="block text-sm font-medium text-gray-700">
            New email address
          </label>
          <input
            id="student_new_email"
            type="email"
            autoComplete="off"
            autoFocus
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              if (error) setError("");
            }}
            placeholder="student@example.com"
            aria-invalid={Boolean(error)}
            className={`mt-1 block w-full rounded-md border bg-white px-4 py-3 shadow-sm placeholder-gray-400 focus:outline-none sm:text-sm ${
              error
                ? "border-red-400 focus:border-red-500 focus:ring-red-500"
                : "border-gray-300 focus:border-[#1476B7] focus:ring-[#1476B7]"
            }`}
          />
          {error && <p className="mt-1.5 text-sm text-red-600">{error}</p>}
          <div className="mt-4 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={cancelEdit}
              disabled={saving}
              className="rounded-md border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !value.trim()}
              className="rounded-md bg-[#1476B7] px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-[#105f93] disabled:cursor-not-allowed disabled:bg-[#94A3B8]"
            >
              {saving ? "Updating..." : "Update Email"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default StudentEmailCard;
