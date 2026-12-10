import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHomePage(): string {
    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#102747">
  <meta name="description" content="Shani Finds Library Management API">
  <title>Shani Finds | Library Management API</title>
  <style>
    :root {
      color-scheme: light;
      font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      color: #102747;
      background: #f5f9ff;
      font-synthesis: none;
      text-rendering: optimizeLegibility;
    }
    * { box-sizing: border-box; }
    body {
      min-width: 320px;
      min-height: 100vh;
      margin: 0;
      background: radial-gradient(ellipse at 82% 15%, #dceeff 0, transparent 34%), #f5f9ff;
    }
    a { color: inherit; }
    .page { width: min(1120px, calc(100% - 48px)); margin: 0 auto; }
    header { display: flex; align-items: center; justify-content: space-between; padding: 28px 0; }
    .brand { display: inline-flex; align-items: center; gap: 12px; color: #102747; font-size: 1.05rem; font-weight: 750; letter-spacing: -.03em; text-decoration: none; }
    .brand-mark { display: grid; width: 42px; height: 42px; place-items: center; border-radius: 14px; background: #e2f1ff; color: #21669e; }
    .brand-mark svg { width: 25px; height: 25px; }
    .top-note { color: #62758d; font-size: .88rem; font-weight: 600; }
    main { display: grid; min-height: calc(100vh - 100px); grid-template-columns: 1.03fr .97fr; align-items: center; gap: 56px; padding: 18px 0 70px; }
    .eyebrow { display: inline-flex; align-items: center; gap: 9px; color: #3478ad; font-size: .76rem; font-weight: 800; letter-spacing: .15em; text-transform: uppercase; }
    .eyebrow::before { width: 22px; height: 2px; background: #78b9e8; content: ""; }
    h1 { max-width: 620px; margin: 20px 0 18px; font-size: clamp(2.7rem, 6vw, 4.65rem); line-height: 1.04; letter-spacing: -.065em; }
    h1 span { color: #438ac0; }
    .subtitle { max-width: 480px; margin: 0; color: #667991; font-size: clamp(1.05rem, 2vw, 1.2rem); line-height: 1.75; }
    .actions { display: flex; flex-wrap: wrap; gap: 13px; margin-top: 32px; }
    .button { display: inline-flex; min-height: 52px; align-items: center; justify-content: center; gap: 10px; padding: 0 20px; border: 1px solid transparent; border-radius: 13px; font-size: .92rem; font-weight: 750; text-decoration: none; transition: transform .18s ease, box-shadow .18s ease, background .18s ease; }
    .button:hover { transform: translateY(-2px); }
    .button:focus-visible, .brand:focus-visible { outline: 3px solid #78b9e8; outline-offset: 4px; }
    .button-primary { background: #15345a; box-shadow: 0 10px 24px #15345a25; color: #fff; }
    .button-primary:hover { background: #204878; box-shadow: 0 13px 28px #15345a35; }
    .button-secondary { border-color: #d7e5f2; background: #fff; color: #18395e; }
    .button-secondary:hover { background: #eff7ff; }
    .button svg { width: 17px; height: 17px; }
    .status { display: inline-flex; align-items: center; gap: 9px; margin-top: 34px; padding: 9px 13px; border: 1px solid #dcebe6; border-radius: 999px; background: #fff; color: #48635e; font-size: .82rem; font-weight: 650; }
    .status-dot { width: 8px; height: 8px; border-radius: 50%; background: #20a879; box-shadow: 0 0 0 4px #20a8791c; }
    .art { position: relative; display: grid; min-height: 390px; place-items: center; overflow: hidden; border: 1px solid #e0edf8; border-radius: 32px; background: linear-gradient(145deg, #eaf5ff, #d7ebfb); box-shadow: 0 28px 75px #24466a14; animation: appear .7s ease both; }
    .art::before, .art::after { position: absolute; border: 1px solid #ffffffa6; border-radius: 50%; content: ""; }
    .art::before { width: 310px; height: 310px; }
    .art::after { width: 410px; height: 410px; }
    .book { position: relative; z-index: 1; width: min(78%, 370px); filter: drop-shadow(0 26px 26px #173a5b2a); transform: rotate(-4deg); animation: float 5s ease-in-out infinite; }
    .art-label { position: absolute; z-index: 2; right: 24px; bottom: 24px; display: flex; align-items: center; gap: 10px; padding: 12px 15px; border: 1px solid #ffffffad; border-radius: 14px; background: #ffffffdf; color: #34516e; font-size: .82rem; font-weight: 700; box-shadow: 0 8px 25px #173a5b12; backdrop-filter: blur(8px); }
    .art-label svg { width: 19px; height: 19px; color: #4787b6; }
    footer { display: flex; justify-content: space-between; gap: 16px; padding: 18px 0 28px; border-top: 1px solid #e2ebf4; color: #8292a5; font-size: .78rem; }
    @keyframes float { 0%, 100% { transform: translateY(0) rotate(-4deg); } 50% { transform: translateY(-8px) rotate(-2deg); } }
    @keyframes appear { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
    @media (prefers-reduced-motion: reduce) { *, *::before, *::after { scroll-behavior: auto !important; animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; } }
    @media (max-width: 760px) {
      .page { width: min(100% - 36px, 560px); }
      header { padding: 20px 0; }
      .top-note { display: none; }
      main { min-height: auto; grid-template-columns: 1fr; gap: 38px; padding: 44px 0 42px; }
      h1 { font-size: clamp(2.7rem, 12vw, 4rem); }
      .art { min-height: 290px; border-radius: 25px; }
      .art::before { width: 230px; height: 230px; }
      .art::after { width: 315px; height: 315px; }
      .book { width: min(70%, 300px); }
      footer { flex-direction: column; }
    }
    @media (max-width: 420px) { .actions { flex-direction: column; align-items: stretch; } .button { width: 100%; } }
  </style>
</head>
<body>
  <div class="page">
    <header>
      <a class="brand" href="https://shanifinds.vercel.app" aria-label="Shani Finds home">
        <span class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none"><path d="M4.5 5.5c2.8-.9 5.3-.4 7.5 1.4v12c-2.2-1.8-4.7-2.3-7.5-1.4v-12Zm15 0c-2.8-.9-5.3-.4-7.5 1.4v12c2.2-1.8 4.7-2.3 7.5-1.4v-12Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 7v12" stroke="currentColor" stroke-width="1.7"/></svg>
        </span>
        Shani Finds
      </a>
      <span class="top-note">A little more wonder on every shelf.</span>
    </header>
    <main>
      <section>
        <div class="eyebrow">Shani Finds API</div>
        <h1>Library Management <span>API</span></h1>
        <p class="subtitle">Your gateway to books, borrowing and learning.</p>
        <div class="actions">
          <a class="button button-primary" href="https://shanifinds.vercel.app">
            Explore the library
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </a>
          <a class="button button-secondary" href="/api/docs">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 3.8h7l4 4v12.4H7a2 2 0 0 1-2-2V5.8a2 2 0 0 1 2-2Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M14 4v4h4M9 12h6m-6 3.5h6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
            API documentation
          </a>
        </div>
        <div class="status" role="status" aria-label="API Online">
          <span class="status-dot" aria-hidden="true"></span>
          API Online
        </div>
      </section>
      <div class="art" role="img" aria-label="Illustration of an open book">
        <svg class="book" viewBox="0 0 420 300" fill="none" aria-hidden="true">
          <path d="M210 78c-48-34-107-37-162-18v172c57-19 114-14 162 19V78Z" fill="#fff" stroke="#91B9D7" stroke-width="5" stroke-linejoin="round"/>
          <path d="M210 78c48-34 107-37 162-18v172c-57-19-114-14-162 19V78Z" fill="#F9FCFF" stroke="#91B9D7" stroke-width="5" stroke-linejoin="round"/>
          <path d="M210 79v172" stroke="#77A9CE" stroke-width="5"/>
          <path d="M75 91c37-10 73-7 105 9m-105 18c37-10 73-7 105 9m-105 18c37-10 73-7 105 9m130-63c-37-10-73-7-105 9m105 18c-37-10-73-7-105 9m105 18c-37-10-73-7-105 9" stroke="#C1D9EB" stroke-width="4" stroke-linecap="round"/>
          <path d="M75 219c43-12 87-7 125 15m145-15c-43-12-87-7-125 15" stroke="#A8C8E1" stroke-width="4" stroke-linecap="round"/>
          <path d="M113 53c13-22 40-30 61-16-2 23-22 41-47 38m180-22c-13-22-40-30-61-16 2 23 22 41 47 38" fill="#D6EDFF" stroke="#7FAFD0" stroke-width="4" stroke-linejoin="round"/>
          <path d="M116 47c12 7 22 16 28 28m158-22c-12 7-22 16-28 28" stroke="#7FAFD0" stroke-width="4" stroke-linecap="round"/>
          <path d="m210 37 5 11 12 1-9 8 3 12-11-6-10 6 2-12-9-8 12-1 5-11Z" fill="#F2C66D"/>
        </svg>
        <div class="art-label">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3.5v17m-5-12h8a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
          Find your next chapter
        </div>
      </div>
    </main>
    <footer><span>Shani Finds · Library Management API</span><span>Built for readers, learners and curious minds.</span></footer>
  </div>
</body>
</html>`;
  }
}
