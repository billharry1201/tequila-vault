import { LegalPage } from '../components/LegalPage'

export const metadata = { title: 'Privacy Policy' }

const EMAIL = 'info@tequilavaultmember.com'

export default function Privacy() {
  return (
    <LegalPage title="Privacy Policy" updated="December 19, 2026">
      <p>This Privacy Policy explains how House of Brands, LLC (“House of Brands,” “we,” “us” or “our”) collects, uses and shares information about you when you visit the Tequila Vault website and investor portal (the “Site”) or contact us. By using the Site, you agree to the practices described here and in our <a href="/terms">Terms of Use</a>.</p>

      <h2>1. Information we collect</h2>
      <p><b>Information you give us.</b> When you request access, create an account, fill out the contact form or email us, we collect information such as your name, email address, phone number, the message you send and any other details you choose to share. If you participate in the barrel program, we also keep records related to your participation, such as the barrels or lots you hold, payment amounts and dates, receipts, signed agreements and correspondence.</p>
      <p><b>Information collected automatically.</b> When you use the Site, our hosting and authentication providers automatically record technical information such as your IP address, browser and device type, the pages you visit, and the date and time of your visit. We use cookies that are strictly necessary to keep you signed in and to protect your account. We do not use advertising cookies or sell access to your browsing activity.</p>
      <p><b>Payment information.</b> The Site does not accept or process payments and we do not collect card numbers through the Site. Payments are made by wire or ACH directly to House of Brands, LLC. We keep records of payments received, but we do not store your full bank account credentials on the Site.</p>

      <h2>2. How we use information</h2>
      <ul>
        <li>to review access requests, verify identity and eligibility (including age), and manage accounts;</li>
        <li>to operate the investor portal and show you your barrels, payment history, receipts and documents;</li>
        <li>to respond to inquiries and schedule calls;</li>
        <li>to send service messages, such as account approvals, security notices and program updates;</li>
        <li>to maintain the security of the Site, prevent fraud and enforce our Terms;</li>
        <li>to comply with legal, tax, accounting and regulatory obligations, including anti-money laundering and know-your-customer requirements where applicable; and</li>
        <li>to improve the Site and our services.</li>
      </ul>

      <h2>3. How we share information</h2>
      <p><b>We do not sell or rent your personal information.</b> We share it only as follows:</p>
      <ul>
        <li><b>Service providers</b> that host the Site, provide authentication, data storage and email delivery, or otherwise help us operate, under obligations to protect it and use it only for our purposes;</li>
        <li><b>Professional advisers</b> such as lawyers, accountants and auditors;</li>
        <li><b>Program partners</b> such as the distillery or storage provider, only as needed to administer barrels you hold;</li>
        <li><b>Legal and safety reasons</b>, when required by law, subpoena or court order, or to protect the rights, property or safety of House of Brands, our users or others;</li>
        <li><b>Business transfers</b>, in connection with a merger, sale of assets, financing or similar transaction, subject to this Policy; and</li>
        <li><b>With your consent</b> or at your direction.</li>
      </ul>

      <h2>4. Data retention</h2>
      <p>We keep personal information for as long as your account is active and as long as needed to administer your participation, then for the period required or permitted by law, for example to meet tax and record-keeping obligations or to resolve disputes. When information is no longer needed, we delete it or make it anonymous.</p>

      <h2>5. Security</h2>
      <p>We use reasonable administrative, technical and physical safeguards to protect personal information, including encrypted connections, access controls that limit each user to their own records, and restricted administrator access. No method of transmission or storage is completely secure, and we cannot guarantee absolute security. Please use a strong, unique password and tell us right away if you suspect unauthorized access to your account.</p>
      <p>We will never ask you to send payment to new or changed bank instructions by email alone. If you receive such a request, do not act on it and contact us at <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>

      <h2>6. Your choices and rights</h2>
      <p>You may review and update certain account information by contacting us. You may ask us to access, correct or delete your personal information, or to close your account, by emailing <a href={`mailto:${EMAIL}`}>{EMAIL}</a>. We may need to verify your identity before acting on a request, and we may keep information we are required by law to retain. Depending on where you live, including California and other U.S. states with consumer privacy laws, you may have additional rights, such as the right to know what personal information we collect and to not be discriminated against for exercising your rights. We do not sell or share personal information for cross-context behavioral advertising.</p>
      <p>You can opt out of non-essential emails at any time by following the instructions in the message or by contacting us. Service and account messages cannot be opted out of while you have an account.</p>

      <h2>7. Do Not Track</h2>
      <p>Some browsers send “Do Not Track” signals. Because there is no common standard for these signals, the Site does not currently respond to them. We do not track users across third-party websites.</p>

      <h2>8. Age restriction</h2>
      <p>The Site is intended only for adults 21 years of age or older. We do not knowingly collect information from anyone under 21. If we learn that we have, we will delete it.</p>

      <h2>9. Location of processing</h2>
      <p>The Site is operated from the United States, and information is stored and processed in the United States by us and our service providers. If you access the Site from outside the United States, you consent to your information being transferred to and processed in the United States.</p>

      <h2>10. Changes to this Policy</h2>
      <p>We may update this Privacy Policy from time to time. The “Last updated” date above shows when it last changed. If we make material changes, we will notify account holders by email or through the Site.</p>

      <h2>11. Contact us</h2>
      <p>If you have questions about this Privacy Policy or our privacy practices, email <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
    </LegalPage>
  )
}
