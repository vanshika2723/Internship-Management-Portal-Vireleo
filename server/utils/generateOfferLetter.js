
const PDFDocument = require("pdfkit");

const generateOfferLetter = async (offerLetter) => {
  const doc = new PDFDocument({
    size: "A4",
    margin: 0,
    bufferPages: false,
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
  };

  const PAGE_WIDTH = 595.28;
  const PAGE_HEIGHT = 841.89;
  const LEFT = 55;
  const RIGHT = 540;
  const CONTENT_WIDTH = RIGHT - LEFT;

  const safeText = (value, fallback = "Not specified") => {
    if (
      value === undefined ||
      value === null ||
      String(value).trim() === ""
    ) {
      return fallback;
    }

    return String(value).trim();
  };

  const formatDate = (value) => {
    if (!value) return "Not specified";

    const parsed = new Date(value);

    if (Number.isNaN(parsed.getTime())) {
      return "Not specified";
    }

    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  };

  const internName = safeText(offerLetter.internName, "Intern");
  const department = safeText(offerLetter.department);
  const referenceNo = safeText(offerLetter.referenceNo);
  const signatory = safeText(offerLetter.authorizedSignatory);

  const issueDate = formatDate(
    offerLetter.issuedAt ||
    offerLetter.createdAt ||
    new Date()
  );

  try {
    // ---------- BACKGROUND ----------

    doc.rect(0, 0, PAGE_WIDTH, PAGE_HEIGHT).fill(COLORS.white);

    doc
      .rect(0, 0, PAGE_WIDTH, 9)
      .fill(COLORS.orange);

    // ---------- OUTER BORDER ----------

    doc
      .lineWidth(1)
      .strokeColor(COLORS.lightGrey)
      .rect(25, 22, PAGE_WIDTH - 50, PAGE_HEIGHT - 44)
      .stroke();

    // ---------- HEADER ----------

    doc
      .fillColor(COLORS.black)
      .font("Helvetica-Bold")
      .fontSize(25)
      .text("VIRELEO", LEFT, 38, {
        lineBreak: false,
      });

    doc
      .fillColor(COLORS.grey)
      .font("Helvetica")
      .fontSize(7)
      .text("INTERNSHIP MANAGEMENT PORTAL", LEFT + 2, 68, {
        characterSpacing: 1.5,
        lineBreak: false,
      });

    doc
      .roundedRect(390, 42, 150, 25, 7)
      .fill(COLORS.orangeLight);

    doc
      .fillColor(COLORS.orange)
      .font("Helvetica-Bold")
      .fontSize(8)
      .text("OFFICIAL DOCUMENT", 390, 51, {
        width: 150,
        align: "center",
        lineBreak: false,
      });

    doc
      .moveTo(LEFT, 91)
      .lineTo(RIGHT, 91)
      .lineWidth(1)
      .strokeColor(COLORS.lightGrey)
      .stroke();

    // ---------- DOCUMENT TITLE ----------

    doc
      .fillColor(COLORS.grey)
      .font("Helvetica-Bold")
      .fontSize(7)
      .text("CAREER OPPORTUNITY", LEFT, 108, {
        characterSpacing: 1.8,
        lineBreak: false,
      });

    doc
      .fillColor(COLORS.black)
      .font("Helvetica-Bold")
      .fontSize(21)
      .text("INTERNSHIP OFFER LETTER", LEFT, 125, {
        width: CONTENT_WIDTH,
        lineBreak: false,
      });

    doc
      .fillColor(COLORS.grey)
      .font("Helvetica")
      .fontSize(8.5)
      .text(
        "An official confirmation of your internship opportunity at VIRELEO.",
        LEFT,
        155,
        {
          lineBreak: false,
        }
      );

    // ---------- REFERENCE BOX ----------

    const referenceY = 178;

    doc
      .roundedRect(LEFT, referenceY, CONTENT_WIDTH, 49, 7)
      .fill(COLORS.background);

    doc
      .fillColor(COLORS.grey)
      .font("Helvetica-Bold")
      .fontSize(7)
      .text("REFERENCE NUMBER", LEFT + 14, referenceY + 10, {
        lineBreak: false,
      });

    doc
      .fillColor(COLORS.black)
      .font("Helvetica-Bold")
      .fontSize(9)
      .text(referenceNo, LEFT + 14, referenceY + 25, {
        width: 250,
        ellipsis: true,
        lineBreak: false,
      });

    doc
      .fillColor(COLORS.grey)
      .font("Helvetica-Bold")
      .fontSize(7)
      .text("DATE OF ISSUE", 390, referenceY + 10, {
        lineBreak: false,
      });

    doc
      .fillColor(COLORS.black)
      .font("Helvetica-Bold")
      .fontSize(9)
      .text(issueDate, 390, referenceY + 25, {
        width: 135,
        lineBreak: false,
      });

    // ---------- CANDIDATE DETAILS ----------

    doc
      .fillColor(COLORS.grey)
      .font("Helvetica")
      .fontSize(8)
      .text("OFFER ADDRESSED TO", LEFT, 244, {
        lineBreak: false,
      });

    doc
      .fillColor(COLORS.black)
      .font("Helvetica-Bold")
      .fontSize(17)
      .text(internName, LEFT, 258, {
        width: CONTENT_WIDTH,
        ellipsis: true,
        lineBreak: false,
      });

    doc
      .fillColor(COLORS.grey)
      .font("Helvetica")
      .fontSize(8.5)
      .text(`Department: ${department}`, LEFT, 282, {
        width: CONTENT_WIDTH,
        ellipsis: true,
        lineBreak: false,
      });

    // ---------- OPENING LETTER ----------

    doc
      .fillColor(COLORS.dark)
      .font("Helvetica")
      .fontSize(9)
      .text(`Dear ${internName},`, LEFT, 310, {
        width: CONTENT_WIDTH,
        lineBreak: false,
      });

    const opening =
      `We are pleased to formally offer you an internship opportunity at VIRELEO in the ${department} department. We appreciate your interest in joining our organization and look forward to your contribution, professional development, and learning journey with our team.`;

    doc
      .fillColor(COLORS.dark)
      .font("Helvetica")
      .fontSize(8.5)
      .text(opening, LEFT, 329, {
        width: CONTENT_WIDTH,
        height: 45,
        align: "justify",
        lineGap: 2,
        ellipsis: true,
      });

    // ---------- SECTION HEADING HELPER ----------

    const drawSectionHeading = (title, y) => {
      doc
        .roundedRect(LEFT, y, 4, 15, 2)
        .fill(COLORS.orange);

      doc
        .fillColor(COLORS.black)
        .font("Helvetica-Bold")
        .fontSize(9)
        .text(title.toUpperCase(), LEFT + 12, y + 3, {
          lineBreak: false,
        });
    };

    // ---------- INTERNSHIP DETAILS ----------

    drawSectionHeading("Internship Details", 390);

    const details = [
      ["Intern Name", internName],
      ["Department", department],
      ["Internship Type", safeText(offerLetter.internshipType)],
      ["Start Date", formatDate(offerLetter.startDate)],
      ["Expected End Date", formatDate(offerLetter.expectedEndDate)],
      ["Duration", safeText(offerLetter.internshipDuration)],
    ];

    const tableY = 414;
    const rowHeight = 25;
    const labelWidth = 155;

    details.forEach(([label, value], index) => {
      const y = tableY + index * rowHeight;

      if (index % 2 === 0) {
        doc
          .rect(LEFT, y, CONTENT_WIDTH, rowHeight)
          .fill(COLORS.background);
      }

      doc
        .fillColor(COLORS.grey)
        .font("Helvetica-Bold")
        .fontSize(8)
        .text(label, LEFT + 12, y + 8, {
          width: labelWidth - 12,
          lineBreak: false,
        });

      doc
        .fillColor(COLORS.black)
        .font("Helvetica")
        .fontSize(8)
        .text(safeText(value), LEFT + labelWidth, y + 8, {
          width: CONTENT_WIDTH - labelWidth - 15,
          ellipsis: true,
          lineBreak: false,
        });
    });

    // ---------- TERMS AND CONDITIONS ----------

    drawSectionHeading("Terms and Conditions", 575);

    const terms = safeText(
      offerLetter.terms,
      "The intern is expected to follow the organization's policies and professional guidelines."
    );

    doc
      .fillColor(COLORS.dark)
      .font("Helvetica")
      .fontSize(8.5)
      .text(terms, LEFT, 598, {
        width: CONTENT_WIDTH,
        height: 45,
        align: "justify",
        lineGap: 2,
        ellipsis: true,
      });

    // ---------- CLOSING ----------

    const closing =
      "We welcome you to VIRELEO and wish you a productive, rewarding, and successful internship experience. We look forward to working with you.";

    doc
      .fillColor(COLORS.dark)
      .font("Helvetica")
      .fontSize(8.5)
      .text(closing, LEFT, 652, {
        width: CONTENT_WIDTH,
        height: 35,
        align: "justify",
        lineGap: 2,
        ellipsis: true,
      });

    // ---------- SIGNATURE SECTION ----------

    doc
      .fillColor(COLORS.grey)
      .font("Helvetica")
      .fontSize(8.5)
      .text("Sincerely,", LEFT, 700, {
        lineBreak: false,
      });

    const signX = LEFT;
    const signY = 753;

    doc
      .fillColor(COLORS.orange)
      .font("Times-Italic")
      .fontSize(22)
      .text("Vireleo", signX, signY - 34, {
        width: 180,
        lineBreak: false,
      });

    doc
      .moveTo(signX, signY - 5)
      .lineTo(signX + 165, signY - 5)
      .lineWidth(0.8)
      .strokeColor(COLORS.grey)
      .stroke();

    doc
      .fillColor(COLORS.black)
      .font("Helvetica-Bold")
      .fontSize(9)
      .text(signatory, signX, signY + 2, {
        width: 220,
        ellipsis: true,
        lineBreak: false,
      });

    doc
      .fillColor(COLORS.grey)
      .font("Helvetica")
      .fontSize(7.5)
      .text("Authorized Signatory", signX, signY + 16, {
        lineBreak: false,
      });

    doc
      .fillColor(COLORS.orange)
      .font("Helvetica-Bold")
      .fontSize(7.5)
      .text("VIRELEO", signX, signY + 28, {
        lineBreak: false,
      });

    // ---------- FOOTER ----------

    const footerY = 800;

    doc
      .moveTo(LEFT, footerY)
      .lineTo(RIGHT, footerY)
      .lineWidth(1)
      .strokeColor(COLORS.lightGrey)
      .stroke();

    doc
      .fillColor(COLORS.orange)
      .font("Helvetica-Bold")
      .fontSize(7.5)
      .text("VIRELEO", LEFT, footerY + 10, {
        lineBreak: false,
      });

    doc
      .fillColor(COLORS.grey)
      .font("Helvetica")
      .fontSize(7)
      .text("Official Internship Offer Document", LEFT + 48, footerY + 11, {
        lineBreak: false,
      });

    doc
      .fillColor(COLORS.grey)
      .font("Helvetica")
      .fontSize(7)
      .text(`Reference: ${referenceNo}`, 350, footerY + 11, {
        width: 190,
        align: "right",
        ellipsis: true,
        lineBreak: false,
      });

    // ---------- FINALIZE ----------

    doc.end();

    return await pdfPromise;
  } catch (error) {
    console.error("Offer letter PDF generation error:", error);

    if (!doc.destroyed) {
      doc.destroy();
    }

    throw error;
  }
};

module.exports = generateOfferLetter;
