import React, { useEffect, useState } from "react";
import "../styles/MalaysiaVisaLandingPage.css";

const destinations = [
  { image: "tel-aviv.jpg", title: "Telaviv" },
  { image: "dead-sea.jpg", title: "Dead Sea" },
  { image: "haifa.jpg", title: "Haifa" },
  { image: "galilee.jpg", title: "Galilee" },
  { image: "jerusalem.jpg", title: "Jerusalem" },
];

const news = [
  { date: "23 Jan 2026", title: 'Dear All, This is to inform you that our IVP Centres in Bengaluru, Delhi, and Mumbai will remain closed on 26th January 2026 on account of "...' },
  { date: "15 Jan 2026", title: "Dear Applicant, As per the new guidelines of Ministry, please note that with immediate effect, all applicants must follow the updated visa process." },
  { date: "25 Nov 2026", title: "Important Advisory Regarding Israel Work Visa Applications. Please verify recruitment agency credentials before processing applications." },
  { date: "27 Mar 2026", title: "Dear Applicant, If a student and their spouse (dependents) are traveling together to Israel, prior approval from the Ministry of Interior of Israel is not required." },
  { date: "13 Mar 2026", title: "We would like to inform you that our IVP Mumbai Office has been shifted to a new address with effect from 16th March 2026. Our new office address is as follows..." },
];

function MalaysiaVisaLandingPage({ onLoginClick, onTrackClick, onOpenFaq }) {
  const [slide, setSlide] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const [latestNewsIndex, setLatestNewsIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setSlide((current) => (current + 1) % destinations.length), 5000);
    return () => window.clearInterval(timer);
  }, []);

  const moveSlide = (direction) => setSlide((current) => (current + direction + destinations.length) % destinations.length);

  return (
    <div className="ivp-home">
      <div className="ivp-container">
        <div className="ivp-home-grid">
          <main className="ivp-main-column">
            <section className="ivp-slider" aria-label="Israel destinations">
              <div className="ivp-slider__frame">
                {destinations.map((destination, index) => (
                  <img
                    key={destination.image}
                    src={`/israel/${destination.image}`}
                    alt={destination.title}
                    className={`ivp-slider__image ${index === slide ? "is-active" : ""}`}
                  />
                ))}
                <div className="ivp-slider__shade" />
                <div className="ivp-slider__caption">{destinations[slide].title}</div>
                <div className="ivp-slider__controls">
                  <button type="button" onClick={() => moveSlide(-1)} aria-label="Previous destination">‹</button>
                  <button type="button" onClick={() => moveSlide(1)} aria-label="Next destination">›</button>
                </div>
              </div>
            </section>

            <div className="ivp-update">Latest update as on 25 November, 2026</div>

            <article className="ivp-advisory">
              <h2>Important Advisory Regarding Israel Work Visa Applications</h2>
              <p>Dear All,</p>
              <p>Please be informed that if you receive any job offer or communication related to an Israel visa through an agency named <strong>Dream Success</strong>, we strongly advise you to exercise caution and refrain from processing any applications through them until their credentials have been verified.</p>
              <p><strong>Additionally, please ensure the following before proceeding with any Israel work visa application:</strong></p>
              <ol>
                <li><strong>Recruitment Agency Licence:</strong> Always verify that the recruitment agency holds a valid and authorised recruitment licence for overseas employment.</li>
                <li><strong>Mandatory Applicant Appearance:</strong> The personal appearance of the work visa applicant at the designated visa application centre is compulsory, wherever required by the applicable visa process. No agency or representative can submit the application on behalf of the applicant in place of their mandatory personal appearance.</li>
              </ol>
              <p>We request everyone to remain vigilant and verify the authenticity of all job offers and recruitment agencies before proceeding with any visa-related transactions.</p>
              <a className="ivp-view-all" href="#latest-news">VIEW ALL NEWS</a>
            </article>

            <section className="ivp-intro">
              <h2>Welcome to the Website for the Israel Visa Application for Indians – Apply Online</h2>
              <p>Welcome to the website of the Israel visa application centers in India. IVP (Israel visa processing) is the exclusive service provider for the State of Israel, authorized to provide administrative support services to visa applicants in India. We welcome visitors from around the globe who wish to travel to the State of Israel. The website provides all the information on how to apply for a visa to State of Israel.</p>
              <p>The guidelines listed on the site helps to prepare your documents with all relevant information pertaining to Israel visa. IVP center manages 4 visa application centers in India where you can submit your visa application with supporting documents at the respective center (Delhi/Mumbai/Bangalore/Kolkata) according to <a href="#contact-us">Jurisdiction list</a> only.</p>
              <p>Please note applications submitted in New Delhi and Kolkata will be assessed by the Embassy of Israel, New Delhi. Israel visa application center provides the visa application support service only. Staff members of visa application center have no power over the outcome of an application. The decision to issue or refuse a visa is solely by the Embassy of Israel/Consulate General of Israel. Israel visa application center role is entirely impartial.</p>
              <p>In case the Visa Approval process takes longer than our customer service targets then it is stated that neither the Israel Visa application centres nor the Israel Embassy shall be responsible in any manner whatsoever and the Applicant shall be the sole bearer of all risk and consequences. Please note that acceptance and rejection of Visas is at the sole discretion of the Israel Embassy &amp; fees paid are non-refundable.</p>
            </section>

            <section className="ivp-faq" aria-labelledby="ivp-faq-title">
              <h2 id="ivp-faq-title">FAQs</h2>
              <div className="ivp-faq__item">
                <button type="button" aria-expanded={openFaq === 0} onClick={() => setOpenFaq(openFaq === 0 ? -1 : 0)}>Q1: How can I apply for an Israel visa from India? <span>{openFaq === 0 ? "−" : "+"}</span></button>
                {openFaq === 0 && <p>A1: You can apply for an Israel visa from India through the official application centre. Fill the form online, book an appointment, submit documents, and track your application online.</p>}
              </div>
              <div className="ivp-faq__item">
                <button type="button" aria-expanded={openFaq === 1} onClick={() => setOpenFaq(openFaq === 1 ? -1 : 1)}>Q2: Is there an online application option for Israel visa India? <span>{openFaq === 1 ? "−" : "+"}</span></button>
                {openFaq === 1 && <p>A2: Yes, eVisa is applicable for Indian citizens residing in India for the purpose of tourism and business and can apply online through our visa application centre.</p>}
              </div>
              <button type="button" className="ivp-faq__more" onClick={onOpenFaq}>More help and FAQs</button>
            </section>

            <section className="ivp-news" id="latest-news">
              <div className="ivp-section-heading"><h2>Latest News</h2><a href="#news-archive">VIEW ALL</a></div>
              <div className="ivp-news__cards">
                {news.map((item) => <article className="ivp-news-card" key={item.date}>
                  <div className="ivp-news-card__mark">“</div>
                  <p>{item.title}</p>
                  <time>{item.date}</time>
                </article>)}
              </div>
            </section>

            <section className="ivp-ambassador">
              <h2>Israel-Tel Aviv, Jerusalem, Haifa</h2>
              <a href="#contact-us">Meet “His Excellency Reuven Azar” the New Ambassador of the State of Israel to India</a>
            </section>
          </main>

          <aside className="ivp-sidebar">
            <section className="ivp-latest-card">
              <h2>Latest News</h2>
              <div className="ivp-latest-card__body">
                <img src="/israel/quote.png" alt="" />
                <div><a href="#latest-news">{news[latestNewsIndex].title}</a><time>{news[latestNewsIndex].date}</time></div>
              </div>
              <a href="#latest-news">VIEW ALL</a>
              <button className="ivp-latest-control ivp-latest-control--previous" type="button" aria-label="Previous news" onClick={() => setLatestNewsIndex((latestNewsIndex - 1 + news.length) % news.length)}><span /></button>
              <button className="ivp-latest-control ivp-latest-control--next" type="button" aria-label="Next news" onClick={() => setLatestNewsIndex((latestNewsIndex + 1) % news.length)}><span /></button>
            </section>
            <section className="ivp-archive" id="news-archive">
              <h2>News Archive</h2>
              <div>{[2025, 2024, 2023, 2021, 2020, 2019, 2018, 2017, 2016, 2014, 2013, 2012, 2011].map((year) => <a key={year} href="#latest-news">{year}</a>)}</div>
            </section>
            <section className="ivp-sidebar-apply">
              <h2>Visa services</h2>
              <button type="button" onClick={onTrackClick}>Track Your Application</button>
              <button type="button" onClick={onLoginClick}>Apply eVisa</button>
            </section>
          </aside>
        </div>

        <section className="ivp-contact" id="contact-us">
          <h2>Contact Us - Helpline &amp; Helpdesk Timings Only</h2>
          <p>Feel free to contact us:</p>
          <div className="ivp-contact__grid">
            <article><h3>New Delhi</h3><p>For Enquiry call 011-41576142 from Monday to Friday between 0900hrs - 1200hrs &amp; 1300hrs - 1600hrs except holidays</p><a href="mailto:delhi@israelvisa.in">Email at delhi@israelvisa.in</a></article>
            <article><h3>Mumbai</h3><p>For Enquiry call 022-49703927 from Monday to Friday between 0900hrs - 1200hrs &amp; 1300hrs - 1600hrs except holidays</p><a href="mailto:mumbai@israelvisa.in">Email at mumbai@israelvisa.in</a></article>
            <article><h3>Bangalore</h3><p>For Enquiry call 080-41251257 from Monday to Friday between 0900hrs - 1200hrs &amp; 1300hrs - 1600hrs except holidays</p><a href="mailto:bengaluru@israelvisa.in">Email at bengaluru@israelvisa.in</a></article>
          </div>
          <div className="ivp-contact__important">
            <div><h3>Important</h3><p>Physically challenged applicants are requested to contact our helpline prior to visiting our centre to submit their application so that we may offer the best possible assistance. Applicants are required to read the Security guidelines carefully which would in turn increase their convenience at Israel Visa Services.</p></div>
            <blockquote>Acceptance of your form for processing and payment of the processing fee does not guarantee grant of the visa. The granting of the visa is entirely the prerogative and at the discretion of the Embassy / Consul of Israel and no reasons will be provided for the delay/denial of a visa.</blockquote>
          </div>
        </section>
      </div>
    </div>
  );
}

export default MalaysiaVisaLandingPage;
