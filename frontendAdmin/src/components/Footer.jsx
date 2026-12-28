import React from 'react';
import '../style/Footer.css';

export default function Footer() {
  return (
    <footer className="footer-container">
      <div className="footer-info">
        <div className="footer-row footer-row-bold">
          Israel Visa Application Centre - India
        </div>
        <div className="footer-row">
          © Copyright 2017. All rights reserved.
        </div>
        <div className="footer-row">
          New Delhi | Mumbai | Bengaluru Visa Application Centres
        </div>
        <div className="footer-row">
          Enquiries: 011-41576142 | delhi@israelvisa.in
        </div>
      </div>

      <div className="footer-revision-date">
        Last updated: 28 Dec 2026
      </div>
    </footer>
  );
}
