// Import Link component for navigation between application pages
import { Link } from "react-router-dom";

// Import icons used throughout the home page interface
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

// Import theme toggle component for switching between light and dark themes
import ThemeToggle from "../components/ThemeToggle";

// Import home page styling
import "../styles/home.css";

// Home component displays the public landing page of the application
const Home = () => {

  // Define the main features offered by the PDF management application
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

  // Define the three basic steps for using the PDF management application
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

      {/* NAVBAR: Displays application branding, navigation links, and account actions */}

      <nav className="home-navbar">

        {/* Application logo with navigation to the home page */}
        <Link to="/" className="home-logo">
          <div className="home-logo-icon">
            <FileText size={23} />
          </div>

          <span>
            PDF<span>Manager</span>
          </span>
        </Link>

        {/* Navigation links for different sections of the landing page */}
        <div className="home-nav-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#about">About</a>
        </div>

        {/* Theme switching and user authentication navigation buttons */}
        <div className="home-nav-actions">

          {/* Allow users to switch between light and dark themes */}
          <ThemeToggle />

          {/* Navigate to the existing user login page */}
          <Link to="/login" className="home-login">
            Login
          </Link>

          {/* Navigate to the registration page for new users */}
          <Link to="/register" className="home-register">
            Get Started
          </Link>

        </div>

      </nav>

      {/* HERO SECTION: Introduces the application and its main purpose */}

      <section className="hero-section" id="home">

        <div className="hero-content">

          {/* Display a short introduction badge for the application */}
          <div className="hero-badge">
            <Sparkles size={15} />
            Your Smart PDF Workspace
          </div>

          {/* Main heading describing the benefits of the application */}
          <h1>
            Read Smarter.
            <br />

            <span>Highlight Better.</span>

            <br />

            Learn Faster.
          </h1>

          {/* Brief description of the application's core capabilities */}
          <p>
            Organize your PDF documents, highlight important
            information, create smart notes and generate
            summaries — all in one place.
          </p>

          {/* Provide navigation buttons for registration and feature exploration */}
          <div className="hero-buttons">

            <Link to="/register" className="hero-primary-btn">
              Get Started Free
              <ArrowRight size={18} />
            </Link>

            <a href="#features" className="hero-secondary-btn">
              Explore Features
            </a>

          </div>

          {/* Display key benefits to build user confidence */}
          <div className="hero-trust">

            <CheckCircle size={17} />

            Easy to use · Smart learning · Organized documents

          </div>

        </div>

        {/* HERO PREVIEW: Displays a sample representation of the PDF reading interface */}

        <div className="hero-preview">

          {/* Main preview window representing a PDF document */}
          <div className="preview-window">

            {/* Header section displaying the sample PDF file name */}
            <div className="preview-header">

              {/* Decorative window control indicators */}
              <div className="preview-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>

              <span>Research-Paper.pdf</span>

            </div>

            {/* Preview body containing document tools and sample content */}
            <div className="preview-body">

              {/* Sidebar preview displaying available PDF tools */}
              <div className="preview-sidebar">

                <div><BookOpen size={18} /></div>
                <div><Highlighter size={18} /></div>
                <div><NotebookPen size={18} /></div>

              </div>

              {/* Sample document content with highlighted text and notes */}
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

                {/* Sample highlighted text to demonstrate PDF highlighting */}
                <div className="highlight-line">
                  Digital learning improves accessibility
                  and educational opportunities.
                </div>

                <p>
                  Students can access information and
                  organize their study materials easily.
                </p>

                {/* Sample note preview demonstrating the note-taking feature */}
                <div className="preview-note">
                  <NotebookPen size={15} />
                  Important Note: Review this concept.
                </div>

              </div>

            </div>

          </div>

          {/* Floating information card highlighting the application's key tools */}
          <div className="floating-card">
            <Sparkles size={18} />
            Smart Notes & Highlights
          </div>

        </div>

      </section>

      {/* FEATURES SECTION: Displays the main features using reusable feature cards */}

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

        {/* Dynamically render feature cards using the features array */}
        <div className="features-grid">

          {features.map((feature, index) => (

            <div className="feature-card" key={index}>

              {/* Display the icon associated with the current feature */}
              <div className="feature-icon">
                {feature.icon}
              </div>

              {/* Display the feature title */}
              <h3>{feature.title}</h3>

              {/* Display the feature description */}
              <p>{feature.description}</p>

            </div>

          ))}

        </div>

      </section>

      {/* HOW IT WORKS SECTION: Explains the basic workflow in three steps */}

      <section className="how-section" id="how-it-works">

        <div className="section-heading">

          <span>SIMPLE PROCESS</span>

          <h2>How It Works</h2>

          <p>
            Start managing your PDF documents in three
            simple steps.
          </p>

        </div>

        {/* Dynamically display the application workflow steps */}
        <div className="steps-grid">

          {steps.map((step, index) => (

            <div className="step-card" key={index}>

              {/* Display the step number */}
              <div className="step-number">
                {step.number}
              </div>

              {/* Display the step title */}
              <h3>{step.title}</h3>

              {/* Display the step description */}
              <p>{step.description}</p>

            </div>

          ))}

        </div>

      </section>

      {/* ABOUT SECTION: Provides information about the purpose of the platform */}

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

          {/* Redirect users to registration to start using the application */}
          <Link to="/register" className="about-btn">
            Start Organizing
            <ArrowRight size={17} />
          </Link>

        </div>

        {/* Display an illustrative PDF icon */}
        <div className="about-icon">
          <FileText size={100} />
        </div>

      </section>

      {/* CALL TO ACTION SECTION: Encourages visitors to create an account */}

      <section className="cta-section">

        <Sparkles size={30} />

        <h2>Ready to Organize Your PDFs?</h2>

        <p>
          Start reading, highlighting and managing
          your documents today.
        </p>

        {/* Navigate to registration when users select the call-to-action button */}
        <Link to="/register" className="cta-btn">
          Create Free Account
          <ArrowRight size={18} />
        </Link>

      </section>

      {/* FOOTER: Contains application information, social links, and legal navigation */}

      <footer className="home-footer">

        <div className="footer-main">

          {/* BRAND SECTION: Displays application logo and short description */}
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

            {/* SOCIAL MEDIA: Provides links to external social media platforms */}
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

          {/* QUICK LINKS: Provides shortcuts to important application pages */}
          <div className="footer-column">

            <h3>Quick Links</h3>

            <Link to="/">Home</Link>
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>

          </div>

          {/* LEGAL LINKS: Provides access to application policies and conditions */}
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

        {/* BOTTOM FOOTER: Displays copyright and application tagline */}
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

// Export Home component for use in the application router
export default Home;