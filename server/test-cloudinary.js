require("dotenv").config();

const cloudinary = require("./config/cloudinary");

async function testUpload() {
  try {
    console.log("Testing Cloudinary upload...");

    const result = await cloudinary.uploader.upload(
      "C:/Users/pc/Pictures/test.jpg",
      {
        folder: "vireleo/test",
      }
    );

    console.log("UPLOAD SUCCESSFUL!");
    console.log("Image URL:", result.secure_url);
  } catch (error) {
    console.log("UPLOAD FAILED!");
    console.dir(error, { depth: null });
    console.log("Error message:", error.message);
    console.log("HTTP code:", error.http_code);
    console.log("Provider response:", error.error);
  }
}

testUpload();