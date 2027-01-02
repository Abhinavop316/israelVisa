import React from "react";
import "../styles/ApplicationStatusView.css";

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
};

function ApplicationStatusView({ clientData, onNewSearch }) {
  if (!clientData) return null;

  const referenceNo = clientData.referenceNo || clientData.refNo || "—";
  const status = clientData.Status || "Status unavailable";
  const statusTone = /approved|valid/i.test(status)
    ? "approved"
    : /reject|refus|revok/i.test(status)
      ? "rejected"
      : "pending";
  const remarks = clientData.remarks || clientData.Paragraph || "No status message provided.";
  const details = [
    ["Applicant Name", clientData.FullName || "—"],
    ["Passport Number", clientData.PassportNumber || "—"],
    ["Email Address", clientData.Email || "—"],
    ["Category", clientData.Category || "—"],
    ["Date of Birth", formatDate(clientData.DOB)],
    // ["Place of Birth", clientData.POB || "—"],
  ];

  return (
    <main className="application-result-page">
      <section className="application-result-card" aria-labelledby="application-record-title">
        <header className="application-result-heading">
          <h1 id="application-record-title">
            <span className="application-result-record-icon" aria-hidden="true" />
            Application Record: <span className="application-result-reference">{referenceNo}</span>
          </h1>
          <span className={`application-result-status application-result-status--${statusTone}`}>{status}</span>
        </header>

        <dl className="application-result-details">
          {details.map(([label, value]) => (
            <div className="application-result-detail" key={label}>
              <dt>{label}:</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        <section className="application-result-remarks" aria-labelledby="application-remarks-title">
          <h2 id="application-remarks-title">Official Status Message / Remarks:</h2>
          <p>{remarks}</p>
        </section>

        <div className="application-result-actions">
          <button type="button" onClick={onNewSearch}>Back to Verification</button>
        </div>
      </section>
    </main>
  );
}

export default ApplicationStatusView;
