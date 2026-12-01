// const { initializeApp, cert } = require("firebase-admin/app");

// const serviceAccount = require("./config/serviceAccountKey.json");

// const app = initializeApp({
//   credential: cert(serviceAccount),
// });

// module.exports = app;
const { initializeApp, cert } = require("firebase-admin/app");

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_JSON
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON)
  : require("./config/serviceAccountKey.json");

const app = initializeApp({
  credential: cert(serviceAccount),
});

module.exports = app;