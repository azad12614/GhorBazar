import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/terms")({
  component: TermsPage,
  head: () => ({
    meta: [
      {
        title: "Terms and Conditions | GhorBazar",
      },
      {
        name: "description",
        content:
          "Read GhorBazar's terms and conditions for buying and selling building materials. Understand user agreements, policies, and guidelines.",
      },
    ],
  }),
});

function TermsPage() {
  return (
    <div className="container mx-auto max-w-4xl py-8 px-4">
      <h1 className="text-3xl font-bold mb-6">Terms and Conditions</h1>

      <div className="space-y-6 text-gray-700">
        <section>
          <h2 className="text-xl font-semibold mb-2">1. Acceptance of Terms</h2>
          <p>
            By accessing and using GhorBazar, you accept and agree to be bound
            by the terms and provision of this agreement. If you do not agree to
            these terms, please do not use our services.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-2">2. User Accounts</h2>
          <p>
            You are responsible for maintaining the confidentiality of your
            account and password. You agree to accept responsibility for all
            activities that occur under your account. You must notify us
            immediately of any unauthorized use of your account.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-2">3. Privacy Policy</h2>
          <p>
            We collect and use your personal information as described in our
            Privacy Policy. By using GhorBazar, you consent to such processing
            and you warrant that all data provided by you is accurate.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-2">4. User Conduct</h2>
          <p>
            You agree not to use GhorBazar for any unlawful purpose or in any
            way that could damage, disable, overburden, or impair our services.
            You agree not to attempt to gain unauthorized access to any part of
            our services.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-2">
            5. Intellectual Property
          </h2>
          <p>
            All content, trademarks, and data on this platform, including but
            not limited to software, databases, text, graphics, icons, and
            hyperlinks, are the property of or licensed to GhorBazar and are
            protected by law.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-2">
            6. Limitation of Liability
          </h2>
          <p>
            GhorBazar shall not be liable for any indirect, incidental, special,
            consequential, or punitive damages resulting from your use of or
            inability to use the service.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-2">
            7. Modifications to Terms
          </h2>
          <p>
            We reserve the right to modify these terms at any time. We will
            notify users of any material changes. Your continued use of
            GhorBazar after such modifications constitutes your acceptance of
            the updated terms.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-2">8. Termination</h2>
          <p>
            We may terminate or suspend your account and access to our services
            immediately, without prior notice or liability, for any reason,
            including if you breach these terms.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-2">9. Governing Law</h2>
          <p>
            These terms shall be governed by and construed in accordance with
            the laws of the jurisdiction in which GhorBazar operates, without
            regard to its conflict of law provisions.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-2">
            10. Contact Information
          </h2>
          <p>
            If you have any questions about these Terms and Conditions, please
            contact us through our support channels.
          </p>
        </section>
      </div>

      <div className="mt-8 pt-6 border-t">
        <p className="text-sm text-gray-500">Last updated: Jan 2026</p>
      </div>
    </div>
  );
}
