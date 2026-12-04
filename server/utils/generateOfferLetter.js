
const PDFDocument = require("pdfkit");

const generateOfferLetter = async (offerLetter) => {
  const doc = new PDFDocument({
    size: "A4",
    margins: {
      top: 65,
      bottom: 65,
      left: 55,
      right: 55,
    },
    bufferPages: true,
    autoFirstPage: true,
    info: {
      Title: "VIRELEO Internship Offer Letter",
      Author: "VIRELEO",
      Subject: `Offer Letter - ${offerLetter.referenceNo}`,
      Creator: "VIRELEO Internship Management Portal",
    },
  });

  const buffers = [];

  doc.on("data", (chunk) => buffers.push(chunk));

  const pdfPromise = new Promise((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(buffers)));
    doc.on("error", reject);
  });

  const COLORS = {
    black: "#171717",
    dark: "#252525",
    orange: "#F97316",
    orangeLight: "#FFF4EA",
    grey: "#64748B",
    lightGrey: "#E2E8F0",
    background: "#F8FAFC",
    white: "#FFFFFF",
    green: "#15803D",
  };

  const PAGE_WIDTH = 595.28;
  const PAGE_HEIGHT = 841.89;
  const LEFT = 55;
  const RIGHT = 540;
  const CONTENT_WIDTH = RIGHT - LEFT;

  const formatDate = (date) => {
    if (!date) return "Not specified";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "Not specified";

    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const safeText = (value, fallback = "Not specified") => {
    if (value === undefined || value === null || String(value).trim() === "") {
      return fallback;
    }

    return String(value).trim();
  };

  const internName = safeText(offerLetter.internName, "Intern");
  const department = safeText(offerLetter.department);
  const referenceNo = safeText(offerLetter.referenceNo);
  const signatory = safeText(offerLetter.authorizedSignatory);

  const issueDate = formatDate(
    offerLetter.issuedAt || offerLetter.createdAt || new Date()
  );

  // ---------- HEADER ----------
  const drawHeader = () => {
    doc.save();

    // Top orange accent
    doc.rect(0, 0, PAGE_WIDTH, 9).fill(COLORS.orange);

    // Brand
    doc
      .fillColor(COLORS.black)
      .font("Helvetica-Bold")
      .fontSize(27)
      .text("VIRELEO", LEFT, 36, {
        lineBreak: false,
      });

    doc
      .fillColor(COLORS.grey)
      .font("Helvetica")
      .fontSize(7.5)
      .text("INTERNSHIP MANAGEMENT PORTAL", LEFT + 2, 69, {
        characterSpacing: 1.8,
      });

    // Official label
    doc
      .roundedRect(390, 43, 150, 27, 7)
      .fill(COLORS.orangeLight);

    doc
      .fillColor(COLORS.orange)
      .font("Helvetica-Bold")
      .fontSize(8)
      .text("OFFICIAL DOCUMENT", 390, 52, {
        width: 150,
        align: "center",
      });

    // Header separator
    doc
      .moveTo(LEFT, 96)
      .lineTo(RIGHT, 96)
      .lineWidth(1.2)
      .strokeColor(COLORS.lightGrey)
      .stroke();

    doc.restore();
  };

  // ---------- FOOTER ----------
  const drawFooter = (pageNumber, totalPages) => {
    const footerY = 785;

    doc.save();

    doc
      .moveTo(LEFT, footerY)
      .lineTo(RIGHT, footerY)
      .lineWidth(1)
      .strokeColor(COLORS.lightGrey)
      .stroke();

    doc
      .fillColor(COLORS.orange)
      .font("Helvetica-Bold")
      .fontSize(8)
      .text("VIRELEO", LEFT, footerY + 13);

    doc
      .fillColor(COLORS.grey)
      .font("Helvetica")
      .fontSize(7)
      .text("Official Internship Offer Document", LEFT + 53, footerY + 14);

    doc
      .fillColor(COLORS.grey)
      .font("Helvetica")
      .fontSize(7)
      .text(
        `Reference: ${referenceNo}  |  Page ${pageNumber} of ${totalPages}`,
        300,
        footerY + 14,
        {
          width: 240,
          align: "right",
        }
      );

    doc.restore();
  };

  // ---------- SECTION HEADING ----------
  const sectionHeading = (title) => {
    doc.moveDown(0.5);

    const y = doc.y;

    doc
      .roundedRect(LEFT, y, 4, 17, 2)
      .fill(COLORS.orange);

    doc
      .fillColor(COLORS.black)
      .font("Helvetica-Bold")
      .fontSize(11)
      .text(title.toUpperCase(), LEFT + 13, y + 2);

    doc.moveDown(1.5);
  };

  // ---------- DOCUMENT TITLE ----------
  drawHeader();

  doc.y = 118;

  doc
    .fillColor(COLORS.grey)
    .font("Helvetica-Bold")
    .fontSize(8)
    .text("CAREER OPPORTUNITY", LEFT, doc.y, {
      characterSpacing: 2,
    });

  doc.moveDown(0.5);

  doc
    .fillColor(COLORS.black)
    .font("Helvetica-Bold")
    .fontSize(23)
    .text("INTERNSHIP OFFER LETTER", LEFT, doc.y, {
      width: CONTENT_WIDTH,
    });

  doc.moveDown(0.5);

  doc
    .fillColor(COLORS.grey)
    .font("Helvetica")
    .fontSize(9)
    .text(
      "An official confirmation of your internship opportunity at VIRELEO.",
      LEFT,
      doc.y
    );

  doc.moveDown(1.5);

  // ---------- REFERENCE BOX ----------
  const referenceY = doc.y;

  doc
    .roundedRect(LEFT, referenceY, CONTENT_WIDTH, 54, 9)
    .fill(COLORS.background);

  doc
    .fillColor(COLORS.grey)
    .font("Helvetica-Bold")
    .fontSize(7)
    .text("REFERENCE NUMBER", LEFT + 15, referenceY + 12);

  doc
    .fillColor(COLORS.black)
    .font("Helvetica-Bold")
    .fontSize(9)
    .text(referenceNo, LEFT + 15, referenceY + 27, {
      width: 250,
    });

  doc
    .fillColor(COLORS.grey)
    .font("Helvetica-Bold")
    .fontSize(7)
    .text("DATE OF ISSUE", 390, referenceY + 12);

  doc
    .fillColor(COLORS.black)
    .font("Helvetica-Bold")
    .fontSize(9)
    .text(issueDate, 390, referenceY + 27, {
      width: 135,
    });

  doc.y = referenceY + 72;

  // ---------- CANDIDATE DETAILS ----------
  doc
    .fillColor(COLORS.grey)
    .font("Helvetica")
    .fontSize(9)
    .text("OFFER ADDRESSED TO", LEFT, doc.y);

  doc.moveDown(0.5);

  doc
    .fillColor(COLORS.black)
    .font("Helvetica-Bold")
    .fontSize(19)
    .text(internName, LEFT, doc.y, {
      width: CONTENT_WIDTH,
    });

  doc.moveDown(0.4);

  doc
    .fillColor(COLORS.grey)
    .font("Helvetica")
    .fontSize(9)
    .text(`Department: ${department}`, LEFT, doc.y);

  doc.moveDown(1.3);

  // ---------- OPENING LETTER ----------
  doc
    .fillColor(COLORS.dark)
    .font("Helvetica")
    .fontSize(10)
    .text(`Dear ${internName},`, LEFT, doc.y);

  doc.moveDown(0.8);

  const opening =
    `We are pleased to formally offer you an internship opportunity at VIRELEO in the ${department} department. We appreciate your interest in joining our organization and look forward to your contribution, professional development, and learning journey with our team.`;

  doc
    .fillColor(COLORS.dark)
    .font("Helvetica")
    .fontSize(9.5)
    .text(opening, LEFT, doc.y, {
      width: CONTENT_WIDTH,
      align: "justify",
      lineGap: 4,
    });

  doc.moveDown(1.2);

  // ---------- INTERNSHIP DETAILS ----------
  sectionHeading("Internship Details");

  const details = [
    ["Intern Name", internName],
    ["Department", department],
    ["Internship Type", safeText(offerLetter.internshipType)],
    ["Start Date", formatDate(offerLetter.startDate)],
    ["Expected End Date", formatDate(offerLetter.expectedEndDate)],
    ["Duration", safeText(offerLetter.internshipDuration)],
  ];

  const rowHeight = 31;
  const tableY = doc.y;
  const labelWidth = 155;

  details.forEach(([label, value], index) => {
    const y = tableY + index * rowHeight;

    if (index % 2 === 0) {
      doc
        .roundedRect(LEFT, y, CONTENT_WIDTH, rowHeight, 4)
        .fill("#F8FAFC");
    }

    doc
      .fillColor(COLORS.grey)
      .font("Helvetica-Bold")
      .fontSize(8.5)
      .text(label, LEFT + 12, y + 10, {
        width: labelWidth - 12,
      });

    doc
      .fillColor(COLORS.black)
      .font("Helvetica")
      .fontSize(8.5)
      .text(safeText(value), LEFT + labelWidth, y + 10, {
        width: CONTENT_WIDTH - labelWidth - 15,
      });
  });

  doc.y = tableY + details.length * rowHeight + 13;

  // ---------- TERMS AND CONDITIONS ----------
  sectionHeading("Terms and Conditions");

  const terms = safeText(
    offerLetter.terms,
    "The intern is expected to follow the organization's policies and professional guidelines."
  );

  doc
    .fillColor(COLORS.dark)
    .font("Helvetica")
    .fontSize(9)
    .text(terms, LEFT, doc.y, {
      width: CONTENT_WIDTH,
      align: "justify",
      lineGap: 4,
    });

  doc.moveDown(1.2);

  // ---------- CLOSING ----------
  const closing =
    "We welcome you to VIRELEO and wish you a productive, rewarding, and successful internship experience. We look forward to working with you.";

  doc
    .fillColor(COLORS.dark)
    .font("Helvetica")
    .fontSize(9.5)
    .text(closing, LEFT, doc.y, {
      width: CONTENT_WIDTH,
      align: "justify",
      lineGap: 4,
    });

  doc.moveDown(1.5);

  doc
    .fillColor(COLORS.grey)
    .font("Helvetica")
    .fontSize(9)
    .text("Sincerely,", LEFT, doc.y);

  doc.moveDown(1.5);

  // Signature area
  const signatureY = doc.y;

  doc
    .moveTo(LEFT, signatureY + 22)
    .lineTo(LEFT + 170, signatureY + 22)
    .lineWidth(0.8)
    .strokeColor("#CBD5E1")
    .stroke();

  doc
    .fillColor(COLORS.black)
    .font("Helvetica-Bold")
    .fontSize(10)
    .text(signatory, LEFT, signatureY + 30, {
      width: 220,
    });

  doc
    .fillColor(COLORS.grey)
    .font("Helvetica")
    .fontSize(8)
    .text("Authorized Signatory", LEFT, doc.y + 3);

  doc
    .fillColor(COLORS.orange)
    .font("Helvetica-Bold")
    .fontSize(8)
    .text("VIRELEO", LEFT, doc.y + 6);

  // ---------- PAGE FOOTERS ----------
  const range = doc.bufferedPageRange();

  for (let i = 0; i < range.count; i++) {
    doc.switchToPage(i);
    drawFooter(i + 1, range.count);
  }

  doc.end();

  return pdfPromise;
};

module.exports = generateOfferLetter;
