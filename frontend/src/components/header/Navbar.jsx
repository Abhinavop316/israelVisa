import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "../../styles/header/Navbar.css";

function Navbar({
  onLoginClick,
  onOpenFaq,
  isAdminLoggedIn = false,
  onAdminLogout,
}) {
  const location = useLocation();
  const isTracking =
    location.pathname.startsWith("/check-visa") ||
    location.pathname.startsWith("/track-your-application");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const closeMenu = () => setIsMenuOpen(false);
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);
  const [clockNow, setClockNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setClockNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const formatClock = (timeZone) => {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(clockNow)
      .reduce((result, part) => ({ ...result, [part.type]: part.value }), {});
    return `${parts.weekday}, ${parts.day} ${parts.month} ${parts.year} ${parts.hour}:${parts.minute}:${parts.second} IST`;
  };
  return (
    <header className="ivp-header">
      <div className="ivp-header__top">
        <Link to="/" className="ivp-header__logo">
          <img src="/israel/logo.png" alt="Israel Visa" />
        </Link>
        <div
          className="ivp-header__clocks"
          aria-label="Local time in India and Israel"
        >
          <div>
            <span>{formatClock("Asia/Kolkata")}</span>
            <img src="/israel/flag-india.jpg" alt="India Flag" />
          </div>
          <div>
            <span>{formatClock("Asia/Jerusalem")}</span>
            <img src="/israel/flag-israel.png" alt="Israel Flag" />
          </div>
        </div>
      </div>
      <nav
        className={`ivp-nav${isMenuOpen ? " is-open" : ""}`}
        aria-label="Main navigation"
        onClick={(event) => {
          if (event.target.closest("a")) closeMenu();
        }}
      >
        <button
          className="ivp-nav__toggle"
          type="button"
          aria-expanded={isMenuOpen}
          aria-controls="primary-navigation-links"
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          <span className="ivp-nav__toggle-icon" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span>Menu</span>
        </button>
        <div
          className={`ivp-nav__links${isMenuOpen ? " is-open" : ""}`}
          id="primary-navigation-links"
        >
          <Link
            className={location.pathname === "/" ? "active" : ""}
            to="/"
            onClick={closeMenu}
          >
            Home
          </Link>
          <div className="ivp-nav__group">
            <a href="#important-information">
              Important Information <i />
            </a>
            <div className="ivp-nav__dropdown">
              <a href="#how-to-apply">How to Apply?</a>
              <a href="#photo-specification">Photo Specification</a>
              <a href="#visa-fees">VISA Fees</a>
              <div className="ivp-nav__nested">
                <a href="#office-timings">Office Timings / Holiday list</a>
                <div>
                  <a href="#contact-us">Delhi</a>
                  <a href="#contact-us">Mumbai</a>
                  <a href="#contact-us">Bangalore</a>
                </div>
              </div>
              <a href="#security-procedure">Security Procedure</a>
            </div>
          </div>
          <div className="ivp-nav__group">
            <button type="button" onClick={onLoginClick}>
              Visa application form <i />
            </button>
            <div className="ivp-nav__dropdown">
              <a
                href="#a2"
                onClick={(event) => {
                  event.preventDefault();
                  onLoginClick();
                }}
              >
                A2 (Student) Visa
              </a>
              <a
                href="#a4"
                onClick={(event) => {
                  event.preventDefault();
                  onLoginClick();
                }}
              >
                A4 (Dependent) Visa
              </a>
              <a
                href="#b1-care"
                onClick={(event) => {
                  event.preventDefault();
                  onLoginClick();
                }}
              >
                B1 (Employment / Care Giver) Visa
              </a>
              <a
                href="#b1-expert"
                onClick={(event) => {
                  event.preventDefault();
                  onLoginClick();
                }}
              >
                B1 (Employment Expert) Visa
              </a>
              <a
                href="#b2-tourist"
                onClick={(event) => {
                  event.preventDefault();
                  onLoginClick();
                }}
              >
                B2 (Tourist) Visa
              </a>
              <a
                href="#b2-business"
                onClick={(event) => {
                  event.preventDefault();
                  onLoginClick();
                }}
              >
                B2 (Business / Meeting / Conference) Visa
              </a>
            </div>
          </div>
          <Link
            className={`ivp-nav__tracking ${isTracking ? "active" : ""}`}
            to="/track-your-application"
            onClick={closeMenu}
          >
            Track Your Application
          </Link>
          <button
            type="button"
            onClick={() => {
              closeMenu();
              onLoginClick();
            }}
          >
            Apply eVisa
          </button>
          <Link
            className={
              location.pathname === "/evisa-authenticity" ? "active" : ""
            }
            to="/evisa-authenticity"
            onClick={closeMenu}
          >
            Verify Work Permit
          </Link>
          <a href="#additional-services">Additional Services</a>
          <a href="#feedback">Feedback/Complaints</a>
          <span className="ivp-nav__line-break" aria-hidden="true" />
          <a href="#contact-us">Contact us</a>
          <button className="ivp-nav__faq" type="button" onClick={onOpenFaq}>
            FAQ
          </button>
          {isAdminLoggedIn ? (
            <button
              className="ivp-nav__admin"
              type="button"
              onClick={onAdminLogout}
            >
              Sign out
            </button>
          ) : (
            <Link className="ivp-nav__admin" to="/admin-login">
              Admin
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
