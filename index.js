const dotenv = require("dotenv");

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const MongoDB = require('./database');
const Helmet = require('helmet');
const path = require("path");
const bcrypt = require('bcrypt');

dotenv.config();
const app = express();


app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan("dev"));
app.use(Helmet());
app.use(
    Helmet({
        crossOriginResourcePolicy: {
            policy: "cross-origin"
        }
    })
);
const PORT = process.env.PORT || 5000;


app.get("/api", (req, res) => {
    // res.send("Dharakar API Running...");
    res.sendFile(__dirname + '/index.html');
});

const propertyRoute=  require('./routes/property.route');
const userRoute=  require('./routes/user.route');
const authRoute=  require('./routes/auth.route');
const propertyAnalyticsRoute =  require('./routes/propertyAnalytics.route');
const dashboardRoute =  require('./routes/dashboard.route');


app.use('/api/property',propertyRoute);
app.use('/api/user',userRoute);
app.use('/api/auth',authRoute);
app.use('/api/analytics',propertyAnalyticsRoute);
app.use('/api/dashboard',dashboardRoute);




app.use("/api/uploads", express.static(path.join(__dirname, "uploads")));
MongoDB().then(() => { 
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});

// const Admin = require('./models/admin.model'); 
// async function addAdmin() {
//   const hash = await bcrypt.hash('Tharakar@Kryosis', 10);
//   console.log(hash);
//   const admin = new Admin({
//       mobileNumber: '9876543210',
//       password: hash
//     });
//      await admin.save(); 
//      console.log('Admin user added successfully');
// }
// addAdmin();

