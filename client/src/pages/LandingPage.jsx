import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import PublicNav from '../components/PublicNav.jsx';
import Logo from '../components/Logo.jsx';
import { canRender3D } from '../utils/webgl.js';
import '../landing.css';

const CityScene = lazy(() => import('../components/city/CityScene.jsx'));

const businessTypes = ['Clinics', 'Hospitals', 'Restaurants', 'Banks', 'Salons', 'Government offices', 'Service centres'];
const faqs = [
  ['Is QueLess only for appointments?', 'No. Customers can book appointments or join an active live queue for the same day.'],
  ['How is wait time calculated?', 'The app multiplies people ahead by the service average duration and improves estimates using completed service history.'],
  ['Can staff add offline customers?', 'Yes. Walk-in customers can be added by staff and managed in the same queue.']
];
const features = [
  ['Appointments', 'Pick a service, date and time, and receive a token stored in MySQL.'],
  ['Live queues', 'Token, now serving, people ahead and an estimated wait range.'],
  ['Smart wait times', 'People ahead times average service time, improved by completed history.'],
  ['Walk-ins', 'Staff add offline customers to the same queue.'],
  ['Navigation', 'Directions to the branch with a distance and arrival estimate.'],
  ['TV display', 'A public screen showing who is being served now.']
];

export default function LandingPage() {
  const location = useLocation();
  const [use3D] = useState(() => canRender3D());

  useEffect(() => {
    if (location.state?.scrollTo) {
      const el = document.getElementById(location.state.scrollTo);
      if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 100);
    } else if (location.hash) {
      const target = document.querySelector(location.hash);
      if (target) setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  }, [location]);

  return (
    <div className={`city-page${use3D ? ' has-3d' : ''}`}>
      <PublicNav />
      {use3D && (
        <>
          <Suspense fallback={null}><CityScene /></Suspense>
          <div className="city-veil" />
        </>
      )}
      <main>
        <div id="journey" className="city-journey">
          <section className="city-step">
            <div className="city-copy">
              <h1>Your place in line, wherever you are.</h1>
              <p>Scroll to follow Riya from her home, across the river, to the clinic, without the wait.</p>
              <div className="city-actions">
                <Link className="button" to="/signup">Get started</Link>
                <a className="button ghost" href="#features">See what you get</a>
              </div>
              <div className="city-stats">
                <div><b>Live</b><small>token updates</small></div>
                <div><b>~35 min</b><small>sample wait</small></div>
                <div><b>0</b><small>hours standing</small></div>
              </div>
            </div>
          </section>
          <section className="city-step right" id="how-it-works">
            <div className="city-copy">
              <span className="eyebrow">1 · Join</span>
              <h2>Take a token from home</h2>
              <p>Pick a business and a service. Join today&apos;s live queue or book an appointment.</p>
              <ul className="city-ticks"><li>Search clinics, banks and salons</li><li>Choose a service and time</li><li>Get your token instantly</li></ul>
            </div>
          </section>
          <section className="city-step">
            <div className="city-copy">
              <span className="eyebrow">2 · Track</span>
              <h2>Watch the line shrink</h2>
              <p>Keep scrolling. Each person ahead gets served and your wait gets shorter.</p>
              <ul className="city-ticks"><li>See people ahead in real time</li><li>Estimated wait range</li><li>Queue history improves estimates</li></ul>
            </div>
          </section>
          <section className="city-step right">
            <div className="city-copy">
              <span className="eyebrow">3 · Arrive</span>
              <h2>Walk over just in time</h2>
              <p>You get a heads-up as your turn approaches, so you leave when it makes sense.</p>
              <ul className="city-ticks"><li>Directions to the branch</li><li>QR pass for check-in</li><li>Cancel any time if plans change</li></ul>
            </div>
          </section>
          <section className="city-step">
            <div className="city-copy">
              <span className="eyebrow">For staff</span>
              <h2>One tap calls the next person</h2>
              <p>Complete, skip and add walk-ins in the same live queue, then review service history.</p>
              <ul className="city-ticks"><li>Call next, complete, skip</li><li>Walk-in customers in one queue</li><li>Statistics and history</li></ul>
            </div>
          </section>
          <section className="city-step end">
            <div className="city-copy center">
              <h2>Stop standing in line.</h2>
              <p>For clinics, banks, salons, restaurants and service centres.</p>
              <div className="city-actions">
                <Link className="button" to="/businesses">Join a queue</Link>
                <Link className="button ghost" to="/staff/signup">Register your business</Link>
              </div>
            </div>
          </section>
        </div>

        <div className="city-after">
          <section id="features">
            <span className="eyebrow">Features</span>
            <h2>Everything a practical queue needs</h2>
            <div className="city-grid">
              {features.map(([title, text], i) => (
                <article className="city-card" key={title}><i>{i + 1}</i><h3>{title}</h3><p>{text}</p></article>
              ))}
            </div>
          </section>
          <section>
            <span className="eyebrow">Who it&apos;s for</span>
            <div className="city-two">
              <article className="city-card"><h2>Customers</h2><p>Arrive closer to your turn.</p>
                <ul><li>Track your token from anywhere</li><li>See people ahead and the current token</li><li>Cancel when plans change</li></ul></article>
              <article className="city-card dark"><h2>Businesses</h2><p>Run the queue from one dashboard.</p>
                <ul><li>Call next and complete service</li><li>Manage services and branches</li><li>Review historical performance</li></ul></article>
            </div>
            <div className="city-chips">{businessTypes.map((b) => <span key={b}>{b}</span>)}</div>
          </section>
          <section id="faq">
            <span className="eyebrow">FAQ</span>
            <h2>Common questions</h2>
            {faqs.map(([q, a]) => (
              <details className="city-card" key={q}><summary>{q}</summary><p>{a}</p></details>
            ))}
          </section>
          <section>
            <div className="city-cta">
              <h2>Make waiting visible, manageable and shorter.</h2>
              <p>Join as a customer, or register your business.</p>
              <Link className="button" to="/signup">Get started</Link>
            </div>
          </section>
        </div>
      </main>
      <footer className="city-footer"><Logo /><p>QueLess is a React, Express and MySQL queue-management project built for real DBMS workflows.</p></footer>
    </div>
  );
}
