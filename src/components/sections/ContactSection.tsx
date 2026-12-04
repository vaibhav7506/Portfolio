"use client";

import { AvailabilityWidget } from "@/components/ui/AvailabilityWidget";
import { EmailContactButton } from "@/components/ui/EmailContactButton";
import { ResumeViewLink } from "@/components/ui/ResumeViewLink";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { CopyEmail } from "@/components/ui/CopyEmail";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatusDot } from "@/components/ui/StatusDot";
import { ExternalLink } from "@/components/ui/ExternalLink";

export function ContactSection() {
  return (
    <section
      id="contact"
      className="w-full scroll-mt-28 border-t border-border/50 bg-[#0A0D12]"
    >
      {/* Contact Content Container */}
      <div className="max-w-7xl mx-auto px-6 py-16 md:py-24 flex flex-col items-center text-center space-y-6">
        <SectionHeader
          eyebrow="CONTACT"
          title="Interested in AI infrastructure roles or collaborations?"
          description="Open to full-time, internships, and freelance AI/full-stack projects. I respond within 24 hours."
          className="items-center text-center mb-2"
        />

        <AvailabilityWidget />

        {/* Call to action */}
        <div className="pt-2 flex flex-col items-center gap-4">
          <EmailContactButton />
          <CopyEmail />
          <div
            id="resume"
            className="flex flex-wrap justify-center items-start gap-3 scroll-mt-28"
          >
            <ResumeViewLink kind="sde" />
            <ResumeViewLink kind="aiml" />
          </div>
        </div>

        {/* Socials */}
        <SocialLinks />
      </div>

      {/* Global Footer */}
      <div className="max-w-7xl mx-auto px-6 py-8 border-t border-border/30 flex flex-col md:flex-row items-center justify-between gap-4 font-mono text-[10px] text-text-3">
        <div>
          <span>Built by Vaibhav Sharma · 2026</span>
        </div>
        <div className="flex items-center gap-4">
          <ExternalLink
            href="https://github.com/vaibhav7506/Portfolio"
            className="hover:text-text-2"
          >
            Source on GitHub
          </ExternalLink>
          <span>·</span>
          <span className="flex items-center gap-1.5 text-success font-bold">
            <StatusDot tone="success" pulse size="sm" />
            LIVE NODE
          </span>
        </div>
      </div>
    </section>
  );
}
