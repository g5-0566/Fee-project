/**
 * AboutPage — what QueLess is, how it helps, and what it is built with.
 * Route: /about
 */
import { Link } from 'react-router-dom';
import { ArrowLeft, Code2, Database, GitBranch, Layers, Palette, Smartphone, Zap } from 'lucide-react';
import PublicNav from '../components/PublicNav.jsx';
import Logo from '../components/Logo.jsx';

const techStack = [
  { icon: <Code2 size={20} />, name: 'React 19', detail: 'Fast, interactive screens for customers and staff' },
  { icon: <GitBranch size={20} />, name: 'React Router v7', detail: 'Smooth page navigation with separate customer and staff areas' },
  { icon: <Layers size={20} />, name: 'Zustand', detail: 'Keeps the staff dashboard in sync as queues change' },
  { icon: <Zap size={20} />, name: 'Vite', detail: 'Quick loading and optimised production builds' },
  { icon: <Database size={20} />, name: 'MySQL Database', detail: 'Stores users, queues, appointments and payments (demo mode runs on sample data)' },
  { icon: <Palette size={20} />, name: 'CSS Custom Properties', detail: 'Clean light and dark themes' },
  { icon: <Smartphone size={20} />, name: 'Recharts', detail: 'Charts for queue statistics and waiting times' },
];

const features = [
  'Join a queue remotely and track your token live',
  'Smart suggestions for a shorter queue at a nearby branch of the same service',
  'QR code digital token pass',
  'Book appointments and pay online (UPI, card or at the counter)',
  'Notifications when your turn is near',
  'Staff dashboard to call the next token, skip, complete and add walk-ins',
  'Queue statistics and CSV export of history',
  'Search, filter and sort your queue history',
  'Audio token announcements at the counter',
  'Light and dark themes',
  'Works on phones, tablets and desktops',
  'Separate, secure access for customers and staff',
];

export default function AboutPage() {
  return (
    <>
      <PublicNav />
      <main className="page-wrap about-page">
        <div className="about-back-row">
          <Link to="/" className="button ghost small">
            <ArrowLeft size={16} /> Back to Home
          </Link>
        </div>

        <div className="about-hero">
          <Logo />
          <div>
            <h1 className="about-title">QueLess</h1>
            <p className="about-subtitle">Digital Queue Management System</p>
            <div className="about-meta-chips">
              <span className="about-chip">Skip the line</span>
              <span className="about-chip">Live queue tracking</span>
              <span className="about-chip">Clinics, banks &amp; salons</span>
            </div>
          </div>
        </div>

        <p className="about-desc">
          QueLess is a digital queue management platform that lets people stop standing in line.
          Customers join a queue from their phone, watch their token move in real time, book
          appointments and pay for the service online. Businesses such as clinics, banks and
          salons manage every counter from one dashboard, call the next token, add walk-ins and
          see how their queues are performing.
        </p>

        {/* Tech Stack */}
        <section className="about-section">
          <h2>🛠️ Tech Stack</h2>
          <div className="tech-grid">
            {techStack.map((tech) => (
              <div className="tech-card" key={tech.name}>
                <span className="tech-icon">{tech.icon}</span>
                <div>
                  <strong>{tech.name}</strong>
                  <p>{tech.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Features */}
        <section className="about-section">
          <h2>✨ Key Features</h2>
          <ul className="features-list">
            {features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}

