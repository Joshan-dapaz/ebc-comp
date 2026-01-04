import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './LandingPage.css';
import kikobaImage from './kikoba.jpeg';

function LandingPage() {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="landing-container">
      
      {/* --- ENHANCED NAVBAR --- */}
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="logo">
          <div className="logo-glow"></div>
          <span className="logo-text">EBC</span>
        </div>
        
        <div className="nav-actions">
          <button className="btn-text" onClick={() => navigate('/login')}>
            Sign In
          </button>
          <button className="btn-primary glow-effect" onClick={() => navigate('/login')}>
            <span>Get Started</span>
          </button>
        </div>
      </nav>

      {/* --- HERO SECTION --- */}
      <header className="hero-section">
        <div className="hero-content">
          <div className="badge-pill">
            ✨ The Future of Project Management
          </div>
          <h1>
            Manage Projects with <br />
            <span className="gradient-text">Speed & Style</span>
          </h1>
          <p>
            The all-in-one platform for freelancers and teams to track budgets, 
            manage tasks, and get paid instantly. Experience the EBC difference today.
          </p>
          <div className="hero-btns">
            <button 
              className="btn-primary large glow-effect" 
              onClick={() => navigate('/login')}
            >
              <span>Start for Free</span>
            </button>
            <button className="btn-secondary large">
              View Demo →
            </button>
          </div>
        </div>
        
        {/* Background Gradients */}
        <div className="glow glow-1"></div>
        <div className="glow glow-2"></div>
        <div className="grid-overlay"></div>
      </header>

      {/* --- FEATURES SECTION --- */}
      <section id="features" className="features-section">
        <h2 className="section-title">Why Choose EBC?</h2>
        <div className="features-grid">
          <FeatureCard 
            icon="📊" 
            title="Smart Analytics" 
            desc="Visualize your data with real-time charts and powerful financial insights that drive decisions." 
          />
          <FeatureCard 
            icon="⚡" 
            title="Lightning Fast" 
            desc="Built on modern technology for zero-latency interactions and seamless performance." 
          />
          <FeatureCard 
            icon="👥" 
            title="Team Collaboration" 
            desc="Work together effortlessly with your team without conflicts or miscommunication." 
          />
          <FeatureCard 
            icon="🔐" 
            title="Bank-Grade Security" 
            desc="Your financial data is encrypted with military-grade security and always protected." 
          />
          <FeatureCard 
            icon="🔔" 
            title="Smart Notifications" 
            desc="Stay updated with intelligent alerts and reminders that keep you on track." 
          />
          <FeatureCard 
            icon="🚀" 
            title="Real-time Tracking" 
            desc="Monitor budgets, milestones, and progress as they happen in real-time." 
          />
        </div>
      </section>

      {/* --- HOW IT WORKS --- */}
      <section id="how-it-works" className="how-section">
        <div className="how-content">
          <h2 className="section-title text-left">How It Works</h2>
          <ul className="steps-list">
            <li>
              <div className="step-number">1</div>
              <div>
                <h3>Create a Project</h3>
                <p>
                  Define your project goals, set budgets, and establish 
                  timelines in just seconds with our intuitive interface.
                </p>
              </div>
            </li>
            <li>
              <div className="step-number">2</div>
              <div>
                <h3>Add Tasks & Assign Team</h3>
                <p>
                  Break down complex work into manageable tasks and delegate 
                  to the right team members effortlessly.
                </p>
              </div>
            </li>
            <li>
              <div className="step-number">3</div>
              <div>
                <h3>Track Progress & Get Paid</h3>
                <p>
                  Watch your project move through stages and receive instant 
                  payouts when milestones are completed.
                </p>
              </div>
            </li>
          </ul>
        </div>
        
        <div className="how-image">
          {/* Enhanced Interface Mockup */}
          <div className="mockup-card">
            <div className="mockup-header">
              <span className="dot red"></span>
              <span className="dot yellow"></span>
              <span className="dot green"></span>
            </div>
            <div className="mockup-body">
              <div className="skeleton-row">
                <div className="skeleton-avatar"></div>
                <div className="skeleton-line w-75"></div>
              </div>
              <div className="skeleton-row">
                <div className="skeleton-avatar"></div>
                <div className="skeleton-line w-50"></div>
              </div>
              <div className="skeleton-box"></div>
              <button className="skeleton-btn">Mark Complete ✓</button>
            </div>
          </div>
        </div>
      </section>

      {/* --- KIKOBA APP AD SECTION --- */}
      <section className="kikoba-ad-section">
        <div className="kikoba-card">
          <div className="kikoba-content">
            <div className="kikoba-badge">
              🌟 From Joshua
            </div>
            <h2>
              Meet <span className="kikoba-highlight">Kikoba</span>
              <br />
              Your Digital KIKOBA
            </h2>
            <p>
              The revolutionary mobile savings and lending platform designed 
              for groups, communities, and cooperatives. Manage your KIKOBA 
              digitally with transparency and ease.
            </p>
            
            <div className="kikoba-features">
              <div className="kikoba-feature-item">
                Digital group savings management
              </div>
              <div className="kikoba-feature-item">
                Automated loan tracking & repayments
              </div>
              <div className="kikoba-feature-item">
                Real-time financial transparency
              </div>
              <div className="kikoba-feature-item">
                Mobile money integration
              </div>
            </div>
            
            <div className="kikoba-cta">
              <button className="btn-kikoba">
                Learn More About Kikoba
              </button>
              <button className="btn-kikoba-outline">
                Download App
              </button>
            </div>
          </div>
          
          <div className="kikoba-image-container">
            <div className="kikoba-glow"></div>
            <div className="kikoba-image-wrapper">
              <img 
                src={kikobaImage} 
                alt="Kikoba App Dashboard" 
                className="kikoba-img"
              />
            </div>
          </div>
        </div>
      </section>

      {/* --- PRICING SECTION --- */}
      <section id="pricing" className="pricing-section">
        <h2 className="section-title">Simple, Transparent Pricing</h2>
        <div className="pricing-grid">
          <PricingCard 
            title="Starter" 
            price="$0" 
            features={[
              '1 Active Project',
              'Basic Email Support',
              'Up to 5 Team Members',
              'Essential Features'
            ]} 
          />
          <PricingCard 
            title="Professional" 
            price="$49" 
            isPopular={true} 
            features={[
              'Unlimited Projects',
              'Priority 24/7 Support',
              'Up to 20 Team Members',
              'Advanced Analytics',
              'Custom Integrations',
              'API Access'
            ]} 
          />
          <PricingCard 
            title="Enterprise" 
            price="$369" 
            features={[
              'Custom Solutions',
              'Dedicated Support Manager',
              'Unlimited Team Members',
              'White-Label Options',
              'Advanced Security',
              'SLA Guarantee'
            ]} 
          />
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-brand">EBC Platform</div>
          <div className="footer-links">
            <a href="#features">Features</a>
            <a href="#pricing">Pricing</a>
            <a href="#privacy">Privacy</a>
            <a href="#terms">Terms</a>
            <a href="#support">Support</a>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2026 EBC Inc. All rights reserved.</p>
          <p className="made-by">
            Crafted with 💜 by <span className="dev-name">James Evance</span>
          </p>
        </div>
      </footer>
    </div>
  );
}

// --- ENHANCED SUB-COMPONENTS ---

function FeatureCard({ icon, title, desc }) {
  return (
    <div className="feature-card">
      <div className="icon-box">{icon}</div>
      <h3>{title}</h3>
      <p>{desc}</p>
    </div>
  );
}

function PricingCard({ title, price, isPopular, features }) {
  const navigate = useNavigate();
  
  return (
    <div className={`pricing-card ${isPopular ? 'popular' : ''}`}>
      {isPopular && <div className="badge">Most Popular</div>}
      <h3>{title}</h3>
      <div className="price">
        {price}
        <span className="per-month">/mo</span>
      </div>
      <ul className="features-list">
        {features.map((feature, index) => (
          <li key={index}>
            <span style={{ color: isPopular ? '#8b5cf6' : '#10b981' }}>✓</span>
            {feature}
          </li>
        ))}
      </ul>
      <button 
        className={`btn-block ${isPopular ? 'btn-primary' : 'btn-outline'}`}
        onClick={() => navigate('/login')}
      >
        Get Started
      </button>
    </div>
  );
}

export default LandingPage;