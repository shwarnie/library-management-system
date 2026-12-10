import useDocumentTitle from '../utils/useDocumentTitle.js';

function PrivacyPolicyPage() {
  useDocumentTitle('Privacy policy');

  return (
    <article className="form-page privacy-policy" aria-labelledby="privacy-heading">
      <p className="eyebrow">YOUR PRIVACY</p>
      <h1 id="privacy-heading">Privacy policy</h1>
      <p><strong>Last updated:</strong> December 10, 2026</p>
      <p>
        This policy describes how Shani Finds handles information when you use
        this website and its library services. The privacy contact and retention
        details below need confirmation before this policy is treated as final.
      </p>

      <section aria-labelledby="privacy-information-heading">
        <h2 id="privacy-information-heading">Information the service uses</h2>
        <ul>
          <li>
            Account information, including your name, email address, role, and
            password. Passwords are stored by the API as bcrypt hashes.
          </li>
          <li>
            Library activity, such as book requests and their dates/status,
            bookings, overdue-fine records, and reviews you submit.
          </li>
          <li>
            Security records for librarian actions, which can include the
            librarian account, action details, and request IP address.
          </li>
          <li>
            Your reading list and library session details in this browser&apos;s
            local storage. The reading list stays on this device; signing out
            clears the stored library session.
          </li>
        </ul>
      </section>

      <section aria-labelledby="privacy-use-heading">
        <h2 id="privacy-use-heading">How information is used</h2>
        <p>
          Information is used to sign you in, provide book and library services,
          manage requests and bookings, show your reviews, send password-reset
          emails, and protect the service through security and audit records.
        </p>
      </section>

      <section aria-labelledby="privacy-providers-heading">
        <h2 id="privacy-providers-heading">Service providers</h2>
        <p>
          Google sign-in is handled through Google and Supabase Auth. Password
          reset emails are sent through Resend. When a book needs a cover image,
          its ISBN may be queried against Open Library and Google Books. The API
          also uses NestJS Observe for operational telemetry. These providers
          process information as needed to provide their services and have their
          own privacy terms.
        </p>
        <p>
          Shani Finds does not sell personal information. Information may also
          be disclosed when required by law or needed to protect the service and
          its users.
        </p>
      </section>

      <section aria-labelledby="privacy-storage-heading">
        <h2 id="privacy-storage-heading">Your choices and data retention</h2>
        <p>
          You can remove books from your reading list and sign out at any time.
          Clearing this browser&apos;s local storage also removes the locally
          saved list and session. The service does not currently publish a
          specific retention period or provide self-service account deletion.
          Contact the library to request access, correction, or deletion; some
          library records may need to be retained for operational or legal
          reasons.
        </p>
      </section>

      <section aria-labelledby="privacy-security-heading">
        <h2 id="privacy-security-heading">Security</h2>
        <p>
          Passwords and refresh/reset tokens are stored as hashes by the API.
          The site uses access and refresh tokens in browser storage to maintain
          your session. No online service can guarantee absolute security, so
          use a unique password and sign out on shared devices.
        </p>
      </section>

      <section aria-labelledby="privacy-contact-heading">
        <h2 id="privacy-contact-heading">Contact</h2>
        <p>
          For privacy questions or requests, contact: TODO — add the library&apos;s
          privacy email address before publishing this policy.
        </p>
      </section>
    </article>
  );
}

export default PrivacyPolicyPage;
