const nodemailer = require('nodemailer');
const crypto = require('crypto'); // Built-in Node module to generate secure random codes

// Temporary in-memory databases for our authentication flow
const unverifiedUsers = {}; // Stores { email: { username, password, code, expires } }
const verifiedUsers = [];    // Stores fully activated user profiles
const express = require('express');
const app = express();
const PORT = 3000;

// Middleware to handle JSON and Form data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Tell Express to serve HTML, CSS, and JS from the "public" folder
app.use(express.static('public'));

// API Route to handle story submissions from the feed
app.post('/submit-story', (req, res) => {
    const storyText = req.body.story;
    console.log("New story received:", storyText);
    // Right now it just sends you back to the app homepage
    res.redirect('/');
});
// Global memory object to temporarily store verification codes for our local test session
const verificationCodes = {};

// 1. API Route to handle Sign Up and trigger verification
app.post('/api/auth/signup', (req, res) => {
    const { username, email, password } = req.body;
    console.log(`📡 Registration request received for: ${username} (${email})`);

    if (!username || !email || !password) {
        return res.status(400).json({ success: false, message: "All fields are required!" });
    }

    // Generate a random 6-digit verification pin
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Save the code in memory linked to the email
    verificationCodes[email] = code;

    // FOR LOCAL TESTING: Print the code directly into your terminal console log
    console.log(`\n==========================================`);
    console.log(`📬 VERIFICATION CODE FOR ${email}: [ ${code} ]`);
    console.log(`==========================================\n`);

    // Send a success message back to the frontend browser
    res.json({ 
        success: true, 
        message: "Account initialization started! Check your terminal console for your 6-digit verification key." 
    });
});

// 2. API Route to verify the 6-digit code
app.post('/api/auth/verify', (req, res) => {
    const { email, code } = req.body;
    console.log(`🔑 Verification attempt for ${email} with code: ${code}`);

    // Check if the code matches what we stored in memory
    if (verificationCodes[email] && verificationCodes[email] === code) {
        // Delete the code so it can't be reused
        delete verificationCodes[email];
        
        return res.json({ 
            success: true, 
            message: "Code verified successfully! Welcome to the Spookycloud Arcade! 🎉" 
        });
    } else {
        return res.status(400).json({ 
            success: false, 
            message: "Invalid verification code. Please check your console log and try again." 
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});