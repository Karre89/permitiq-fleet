/**
 * Lead-magnet email sequence templates.
 *
 * Copy source: new-authority-checklist-lead-magnet.md (Parts 2–3),
 * approved 2026-12-01. Email 1 delivers the checklist PDF (attached by
 * the caller). Email 2 sends ~Day 3–4, Email 3 ~Day 7–8, both driven by
 * /api/cron/lead-sequence.
 *
 * Prices in Email 3 come from lib/plans.ts (pricing v2, 2026-12-09).
 */

import { getPlan, newAuthorityPackage, priceSummary, usd } from "./plans";

const managed = getPlan("managed");
const fullService = getPlan("full_service");

export interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

function appUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL || "https://permitiqfleet.com";
}

function wrapHtml(bodyInner: string): string {
  return `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f8fafc;">
  <div style="max-width:560px;margin:0 auto;padding:32px 24px;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#334155;font-size:15px;line-height:1.6;">
    ${bodyInner}
    <p style="margin-top:32px;padding-top:16px;border-top:1px solid #e2e8f0;font-size:12px;color:#94a3b8;">
      PermitIQ Fleet — trucking compliance, tracked and filed.<br/>
      You got this email because you requested the First-90-Days Checklist at permitiqfleet.com. One short series, then only deadline reminders. Unsubscribe anytime by replying and saying so.
    </p>
  </div>
</body>
</html>`;
}

function button(label: string, href: string): string {
  return `<p style="margin:24px 0;"><a href="${href}" style="display:inline-block;background:#7c3aed;color:#ffffff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:8px;">${label}</a></p>`;
}

function p(text: string): string {
  return `<p style="margin:0 0 16px;">${text}</p>`;
}

export function checklistDeliveryEmail(): EmailTemplate {
  const base = appUrl();
  const subject = "Your First-90-Days Checklist is here";
  const text = `Here's your checklist — every compliance deadline between your authority grant and your first full quarter, in the order they actually come due. It's attached to this email as a PDF: "The New Carrier's First 90 Days."

Two items on it surprise almost every new carrier:

1. Your first Form 2290 probably isn't due in August. It's due the last day of the month after your truck first hits the road. The August 31 date applies to trucks that were already running on July 1.

2. Your first IFTA quarter may already be running. The quarter you were granted in counts. When it closes, the return is due the last day of the following month — whether you hauled one load or one hundred.

If you'd rather not track ten deadlines across ten government websites while you're trying to book loads, that's the entire reason PermitIQ exists. Enter your DOT number and we build this calendar for your fleet automatically. Deadline tracking is free for your whole fleet, no credit card.

Build my deadline calendar: ${base}/register

— Kayse Arré
Founder, PermitIQ Fleet (and an owner-operator who's missed a deadline himself)

P.S. Granted in the last few weeks? Hit reply and tell me your grant date. I'll tell you which item on the checklist is due first for you.`;

  const html = wrapHtml(`
    ${p("Here's your checklist — every compliance deadline between your authority grant and your first full quarter, in the order they actually come due. <strong>It's attached to this email as a PDF.</strong>")}
    ${p("Two items on it surprise almost every new carrier:")}
    ${p("<strong>1. Your first Form 2290 probably isn't due in August.</strong> It's due the last day of the month <em>after</em> your truck first hits the road. The August 31 date applies to trucks that were already running on July 1.")}
    ${p("<strong>2. Your first IFTA quarter may already be running.</strong> The quarter you were granted in counts. When it closes, the return is due the last day of the following month — whether you hauled one load or one hundred.")}
    ${p("If you'd rather not track ten deadlines across ten government websites while you're trying to book loads, that's the entire reason PermitIQ exists. Enter your DOT number and we build this calendar for your fleet automatically. Deadline tracking is free for your whole fleet, no credit card.")}
    ${button("Build my deadline calendar →", `${base}/register`)}
    ${p("— Kayse Arré<br/>Founder, PermitIQ Fleet (and an owner-operator who's missed a deadline himself)")}
    ${p("<strong>P.S.</strong> Granted in the last few weeks? Hit reply and tell me your grant date. I'll tell you which item on the checklist is due first for you.")}
  `);

  return { subject, html, text };
}

export function firstQuarterWarningEmail(): EmailTemplate {
  const base = appUrl();
  const subject = "Your first IFTA quarter is already on the clock";
  const text = `Quick follow-up to the checklist, because this is the deadline that catches new carriers first:

Your first IFTA quarter is the quarter your authority was granted in — even if you hauled exactly one load in it. When the quarter closes (Mar 31 / Jun 30 / Sep 30 / Dec 31), the return is due the last day of the following month.

A quarterly IFTA return needs four things, by state:
- Total miles driven
- Miles driven in each state
- Fuel purchased in each state
- Your fleet MPG (total miles ÷ total gallons)

The catch: those numbers have to exist per state, from day one. Carriers who reconstruct them from memory at filing time lose fuel-tax credits they actually earned — and late returns accrue state penalties and interest.

Two ways to get ahead of it:
1. Try the free IFTA calculator on our homepage — plug in a quarter's numbers and see what you'd owe (or get back).
2. Start a free PermitIQ account — connect your ELD (or upload a CSV) and we assemble the return from your real miles automatically. Deadline tracking is free, no credit card.

Free calculator: ${base}/#calculator
Start free: ${base}/register

— Kayse Arré
Founder, PermitIQ Fleet`;

  const html = wrapHtml(`
    ${p("Quick follow-up to the checklist, because this is the deadline that catches new carriers first:")}
    ${p("<strong>Your first IFTA quarter is the quarter your authority was granted in</strong> — even if you hauled exactly one load in it. When the quarter closes (Mar 31 / Jun 30 / Sep 30 / Dec 31), the return is due the last day of the following month.")}
    ${p("A quarterly IFTA return needs four things, by state:")}
    <ul style="margin:0 0 16px;padding-left:20px;">
      <li>Total miles driven</li>
      <li>Miles driven in each state</li>
      <li>Fuel purchased in each state</li>
      <li>Your fleet MPG (total miles ÷ total gallons)</li>
    </ul>
    ${p("The catch: those numbers have to exist <em>per state</em>, from day one. Carriers who reconstruct them from memory at filing time lose fuel-tax credits they actually earned — and late returns accrue state penalties and interest.")}
    ${p("<strong>Two ways to get ahead of it:</strong> try the free IFTA calculator on our homepage, or start a free PermitIQ account and we'll assemble the return from your ELD or CSV automatically. Deadline tracking is free, no credit card.")}
    ${button("Try the free IFTA calculator →", `${base}/#calculator`)}
    ${p(`Or <a href="${base}/register" style="color:#7c3aed;font-weight:600;">start free and track this quarter automatically →</a>`)}
    ${p("— Kayse Arré<br/>Founder, PermitIQ Fleet")}
  `);

  return { subject, html, text };
}

export function doneForYouOfferEmail(): EmailTemplate {
  const base = appUrl();
  const subject = "Who's filing all of this for you?";
  const text = `By now you've seen the stack: UCR, IFTA, IRP, Form 2290, DQ files, a drug & alcohol program — and a new-entrant safety audit sometime in your first 12 months. All of it lands while you're trying to book loads and keep a truck earning.

You have three real options:

1. Do it yourself, on your Saturdays, across ten government websites.
2. Hire a traditional compliance agent.
3. Hand it to PermitIQ, built by an owner-operator who's missed these deadlines himself:

- Free, ${usd(0)}: we track every deadline for your whole fleet, you file. IFTA calculator, alerts at 30/14/7/1 days, document storage.
- Managed, ${priceSummary(managed)}: we file your IFTA, IRP, UCR, Form 2290, and MCS-150 for you, with no per-filing fees.
- Full Service, ${priceSummary(fullService)}: everything in Managed, plus BOC-3 filing, driver qualification file and drug & alcohol program tracking, and audit prep.
- ${newAuthorityPackage.name}, ${usd(newAuthorityPackage.price)} one-time: authority setup handled for you, including your first 90 days of Managed filings.

Two things we put in writing that agents usually don't:
- Government fees always pass through at cost, never marked up — you'll see the amount before anything is filed.
- Our filing guarantee: if a filing we manage is late or incorrect because of our error, we cover the penalties and interest and correct it free.

Deadline tracking is free for your whole fleet. No credit card, no contract.

Start free: ${base}/register

— Kayse Arré
Founder, PermitIQ Fleet`;

  const html = wrapHtml(`
    ${p("By now you've seen the stack: UCR, IFTA, IRP, Form 2290, DQ files, a drug &amp; alcohol program — and a new-entrant safety audit sometime in your first 12 months. All of it lands while you're trying to book loads and keep a truck earning.")}
    ${p("<strong>You have three real options:</strong>")}
    <ol style="margin:0 0 16px;padding-left:20px;">
      <li>Do it yourself, on your Saturdays, across ten government websites.</li>
      <li>Hire a traditional compliance agent.</li>
      <li>Hand it to PermitIQ, built by an owner-operator who's missed these deadlines himself.</li>
    </ol>
    <ul style="margin:0 0 16px;padding-left:20px;">
      <li><strong>Free, ${usd(0)}:</strong> we track every deadline for your whole fleet, you file. IFTA calculator, alerts at 30/14/7/1 days, document storage.</li>
      <li><strong>Managed, ${priceSummary(managed)}:</strong> we file your IFTA, IRP, UCR, Form 2290, and MCS-150 for you, with no per-filing fees.</li>
      <li><strong>Full Service, ${priceSummary(fullService)}:</strong> everything in Managed, plus BOC-3 filing, driver qualification file and drug &amp; alcohol program tracking, and audit prep.</li>
      <li><strong>${newAuthorityPackage.name}, ${usd(newAuthorityPackage.price)} one-time:</strong> authority setup handled for you, including your first 90 days of Managed filings.</li>
    </ul>
    ${p("<strong>Two things we put in writing that agents usually don't:</strong> government fees always pass through at cost, never marked up — and our filing guarantee: if a filing we manage is late or incorrect because of our error, we cover the penalties and interest and correct it free.")}
    ${p("Deadline tracking is free for your whole fleet. No credit card, no contract.")}
    ${button("Start free →", `${base}/register`)}
    ${p("— Kayse Arré<br/>Founder, PermitIQ Fleet")}
  `);

  return { subject, html, text };
}
