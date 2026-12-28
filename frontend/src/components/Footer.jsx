import React from "react";
import { Link } from "react-router-dom";
import "../styles/Footer.css";

function Footer({ onLoginClick, onOpenFaq }) {
  return <footer className="ivp-footer">
    <div className="ivp-footer__inner">
      <div className="ivp-footer__bottom"><span>© Copyright 2017. All rights reserved.</span><nav aria-label="Footer links"><Link to="/usefull-links">Usefull Links</Link><a href="#contact-us">Contact us</a><a href="#feedback">Feedback/Complaints</a><Link to="/privacy-policy">Disclaimer</Link></nav><a className="ivp-footer__top" href="#top" onClick={(event) => { event.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Top&nbsp;⌃</a></div>
    </div>
  </footer>;
}

export default Footer;
