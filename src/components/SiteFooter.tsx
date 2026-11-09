// The closing seal of the realm: name, motto and contact links.
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-rule" />
      <div className="footer-inner">
        <h3 className="footer-crest">Tejas Tyagi</h3>
        <p className="footer-motto">Forging software in the fires of the realm.</p>

        <nav className="footer-socials" aria-label="Social links">
          <a
            className="footer-social"
            href="https://github.com/tejassst"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
          >
            <span className="footer-social-ring">
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M12 .5A11.5 11.5 0 0 0 .5 12a11.5 11.5 0 0 0 7.86 10.92c.58.11.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.34-1.28-1.7-1.28-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.4-5.27 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.2.68.8.56A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z"
                />
              </svg>
            </span>
            <span className="footer-social-label">GitHub</span>
          </a>

          <a
            className="footer-social"
            href="https://linkedin.com/in/tejas-tyagi-1281a5223"
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn"
          >
            <span className="footer-social-ring">
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.55V9h3.57v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"
                />
              </svg>
            </span>
            <span className="footer-social-label">LinkedIn</span>
          </a>

          <a
            className="footer-social"
            href="mailto:ttpvt01@gmail.com"
            aria-label="Email"
          >
            <span className="footer-social-ring">
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                <path
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 6.5h18v11H3zM3.5 7l8.5 6 8.5-6"
                />
              </svg>
            </span>
            <span className="footer-social-label">Email</span>
          </a>
        </nav>

        <p className="footer-copy">© MMXXVI · Forged by Tejas Tyagi</p>
      </div>
    </footer>
  );
}
