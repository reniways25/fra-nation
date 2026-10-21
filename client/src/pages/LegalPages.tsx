export function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-8 py-8 px-4 text-foreground/90">
      <div className="space-y-2 border-b pb-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Privacy Policy</h1>
        <p className="text-xs text-muted-foreground">Effective date: October 2026 | Last updated: October 2026</p>
      </div>

      <div className="space-y-6 text-sm leading-relaxed">
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">1. Introduction</h2>
          <p>
            Welcome to Fra-nation ("Fra-nation", "we", "us" or "our"). Fra-nation is a movie and television discovery platform designed to help people discover entertainment, explore movie and TV show information, save titles to a watchlist, and find external services that may offer those titles for viewing.
          </p>
          <p>
            This Privacy Policy explains how we collect, use, store, disclose, and protect personal information when you visit or use our website and related services (the "Service"). We aim to handle personal information responsibly, transparently, and in accordance with applicable data protection laws, including the Nigeria Data Protection Act 2023, where applicable.
          </p>
          <div className="bg-muted/50 p-4 rounded-lg space-y-1 text-xs text-muted-foreground">
            <p><strong>Operator:</strong> Fra-nation Operations</p>
            <p><strong>Website:</strong> https://franation.ng</p>
            <p><strong>Contact:</strong> privacy@franation.ng</p>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">2. Information We Collect</h2>
          <p>The information we handle depends on which features you use and how the Service is configured:</p>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>Information You Provide:</strong> If you contact us, submit feedback, or reach out for support, we collect your email address, message contents, and correspondence details.</li>
            <li><strong>Watchlist and Preferences:</strong> Watchlist entries and preferences are stored locally in your browser's local storage. Browser-local data remains on your specific device and browser.</li>
            <li><strong>Automatically Collected Technical Information:</strong> Our hosting providers or security tools may process technical information such as IP addresses, approximate locations, browser types, device types, operating systems, and diagnostic logs to maintain security and monitor system stability.</li>
            <li><strong>Movie and Television Information:</strong> We process entertainment catalog details from TMDB to deliver discovery features, search results, and title pages.</li>
            <li><strong>Cookies and Similar Technologies:</strong> Essential browser storage is used to maintain local preferences and security.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">3. How We Use Information</h2>
          <p>We use relevant information to:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Operate, maintain, and secure Fra-nation.</li>
            <li>Provide search functions, catalog browsing, title details, and local watchlist features.</li>
            <li>Respond to enquiries and support requests.</li>
            <li>Comply with legal obligations and protect our legal rights.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">4. Sharing and Disclosure</h2>
          <p>
            We do not sell personal information as a standalone product. We may share relevant data with trusted hosting and infrastructure service providers bound by appropriate safeguards, or when required by applicable law and legal processes. When following external streaming links, your interaction is governed by the destination service's respective privacy policy.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">5. Data Retention & Security</h2>
          <p>
            Browser-local watchlists remain on your device until you clear your browser data or storage. We utilize reasonable technical and organisational measures—including secure connections and access controls—to protect data against unauthorised access or loss.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">6. Contact Us</h2>
          <p>
            For privacy questions, data access requests, or concerns, please reach out to our privacy team at <a href="mailto:privacy@franation.ng" className="text-primary underline">privacy@franation.ng</a>.
          </p>
        </section>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-8 py-8 px-4 text-foreground/90">
      <div className="space-y-2 border-b pb-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Terms of Service</h1>
        <p className="text-xs text-muted-foreground">Effective date: October 2026 | Last updated: October 2026</p>
      </div>

      <div className="space-y-6 text-sm leading-relaxed">
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">1. Agreement and About Fra-nation</h2>
          <p>
            Welcome to Fra-nation. These Terms of Service ("Terms") govern your access to and use of the Fra-nation website and related discovery services. Fra-nation is an independent movie and television discovery platform intended to help users explore entertainment metadata, save items to a local watchlist, and locate external streaming services.
          </p>
          <p>
            <strong>We are a discovery platform:</strong> We do not host, transmit, stream, or distribute full-length movies or television episodes directly. By using the Service, you agree to these Terms.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">2. Acceptable Use</h2>
          <p>You agree not to misuse the Service or assist others in doing so. Prohibited actions include:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Using the Service for unlawful purposes or infringing on others' intellectual property.</li>
            <li>Attempting unauthorized access to our infrastructure, backend systems, or data.</li>
            <li>Using automated scraping, crawling, or bulk data extraction methods that violate technical restrictions.</li>
            <li>Circumventing platform rate limits or security controls.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">3. Discovery Information and Regional Availability</h2>
          <p>
            Fra-nation helps users discover entertainment viewing options, but we do not guarantee that a particular title is available in Nigeria, on a specific provider, or at a specific price tier. Availability varies based on provider licensing, regional windows, and catalogue updates. Always confirm pricing, terms, and availability directly with the streaming provider before subscribing or purchasing.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">4. Intellectual Property & TMDB Attribution</h2>
          <p>
            The Fra-nation brand, design elements, and original codebase are protected by applicable intellectual property laws. All third-party movie metadata, posters, artwork, and titles belong to their respective copyright holders.
          </p>
          <p className="bg-muted/50 p-4 rounded-lg text-xs">
            This product uses the TMDB API but is not endorsed or certified by TMDB. TMDB is an independent service provider.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">5. Limitation of Liability</h2>
          <p>
            To the maximum extent permitted by applicable law, Fra-nation is provided on an "as available" basis without warranties of any kind. We shall not be liable for indirect, incidental, or consequential damages resulting from your use of the Service, third-party streaming outages, or incorrect provider metadata listings.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">6. Governing Law</h2>
          <p>
            These Terms are governed by and construed in accordance with the laws of the Federal Republic of Nigeria. For questions regarding these Terms, contact us at <a href="mailto:support@franation.ng" className="text-primary underline">support@franation.ng</a>.
          </p>
        </section>
      </div>
    </div>
  );
}