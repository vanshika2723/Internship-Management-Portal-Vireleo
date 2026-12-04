
const PDFDocument = require("pdfkit");
const QRCode = require("qrcode");

const generateCertificate = async (certificate) => {
  const doc = new PDFDocument({
    size: "A4",
    layout: "landscape",
    margin: 40,
    bufferPages: true,
    info: {
      Title: "VIRELEO Certificate of Completion",
      Author: "VIRELEO",
      Subject: `Certificate - ${certificate.certificateId}`,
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
    dark: "#292929",
    orange: "#F97316",
    orangeLight: "#FFF0E5",
    grey: "#64748B",
    light: "#E2E8F0",
    background: "#FAFAF9",
    white: "#FFFFFF",
  };

  const width = doc.page.width;
  const height = doc.page.height;

  const safeText = (value, fallback = "Not specified") => {
    if (value === undefined || value === null || String(value).trim() === "") {
      return fallback;
    }

    return String(value).trim();
  };

  const formatDate = (value) => {
    if (!value) return "Not specified";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "Not specified";
    }

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  try {
    // ---------- VERIFICATION URL ----------
    const frontendUrl = (
      process.env.FRONTEND_URL || "http://localhost:5173"
      
    ).replace(/\/+$/, "");
    

    const verificationUrl =
      `${frontendUrl}/verify-certificate/${encodeURIComponent(
        certificate.certificateId
      )}`;

    // ---------- GENERATE QR CODE ----------
    const qrBuffer = await QRCode.toBuffer(verificationUrl, {
      type: "png",
      width: 500,
      margin: 2,
      errorCorrectionLevel: "H",
      color: {
        dark: "#171717",
        light: "#FFFFFF",
      },
    });

    // ---------- BACKGROUND ----------
    doc.rect(0, 0, width, height).fill(COLORS.background);

    doc.rect(0, 0, width, 10).fill(COLORS.orange);

    // Outer border
    doc
      .lineWidth(3)
      .strokeColor(COLORS.black)
      .rect(20, 20, width - 40, height - 40)
      .stroke();

    // Inner border
    doc
      .lineWidth(1)
      .strokeColor(COLORS.orange)
      .rect(29, 29, width - 58, height - 58)
      .stroke();

    // ---------- BRAND HEADER ----------
    doc
      .fillColor(COLORS.black)
      .font("Helvetica-Bold")
      .fontSize(27)
      .text("VIRELEO", 0, 48, {
        align: "center",
      });

    doc
      .fillColor(COLORS.grey)
      .font("Helvetica")
      .fontSize(8)
      .text("INTERNSHIP MANAGEMENT PORTAL", 0, 82, {
        align: "center",
        characterSpacing: 2,
      });

    doc
      .moveTo(205, 105)
      .lineTo(width - 205, 105)
      .lineWidth(1)
      .strokeColor(COLORS.light)
      .stroke();

    // ---------- CERTIFICATE LABEL ----------
    doc
      .roundedRect(width / 2 - 68, 120, 136, 22, 11)
      .fill(COLORS.orangeLight);

    doc
      .fillColor(COLORS.orange)
      .font("Helvetica-Bold")
      .fontSize(8)
      .text("OFFICIAL RECOGNITION", 0, 127, {
        align: "center",
      });

    // ---------- MAIN TITLE ----------
    doc
      .fillColor(COLORS.black)
      .font("Helvetica-Bold")
      .fontSize(25)
      .text("CERTIFICATE OF COMPLETION", 0, 158, {
        align: "center",
      });

    doc
      .fillColor(COLORS.grey)
      .font("Helvetica")
      .fontSize(11)
      .text("This certificate is proudly presented to", 0, 199, {
        align: "center",
      });

    // ---------- INTERN NAME ----------
    const internName = safeText(certificate.internName, "Intern");

    doc
      .fillColor(COLORS.orange)
      .font("Helvetica-Bold")
      .fontSize(31)
      .text(internName, 65, 224, {
        width: width - 130,
        align: "center",
        ellipsis: true,
      });

    doc
      .moveTo(190, 270)
      .lineTo(width - 190, 270)
      .lineWidth(1.4)
      .strokeColor(COLORS.orange)
      .stroke();

    // ---------- DEPARTMENT DESCRIPTION ----------
    const department = safeText(
      certificate.department,
      "the assigned department"
    );

    doc
      .fillColor(COLORS.dark)
      .font("Helvetica")
      .fontSize(12)
      .text(
        `For successfully completing the internship in the ${department} department at VIRELEO.`,
        85,
        288,
        {
          width: width - 170,
          align: "center",
          lineGap: 3,
        }
      );

    // ---------- INTERNSHIP DETAILS ----------
    const cardX = 95;
    const cardY = 335;
    const cardWidth = width - 190;
    const cardHeight = 66;

    doc
      .roundedRect(cardX, cardY, cardWidth, cardHeight, 8)
      .fill(COLORS.white);

    doc
      .roundedRect(cardX, cardY, 4, cardHeight, 2)
      .fill(COLORS.orange);

    const columns = [
      {
        label: "DEPARTMENT",
        value: department,
        x: cardX + 18,
        w: 125,
      },
      {
        label: "INTERNSHIP START",
        value: formatDate(certificate.startDate),
        x: cardX + 165,
        w: 135,
      },
      {
        label: "INTERNSHIP END",
        value: formatDate(certificate.endDate),
        x: cardX + 325,
        w: 135,
      },
    ];

    columns.forEach((item) => {
      doc
        .fillColor(COLORS.grey)
        .font("Helvetica-Bold")
        .fontSize(7)
        .text(item.label, item.x, cardY + 15, {
          width: item.w,
        });

      doc
        .fillColor(COLORS.black)
        .font("Helvetica-Bold")
        .fontSize(9)
        .text(item.value, item.x, cardY + 34, {
          width: item.w,
          ellipsis: true,
        });
    });

    // ---------- SKILLS SUMMARY ----------
    if (certificate.skillsSummary) {
      doc
        .fillColor(COLORS.grey)
        .font("Helvetica-Bold")
        .fontSize(8)
        .text("SKILLS & PROJECT CONTRIBUTIONS", 0, 420, {
          align: "center",
        });

      doc
        .fillColor(COLORS.dark)
        .font("Helvetica")
        .fontSize(9)
        .text(String(certificate.skillsSummary), 110, 435, {
          width: width - 220,
          align: "center",
          height: 25,
          ellipsis: true,
        });
    }

    // ---------- FOOTER DIVIDER ----------
    const footerY = 455;

    doc
      .moveTo(65, footerY)
      .lineTo(width - 65, footerY)
      .lineWidth(1)
      .strokeColor(COLORS.light)
      .stroke();

    // ---------- CERTIFICATE ID ----------
    doc
      .fillColor(COLORS.grey)
      .font("Helvetica-Bold")
      .fontSize(7)
      .text("CERTIFICATE ID", 65, footerY + 12);

    doc
      .fillColor(COLORS.black)
      .font("Helvetica-Bold")
      .fontSize(9)
      .text(safeText(certificate.certificateId), 65, footerY + 25, {
        width: 220,
      });

    // ---------- ISSUE DATE ----------
    doc
      .fillColor(COLORS.grey)
      .font("Helvetica-Bold")
      .fontSize(7)
      .text("DATE OF ISSUE", 65, footerY + 46);

    doc
      .fillColor(COLORS.black)
      .font("Helvetica")
      .fontSize(9)
      .text(formatDate(certificate.issueDate), 65, footerY + 58);

    // ---------- AUTHORIZED SIGNATORY ----------
    const signX = width / 2 - 90;
    const signY = footerY + 52;

    doc
      .moveTo(signX, signY)
      .lineTo(signX + 180, signY)
      .lineWidth(0.8)
      .strokeColor(COLORS.grey)
      .stroke();

    doc
      .fillColor(COLORS.black)
      .font("Helvetica-Bold")
      .fontSize(10)
      .text(
        safeText(certificate.authorizedSignatory, "Authorized Signatory"),
        signX - 5,
        signY + 7,
        {
          width: 190,
          align: "center",
          ellipsis: true,
        }
      );

    doc
      .fillColor(COLORS.grey)
      .font("Helvetica")
      .fontSize(8)
      .text("Authorized Signatory", signX - 5, signY + 22, {
        width: 190,
        align: "center",
      });

    doc
      .fillColor(COLORS.orange)
      .font("Helvetica-Bold")
      .fontSize(8)
      .text("VIRELEO", signX - 5, signY + 35, {
        width: 190,
        align: "center",
      });

    // ---------- QR CODE ----------
    const qrSize = 85;
    const qrX = width - 155;
    const qrY = 458;

    // White background for QR
    doc
      .roundedRect(qrX - 5, qrY - 5, qrSize + 10, qrSize + 10, 5)
      .fill(COLORS.white);

    // Embed QR PNG into PDF
    doc.image(qrBuffer, qrX, qrY, {
      width: qrSize,
      height: qrSize,
    });

    doc
      .fillColor(COLORS.black)
      .font("Helvetica-Bold")
      .fontSize(7)
      .text("SCAN TO VERIFY", qrX - 8, qrY + qrSize + 7, {
        width: qrSize + 16,
        align: "center",
      });

    // ---------- BOTTOM ACCENT ----------
    doc
      .rect(30, height - 25, width - 60, 3)
      .fill(COLORS.orange);

    // ---------- FINALIZE PDF ----------
    doc.end();

    return await pdfPromise;
  } catch (error) {
    console.error("Certificate PDF generation error:", error);

    if (!doc.ended) {
      doc.end();
    }

    throw error;
  }
};

module.exports = generateCertificate;
