/**
 * Swagger UI skin for the Shani Finds API docs.
 *
 * No web fonts or external assets: the docs page runs under the API's
 * Content-Security-Policy, so headings use the system serif stack and the
 * palette mirrors the client's cream / wood / gold theme.
 */
export const swaggerThemeCss = String.raw`
html,
body {
  background: #fff8ef;
}

/* Keep the cream theme even when the OS prefers a dark colour scheme. */
html {
  color-scheme: light;
}

body {
  margin: 0;
  background-image:
    radial-gradient(circle at 12% 2%, #fff4e0 0, transparent 42%),
    radial-gradient(circle at 88% 0%, #f2e6d7 0, transparent 52%),
    linear-gradient(180deg, #fffaf3 0%, #fff8ef 55%, #f5e9da 100%);
  background-attachment: fixed;
}

.swagger-ui {
  color: #171313;
  font-family: 'Inter', 'Segoe UI', Arial, sans-serif;
}

.swagger-ui .wrapper {
  max-width: 1180px;
}

/* ---- top bar ---------------------------------------------------------- */
.swagger-ui .topbar {
  padding: 12px 0;
  border-bottom: 1px solid rgba(94, 66, 42, 0.16);
  background: #fffaf3;
}

.swagger-ui .topbar .topbar-wrapper {
  align-items: center;
  gap: 14px;
  max-width: 1180px;
  padding: 0 20px;
}

.swagger-ui .topbar a {
  display: none;
}

.swagger-ui .topbar .topbar-wrapper::before {
  content: 'Shani Finds';
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 21px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: #54311b;
}

.swagger-ui .topbar .topbar-wrapper::after {
  content: 'Library Management API';
  padding-left: 14px;
  border-left: 1px solid rgba(94, 66, 42, 0.2);
  color: #7d6753;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

/* ---- header ----------------------------------------------------------- */
.swagger-ui .info {
  margin: 42px 0 26px;
}

.swagger-ui .info .title {
  font-family: Georgia, 'Times New Roman', serif;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: #2c1d12;
}

.swagger-ui .info .title small,
.swagger-ui .info .title small pre {
  border-radius: 999px;
  background: #f2e6d7;
  color: #7f3d1d;
  font-family: inherit;
}

.swagger-ui .info .title small.version-stamp {
  background: #8e542e;
  color: #fff8ef;
}

.swagger-ui .info p,
.swagger-ui .info li,
.swagger-ui .info table,
.swagger-ui .info .base-url {
  color: #4a3a30;
}

.swagger-ui .info a {
  color: #a4542a;
}

.swagger-ui .info a:hover {
  color: #7f3d1d;
}

.swagger-ui .info .title + .markdown p {
  color: #7d6753;
}

/* ---- scheme / auth bar ------------------------------------------------ */
.swagger-ui .scheme-container {
  margin: 0 0 24px;
  padding: 16px 18px;
  border: 1px solid rgba(94, 66, 42, 0.13);
  border-radius: 16px;
  background: #fffaf3;
  box-shadow: 0 12px 28px rgba(78, 51, 28, 0.06);
}

/* ---- tags ------------------------------------------------------------- */
.swagger-ui .opblock-tag {
  padding: 12px 10px;
  border-bottom: 1px solid rgba(94, 66, 42, 0.13);
  color: #2c1d12;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 26px;
  font-weight: 600;
}

.swagger-ui .opblock-tag:hover {
  background: rgba(201, 154, 75, 0.1);
}

.swagger-ui .opblock-tag small {
  color: #7d6753;
  font-family: 'Inter', 'Segoe UI', Arial, sans-serif;
}

.swagger-ui .opblock-tag svg {
  fill: #8e542e;
}

/* ---- operations ------------------------------------------------------- */
.swagger-ui .opblock {
  border-radius: 14px;
  border: 1px solid rgba(94, 66, 42, 0.16);
  background: #fffdf8;
  box-shadow: 0 10px 22px rgba(78, 51, 28, 0.05);
}

.swagger-ui .opblock .opblock-summary {
  border-radius: 13px;
}

.swagger-ui .opblock .opblock-summary-method {
  min-width: 84px;
  border-radius: 9px;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-shadow: none;
}

.swagger-ui .opblock .opblock-summary-path,
.swagger-ui .opblock .opblock-summary-path__deprecated {
  color: #2c1d12;
  font-weight: 600;
}

.swagger-ui .opblock .opblock-summary-description {
  color: #7d6753;
}

.swagger-ui .opblock .opblock-summary-control:focus,
.swagger-ui .opblock .opblock-summary:focus {
  outline: 3px solid rgba(164, 84, 42, 0.45);
  outline-offset: 2px;
}

.swagger-ui .opblock .opblock-section-header {
  border-radius: 12px;
  background: #fdf5e9;
  box-shadow: none;
}

.swagger-ui .opblock .opblock-section-header h4,
.swagger-ui .opblock .opblock-section-header label,
.swagger-ui .opblock .opblock-title_normal {
  color: #54311b;
  font-family: Georgia, 'Times New Roman', serif;
}

.swagger-ui .opblock .opblock-description-wrapper p,
.swagger-ui .opblock .opblock-external-docs-wrapper p,
.swagger-ui .opblock .opblock-title_normal p {
  color: #4a3a30;
}

.swagger-ui .opblock.opblock-get {
  border-color: rgba(95, 122, 74, 0.38);
  background: rgba(95, 122, 74, 0.07);
}

.swagger-ui .opblock.opblock-get .opblock-summary-method {
  background: #5f7a4a;
}

.swagger-ui .opblock.opblock-post {
  border-color: rgba(164, 84, 42, 0.38);
  background: rgba(164, 84, 42, 0.07);
}

.swagger-ui .opblock.opblock-post .opblock-summary-method {
  background: #a4542a;
}

.swagger-ui .opblock.opblock-put {
  border-color: rgba(181, 128, 47, 0.42);
  background: rgba(181, 128, 47, 0.08);
}

.swagger-ui .opblock.opblock-put .opblock-summary-method {
  background: #b5802f;
}

.swagger-ui .opblock.opblock-patch {
  border-color: rgba(140, 106, 63, 0.4);
  background: rgba(140, 106, 63, 0.08);
}

.swagger-ui .opblock.opblock-patch .opblock-summary-method {
  background: #8c6a3f;
}

.swagger-ui .opblock.opblock-delete {
  border-color: rgba(169, 15, 24, 0.32);
  background: rgba(169, 15, 24, 0.06);
}

.swagger-ui .opblock.opblock-delete .opblock-summary-method {
  background: #a90f18;
}

.swagger-ui .opblock.opblock-head,
.swagger-ui .opblock.opblock-options {
  border-color: rgba(107, 122, 134, 0.34);
  background: rgba(107, 122, 134, 0.07);
}

.swagger-ui .opblock.opblock-head .opblock-summary-method,
.swagger-ui .opblock.opblock-options .opblock-summary-method {
  background: #6b7a86;
}

.swagger-ui .opblock .authorization__btn svg {
  fill: #8e542e;
}

/* ---- buttons ---------------------------------------------------------- */
.swagger-ui .btn {
  border-radius: 10px;
  border-color: rgba(94, 66, 42, 0.24);
  color: #54311b;
  font-weight: 650;
}

.swagger-ui .btn:hover {
  border-color: #8e542e;
  color: #54311b;
}

.swagger-ui .btn.authorize,
.swagger-ui .btn.execute,
.swagger-ui .scheme-container .btn.authorize,
.swagger-ui .scheme-container .btn.execute {
  border-color: #8e542e !important;
  background: #8e542e !important;
  color: #fff8ef !important;
}

.swagger-ui .btn.authorize svg,
.swagger-ui .btn.execute svg {
  fill: #fff8ef;
}

.swagger-ui .btn.authorize:hover,
.swagger-ui .btn.execute:hover {
  border-color: #54311b;
  background: #54311b;
  color: #fffdf8;
}

.swagger-ui .btn.cancel {
  border-color: #a90f18;
  color: #a90f18;
}

.swagger-ui .btn.cancel:hover {
  background: #a90f18;
  color: #fff8ef;
}

.swagger-ui .btn.authorize .authorization__btn,
.swagger-ui .authorization__btn {
  border: 0;
  background: none;
}

/* ---- inputs ----------------------------------------------------------- */
.swagger-ui input[type='text'],
.swagger-ui input[type='password'],
.swagger-ui input[type='search'],
.swagger-ui input[type='email'],
.swagger-ui textarea,
.swagger-ui select {
  border: 1px solid rgba(94, 66, 42, 0.22);
  border-radius: 10px;
  background: #fffdf8;
  color: #171313;
}

.swagger-ui input[type='text']:focus,
.swagger-ui input[type='password']:focus,
.swagger-ui textarea:focus,
.swagger-ui select:focus {
  border-color: #a4542a;
  box-shadow: 0 0 0 3px rgba(164, 84, 42, 0.16);
}

.swagger-ui select[multiple] {
  background: #fffdf8;
}

.swagger-ui .parameters-col_description input[type='text'] {
  max-width: 340px;
}

/* ---- tables & responses ---------------------------------------------- */
.swagger-ui table thead tr th,
.swagger-ui table thead tr td {
  border-bottom: 1px solid rgba(94, 66, 42, 0.16);
  color: #7d6753;
  font-size: 12px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.swagger-ui table tbody tr td {
  border-bottom: 1px solid rgba(94, 66, 42, 0.08);
  color: #4a3a30;
}

.swagger-ui .responses-inner h4,
.swagger-ui .responses-inner h5 {
  color: #54311b;
  font-family: Georgia, 'Times New Roman', serif;
}

.swagger-ui .response-col_status {
  color: #2c1d12;
}

.swagger-ui .highlight-code,
.swagger-ui .microlight {
  border-radius: 12px;
  background: #f6ead9 !important;
}

.swagger-ui .highlight-code .microlight code,
.swagger-ui .microlight code {
  color: #54311b;
}

.swagger-ui .model-box,
.swagger-ui .model-example {
  border-radius: 12px;
}

/* ---- models ----------------------------------------------------------- */
.swagger-ui section.models {
  border: 1px solid rgba(94, 66, 42, 0.16);
  border-radius: 16px;
  background: #fffaf3;
}

.swagger-ui section.models h4 {
  color: #2c1d12;
  font-family: Georgia, 'Times New Roman', serif;
}

.swagger-ui section.models .model-container {
  border-radius: 12px;
  background: #fdf5e9;
}

.swagger-ui section.models .model-container:hover {
  background: #f6ead9;
}

.swagger-ui .model-title,
.swagger-ui .model .property {
  color: #54311b;
}

.swagger-ui .model .property.primitive {
  color: #7d6753;
}

.swagger-ui .prop-type {
  color: #a4542a;
}

/* ---- auth modal ------------------------------------------------------- */
.swagger-ui .dialog-ux .backdrop-ux {
  background: rgba(23, 19, 19, 0.55);
}

.swagger-ui .dialog-ux .modal-ux {
  border: 1px solid rgba(94, 66, 42, 0.18);
  border-radius: 18px;
  background: #fffaf3;
  box-shadow: 0 30px 70px rgba(58, 36, 18, 0.28);
}

.swagger-ui .dialog-ux .modal-ux-header h3 {
  color: #2c1d12;
  font-family: Georgia, 'Times New Roman', serif;
}

.swagger-ui .dialog-ux .modal-ux-header .close-modal svg {
  fill: #54311b;
}

.swagger-ui .auth-container {
  border-bottom: 1px solid rgba(94, 66, 42, 0.12);
}

.swagger-ui .scopes h2 {
  color: #54311b;
  font-family: Georgia, 'Times New Roman', serif;
}

.swagger-ui .errors-wrapper {
  border-color: #a90f18;
  border-radius: 12px;
  background: rgba(169, 15, 24, 0.06);
}

.swagger-ui .errors-wrapper .errors h4 {
  color: #a90f18;
}

.swagger-ui .markdown code,
.swagger-ui .renderedMarkdown code {
  border-radius: 6px;
  background: #f2e6d7;
  color: #7f3d1d;
}

.swagger-ui .loading-container .loading::after {
  border-color: #8e542e;
}

.swagger-ui .curl-command .copy-to-clipboard button {
  color: #fff8ef;
  background: #8e542e;
  border-radius: 8px;
}

/* ---- smaller screens -------------------------------------------------- */
@media screen and (max-width: 960px) {
  .swagger-ui .info {
    margin: 30px 0 20px;
  }

  .swagger-ui .info .title {
    font-size: 30px;
    line-height: 1.15;
  }

  .swagger-ui .scheme-container {
    padding: 12px 14px;
    border-radius: 14px;
  }

  .swagger-ui .opblock-tag {
    font-size: 23px;
  }
}

@media screen and (max-width: 640px) {
  .swagger-ui .topbar {
    padding: 10px 0;
  }

  .swagger-ui .topbar .topbar-wrapper {
    padding: 0 16px;
  }

  .swagger-ui .topbar .topbar-wrapper::before {
    font-size: 18px;
  }

  /* The subtitle is a nice-to-have; the brand alone keeps the bar readable. */
  .swagger-ui .topbar .topbar-wrapper::after {
    display: none;
  }

  .swagger-ui .info .title {
    font-size: 25px;
  }

  .swagger-ui .info .title small {
    padding: 2px 6px;
    font-size: 10px;
  }

  .swagger-ui .opblock-tag {
    padding: 10px 6px;
    font-size: 20px;
  }

  .swagger-ui .opblock .opblock-summary-method {
    min-width: 62px;
    padding: 6px 0;
    font-size: 11px;
    letter-spacing: 0.02em;
  }

  .swagger-ui .opblock .opblock-summary-path {
    font-size: 13.5px;
  }

  .swagger-ui .opblock .opblock-summary-description {
    flex: 1 0 100%;
    padding-left: 2px;
    font-size: 12px;
  }

  .swagger-ui .btn {
    padding: 8px 12px;
    font-size: 13px;
  }

  .swagger-ui .scheme-container .schemes {
    flex-direction: column;
    align-items: stretch;
  }

  .swagger-ui .scheme-container .schemes > .schemes-server-container,
  .swagger-ui .scheme-container .schemes > .auth-wrapper {
    margin: 6px 0;
  }

  .swagger-ui .auth-wrapper .authorize {
    margin: 6px 0 0;
  }

  .swagger-ui .opblock-section-header {
    flex-wrap: wrap;
    gap: 8px;
  }

  .swagger-ui table tbody tr td {
    padding: 10px 0;
    overflow-wrap: anywhere;
  }

  .swagger-ui .responses-inner {
    padding: 16px 4px;
  }

  .swagger-ui .markdown pre,
  .swagger-ui .renderedMarkdown pre,
  .swagger-ui .opblock-body pre.microlight {
    overflow-x: auto;
  }

  .swagger-ui section.models {
    padding: 0 10px;
  }
}

@media screen and (max-width: 400px) {
  .swagger-ui .info .title {
    font-size: 22px;
  }

  .swagger-ui .opblock .opblock-summary-method {
    min-width: 56px;
    font-size: 10px;
  }
}

/* ---- keep the Shani Finds look even in OS dark mode ------------------- */
.swagger-ui .topbar .dark-mode-toggle {
  display: none;
}

html.dark-mode {
  background: #fff8ef;
  color-scheme: light;
}

html.dark-mode .swagger-ui {
  background: #fff8ef;
  color: #171313;
}

html.dark-mode .swagger-ui .topbar {
  background: #fffaf3;
  border-bottom-color: rgba(94, 66, 42, 0.16);
}

html.dark-mode .swagger-ui .topbar .topbar-wrapper::before {
  color: #54311b;
}

html.dark-mode .swagger-ui .topbar .topbar-wrapper::after {
  color: #7d6753;
  border-left-color: rgba(94, 66, 42, 0.2);
}

html.dark-mode .swagger-ui .info .title {
  color: #2c1d12;
}

html.dark-mode .swagger-ui .info p,
html.dark-mode .swagger-ui .info li,
html.dark-mode .swagger-ui .info table,
html.dark-mode .swagger-ui .info .base-url {
  color: #4a3a30;
}

html.dark-mode .swagger-ui .scheme-container {
  background: #fffaf3;
  border-color: rgba(94, 66, 42, 0.13);
}

html.dark-mode .swagger-ui .opblock-tag {
  color: #2c1d12;
  border-bottom-color: rgba(94, 66, 42, 0.13);
}

html.dark-mode .swagger-ui .opblock-tag small {
  color: #7d6753;
}

html.dark-mode .swagger-ui .opblock-tag svg {
  fill: #8e542e;
}

html.dark-mode .swagger-ui .opblock {
  background: #fffdf8;
  border-color: rgba(94, 66, 42, 0.16);
}

html.dark-mode .swagger-ui .opblock .opblock-summary-path {
  color: #2c1d12;
}

html.dark-mode .swagger-ui .opblock .opblock-summary-description {
  color: #7d6753;
}

html.dark-mode .swagger-ui .opblock .opblock-section-header {
  background: #fdf5e9;
}

html.dark-mode .swagger-ui .opblock .opblock-section-header h4,
html.dark-mode .swagger-ui .opblock .opblock-section-header label,
html.dark-mode .swagger-ui .opblock .opblock-title_normal {
  color: #54311b;
}

html.dark-mode .swagger-ui .opblock .opblock-description-wrapper p,
html.dark-mode .swagger-ui .opblock .opblock-external-docs-wrapper p,
html.dark-mode .swagger-ui .opblock .opblock-title_normal p {
  color: #4a3a30;
}

html.dark-mode .swagger-ui .opblock.opblock-get {
  background: rgba(95, 122, 74, 0.07);
  border-color: rgba(95, 122, 74, 0.38);
}

html.dark-mode .swagger-ui .opblock.opblock-get .opblock-summary-method {
  background: #5f7a4a;
}

html.dark-mode .swagger-ui .opblock.opblock-post {
  background: rgba(164, 84, 42, 0.07);
  border-color: rgba(164, 84, 42, 0.38);
}

html.dark-mode .swagger-ui .opblock.opblock-post .opblock-summary-method {
  background: #a4542a;
}

html.dark-mode .swagger-ui .opblock.opblock-put {
  background: rgba(181, 128, 47, 0.08);
  border-color: rgba(181, 128, 47, 0.42);
}

html.dark-mode .swagger-ui .opblock.opblock-put .opblock-summary-method {
  background: #b5802f;
}

html.dark-mode .swagger-ui .opblock.opblock-patch {
  background: rgba(140, 106, 63, 0.08);
  border-color: rgba(140, 106, 63, 0.4);
}

html.dark-mode .swagger-ui .opblock.opblock-patch .opblock-summary-method {
  background: #8c6a3f;
}

html.dark-mode .swagger-ui .opblock.opblock-delete {
  background: rgba(169, 15, 24, 0.06);
  border-color: rgba(169, 15, 24, 0.32);
}

html.dark-mode .swagger-ui .opblock.opblock-delete .opblock-summary-method {
  background: #a90f18;
}

html.dark-mode .swagger-ui .opblock.opblock-head,
html.dark-mode .swagger-ui .opblock.opblock-options {
  background: rgba(107, 122, 134, 0.07);
  border-color: rgba(107, 122, 134, 0.34);
}

html.dark-mode .swagger-ui .opblock.opblock-head .opblock-summary-method,
html.dark-mode .swagger-ui .opblock.opblock-options .opblock-summary-method {
  background: #6b7a86;
}

html.dark-mode .swagger-ui .btn {
  border-color: rgba(94, 66, 42, 0.24);
  color: #54311b;
}

html.dark-mode .swagger-ui .btn.authorize,
html.dark-mode .swagger-ui .btn.execute,
html.dark-mode .swagger-ui .scheme-container .btn.authorize,
html.dark-mode .swagger-ui .scheme-container .btn.execute {
  background: #8e542e !important;
  border-color: #8e542e !important;
  color: #fff8ef !important;
}

html.dark-mode .swagger-ui .btn.authorize svg,
html.dark-mode .swagger-ui .btn.execute svg,
html.dark-mode .swagger-ui .scheme-container .btn.authorize svg,
html.dark-mode .swagger-ui .scheme-container .btn.execute svg {
  fill: #fff8ef !important;
  color: #fff8ef !important;
}

html.dark-mode .swagger-ui input[type='text'],
html.dark-mode .swagger-ui input[type='password'],
html.dark-mode .swagger-ui input[type='search'],
html.dark-mode .swagger-ui input[type='email'],
html.dark-mode .swagger-ui textarea,
html.dark-mode .swagger-ui select {
  background: #fffdf8;
  border-color: rgba(94, 66, 42, 0.22);
  color: #171313;
}

html.dark-mode .swagger-ui table thead tr th,
html.dark-mode .swagger-ui table thead tr td {
  color: #7d6753;
  border-bottom-color: rgba(94, 66, 42, 0.16);
}

html.dark-mode .swagger-ui table tbody tr td {
  color: #4a3a30;
  border-bottom-color: rgba(94, 66, 42, 0.08);
}

html.dark-mode .swagger-ui section.models {
  background: #fffaf3;
  border-color: rgba(94, 66, 42, 0.16);
}

html.dark-mode .swagger-ui section.models .model-container {
  background: #fdf5e9;
}

html.dark-mode .swagger-ui section.models h4 {
  color: #2c1d12;
}

html.dark-mode .swagger-ui .dialog-ux .modal-ux {
  background: #fffaf3;
  border-color: rgba(94, 66, 42, 0.18);
}

html.dark-mode .swagger-ui .dialog-ux .modal-ux-header h3 {
  color: #2c1d12;
}

html.dark-mode .swagger-ui .highlight-code,
html.dark-mode .swagger-ui .microlight {
  background: #f6ead9 !important;
}

html.dark-mode .swagger-ui .highlight-code .microlight code,
html.dark-mode .swagger-ui .microlight code {
  color: #54311b;
}
`;
