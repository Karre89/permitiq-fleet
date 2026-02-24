/**
 * IFTA PDF Report Generator
 *
 * Generates a PDF that mirrors the IFTA-101 schedule format.
 * Used by back-office team or carriers to submit to their base state.
 */

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { IftaReturn } from "./ifta";

interface CompanyInfo {
  name: string;
  usdot?: string;
  iftaLicense?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
}

/**
 * Generate an IFTA return PDF report.
 */
export function generateIftaPDF(
  iftaReturn: IftaReturn,
  company: CompanyInfo,
): jsPDF {
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "letter" });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("IFTA Quarterly Fuel Tax Return", pageWidth / 2, 40, { align: "center" });

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Schedule of Tax Computation — Q${iftaReturn.quarter} ${iftaReturn.year}`, pageWidth / 2, 56, {
    align: "center",
  });

  // Company info block
  const infoY = 76;
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text("Carrier:", 40, infoY);
  doc.text("USDOT:", 40, infoY + 14);
  doc.text("IFTA License:", 40, infoY + 28);

  doc.setFont("helvetica", "normal");
  doc.text(company.name || "—", 100, infoY);
  doc.text(company.usdot || "—", 100, infoY + 14);
  doc.text(company.iftaLicense || "—", 120, infoY + 28);

  // Fleet summary
  doc.setFont("helvetica", "bold");
  doc.text("Total Miles:", 400, infoY);
  doc.text("Total Gallons:", 400, infoY + 14);
  doc.text("Fleet MPG:", 400, infoY + 28);

  doc.setFont("helvetica", "normal");
  doc.text(iftaReturn.totalMiles.toLocaleString("en-US", { maximumFractionDigits: 2 }), 500, infoY);
  doc.text(iftaReturn.totalGallons.toLocaleString("en-US", { maximumFractionDigits: 3 }), 500, infoY + 14);
  doc.text(iftaReturn.fleetMPG.toFixed(2), 500, infoY + 28);

  // Jurisdiction table
  const tableData = iftaReturn.jurisdictions.map((j) => [
    j.jurisdiction,
    j.jurisdictionName,
    j.taxableMiles.toLocaleString("en-US", { maximumFractionDigits: 2 }),
    j.taxableGallons.toLocaleString("en-US", { maximumFractionDigits: 3 }),
    j.purchasedGallons.toLocaleString("en-US", { maximumFractionDigits: 3 }),
    j.netTaxableGallons.toLocaleString("en-US", { maximumFractionDigits: 3 }),
    `$${j.taxRate.toFixed(4)}`,
    formatCurrency(j.taxDue),
  ]);

  autoTable(doc, {
    startY: infoY + 48,
    head: [
      [
        "Code",
        "Jurisdiction",
        "Taxable Miles",
        "Taxable Gal.",
        "Purchased Gal.",
        "Net Gal.",
        "Tax Rate",
        "Tax Due",
      ],
    ],
    body: tableData,
    theme: "grid",
    headStyles: {
      fillColor: [30, 58, 138],
      textColor: 255,
      fontSize: 8,
      fontStyle: "bold",
      halign: "center",
    },
    bodyStyles: {
      fontSize: 7.5,
      halign: "right",
    },
    columnStyles: {
      0: { halign: "center", cellWidth: 40 },
      1: { halign: "left", cellWidth: 110 },
      7: {
        fontStyle: "bold",
      },
    },
    didParseCell(data) {
      // Color code tax due: green for refunds, red for owed
      if (data.section === "body" && data.column.index === 7) {
        const raw = iftaReturn.jurisdictions[data.row.index];
        if (raw && raw.taxDue < 0) {
          data.cell.styles.textColor = [22, 163, 74]; // green
        } else if (raw && raw.taxDue > 0) {
          data.cell.styles.textColor = [220, 38, 38]; // red
        }
      }
    },
    margin: { left: 40, right: 40 },
  });

  // Footer — net balance
  const finalY = ((doc as unknown as Record<string, { finalY?: number }>).lastAutoTable)?.finalY ?? 400;
  const footerY = finalY + 24;

  doc.setDrawColor(30, 58, 138);
  doc.setLineWidth(1);
  doc.line(40, footerY - 4, pageWidth - 40, footerY - 4);

  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");

  doc.text("Total Tax Due:", 400, footerY + 12);
  doc.text("Total Refund:", 400, footerY + 26);
  doc.text("Net Balance:", 400, footerY + 44);

  doc.setFont("helvetica", "normal");
  doc.setTextColor(220, 38, 38);
  doc.text(formatCurrency(iftaReturn.totalTaxDue), 520, footerY + 12);
  doc.setTextColor(22, 163, 74);
  doc.text(`(${formatCurrency(iftaReturn.totalRefund)})`, 520, footerY + 26);

  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  const balanceColor = iftaReturn.netBalance >= 0 ? [220, 38, 38] : [22, 163, 74];
  doc.setTextColor(balanceColor[0], balanceColor[1], balanceColor[2]);
  doc.text(formatCurrency(iftaReturn.netBalance), 520, footerY + 44);

  // Signature line
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  const sigY = footerY + 80;
  doc.line(40, sigY, 240, sigY);
  doc.text("Authorized Signature", 40, sigY + 12);
  doc.line(300, sigY, 460, sigY);
  doc.text("Date", 300, sigY + 12);

  // Generated timestamp
  doc.setFontSize(7);
  doc.setTextColor(128, 128, 128);
  doc.text(
    `Generated by PermitIQ Fleet on ${new Date().toLocaleDateString("en-US")}`,
    pageWidth / 2,
    doc.internal.pageSize.getHeight() - 20,
    { align: "center" },
  );

  return doc;
}

function formatCurrency(amount: number): string {
  const abs = Math.abs(amount);
  const formatted = `$${abs.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  return amount < 0 ? `(${formatted})` : formatted;
}
