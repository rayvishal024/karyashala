import type { Metadata } from "next";
import {
  LegalEmailLink,
  LegalPageLayout,
  LegalSection,
} from "@/features/legal/legal-page-layout";

export const metadata: Metadata = {
  title: { absolute: "Terms of Service | Karyashala" },
  description:
    "Read the terms that apply when you use Karyashala collaborative workspaces, documents, and task boards.",
};

export default function TermsOfServicePage() {
  return (
    <LegalPageLayout
      title="Terms of Service"
      intro="These Terms of Service govern your access to and use of Karyashala. By creating an account or using the service, you agree to these terms."
    >
      <p
        className="text-xs"
        style={{ color: "var(--text-muted)" }}
      >
        Effective date: December 2, 2026
      </p>

      <LegalSection title="1. The Service">
        <p>
          Karyashala provides collaborative workspaces with shared documents,
          comments, and task boards. The service is available at{" "}
          <a
            href="https://karyashala.tech"
            className="font-medium underline decoration-[var(--border-input)] underline-offset-4 hover:text-[var(--text-primary)]"
            style={{ color: "var(--text-primary)" }}
          >
            https://karyashala.tech
          </a>
          . Features may change as we develop and maintain the product.
        </p>
      </LegalSection>

      <LegalSection title="2. Accounts and Your Responsibilities">
        <p>
          You must provide accurate account information, keep your sign-in
          methods secure, and promptly notify us if you believe your account
          has been accessed without authorization. You are responsible for
          activity performed through your account and for ensuring that
          people you invite have appropriate access.
        </p>
        <p>
          You must be legally permitted to use the service. If you use
          Karyashala on behalf of an organization, you confirm that you have
          authority to accept these terms for that organization.
        </p>
      </LegalSection>

      <LegalSection title="3. Collaborative Workspaces and Acceptable Use">
        <p>
          Workspace owners and members are responsible for managing workspace
          membership and assigning appropriate OWNER, EDITOR, and VIEWER
          roles. Do not access or attempt to access a workspace, account, or
          content without permission.
        </p>
        <p>You agree not to use Karyashala to:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>Break the law or violate another person&apos;s rights.</li>
          <li>
            Upload or share content you do not have the right to use or
            distribute.
          </li>
          <li>
            Introduce malware, disrupt the service, or attempt to bypass
            authentication, permissions, or security controls.
          </li>
          <li>
            Send unsolicited bulk messages or use the service for fraud,
            harassment, or other abusive conduct.
          </li>
          <li>
            Probe, scrape, or burden the service in a way that could impair
            availability or expose other users&apos; information.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="4. Your Content and Intellectual Property">
        <p>
          You retain your rights to the documents, tasks, comments, and other
          content you create or submit. You are responsible for that content
          and for ensuring you have the rights needed to share it with a
          workspace.
        </p>
        <p>
          You grant Karyashala a limited, non-exclusive license to host,
          store, reproduce, transmit, and display your content only as
          necessary to operate, secure, and provide the service to you and
          the workspace members you authorize. This license ends when the
          content is deleted, subject to temporary backup copies and
          applicable legal requirements.
        </p>
        <p>
          Karyashala and its licensors retain rights in the service, software,
          and branding. These terms do not transfer ownership of those
          rights to you.
        </p>
      </LegalSection>

      <LegalSection title="5. Service Availability and Changes">
        <p>
          We work to keep Karyashala available and reliable, but we do not
          guarantee uninterrupted or error-free service. The service may be
          unavailable temporarily for maintenance, upgrades, security
          measures, or circumstances beyond our reasonable control.
        </p>
        <p>
          We may change or discontinue features. Where practical, we will
          provide notice of material changes. You are responsible for keeping
          copies of content that you need outside the service.
        </p>
      </LegalSection>

      <LegalSection title="6. Suspension and Termination">
        <p>
          You may stop using Karyashala and request account deletion at any
          time by contacting <LegalEmailLink />. Workspace owners may manage
          membership and remove members according to the workspace controls.
        </p>
        <p>
          We may suspend or terminate access when reasonably necessary to
          protect users or the service, comply with law, address a security
          risk, or respond to a material violation of these terms. Where
          practical, we will provide notice and an opportunity to address the
          issue.
        </p>
        <p>
          Upon termination, your right to access the service ends. The
          treatment of personal information and user content is described in
          our <a
            href="/privacy"
            className="font-medium underline decoration-[var(--border-input)] underline-offset-4 hover:text-[var(--text-primary)]"
            style={{ color: "var(--text-primary)" }}
          >
            Privacy Policy
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection title="7. Changes to These Terms and Contact">
        <p>
          We may update these terms as Karyashala changes. We will publish
          the current version on this page and update its effective date.
          Continued use after an update takes effect means you accept the
          updated terms.
        </p>
        <p>
          Questions about these terms can be sent to <LegalEmailLink />.
          Karyashala is available at{" "}
          <a
            href="https://karyashala.tech"
            className="font-medium underline decoration-[var(--border-input)] underline-offset-4 hover:text-[var(--text-primary)]"
            style={{ color: "var(--text-primary)" }}
          >
            https://karyashala.tech
          </a>
          .
        </p>
      </LegalSection>
    </LegalPageLayout>
  );
}
