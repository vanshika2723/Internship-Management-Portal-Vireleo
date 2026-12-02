
const PDFDocument = require("pdfkit");

const generateOfferLetter = async (offerLetter) => {
  const doc = new PDFDocument({
    size: "A4",
    margin: 55,
  });

  const buffers = [];

  doc.on("data", (chunk) => buffers.push(chunk));

  const pdfPromise = new Promise((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(buffers)));
    doc.on("error", reject);
  });

  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  // Header
  doc
    .fillColor("#1e3a8a")
    .font("Helvetica-Bold")
    .fontSize(28)
    .text("VIRELEO", { align: "center" });

  doc
    .fillColor("#64748b")
    .font("Helvetica")
    .fontSize(9)
    .text("INTERNSHIP MANAGEMENT PORTAL", {
      align: "center",
      characterSpacing: 2,
    });

  // Decorative line
  doc
    .moveTo(55, 125)
    .lineTo(540, 125)
    .lineWidth(2)
    .strokeColor("#c9a227")
    .stroke();

  // Document title
  doc
    .moveDown(2)
    .fillColor("#1e3a8a")
    .font("Helvetica-Bold")
    .fontSize(22)
    .text("INTERNSHIP OFFER LETTER", {
      align: "center",
    });

  // Reference and issue date
  doc.moveDown(2);

  doc
    .fillColor("#475569")
    .font("Helvetica")
    .fontSize(10)
    .text(`Reference No: ${offerLetter.referenceNo}`, {
      align: "left",
    });

  doc.text(`Issue Date: ${formatDate(offerLetter.issuedAt)}`);

  // Recipient
  doc.moveDown(2);

  doc
    .fillColor("#0f172a")
    .font("Helvetica-Bold")
    .fontSize(12)
    .text(`To, ${offerLetter.internName}`);

  doc
    .font("Helvetica")
    .fontSize(11)
    .fillColor("#334155")
    .text(`Department: ${offerLetter.department}`);

  // Letter body
  doc.moveDown(1.5);

  doc.text("Dear " + offerLetter.internName + ",", {
    lineGap: 5,
  });

  doc.moveDown(1);

  doc.text(
    `We are pleased to offer you an internship opportunity at VIRELEO in the ${offerLetter.department} department. We look forward to your contribution and learning journey with our organization.`,
    {
      align: "justify",
      lineGap: 6,
    }
  );

  // Internship details
  doc.moveDown(1.5);

  doc
    .font("Helvetica-Bold")
    .fontSize(12)
    .fillColor("#1e3a8a")
    .text("INTERNSHIP DETAILS");

  doc.moveDown(0.7);

  const details = [
    ["Intern Name", offerLetter.internName],
    ["Department", offerLetter.department],
    ["Internship Type", offerLetter.internshipType],
    ["Start Date", formatDate(offerLetter.startDate)],
    [
      "Expected End Date",
      formatDate(offerLetter.expectedEndDate),
    ],
    ["Duration", offerLetter.internshipDuration],
  ];

  details.forEach(([label, value]) => {
    doc
      .font("Helvetica-Bold")
      .fontSize(10)
      .fillColor("#334155")
      .text(`${label}: `, {
        continued: true,
      });

    doc
      .font("Helvetica")
      .text(value || "Not specified");
  });

  // Terms and conditions
  doc.moveDown(1.5);

  doc
    .font("Helvetica-Bold")
    .fontSize(12)
    .fillColor("#1e3a8a")
    .text("TERMS AND CONDITIONS");

  doc.moveDown(0.7);

  doc
    .font("Helvetica")
    .fontSize(10)
    .fillColor("#334155")
    .text(offerLetter.terms, {
      align: "justify",
      lineGap: 5,
    });

  // Closing
  doc.moveDown(2);

  doc
    .font("Helvetica")
    .fontSize(10)
    .fillColor("#334155")
    .text(
      "We welcome you to VIRELEO and wish you success throughout your internship."
    );

  doc.moveDown(2);

  doc.text("Sincerely,");

  doc.moveDown(2);

  doc
    .font("Helvetica-Bold")
    .fontSize(11)
    .fillColor("#1e3a8a")
    .text(offerLetter.authorizedSignatory);

  doc
    .font("Helvetica")
    .fontSize(9)
    .fillColor("#64748b")
    .text("Authorized Signatory");

  doc.text("VIRELEO");

  // Footer
  doc
    .moveTo(55, 755)
    .lineTo(540, 755)
    .lineWidth(1)
    .strokeColor("#c9a227")
    .stroke();

  doc
    .fontSize(8)
    .fillColor("#64748b")
    .text(
      `Offer Letter Reference: ${offerLetter.referenceNo}`,
      55,
      765,
      { align: "center" }
    );

  doc.end();

  return pdfPromise;
};

module.exports = generateOfferLetter;
