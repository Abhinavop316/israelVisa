import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../styles/CheckVisaAuthenticity.css";

function CheckVisaAuthenticity({ onCheck, isLoading = false, apiError = "" }) {
  const [referenceNo, setReferenceNo] = useState("");
  const [dob, setDob] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    document.title = "Check eVISA Authenticity | Israel Visa India";
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError("");

    if (!referenceNo.trim()) {
      setFormError("Please enter your Reference no.");
      return;
    }
    if (!dob) {
      setFormError("Please enter your date of birth.");
      return;
    }

    onCheck({ referenceNo: referenceNo.trim(), DOB: dob });
  };

  const activeError = formError || apiError;

  return (
    <div className="my-auth-page">
      <div className="my-auth-banner">
        <img
          src="/check_visa_banner.jpg"
          alt="Check eVISA Authenticity"
          className="my-auth-banner-img"
        />
      </div>

      <div className="my-auth-container">
        <nav className="my-auth-breadcrumb" aria-label="Breadcrumb">
          <Link to="/" className="my-auth-breadcrumb__link" title="Home">
            <svg viewBox="0 0 24 24" fill="currentColor" className="my-auth-home-icon">
              <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
            </svg>
          </Link>
          <span className="my-auth-breadcrumb__sep">/</span>
          <span className="my-auth-breadcrumb__current">Check eVISA Authenticity</span>
        </nav>

        <form onSubmit={handleSubmit} className="my-auth-form">
          <div className="my-auth-card">
            <div className="my-auth-card__header">
              <h2 className="my-auth-card__title">Verify Your eVISA</h2>
            </div>

            <div className="my-auth-card__body">
              {activeError && (
                <div className="my-auth-alert" role="alert">
                  <span className="my-auth-alert__icon">⚠️</span>
                  <span>{activeError}</span>
                </div>
              )}

              <div className="my-auth-row my-auth-row--lookup">
                <div className="my-auth-field">
                  <label htmlFor="referenceNo" className="my-auth-label">
                    Reference no. <span className="my-auth-req">*</span>
                  </label>
                  <input
                    id="referenceNo"
                    type="text"
                    className="my-auth-input"
                    value={referenceNo}
                    onChange={(event) => {
                      setReferenceNo(event.target.value);
                      setFormError("");
                    }}
                    autoComplete="off"
                    required
                  />
                </div>

                <div className="my-auth-field">
                  <label htmlFor="dateOfBirth" className="my-auth-label">
                    DOB <span className="my-auth-req">*</span>
                  </label>
                  <input
                    id="dateOfBirth"
                    type="date"
                    className="my-auth-input"
                    value={dob}
                    onChange={(event) => {
                      setDob(event.target.value);
                      setFormError("");
                    }}
                    autoComplete="bday"
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="my-auth-actions">
            <button
              type="submit"
              className="my-auth-btn my-auth-btn--check"
              disabled={isLoading}
            >
              {isLoading ? "Submitting..." : "Submit"}
            </button>
          </div>
        </form>
      </div>

      <button
        type="button"
        className="my-auth-floating-agent"
        onClick={() =>
          alert(
            "Official Malaysia eVISA Support: For authenticity verification assistance, contact support@imi.gov.my or hotline +60 3-8000 8000."
          )
        }
        title="Live Immigration Support Agent"
        aria-label="Live Immigration Support Agent"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" className="my-auth-agent-icon">
          <path d="M12 1a9 9 0 0 0-9 9v7c0 1.66 1.34 3 3 3h3v-8H5v-2a7 7 0 0 1 14 0v2h-4v8h3c.55 0 1.05-.15 1.48-.41A2.99 2.99 0 0 0 21 17v-7a9 9 0 0 0-9-9z" />
        </svg>
      </button>
    </div>
  );
}

export default CheckVisaAuthenticity;
