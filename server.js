const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') }); // Load .env
const jsonServer = require('json-server');
const multer = require('multer');
const fs = require('fs');
const cors = require('cors');

const server = jsonServer.create();
const router = jsonServer.router('db.json');
const middlewares = jsonServer.defaults();

// Enable CORS
server.use(cors());
server.use(jsonServer.bodyParser);
server.use(middlewares);

// Configure Multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = path.join(__dirname, 'public/data_images');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        cb(null, file.originalname);
    }
});

const upload = multer({ storage: storage });

// Custom upload endpoint
server.post('/upload', upload.single('image'), (req, res) => {
    if (!req.file) {
        return res.status(400).send('No file uploaded.');
    }
    // Return the specific path format expected by the frontend
    const imagePath = `/data_images/${req.file.filename}`;
    res.json({ imagePath: imagePath });
});

const nodemailer = require('nodemailer');

// Nodemailer Transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER, // Read from .env
        pass: process.env.EMAIL_PASS  // Read from .env
    }
});

// In-memory OTP Store (for demo purposes)
const otpStore = {};

// Send OTP Endpoint
server.post('/send-otp', async (req, res) => {
    const { email } = req.body;
    const user = router.db.get('users').find({ email }).value();

    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    otpStore[email] = otp;

    const mailOptions = {
        from: 'your-email@gmail.com',
        to: email,
        subject: 'PawMart Password Reset OTP',
        text: `Your OTP for password reset is: ${otp}`
    };

    try {
        // Send email
        await transporter.sendMail(mailOptions);
        res.json({ message: "OTP sent successfully" });
    } catch (error) {
        console.error("Error sending email:", error);
        res.status(500).json({ message: "Failed to send OTP", error: error.toString() });
    }
});

// Verify OTP Endpoint
server.post('/verify-otp', (req, res) => {
    const { email, otp } = req.body;
    if (otpStore[email] === otp) {
        delete otpStore[email]; // Clear OTP after success
        res.json({ message: "OTP Verified Successfully" });
    } else {
        res.status(400).json({ message: "Invalid OTP" });
    }
});


// Use default router
server.use(router);

// Start server
const PORT = 8080;
server.listen(PORT, () => {
    console.log(`JSON Server is running on port ${PORT}`);
    console.log(`- API endpoint: http://localhost:${PORT}`);
    console.log(`- Upload endpoint: http://localhost:${PORT}/upload`);
});
