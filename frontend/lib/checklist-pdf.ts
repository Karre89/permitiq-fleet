/**
 * New Carrier First-90-Days Checklist — PDF generator.
 *
 * Content transcribed from the approved lead magnet
 * (new-authority-checklist-lead-magnet.md, Part 1). Generated on demand
 * by /api/leads and attached to the delivery email.
 */

import jsPDF from "jspdf";

interface ChecklistItem {
  name: string;
  detail: string;
}

interface ChecklistSection {
  title: string;
  items: ChecklistItem[];
}

const SECTIONS: ChecklistSection[] = [
  {
    title: "Before your first load (Days 0–14)",
    items: [
      {
        name: "BOC-3 process agent filing",
        detail:
          "Designates a process agent in every state you operate. Your authority cannot activate without it. Blanket services covering all 48 states run $30–$75 and usually file within 24 hours.",
      },
      {
        name: "Insurance on file (BMC-91)",
        detail:
          "Your insurer files proof of liability coverage with FMCSA: $750,000 minimum for general freight ($5,000,000 for hazmat). No filing on record = no active authority. Most brokers also require $100,000 cargo coverage before they'll tender you a load.",
      },
      {
        name: "UCR registration — current year",
        detail:
          "Unified Carrier Registration, the annual federal fee that funds state safety programs. Carriers with 0–2 vehicles pay $46 for 2026 and $55 for 2027. Register at the UCR Plan website. Unregistered carriers can be fined and placed out of service at weigh stations.",
      },
      {
        name: "IFTA license & decals",
        detail:
          "Apply through your base state's DOT or revenue department. You'll get one license and two decals per truck, displayed on both sides of the cab. Cost is $5–$20 depending on the state. You cannot legally run interstate in a qualified vehicle (over 26,000 lbs or 3+ axles) without it.",
      },
      {
        name: "IRP apportioned plates",
        detail:
          "Your base state issues one set of plates covering every state you run; fees are split by the share of miles in each state. First-year carriers report estimated mileage by state. Expect $500–$3,000+ depending on weight class and states. This is usually the most expensive item on this list.",
      },
      {
        name: "Drug & alcohol program",
        detail:
          "Required for every carrier, even a one-truck owner-operator (49 CFR Part 382). Enroll in a consortium/third-party administrator ($150–$300 enrollment, plus $40–$65 per test), register your company with the FMCSA Drug & Alcohol Clearinghouse, and complete a pre-employment drug test and Clearinghouse query for every driver before they operate — including yourself if you drive.",
      },
      {
        name: "Driver qualification (DQ) files",
        detail:
          "One file per driver, built at hiring: employment application, motor vehicle record (MVR) from every state they held a license in for the last 3 years, road test certificate, medical examiner's certificate, and a copy of their CDL. Prior-employer safety-performance-history requests go out at hiring and must be completed within 30 days.",
      },
      {
        name: "ELD installed and verified",
        detail:
          "An FMCSA-registered electronic logging device in every truck subject to Hours of Service rules. Confirm your device is on FMCSA's registered list.",
      },
    ],
  },
  {
    title: "Month 1 (Days 15–30)",
    items: [
      {
        name: "Form 2290 — Heavy Vehicle Use Tax",
        detail:
          "For trucks 55,000 lbs and up: $100–$550 per vehicle, filed with the IRS. Your deadline is the last day of the month following the month your truck was first used on public highways — not August. (The August 31 date you see everywhere is for trucks already in service on July 1.) Keep the stamped Schedule 1 — you'll need it to register or renew plates.",
      },
      {
        name: "Mileage & fuel records running from Day 1",
        detail:
          "IFTA is built on per-state miles and every fuel receipt. Start clean records now — ELD sync or a trip sheet — because your first quarterly return is assembled from this data, and reconstructing it later is where new carriers lose tax credits.",
      },
      {
        name: "MCS-150 — know your date",
        detail:
          "Your FMCSA registration must be updated every two years on a schedule set by your DOT number. Write your first update date on the calendar now. Separately: every new entrant gets a safety audit within its first 12 months. It's passable with clean, organized records — the DQ files, drug program records, and maintenance files you're building right now are exactly what the auditor asks for.",
      },
    ],
  },
  {
    title: "Month 2 (Days 31–60)",
    items: [
      {
        name: "Prior-employer checks closed out",
        detail:
          "Confirm every safety-performance-history response is received and filed in the DQ files (the 30-day window from hiring has now closed).",
      },
      {
        name: "Annual vehicle inspections scheduled",
        detail:
          "Every truck needs a documented annual inspection (49 CFR 396.17), and your maintenance records are part of the new-entrant audit. Put inspection dates on the calendar before they're due.",
      },
      {
        name: "Insurance & authority status check",
        detail:
          "Pull your own record on FMCSA's SAFER system. Confirm your authority shows active, insurance is on file, and your address and fleet data are correct. Errors here are what get carriers flagged at roadside.",
      },
    ],
  },
  {
    title: "Month 3 (Days 61–90)",
    items: [
      {
        name: "First IFTA quarter closes",
        detail:
          "Quarters end Mar 31 / Jun 30 / Sep 30 / Dec 31. Your return is due the last day of the following month (Jan 31 / Apr 30 / Jul 31 / Oct 31). Assemble miles and fuel by state as soon as the quarter closes — don't start the week it's due.",
      },
      {
        name: "Next year's renewals on the calendar",
        detail:
          "UCR for the following year opens Oct 1 and is due Dec 31. Your IFTA license renews annually, typically by Dec 31. IRP renews on your base state's stagger month. These are next quarter's problem only if they're on a calendar — otherwise they're next year's fines.",
      },
    ],
  },
];

const CLOSING =
  "Doing this by hand means ten logins, ten passwords, and a shoebox. PermitIQ turns your DOT number into one deadline calendar — every item on this page, dated for your grant, with alerts before anything expires. On Managed and Full Service, we file for you. Deadline tracking is free for your whole fleet. No credit card. permitiqfleet.com";

const DISCLAIMER =
  "This checklist is general information for new motor carriers, not legal advice. Requirements vary by state and operation type; verify your base-state rules when you file.";

export function generateChecklistPDF(): Buffer {
  const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "letter" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const paragraph = (
    text: string,
    size: number,
    style: "normal" | "bold" | "italic",
    gapAfter: number,
    indent = 0,
  ) => {
    doc.setFontSize(size);
    doc.setFont("helvetica", style);
    const lines = doc.splitTextToSize(text, contentWidth - indent);
    ensureSpace(lines.length * (size + 3) + gapAfter);
    doc.text(lines, margin + indent, y);
    y += lines.length * (size + 3) + gapAfter;
  };

  // Header
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  const titleLines = doc.splitTextToSize(
    "The New Carrier's First 90 Days",
    contentWidth,
  );
  doc.text(titleLines, margin, y);
  y += titleLines.length * 26 + 4;

  paragraph(
    "Every compliance deadline between your grant letter and your first full quarter — in order.",
    12,
    "italic",
    6,
  );
  paragraph(
    "From PermitIQ Fleet — built by an owner-operator. Free deadline tracking at permitiqfleet.com.",
    9,
    "normal",
    10,
  );
  paragraph(
    "Your authority grant starts a clock. Ten separate federal and state obligations land in your first 90 days, in ten different systems, and none of them send you a reminder. This is the order to do them in, and when each one is actually due.",
    10,
    "normal",
    14,
  );

  for (const section of SECTIONS) {
    ensureSpace(30);
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text(section.title, margin, y);
    y += 8;
    doc.setDrawColor(124, 58, 237);
    doc.setLineWidth(1.5);
    doc.line(margin, y, margin + contentWidth, y);
    y += 16;

    for (const item of section.items) {
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      const detailLines = doc.splitTextToSize(item.detail, contentWidth - 18);
      ensureSpace(14 + detailLines.length * 13 + 10);

      // Checkbox + bold item name
      doc.setDrawColor(100, 116, 139);
      doc.setLineWidth(0.75);
      doc.rect(margin, y - 8, 9, 9);
      doc.setFontSize(10.5);
      doc.setFont("helvetica", "bold");
      doc.text(item.name, margin + 18, y);
      y += 14;

      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text(detailLines, margin + 18, y);
      y += detailLines.length * 13 + 10;
    }
    y += 6;
  }

  paragraph(CLOSING, 10, "normal", 16);

  doc.setFontSize(8);
  doc.setFont("helvetica", "italic");
  doc.setTextColor(100, 116, 139);
  const disclaimerLines = doc.splitTextToSize(DISCLAIMER, contentWidth);
  ensureSpace(disclaimerLines.length * 11);
  doc.text(disclaimerLines, margin, y);

  return Buffer.from(doc.output("arraybuffer"));
}
