import React, { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { getAClients } from "../api/client.api";
import "../styles/StateApplicationTracking.css";

const places = {
  delhi: { label: "Delhi", value: "Delhi" },
  mumbai: { label: "Mumbai", value: "Mumbai" },
  bengaluru: { label: "Bengaluru", value: "Bengaluru" },
};

export default function StateApplicationTracking() {
  const { place: placeParam } = useParams();
  const [searchParams] = useSearchParams();
  const selectedPlace = placeParam || searchParams.get("place") || "delhi";
  const place = places[selectedPlace.toLowerCase()];
  const [passportNumber, setPassportNumber] = useState("");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [application, setApplication] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setApplication(null);
    setError("");
    if (!referenceNumber.trim() && !passportNumber.trim()) {
      setError("Enter a reference number or passport number.");
      return;
    }
    if (!dateOfBirth) {
      setError("Enter the applicant’s date of birth.");
      return;
    }
    setLoading(true);
    try {
      const result = await getAClients({
        ...(referenceNumber.trim()
          ? { referenceNo: referenceNumber.trim() }
          : {}),
        ...(passportNumber.trim()
          ? { PassportNumber: passportNumber.trim() }
          : {}),
        DOB: dateOfBirth,
        place: place.value,
      });
      setApplication(result);
    } catch (requestError) {
      setError(
        requestError.message ||
          "No application was found for this place and passport number.",
      );
    } finally {
      setLoading(false);
    }
  };

  const cancel = () => {
    setReferenceNumber("");
    setPassportNumber("");
    setDateOfBirth("");
    setApplication(null);
    setError("");
  };

  if (!place) {
    return (
      <main className="state-tracker">
        <h1>Tracking location not found</h1>
        <Link to="/track-your-application">Return to tracking options</Link>
      </main>
    );
  }

  return (
    <main className="state-tracker">
      <section className="state-tracker__lookup">
        {!application && (
          <>
            <h1>Check Visa Status</h1>
            <form onSubmit={submit}>
              <div className="state-tracker__lookup-fields">
                <label htmlFor="tracking-reference">
                  Reference No
                  <input
                    id="tracking-reference"
                    value={referenceNumber}
                    onChange={(event) => setReferenceNumber(event.target.value)}
                    autoComplete="off"
                  />
                </label>
                <span className="state-tracker__or">OR</span>
                <label htmlFor="tracking-passport">
                  Passport No
                  <input
                    id="tracking-passport"
                    value={passportNumber}
                    onChange={(event) => setPassportNumber(event.target.value)}
                    autoComplete="off"
                  />
                </label>
                <label htmlFor="tracking-dob">
                  DOB <b>*</b>
                  <input
                    type="date"
                    id="tracking-dob"
                    value={dateOfBirth}
                    onChange={(event) => setDateOfBirth(event.target.value)}
                    required
                  />
                </label>
              </div>
              <div className="state-tracker__lookup-actions">
                <button type="submit" disabled={loading}>
                  {loading ? "Checking…" : "Submit"}
                </button>
                <button type="button" onClick={cancel} disabled={loading}>
                  Cancel
                </button>
              </div>
            </form>
            {error && (
              <p className="state-tracker__error" role="alert">
                {error}
              </p>
            )}
          </>
        )}
        {application && (
          <>
            <img
              className="state-tracker__record-mark"
              src="/israel_evisa.png"
              alt="Application status record"
            />
            <section
              className="state-tracker__record"
              aria-live="polite"
              aria-label="Application details"
            >
              <div className="state-tracker__record-brand">
                VISA APPLICATION CENTRE
              </div>
              <header className="state-tracker__record-title">
                eVISA
              </header>
              <div className="state-tracker__record-band">
                <span>
                  Category:{" "}
                  <strong>{application.Category || "Visa application"}</strong>
                </span>
                <span lang="he" dir="rtl">
                  קטגוריה: <strong>{application.Category || "סוג בקשה"}</strong>
                </span>
              </div>
              <div className="state-tracker__record-top">
                {application.photo ? (
                  <img
                    className="state-tracker__record-photo"
                    src={application.photo}
                    alt={`Applicant ${application.FullName}`}
                  />
                ) : (
                  <div className="state-tracker__record-photo state-tracker__photo-empty">
                    No photo
                  </div>
                )}
                <div className="state-tracker__record-barcode" aria-hidden="true">
                  <div className="state-tracker__record-barcode-lines">
                    <span className="state-tracker__barcode-guard" />
                    <div className="state-tracker__barcode-matrix">
                      {makeBarcodeData(application).modules.map((dark, index) => (
                        <span key={index} className={dark ? "is-dark" : ""} />
                      ))}
                    </div>
                    <span className="state-tracker__barcode-guard" />
                  </div>
                  <span className="state-tracker__record-barcode-number">
                    {makeBarcodeData(application).digits}
                  </span>
                </div>
              </div>
              <div className="state-tracker__record-details">
                <RecordRow
                  items={[
                    {
                      label: "Surname",
                      value: getNameParts(application).givenName,
                    },
                    {
                      label: "שם משפחה",
                      value: getNameParts(application).givenName,
                      lang: "he",
                    },
                  ]}
                />
                <RecordRow
                  items={[
                    {
                      label: "Given Name",
                      value: getNameParts(application).surname,
                    },
                    {
                      label: "שם פרטי",
                      value: getNameParts(application).surname,
                      lang: "he",
                    },
                  ]}
                />
                <RecordRow
                  items={[
                    {
                      label: "Passport No.",
                      value: application.PassportNumber,
                    },
                    {
                      label: "מספר דרכון",
                      value: application.PassportNumber,
                      lang: "he",
                    },
                  ]}
                />
                <RecordRow
                  items={[
                    {
                      label: "Date of Birth",
                      value: formatDate(application.DOB),
                    },
                    { label: "Sex", value: application.Gender || "—" },
                    {
                      label: "מין",
                      value: genderInHebrew(application.Gender),
                      lang: "he",
                    },
                    {
                      label: "תאריך לידה",
                      value: formatDate(application.DOB),
                      lang: "he",
                    },
                  ]}
                />
                <RecordRow
                  items={[
                    { label: "Issued At", value: application.placeOfIssue },
                    {
                      label: "Date of Issue",
                      value: formatDate(application.issueDate),
                    },
                    {
                      label: "תאריך הנפקה",
                      value: formatDate(application.issueDate),
                      lang: "he",
                    },
                    {
                      label: "מקום הנפקה",
                      value: application.placeOfIssue,
                      lang: "he",
                    },
                  ]}
                />
                <RecordRow
                  items={[
                    {
                      label: "Visa No.",
                      value:
                        application.eVisaNumber || application.stickerNumber,
                    },
                    {
                      label: "Request Id",
                      value: application.referenceNo || application.refNo,
                    },
                    {
                      label: "מזהה בקשה",
                      value: application.referenceNo || application.refNo,
                      lang: "he",
                    },
                    {
                      label: "מספר אשרה",
                      value:
                        application.eVisaNumber || application.stickerNumber,
                      lang: "he",
                    },
                  ]}
                />
                <RecordRow
                  items={[
                    {
                      label: "Valid Until",
                      value: formatDate(application.expiryDate),
                    },
                    { label: "Entrances", value: application.entries || "ONE" },
                    {
                      label: "כניסות",
                      value: application.entries || "ONE",
                      lang: "he",
                    },
                    {
                      label: "בתוקף עד",
                      value: formatDate(application.expiryDate),
                      lang: "he",
                    },
                  ]}
                />
              </div>
              <footer className="state-tracker__demo-footer">
                <strong>&lt;&lt;&lt; WORK PERMITTED &gt;&gt;&gt;</strong>
                <p>Please be aware that this approval entitles you to reach the Israeli border crossing. Your entry into Israel will be subject to inspection and the approval of the border-control officer at the border crossing.</p>
              </footer>
            </section>
          </>
        )}
      </section>
    </main>
  );
}

function RecordRow({ items }) {
  return (
    <div
      className={`state-tracker__record-row ${items.length === 4 ? "state-tracker__record-row--four" : ""}`}
    >
      {items.map((item, index) => (
        <div
          key={`${item.label}-${index}`}
          lang={item.lang}
          dir={item.lang === "he" ? "rtl" : undefined}
        >
          <span>{item.label}</span>
          <strong>{item.value || "—"}</strong>
        </div>
      ))}
    </div>
  );
}

function genderInHebrew(value) {
  const normalized = String(value || "").toUpperCase();
  if (normalized === "MALE") return "זכר";
  if (normalized === "FEMALE") return "נקבה";
  if (normalized === "OTHER") return "אחר";
  return "—";
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
}

function getNameParts(application) {
  const fullName = String(
    application?.FullName || application?.Surname || application?.GivenName || "",
  ).trim();
  const words = fullName ? fullName.split(/\s+/) : [];
  return {
    surname: words.at(-1) || "",
    givenName: words.slice(0, -1).join(" "),
  };
}

function makeBarcodeData(application) {
  const seedText = String(
    application?.referenceNo ||
      application?.refNo ||
      application?.PassportNumber ||
      application?._id ||
      application?.FullName ||
      "record",
  );
  let seed = 2166136261;
  for (const character of seedText) {
    seed = Math.imul(seed ^ character.charCodeAt(0), 16777619) >>> 0;
  }

  const modules = Array.from({ length: 18 * 64 }, (_, index) => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    const row = Math.floor(index / 64);
    const column = index % 64;
    const value = seed >>> 0;
    const repeatedMark = (row + column * 3) % 11 < 4;
    return (value % 100 < 52) !== repeatedMark;
  });
  let digits = "";
  for (let index = 0; index < 13; index += 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    digits += String(seed % 10);
  }
  return { modules, digits };
}
