import React, { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/TrackYourApplication.css";

const trackerLinks = [
  { city: "Delhi only", url: "/online/visastatus.aspx?place=delhi" },
  { city: "Bengaluru", url: "/online/visastatus.aspx?place=bengaluru" },
  { city: "Mumbai", url: "/online/visastatus.aspx?place=mumbai" },
];

const trackNews = [
  { date: "25 Nov 2026", text: "Important Advisory Regarding Israel Work Visa Applications Dear All, Please be informed that if you receive any job offer or communication related to an Israel visa..." },
  { date: "27 Mar 2026", text: "Dear Applicant, If a student and their spouse (dependents) are traveling together to Israel, prior approval from the Ministry of Interior of Israel is not required. However, if..." },
  { date: "13 Mar 2026", text: "We would like to inform you that our IVP Mumbai Office has been shifted to a new address with effect from 16th March 2026. Our new office address is as follows..." },
  { date: "23 Jan 2026", text: 'Dear All, This is to inform you that our IVP Centres in Bengaluru, Delhi, and Mumbai will remain closed on 26th January 2026 on account of "...' },
  { date: "15 Jan 2026", text: "Dear Applicant, As per the new guidelines of Ministry, please note that with immediate effect, all applicants..." },
];

function TrackYourApplication() {
  const [newsIndex, setNewsIndex] = useState(0);
  React.useEffect(() => {
    document.title = "Track Israel Visa Application Status Online – India";
  }, []);

  return (
    <main className="ivp-track-page">
      <div className="ivp-track-container">
        <div className="ivp-track-title-row">
          <h1>Track Your Israel Visa Application Online</h1>
          <nav className="ivp-track-breadcrumb" aria-label="Breadcrumb">
            <Link to="/" aria-label="Home">⌂</Link><span>/</span><span>Track Your Israel Visa Application Online</span>
          </nav>
        </div>
        <div className="ivp-track-divider" />

        <div className="ivp-track-grid">
          <section className="ivp-track-main">
            <p className="ivp-track-intro">Applicants who have already applied for a visa can track application using our visa application tracker service:</p>
            <div className="ivp-track-links">
              {trackerLinks.map((tracker) => <p key={tracker.city}>Track your Passport for {tracker.city} - <Link to={tracker.url}>click here</Link></p>)}
            </div>

            <section className="ivp-track-faq">
              <h2>FAQs</h2>
              <article><h3>Q1: How can I track my Israel visa application from India?</h3><p>A1: Applicant can track the application online through the official website of the visa application centre post submission. (Reference Number, Passport No., Date of Birth).</p></article>
              <article><h3>Q2 : Can I get SMS updates for Israel visa tracking?</h3><p>A2 : Yes, applicants can opt for SMS service at the time of submission for real-time tracking updates.</p></article>
            </section>
          </section>

          <aside className="ivp-track-sidebar">
            <section className="ivp-track-news">
              <h2>Latest News</h2>
              <article className="ivp-track-news__item">
                <span className="ivp-track-news__quote">“</span><div><a href="https://www.israelvisa.in/news/2026">{trackNews[newsIndex].text}</a><time>{trackNews[newsIndex].date}</time></div>
              </article>
              <button className="ivp-track-news__control ivp-track-news__control--prev" type="button" aria-label="Previous news" onClick={() => setNewsIndex((newsIndex - 1 + trackNews.length) % trackNews.length)}><span /></button>
              <button className="ivp-track-news__control ivp-track-news__control--next" type="button" aria-label="Next news" onClick={() => setNewsIndex((newsIndex + 1) % trackNews.length)}><span /></button>
              <a className="ivp-track-news__all" href="https://www.israelvisa.in/news/2026">VIEW ALL</a>
            </section>
            <section className="ivp-track-archive">
              <h2>News Archive</h2>
              <div>{[2025, 2024, 2023, 2021, 2020, 2019, 2018, 2017, 2016, 2014, 2013, 2012, 2011].map((year) => <a key={year} href={`https://www.israelvisa.in/news/${year}`}>{year}</a>)}</div>
            </section>
            <section className="ivp-track-ambassador"><h2>Israel-Tel Aviv, Jerusalem, Haifa</h2><a href="https://www.israelvisa.in/ambassador-of-the-state-of-israel-to-india.php">Meet “His Excellency Reuven Azar” the New Ambassador of the State of Israel to India</a></section>
          </aside>
        </div>
      </div>
      <section className="ivp-contact ivp-track-contact" id="contact-us">
        <h2>Contact Us - Helpline &amp; Helpdesk Timings Only</h2><p>Feel free to contact us:</p>
        <div className="ivp-contact__grid">
          <article><h3>New Delhi</h3><p>For Enquiry call 011-41576142 from Monday to Friday between 0900hrs - 1200hrs &amp; 1300hrs - 1600hrs except holidays</p><a href="mailto:delhi@israelvisa.in">Email at delhi@israelvisa.in</a></article>
          <article><h3>Mumbai</h3><p>For Enquiry call 022-49703927 from Monday to Friday between 0900hrs - 1200hrs &amp; 1300hrs - 1600hrs except holidays</p><a href="mailto:mumbai@israelvisa.in">Email at mumbai@israelvisa.in</a></article>
          <article><h3>Bangalore</h3><p>For Enquiry call 080-41251257 from Monday to Friday between 0900hrs - 1200hrs &amp; 1300hrs - 1600hrs except holidays</p><a href="mailto:bengaluru@israelvisa.in">Email at bengaluru@israelvisa.in</a></article>
        </div>
        <div className="ivp-contact__important"><div><h3>Important</h3><p>Physically challenged applicants are requested to contact our helpline prior to visiting our centre to submit their application so that we may offer you the best possible assistance. Applicants are required to read the Security guidelines carefully which would in turn increase their convenience at Israel Visa Services.</p></div><blockquote>Acceptance of your form for processing and payment of the processing fee does not guarantee grant of the visa. The granting of the visa is entirely the prerogative and at the discretion of the Embassy / Consul of Israel and no reasons will be provided for the delay/denial of a visa.</blockquote></div>
      </section>
    </main>
  );
}

export default TrackYourApplication;
