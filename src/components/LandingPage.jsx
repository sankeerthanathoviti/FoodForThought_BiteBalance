import React from 'react';
import {
  Wallet,
  Sparkles,
  Utensils,
  TrendingUp,
  ShoppingBag,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  IndianRupee,
  CalendarRange,
  ShieldCheck,
} from 'lucide-react';
import { BrandLogo } from './FoodVisual';

export default function LandingPage({ onNavigateAuth }) {
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="landing-page">
      {/* Top Navbar */}
      <nav className="landing-nav" aria-label="Landing navigation">
        <div className="landing-nav-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <BrandLogo size={40} iconSize={20} />
            <div>
              <div className="brand-name" style={{ fontSize: 19 }}>
                BiteBalance
              </div>
              <div className="brand-tagline">Eat Smart. Spend Wise. Bite by Bite.</div>
            </div>
          </div>

          <div className="landing-nav-links">
            <button type="button" className="landing-nav-link" onClick={() => scrollTo('problem')}>
              The Problem
            </button>
            <button type="button" className="landing-nav-link" onClick={() => scrollTo('features')}>
              Features
            </button>
            <button type="button" className="landing-nav-link" onClick={() => scrollTo('how-it-works')}>
              How It Works
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ padding: '9px 16px', fontSize: 13.5 }}
              onClick={() => onNavigateAuth('login')}
            >
              Log In
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ padding: '9px 18px', fontSize: 13.5 }}
              onClick={() => onNavigateAuth('signup')}
            >
              Sign Up Free
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="landing-section" style={{ paddingTop: 54, paddingBottom: 54 }}>
        <div className="hero-grid">
          <div>
            <div className="hero-badge">
              <Sparkles size={14} />
              <span>Built for College Students · Swiggy-Ready Architecture</span>
            </div>

            <h1 className="hero-title">
              Never run out of food money in the{' '}
              <span className="hero-highlight">last week of the month.</span>
            </h1>

            <p className="hero-subtitle">
              BiteBalance combines a <strong>Smart Food Wallet</strong>,{' '}
              <strong>under-₹100 meal discovery</strong>, and{' '}
              <strong>AI-powered recommendations</strong> with automatic restaurant order tracking
              so your monthly allowance lasts from Day 1 to Day 30.
            </p>

            <div className="hero-actions">
              <button
                type="button"
                className="btn btn-primary"
                style={{ padding: '13px 24px', fontSize: 15 }}
                onClick={() => onNavigateAuth('signup')}
              >
                Start Managing Your Budget
                <ArrowRight size={17} />
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '13px 22px', fontSize: 15 }}
                onClick={() => onNavigateAuth('login')}
              >
                Log In to Wallet
              </button>
            </div>

            <div className="hero-stats-row">
              <div>
                <div className="font-display" style={{ fontSize: 22, fontWeight: 800 }}>
                  Under ₹100
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                  Curated filling student meals
                </div>
              </div>
              <div>
                <div className="font-display" style={{ fontSize: 22, fontWeight: 800 }}>
                  Auto-Deduct
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                  Wallet updates on every order
                </div>
              </div>
              <div>
                <div className="font-display" style={{ fontSize: 22, fontWeight: 800 }}>
                  AI Coach
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                  Daily budget-aware picks
                </div>
              </div>
            </div>
          </div>

          {/* Startup Product Preview Card */}
          <div className="hero-preview-shell" aria-label="BiteBalance interactive product preview">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 16,
              }}
            >
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>
                  SMART FOOD WALLET PREVIEW
                </div>
                <div className="font-display" style={{ fontSize: 20, fontWeight: 800, marginTop: 2 }}>
                  ₹4,120 left this month
                </div>
              </div>
              <span className="progress-percent-badge">On Track · ₹196/day</span>
            </div>

            <div className="progress-track" style={{ marginBottom: 16 }}>
              <div className="progress-fill" style={{ width: '31%' }} />
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 10,
                marginBottom: 16,
              }}
            >
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid var(--border-light)',
                  borderRadius: 12,
                  padding: 12,
                }}
              >
                <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>Monthly Food Budget</div>
                <div className="font-display" style={{ fontSize: 17, fontWeight: 700, marginTop: 2 }}>
                  ₹6,000
                </div>
              </div>
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid var(--border-light)',
                  borderRadius: 12,
                  padding: 12,
                }}
              >
                <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>Other Savings</div>
                <div className="font-display" style={{ fontSize: 17, fontWeight: 700, marginTop: 2 }}>
                  ₹6,000
                </div>
              </div>
            </div>

            {/* Sample Food Picks */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid var(--border-light)',
                borderRadius: 14,
                padding: 14,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: 12.5,
                  fontWeight: 700,
                  color: 'var(--accent-deep)',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Sparkles size={14} /> AI Picks Within Your Daily Limit
                </span>
                <span>Demo Menu</span>
              </div>

              {[
                { emoji: '🍱', name: 'Student Economy Mini Thali', rest: 'Roti Ghar Tiffin', price: '₹99' },
                { emoji: '🥘', name: 'Classic Masala Dosa', rest: 'Udupi Tiffin Express', price: '₹85' },
                { emoji: '☕', name: 'Indori Poha + Ginger Chai', rest: 'Poha & Paratha Point', price: '₹59' },
              ].map((meal) => (
                <div
                  key={meal.name}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '9px 11px',
                    borderRadius: 10,
                    backgroundColor: 'var(--bg-main)',
                    border: '1px solid var(--border-light)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 20 }}>{meal.emoji}</span>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700 }}>{meal.name}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>{meal.rest}</div>
                    </div>
                  </div>
                  <span
                    className="font-display"
                    style={{
                      fontWeight: 800,
                      fontSize: 13.5,
                      color: 'var(--accent-deep)',
                      backgroundColor: 'var(--accent-secondary)',
                      padding: '4px 10px',
                      borderRadius: 999,
                    }}
                  >
                    {meal.price}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Problem vs Solution Section */}
      <section
        id="problem"
        style={{
          backgroundColor: '#FFFFFF',
          borderTop: '1px solid var(--border-light)',
          borderBottom: '1px solid var(--border-light)',
        }}
      >
        <div className="landing-section">
          <div style={{ maxWidth: 680, marginBottom: 32 }}>
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: 'var(--accent-deep)',
              }}
            >
              Why Students Need BiteBalance
            </span>
            <h2 className="font-display" style={{ fontSize: 30, fontWeight: 800, marginTop: 8 }}>
              Fixed monthly allowance meets unpredictable food cravings.
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: 10, fontSize: 15.5 }}>
              Most college students rely on a fixed pocket money allowance. Without real-time food
              budgeting, weeks 1 and 2 feel comfortable—leaving the final 7–10 days stressful.
            </p>
          </div>

          <div className="two-col-grid">
            <div
              className="card"
              style={{ backgroundColor: 'var(--status-danger-bg)', borderColor: 'var(--status-danger-border)' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <div className="summary-icon danger">
                  <AlertTriangle size={18} />
                </div>
                <h3 className="card-title">The End-of-Month Crunch</h3>
              </div>
              <ul style={{ margin: 0, paddingLeft: 18, color: '#6E3535', display: 'grid', gap: 10 }}>
                <li>Exhausting monthly food money by day 20 due to high-ticket orders.</li>
                <li>Skipping meals or cutting delivery frequency in the final exam week.</li>
                <li>Hard to filter filling, nutritious meals under ₹100 inside standard apps.</li>
                <li>Manual expense spreadsheets get forgotten after three days.</li>
              </ul>
            </div>

            <div
              className="card"
              style={{ backgroundColor: 'var(--accent-secondary)', borderColor: 'var(--status-success-border)' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <div className="summary-icon" style={{ backgroundColor: '#FFFFFF' }}>
                  <CheckCircle2 size={18} />
                </div>
                <h3 className="card-title">The BiteBalance Solution</h3>
              </div>
              <ul style={{ margin: 0, paddingLeft: 18, color: '#5E2B0C', display: 'grid', gap: 10 }}>
                <li>Separate your dedicated food budget from total pocket money in 30 seconds.</li>
                <li>Order directly from budget-friendly campus menus with automatic wallet deduction.</li>
                <li>Discover curated meals and combos under ₹100 matched to your daily allowance.</li>
                <li>Get AI meal picks and month-end forecasts that adapt to every order.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section id="features" className="landing-section">
        <div style={{ textAlign: 'center', maxWidth: 640, margin: '0 auto 38px' }}>
          <span
            style={{
              fontSize: 12,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'var(--accent-deep)',
            }}
          >
            Platform Capabilities
          </span>
          <h2 className="font-display" style={{ fontSize: 30, fontWeight: 800, marginTop: 8 }}>
            Everything you need to eat well on a student budget
          </h2>
        </div>

        <div className="feature-grid-3">
          {[
            {
              icon: Wallet,
              title: 'Smart Food Wallet',
              desc: 'Allocate your monthly food share from pocket money, see live remaining balance, and get a dynamic daily spending limit.',
            },
            {
              icon: IndianRupee,
              title: 'Affordable Meals Under ₹100',
              desc: 'Browse verified student combos, mini thalis, rolls, and breakfasts under ₹100 from campus-area kitchens.',
            },
            {
              icon: Sparkles,
              title: 'AI-Powered Meal Recommendations',
              desc: 'Personalized meal picks based on your remaining budget, days left in the month, past orders, and cuisine preferences.',
            },
            {
              icon: ShoppingBag,
              title: 'Automatic Expense Tracking',
              desc: 'Every confirmed restaurant order automatically deducts from your food wallet—no tedious manual entry required.',
            },
            {
              icon: TrendingUp,
              title: 'Smart Budget Insights',
              desc: 'Spot your highest spending day, top meal category, month-end spending forecast, and actionable student savings tips.',
            },
            {
              icon: CalendarRange,
              title: 'Weekly Meal Planner',
              desc: 'Explore a full Monday–Sunday plan across breakfast, lunch, snacks, and dinner calibrated to your budget mode.',
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <div key={feat.title} className="feature-card">
                <div className="summary-icon" style={{ marginBottom: 14 }}>
                  <Icon size={19} />
                </div>
                <h3 className="card-title" style={{ fontSize: 16.5 }}>
                  {feat.title}
                </h3>
                <p style={{ fontSize: 13.8, color: 'var(--text-secondary)', marginTop: 8, lineHeight: 1.6 }}>
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        style={{
          backgroundColor: '#FFFFFF',
          borderTop: '1px solid var(--border-light)',
          borderBottom: '1px solid var(--border-light)',
        }}
      >
        <div className="landing-section">
          <div style={{ textAlign: 'center', maxWidth: 620, margin: '0 auto 36px' }}>
            <h2 className="font-display" style={{ fontSize: 28, fontWeight: 800 }}>
              How BiteBalance works in 4 simple steps
            </h2>
          </div>

          <div className="summary-grid" style={{ marginBottom: 0 }}>
            {[
              {
                step: '01',
                title: 'Set Your Food Wallet',
                text: 'Enter monthly pocket money (e.g. ₹12,000) and reserve your food share (e.g. ₹6,000).',
              },
              {
                step: '02',
                title: 'Discover & Get AI Picks',
                text: 'Filter restaurants, explore meals under ₹100, and view AI picks tailored to your daily limit.',
              },
              {
                step: '03',
                title: 'Order & Auto-Deduct',
                text: 'Confirm your cart after wallet validation. Your balance updates instantly with zero manual logging.',
              },
              {
                step: '04',
                title: 'Stay Balanced All Month',
                text: 'Track order history, daily charts, and end-of-month forecasts to finish strong.',
              },
            ].map((s) => (
              <div key={s.step} className="summary-card" style={{ backgroundColor: 'var(--bg-main)' }}>
                <span
                  className="font-display"
                  style={{
                    fontSize: 13,
                    fontWeight: 800,
                    color: 'var(--accent-deep)',
                    backgroundColor: 'var(--accent-secondary)',
                    padding: '4px 10px',
                    borderRadius: 999,
                    width: 'fit-content',
                  }}
                >
                  STEP {s.step}
                </span>
                <div className="card-title" style={{ fontSize: 16 }}>
                  {s.title}
                </div>
                <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                  {s.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="landing-section">
        <div
          style={{
            background: 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)',
            borderRadius: 24,
            padding: '42px 32px',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 24,
            flexWrap: 'wrap',
            boxShadow: '0 16px 36px rgba(234, 88, 12, 0.25)',
          }}
        >
          <div style={{ maxWidth: 560 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 700, opacity: 0.92 }}>
              <ShieldCheck size={15} /> Swiggy-Compatible Student Budgeting Prototype
            </div>
            <h2 className="font-display" style={{ fontSize: 28, fontWeight: 800, color: '#FFFFFF', marginTop: 8 }}>
              Ready to take control of your monthly food allowance?
            </h2>
            <p style={{ marginTop: 8, opacity: 0.92, fontSize: 15 }}>
              Create your free student account in seconds, set your pocket money split, and start
              discovering meals under ₹100.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn"
              style={{
                backgroundColor: '#FFFFFF',
                color: '#C2410C',
                padding: '13px 24px',
                fontWeight: 700,
              }}
              onClick={() => onNavigateAuth('signup')}
            >
              Create Student Account
              <ArrowRight size={16} />
            </button>
            <button
              type="button"
              className="btn"
              style={{
                backgroundColor: 'rgba(255,255,255,0.16)',
                color: '#FFFFFF',
                borderColor: 'rgba(255,255,255,0.45)',
                padding: '13px 20px',
              }}
              onClick={() => onNavigateAuth('login')}
            >
              Log In
            </button>
          </div>
        </div>
      </section>

      <footer
        style={{
          borderTop: '1px solid var(--border-light)',
          padding: '22px 24px',
          textAlign: 'center',
          fontSize: 13,
          color: 'var(--text-secondary)',
        }}
      >
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <Utensils size={14} color="var(--accent-primary)" />
          <span>
            <strong>BiteBalance</strong> — Eat Smart. Spend Wise. Bite by Bite. (Demo Swiggy-Compatible
            Partner Catalog)
          </span>
        </div>
      </footer>
    </div>
  );
}
