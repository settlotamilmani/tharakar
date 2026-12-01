const { initializeApp, cert } = require("firebase-admin/app");

const serviceAccount = require("./config/serviceAccountKey.json");

const app = initializeApp({
  credential: cert(serviceAccount),
});

module.exports = app;