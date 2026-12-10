import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHomePage(): string {
    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f5ead9">
  <meta name="description" content="Shani Finds Library Management API">
  <title>Shani Finds | Library Management API</title>
  <style>
    :root {
      color-scheme: light;
      font-family: 'Inter', 'Segoe UI', Arial, sans-serif;
      color: #171313;
      background: #fff8ef;
      font-synthesis: none;
      text-rendering: optimizeLegibility;
      -webkit-font-smoothing: antialiased;
      --ink: #171313;
      --ink-soft: #4a3a30;
      --muted: #7d6753;
      --cream: #fff8ef;
      --cream-deep: #f2e6d7;
      --paper: #fffaf3;
      --paper-bright: #fffdf8;
      --line: rgba(94, 66, 42, 0.16);
      --wood: #8e542e;
      --wood-light: #b9855a;
      --wood-dark: #54311b;
      --ember: #a4542a;
      --ember-dark: #7f3d1d;
      --gold: #c99a4b;
      --serif: Georgia, 'Times New Roman', serif;
      --shadow-soft: 0 18px 40px rgba(78, 51, 28, 0.1);
    }
    * { box-sizing: border-box; }
    body {
      min-width: 320px;
      min-height: 100vh;
      margin: 0;
      background-color: var(--cream);
      background-image:
        radial-gradient(circle at 12% 4%, rgba(255, 244, 224, 0.9), transparent 45%),
        radial-gradient(circle at 88% 0%, rgba(242, 230, 215, 0.75), transparent 55%),
        linear-gradient(180deg, #fffaf3 0%, #fff8ef 50%, #f5e9da 100%);
      background-attachment: fixed;
    }
    a { color: inherit; }
    .page { width: min(1120px, calc(100% - 48px)); margin: 0 auto; }
    header { display: flex; align-items: center; justify-content: space-between; padding: 28px 0; }
    .brand { display: inline-flex; align-items: center; gap: 12px; color: var(--wood-dark); font-family: var(--serif); font-size: 1.2rem; font-weight: 600; letter-spacing: -0.01em; text-decoration: none; }
    .brand-mark { display: grid; width: 42px; height: 42px; place-items: center; border: 1px solid var(--line); border-radius: 14px; background: var(--cream-deep); color: var(--wood); }
    .brand-mark svg { width: 25px; height: 25px; }
    .top-note { color: var(--muted); font-size: 0.88rem; font-weight: 600; }
    main { display: grid; min-height: calc(100vh - 100px); grid-template-columns: 1.03fr 0.97fr; align-items: center; gap: 56px; padding: 18px 0 70px; }
    .eyebrow { display: inline-flex; align-items: center; gap: 9px; color: var(--ember-dark); font-size: 0.76rem; font-weight: 800; letter-spacing: 0.15em; text-transform: uppercase; }
    .eyebrow::before { width: 22px; height: 2px; background: var(--gold); content: ""; }
    h1 { max-width: 620px; margin: 20px 0 18px; font-family: var(--serif); font-size: clamp(2.7rem, 6vw, 4.65rem); font-weight: 600; line-height: 1.04; letter-spacing: -0.045em; color: #2c1d12; }
    h1 span { color: var(--wood); font-style: italic; }
    .subtitle { max-width: 480px; margin: 0; color: var(--ink-soft); font-size: clamp(1.05rem, 2vw, 1.2rem); line-height: 1.75; }
    .actions { display: flex; flex-wrap: wrap; gap: 13px; margin-top: 32px; }
    .button { display: inline-flex; min-height: 52px; align-items: center; justify-content: center; gap: 10px; padding: 0 20px; border: 1px solid transparent; border-radius: 13px; font-size: 0.92rem; font-weight: 650; text-decoration: none; transition: transform 0.18s ease, box-shadow 0.18s ease, background 0.18s ease; }
    .button:hover { transform: translateY(-2px); }
    .button:focus-visible, .brand:focus-visible { outline: 3px solid rgba(164, 84, 42, 0.55); outline-offset: 4px; }
    .button-primary { background: var(--wood-dark); box-shadow: 0 12px 26px rgba(84, 49, 27, 0.22); color: #fff8ec; }
    .button-primary:hover { background: #6d3f22; box-shadow: 0 15px 30px rgba(84, 49, 27, 0.28); }
    .button-secondary { border-color: var(--line); background: var(--paper-bright); color: var(--wood-dark); }
    .button-secondary:hover { background: var(--cream-deep); }
    .button svg { width: 17px; height: 17px; }
    .status { display: inline-flex; align-items: center; gap: 9px; margin-top: 34px; padding: 9px 13px; border: 1px solid rgba(95, 122, 74, 0.28); border-radius: 999px; background: var(--paper-bright); color: #4a5a3c; font-size: 0.82rem; font-weight: 650; }
    .status-dot { width: 8px; height: 8px; border-radius: 50%; background: #5f7a4a; box-shadow: 0 0 0 4px rgba(95, 122, 74, 0.14); }
    .art { position: relative; display: grid; min-height: 390px; place-items: center; overflow: hidden; border: 1px solid var(--line); border-radius: 32px; background: linear-gradient(145deg, #fffdf8, #f2e6d7); box-shadow: var(--shadow-soft); animation: appear 0.7s ease both; }
    .art::before, .art::after { position: absolute; border: 1px solid rgba(255, 255, 255, 0.85); border-radius: 50%; content: ""; }
    .art::before { width: 310px; height: 310px; }
    .art::after { width: 410px; height: 410px; }
    .book { position: relative; z-index: 1; width: min(78%, 370px); filter: drop-shadow(0 22px 24px rgba(84, 49, 27, 0.18)); transform: rotate(-4deg); animation: float 5s ease-in-out infinite; }
    .art-label { position: absolute; z-index: 2; right: 24px; bottom: 24px; display: flex; align-items: center; gap: 10px; padding: 12px 15px; border: 1px solid rgba(255, 255, 255, 0.7); border-radius: 14px; background: rgba(255, 250, 243, 0.92); color: var(--wood-dark); font-size: 0.82rem; font-weight: 700; box-shadow: 0 8px 25px rgba(84, 49, 27, 0.1); backdrop-filter: blur(8px); }
    .art-label svg { width: 19px; height: 19px; color: var(--ember); }
    footer { display: flex; justify-content: space-between; gap: 16px; padding: 18px 0 28px; border-top: 1px solid var(--line); color: #8a7562; font-size: 0.78rem; }
    @keyframes float { 0%, 100% { transform: translateY(0) rotate(-4deg); } 50% { transform: translateY(-8px) rotate(-2deg); } }
    @keyframes appear { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
    @media (prefers-reduced-motion: reduce) { *, *::before, *::after { scroll-behavior: auto !important; animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; } }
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
          <path d="M210 78c-48-34-107-37-162-18v172c57-19 114-14 162 19V78Z" fill="#fffdf8" stroke="#b9855a" stroke-width="5" stroke-linejoin="round"/>
          <path d="M210 78c48-34 107-37 162-18v172c-57-19-114-14-162 19V78Z" fill="#fffaf3" stroke="#b9855a" stroke-width="5" stroke-linejoin="round"/>
          <path d="M210 79v172" stroke="#8e542e" stroke-width="5"/>
          <path d="M75 91c37-10 73-7 105 9m-105 18c37-10 73-7 105 9m-105 18c37-10 73-7 105 9m130-63c-37-10-73-7-105 9m105 18c-37-10-73-7-105 9m105 18c-37-10-73-7-105 9" stroke="#dcc3a6" stroke-width="4" stroke-linecap="round"/>
          <path d="M75 219c43-12 87-7 125 15m145-15c-43-12-87-7-125 15" stroke="#cdaa83" stroke-width="4" stroke-linecap="round"/>
          <path d="M113 53c13-22 40-30 61-16-2 23-22 41-47 38m180-22c-13-22-40-30-61-16 2 23 22 41 47 38" fill="#f2e6d7" stroke="#b9855a" stroke-width="4" stroke-linejoin="round"/>
          <path d="M116 47c12 7 22 16 28 28m158-22c-12 7-22 16-28 28" stroke="#b9855a" stroke-width="4" stroke-linecap="round"/>
          <path d="m210 37 5 11 12 1-9 8 3 12-11-6-10 6 2-12-9-8 12-1 5-11Z" fill="#c99a4b"/>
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
