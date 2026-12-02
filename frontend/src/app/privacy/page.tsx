import type { Metadata } from "next";
import {
  LegalEmailLink,
  LegalPageLayout,
  LegalSection,
} from "@/features/legal/legal-page-layout";

export const metadata: Metadata = {
  title: { absolute: "Privacy Policy | Karyashala" },
  description:
    "Learn how Karyashala collects, uses, protects, and deletes Google account information and workspace content.",
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPageLayout
      title="Privacy Policy"
      intro="This Privacy Policy explains how Karyashala collects, uses, stores, and protects information when you use our website and collaborative workspace service."
    >
      <p
        className="text-xs"
        style={{ color: "var(--text-muted)" }}
      >
        Effective date: December 2, 2026
      </p>

      <LegalSection title="1. Information We Collect">
        <p>
          When you sign in to Karyashala with Google OAuth, we request the
          Google <code>openid</code>, <code>email</code>, and{" "}
          <code>profile</code> scopes. We receive and use your Google account
          identifier, full name, email address, and profile picture to create
          or access your Karyashala account and identify you in the service.
        </p>
        <p>
          We also collect and store the workspace content you create or submit
          in Karyashala, including documents, tasks, comments, and related
          workspace activity. This content is needed to provide collaborative
          document editing, task boards, and workspace features to you and your
          teammates.
        </p>
        <p>
          We receive basic technical information necessary to operate and
          protect the service, such as requests, session and authentication
          state, and error or security events.
        </p>
      </LegalSection>

      <LegalSection title="2. How We Use Your Information">
        <p>
          We use personal information only as needed to authenticate your
          account, display your collaborator identity and presence in
          real-time workspaces, and send essential account and workspace
          emails, such as sign-in, invitation, or workspace-related messages.
        </p>
        <p>
          Workspace content is used to provide the collaboration and task
          management features you request. We do not use Google user data for
          advertising, and we do not sell user data.
        </p>
      </LegalSection>

      <LegalSection title="3. Google API Services User Data Policy">
        <p>
          Karyashala&apos;s use and transfer of information received from Google
          APIs adheres to the{" "}
          <a
            href="https://developers.google.com/terms/api-services-user-data-policy"
            className="font-medium underline decoration-[var(--border-input)] underline-offset-4 hover:text-[var(--text-primary)]"
            style={{ color: "var(--text-primary)" }}
          >
            Google API Services User Data Policy
          </a>
          , including its Limited Use requirements. We use Google user data
          only to provide or improve user-facing features that are prominent
          in Karyashala&apos;s interface and as otherwise permitted by that
          policy. We do not sell Google user data or use it for advertising.
        </p>
        <p>
          We do not transfer Google user data except as necessary to provide or
          improve those user-facing features, to comply with applicable law,
          or as part of a merger, acquisition, or sale of assets with
          appropriate protections. Any service provider that processes such
          data on our behalf is restricted to that necessary service and is
          not permitted to use it for its own purposes.
        </p>
      </LegalSection>

      <LegalSection title="4. Data Storage, Security, and Sharing">
        <p>
          Karyashala stores account and workspace data on encrypted servers
          and uses reasonable technical and organizational safeguards to
          protect it against unauthorized access, alteration, disclosure, or
          loss. No method of storage or transmission can be guaranteed to be
          completely secure.
        </p>
        <p>
          We never sell personal information or workspace content to third
          parties. We share or process data only with essential infrastructure
          providers that help us host and operate Karyashala and deliver
          transactional email. These providers may process information only
          to perform services for Karyashala and under appropriate
          confidentiality and data-protection obligations.
        </p>
        <p>
          Workspace content is visible to people who have access to that
          workspace, according to its membership and role settings. Do not
          place information in a workspace unless you are authorized to share
          it with its members.
        </p>
      </LegalSection>

      <LegalSection title="5. Data Retention and Account Deletion">
        <p>
          We retain account information and workspace content for as long as
          needed to provide the service and maintain the account. You may
          request complete deletion of your Karyashala account and associated
          personal data and workspace content at any time by emailing{" "}
          <LegalEmailLink /> from your account email address. We may ask for
          information to verify your request.
        </p>
        <p>
          After verification, we will delete the account and associated data
          from active systems. Limited copies may remain temporarily in
          protected backups until they are overwritten, or be retained where
          required by law or necessary to resolve security or fraud concerns.
          We will not keep that information longer than necessary for those
          purposes.
        </p>
      </LegalSection>

      <LegalSection title="6. Changes and Contact">
        <p>
          We may update this policy when our service or legal obligations
          change. We will post the current version on this page and update its
          effective date. Questions or privacy requests can be sent to{" "}
          <LegalEmailLink />.
        </p>
        <p>
          Karyashala:{" "}
          <a
            href="https://karyashala.tech"
            className="font-medium underline decoration-[var(--border-input)] underline-offset-4 hover:text-[var(--text-primary)]"
            style={{ color: "var(--text-primary)" }}
          >
            https://karyashala.tech
          </a>
        </p>
      </LegalSection>
    </LegalPageLayout>
  );
}
