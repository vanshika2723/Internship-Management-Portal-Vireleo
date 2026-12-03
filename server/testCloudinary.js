
require("dotenv").config();

const cloudinary = require("./config/cloudinary");

const testImage =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=";

cloudinary.uploader
  .upload(testImage, {
    folder: "vireleo/test",
  })
  .then((result) => {
    console.log("UPLOAD SUCCESS:", result.secure_url);
  })
  .catch((error) => {
  console.error("STATUS:", error.http_code);
  console.error("MESSAGE:", error.message);

  console.log("RESPONSE DATA:");
  console.dir(error.response?.data, { depth: null });

  console.log("RESPONSE HEADERS:");
  console.dir(error.response?.headers, { depth: null });

  console.log("RAW RESPONSE:");
  console.dir(error, { depth: 3 });
});
