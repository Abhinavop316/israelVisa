import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import GoogleTranslate from './GoogleTranslate';
import '../style/Header.css';

export default function Header() {
  const [clockNow, setClockNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setClockNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const formatClock = (timeZone) => {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone,
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(clockNow).reduce((result, part) => ({ ...result, [part.type]: part.value }), {});
    return `${parts.weekday}, ${parts.day} ${parts.month} ${parts.year} ${parts.hour}:${parts.minute}:${parts.second} IST`;
  };

  return (
    <header className="header-container">
      <div className="header-inner">
        <Link to="/new-application" className="header-logo" aria-label="Israel Visa Admin Home">
          <img src="/israel/logo.png" alt="Israel Visa" />
        </Link>
        <div className="header-tools">
          <div className="header-utility-row">
            <GoogleTranslate />
            <span className="header-separator" aria-hidden="true">|</span>
            <a href="#links" className="header-tool-link">Links</a>
            <span className="header-separator" aria-hidden="true">|</span>
            <form className="header-search" role="search" onSubmit={(event) => event.preventDefault()}>
              <input type="search" placeholder="Search" aria-label="Search site" />
              <button type="submit" aria-label="Search">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>
              </button>
            </form>
          </div>
          <div className="header-clocks" aria-label="Current local time">
            <div><span>{formatClock('Asia/Kolkata')}</span><img src="/israel/flag-india.jpg" alt="India flag" /></div>
            <div><span>{formatClock('Asia/Jerusalem')}</span><img src="/israel/flag-israel.png" alt="Israel flag" /></div>
          </div>
        </div>
      </div>
    </header>
  );
}
