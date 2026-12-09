
import { Link } from "react-router-dom";

import {
  FileText,
  Highlighter,
  NotebookPen,
  Sparkles,
  Upload,
  BookOpen,
  ArrowRight,
  CheckCircle,
  Search
} from "lucide-react";

import ThemeToggle from "../components/ThemeToggle";

import "../styles/home.css";

const Home = () => {

  const features = [
    {
      icon: <BookOpen size={25} />,
      title: "Smart PDF Reader",
      description:
        "Read your PDF documents easily with a clean and user-friendly reading experience."
    },
    {
      icon: <Highlighter size={25} />,
      title: "Text Highlighting",
      description:
        "Highlight important sentences and paragraphs using multiple attractive colors."
    },
    {
      icon: <NotebookPen size={25} />,
      title: "Smart Notes",
      description:
        "Add notes to important text and organize your study materials in one place."
    },
    {
      icon: <Sparkles size={25} />,
      title: "AI Highlights",
      description:
        "Automatically identify important information from your PDF documents."
    },
    {
      icon: <FileText size={25} />,
      title: "PDF Summary",
      description:
        "Generate short summaries to understand lengthy documents quickly."
    },
    {
      icon: <Search size={25} />,
      title: "Easy Document Search",
      description:
        "Find your uploaded documents and important information whenever you need them."
    }
  ];

  const steps = [
    {
      number: "01",
      title: "Upload PDF",
      description: "Upload your PDF documents securely."
    },
    {
      number: "02",
      title: "Read & Highlight",
      description: "Read documents and highlight important information."
    },
    {
      number: "03",
      title: "Save & Organize",
      description: "Manage your notes, highlights and summaries."
    }
  ];

  return (

    <div className="home-page">

      {/* NAVBAR */}

      <nav className="home-navbar">

        <Link to="/" className="home-logo">
          <div className="home-logo-icon">
            <FileText size={23} />
          </div>

          <span>
            PDF<span>Manager</span>
          </span>
        </Link>

        <div className="home-nav-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#about">About</a>
        </div>

        <div className="home-nav-actions">

          <ThemeToggle />

          <Link to="/login" className="home-login">
            Login
          </Link>

          <Link to="/register" className="home-register">
            Get Started
          </Link>

        </div>

      </nav>

      {/* HERO SECTION */}

      <section className="hero-section" id="home">

        <div className="hero-content">

          <div className="hero-badge">
            <Sparkles size={15} />
            Your Smart PDF Workspace
          </div>

          <h1>
            Read Smarter.
            <br />

            <span>Highlight Better.</span>

            <br />

            Learn Faster.
          </h1>

          <p>
            Organize your PDF documents, highlight important
            information, create smart notes and generate
            summaries — all in one place.
          </p>

          <div className="hero-buttons">

            <Link to="/register" className="hero-primary-btn">
              Get Started Free
              <ArrowRight size={18} />
            </Link>

            <a href="#features" className="hero-secondary-btn">
              Explore Features
            </a>

          </div>

          <div className="hero-trust">

            <CheckCircle size={17} />

            Easy to use · Smart learning · Organized documents

          </div>

        </div>

        {/* HERO PREVIEWS */}

        <div className="hero-preview">

          <div className="preview-window">

            <div className="preview-header">

              <div className="preview-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>

              <span>Research-Paper.pdf</span>

            </div>

            <div className="preview-body">

              <div className="preview-sidebar">

                <div><BookOpen size={18} /></div>
                <div><Highlighter size={18} /></div>
                <div><NotebookPen size={18} /></div>

              </div>

              <div className="preview-document">

                <h3>Research Paper</h3>

                <p className="preview-line">
                  Introduction to modern technology and its
                  impact on education and research.
                </p>

                <p>
                  Technology plays an important role in
                  improving the learning experience.
                </p>

                <div className="highlight-line">
                  Digital learning improves accessibility
                  and educational opportunities.
                </div>

                <p>
                  Students can access information and
                  organize their study materials easily.
                </p>

                <div className="preview-note">
                  <NotebookPen size={15} />
                  Important Note: Review this concept.
                </div>

              </div>

            </div>

          </div>

          <div className="floating-card">
            <Sparkles size={18} />
            Smart Notes & Highlights
          </div>

        </div>

      </section>

      {/* FEATURES SECTION */}

      <section className="features-section" id="features">

        <div className="section-heading">

          <span>OUR FEATURES</span>

          <h2>
            Everything You Need to
            <br />
            Manage Your PDFs
          </h2>

          <p>
            Powerful tools to make reading, studying and
            document management easier.
          </p>

        </div>

        <div className="features-grid">

          {features.map((feature, index) => (

            <div className="feature-card" key={index}>

              <div className="feature-icon">
                {feature.icon}
              </div>

              <h3>{feature.title}</h3>

              <p>{feature.description}</p>

            </div>

          ))}

        </div>

      </section>

      {/* HOW IT WORKS */}

      <section className="how-section" id="how-it-works">

        <div className="section-heading">

          <span>SIMPLE PROCESS</span>

          <h2>How It Works</h2>

          <p>
            Start managing your PDF documents in three
            simple steps.
          </p>

        </div>

        <div className="steps-grid">

          {steps.map((step, index) => (

            <div className="step-card" key={index}>

              <div className="step-number">
                {step.number}
              </div>

              <h3>{step.title}</h3>

              <p>{step.description}</p>

            </div>

          ))}

        </div>

      </section>

      {/* About Section */}

      <section className="about-section" id="about">

        <div>

          <span className="about-label">
            ABOUT OUR PLATFORM
          </span>

          <h2>
            Make Your PDF Reading
            Experience Better
          </h2>

          <p>
            PDF Highlighter and Notes Manager helps students,
            researchers and professionals organize their
            documents and important information efficiently.
          </p>

          <Link to="/register" className="about-btn">
            Start Organizing
            <ArrowRight size={17} />
          </Link>

        </div>

        <div className="about-icon">
          <FileText size={100} />
        </div>

      </section>

      {/* CTA */}

      <section className="cta-section">

        <Sparkles size={30} />

        <h2>Ready to Organize Your PDFs?</h2>

        <p>
          Start reading, highlighting and managing
          your documents today.
        </p>

        <Link to="/register" className="cta-btn">
          Create Free Account
          <ArrowRight size={18} />
        </Link>

      </section>

     {/* FOOTER */}

<footer className="home-footer">

  <div className="footer-main">

    {/* Brand */}
    <div className="footer-brand">

      <div className="footer-brand-heading">
        <div className="home-logo-icon">
          <FileText size={22} />
        </div>

        <span>
          PDF<span>Manager</span>
        </span>
      </div>

      <p>
        Your personal workspace for smarter PDF reading,
        highlighting, and note management.
      </p>

      {/* Social Media */}

      <div className="footer-social">

              <a
                href="https://www.facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
              >
                f
              </a>

              <a
                href="https://www.instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                ◎
              </a>

              <a
                href="https://www.linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
              >
                in
              </a>

              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X"
              >
                𝕏
              </a>

            </div>

      

    </div>

    {/* Quick Link */}
    <div className="footer-column">

      <h3>Quick Links</h3>

      <Link to="/">Home</Link>
      <a href="#features">Features</a>
      <a href="#how-it-works">How It Works</a>
      <Link to="/login">Login</Link>
      <Link to="/register">Register</Link>

    </div>

    {/* Legal Links */}
    <div className="footer-column">

      <h3>Legal</h3>

      <Link to="/terms-and-conditions">
        Terms & Conditions
      </Link>

      <Link to="/privacy-policy">
        Privacy Policy
      </Link>

    </div>

  </div>

  {/* Bottom Footer */}
  <div className="footer-bottom">

    <p>
      © 2026 PDF Highlighter and Notes Manager.
      All Rights Reserved.
    </p>

    <p>
      Made for smarter learning.
      <Sparkles size={14} />
    </p>

  </div>

</footer>
    </div>

  );

};

export default Home;
