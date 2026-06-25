import React from 'react';

export default function Footer() {
  return (
    <footer style={{
      background: 'var(--bg-secondary)',
      borderTop: '1px solid var(--border-color)',
      padding: '32px 20px',
      marginTop: 48,
    }}>
      <div style={{ maxWidth: 1400, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 32, marginBottom: 28 }}>
          {/* Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <div style={{
                width: 36, height: 36, borderRadius: 10,
                background: 'linear-gradient(135deg, #6c63ff, #ff6584)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18
              }}>💳</div>
              <span style={{ fontWeight: 800, fontSize: 16 }} className="gradient-text">Smart EMI Planner</span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: 13, lineHeight: 1.6 }}>
              A powerful loan planning tool that helps you make smart financial decisions with accurate EMI calculations and detailed insights.
            </p>
          </div>

          {/* Developer Info */}
          <div>
            <div style={{ fontWeight: 700, marginBottom: 12, fontSize: 14 }}>Developer</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>Rajveer Bagwan</div>
              <a
                href="mailto:bagwanrajveer@gmail.com"
                style={{ color: 'var(--accent-primary)', fontSize: 13, textDecoration: 'none' }}
              >
                ✉️ bagwanrajveer@gmail.com
              </a>
            </div>
          </div>

          {/* Features */}
          <div>
            <div style={{ fontWeight: 700, marginBottom: 12, fontSize: 14 }}>Features</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {['EMI Calculator', 'Loan Comparison', 'Prepayment Analysis', 'Affordability Checker', 'PDF Reports', 'Amortization Table'].map(f => (
                <div key={f} style={{ fontSize: 13, color: 'var(--text-muted)' }}>✓ {f}</div>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div>
            <div style={{ fontWeight: 700, marginBottom: 12, fontSize: 14 }}>Built For</div>
            <a
              href="https://digitalheroesco.com"
              target="_blank"
              rel="noopener noreferrer"
              id="digital-heroes-btn"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                background: 'linear-gradient(135deg, #6c63ff, #ff6584)',
                color: 'white', textDecoration: 'none',
                padding: '12px 20px', borderRadius: 12, fontWeight: 700,
                fontSize: 14, transition: 'all 0.3s',
                boxShadow: '0 4px 15px rgba(108,99,255,0.4)',
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              🦸 Built for Digital Heroes
            </a>
            <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 10 }}>
              digitalheroesco.com
            </p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div style={{
          borderTop: '1px solid var(--border-color)', paddingTop: 20,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12
        }}>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            © 2025 Smart EMI Planner Pro · Made by <span style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>Rajveer Bagwan</span>
          </div>
          <div style={{ display: 'flex', gap: 16, fontSize: 13, color: 'var(--text-muted)' }}>
            <span>📧 bagwanrajveer@gmail.com</span>
            <span>·</span>
            <a href="https://digitalheroesco.com" target="_blank" rel="noopener noreferrer"
              style={{ color: 'var(--accent-primary)', textDecoration: 'none' }}>
              🌐 digitalheroesco.com
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
