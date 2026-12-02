const PDFDocument = require("pdfkit");
const QRCode = require("qrcode");

const generateCertificate = async (certificate) => {
  const doc = new PDFDocument({
    size: "A4",
    layout: "landscape",
    margin: 40,
  });

  const buffers = [];

  doc.on("data", (chunk) => buffers.push(chunk));

  const pdfPromise = new Promise((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(buffers)));
    doc.on("error", reject);
  });

  const verificationUrl = `${
    process.env.FRONTEND_URL || "http://localhost:5173"
  }/verify-certificate/${certificate.certificateId}`;

  const qrBuffer = await QRCode.toBuffer(verificationUrl, {
    width: 130,
    margin: 1,
  });

  // Background
  doc.rect(0, 0, doc.page.width, doc.page.height).fill("#f8fafc");

  // Outer border
  doc
    .lineWidth(5)
    .strokeColor("#1e3a8a")
    .rect(20, 20, doc.page.width - 40, doc.page.height - 40)
    .stroke();

  // Inner border
  doc
    .lineWidth(1)
    .strokeColor("#c9a227")
    .rect(29, 29, doc.page.width - 58, doc.page.height - 58)
    .stroke();

  // Company name
  doc
    .fillColor("#1e3a8a")
    .font("Helvetica-Bold")
    .fontSize(30)
    .text("VIRELEO", 0, 65, {
      align: "center",
    });

  doc
    .fillColor("#64748b")
    .font("Helvetica")
    .fontSize(12)
    .text("INTERNSHIP MANAGEMENT PORTAL", 0, 103, {
      align: "center",
      characterSpacing: 2,
    });

  // Title
  doc
    .fillColor("#b08d23")
    .font("Helvetica-Bold")
    .fontSize(27)
    .text("CERTIFICATE OF COMPLETION", 0, 145, {
      align: "center",
    });

  doc
    .fillColor("#475569")
    .font("Helvetica")
    .fontSize(15)
    .text("This certificate is proudly presented to", 0, 195, {
      align: "center",
    });

  // Intern name
  doc
    .fillColor("#0f172a")
    .font("Helvetica-Bold")
    .fontSize(34)
    .text(certificate.internName, 70, 225, {
      align: "center",
      width: doc.page.width - 140,
    });

  // Divider
  doc
    .moveTo(170, 270)
    .lineTo(doc.page.width - 170, 270)
    .lineWidth(1.5)
    .strokeColor("#c9a227")
    .stroke();

  // Certificate body
  doc
    .fillColor("#334155")
    .font("Helvetica")
    .fontSize(16)
    .text(
      `for successfully completing the internship in ${
        certificate.department || "the assigned department"
      } at VIRELEO.`,
      100,
      290,
      {
        align: "center",
        width: doc.page.width - 200,
      }
    );

  // Internship dates
  const startDate = new Date(certificate.startDate).toLocaleDateString("en-IN");
  const endDate = new Date(certificate.endDate).toLocaleDateString("en-IN");

  doc
    .fontSize(13)
    .fillColor("#475569")
    .text(`Internship Period: ${startDate} - ${endDate}`, 0, 330, {
      align: "center",
    });

  // Skills summary
  if (certificate.skillsSummary) {
    doc
      .fontSize(12)
      .fillColor("#475569")
      .text(certificate.skillsSummary, 100, 360, {
        align: "center",
        width: doc.page.width - 200,
      });
  }

  // Certificate ID
  doc
    .fontSize(10)
    .fillColor("#64748b")
    .text(`Certificate ID: ${certificate.certificateId}`, 45, 425);

  // Issue date
  doc.text(
    `Issue Date: ${new Date(certificate.issueDate).toLocaleDateString("en-IN")}`,
    45,
    442
  );

  // QR code
  doc.image(qrBuffer, doc.page.width - 155, 390, {
    width: 95,
    height: 95,
  });

  doc
    .fontSize(8)
    .fillColor("#64748b")
    .text("Scan to verify", doc.page.width - 160, 487, {
      width: 110,
      align: "center",
    });

  // Signature
  doc
    .moveTo(650, 450)
    .lineTo(790, 450)
    .lineWidth(1)
    .strokeColor("#64748b")
    .stroke();

  doc
    .font("Helvetica-Bold")
    .fontSize(11)
    .fillColor("#1e293b")
    .text("Authorized Signatory", 650, 457, {
      width: 140,
      align: "center",
    });

  doc
    .font("Helvetica")
    .fontSize(9)
    .fillColor("#64748b")
    .text("VIRELEO", 650, 474, {
      width: 140,
      align: "center",
    });

  doc.end();

  return pdfPromise;
};

module.exports = generateCertificate;