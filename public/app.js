// Grab all navigation buttons and all application pages
const navButtons = document.querySelectorAll('.nav-btn');
const pages = document.querySelectorAll('.app-page');

navButtons.forEach(button => {
    button.addEventListener('click', () => {
        // 1. Remove active highlight from all navbar buttons
        navButtons.forEach(btn => btn.classList.remove('active'));
        
        // 2. Add active highlight to the clicked button
        button.classList.add('active');

        // 3. Hide ALL pages completely (including the login page!)
        pages.forEach(page => page.classList.add('hidden'));

        // 4. Find the target page ID and unhide it
        const targetPageId = button.getAttribute('data-target');
        const targetPage = document.getElementById(targetPageId);
        if (targetPage) {
            targetPage.classList.remove('hidden');
        }
    });
});

// ==========================================
// NEW SUB-BUTTON PORTAL LOGIC
// ==========================================
const goToLoginBtn = document.getElementById('go-to-login-btn');
if (goToLoginBtn) {
    goToLoginBtn.addEventListener('click', () => {
        // Hide the profile page specifically
        const profilePage = document.getElementById('profile-page');
        if (profilePage) profilePage.classList.add('hidden');

        // Reveal the login page specifically!
        const loginPage = document.getElementById('login-page');
        if (loginPage) loginPage.classList.remove('hidden');
    });
}
// ==========================================
// SOCIAL INTERACTION LOGIC (FEED PAGE)
// ==========================================

// 1. Follow Button Toggle Engine
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('follow-btn')) {
        const btn = e.target;
        
        if (!btn.classList.contains('following')) {
            btn.classList.add('following');
            btn.textContent = 'Following';
            console.log(`You followed ${btn.getAttribute('data-user')}`);
        } else {
            btn.classList.remove('following');
            btn.textContent = 'Follow';
            console.log(`You unfollowed ${btn.getAttribute('data-user')}`);
        }
    }
});

// 2. Like Button Click Engine
document.addEventListener('click', (e) => {
    // Find if the click happened on a like button or its nested text/emoji
    const likeBtn = e.target.closest('.like-btn');
    if (!likeBtn) return;

    const likeCountSpan = likeBtn.querySelector('.like-count');
    let currentLikes = parseInt(likeCountSpan.textContent, 10);

    if (!likeBtn.classList.contains('liked')) {
        // User is liking the post
        likeBtn.classList.add('liked');
        likeCountSpan.textContent = currentLikes + 1;
        // Swap heart emoji to filled
        likeBtn.innerHTML = `💛 <span class="like-count">${currentLikes + 1}</span> Likes`;
    } else {
        // User is unliking the post
        likeBtn.classList.remove('liked');
        likeCountSpan.textContent = currentLikes - 1;
        // Swap heart emoji back to outline
        likeBtn.innerHTML = `🤍 <span class="like-count">${currentLikes - 1}</span> Likes`;
    }
});

// 3. Comment Submission Engine
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('send-comment-btn')) {
        const sendBtn = e.target;
        const commentRow = sendBtn.parentElement;
        const inputField = commentRow.querySelector('.comment-input');
        const commentText = inputField.value.trim();

        // Don't allow empty submissions
        if (commentText === '') return;

        // Find the comments list inside this specific card
        const card = sendBtn.closest('.story-card');
        const commentsList = card.querySelector('.comments-list');

        // Create a new comment element block dynamically
        const newComment = document.createElement('div');
        newComment.classList.add('comment-item');
        newComment.innerHTML = `<strong>@you:</strong> ${commentText}`;

        // Inject it right into the bottom of the feed list
        commentsList.appendChild(newComment);

        // Clear the input box so it's ready for another comment
        inputField.value = '';
    }
});
// ==========================================
// EMAIL AUTHENTICATION INTERACTION ENGINE
// ==========================================

const signupForm = document.getElementById('signup-form');
const verifyForm = document.getElementById('verify-form');
const signupBox = document.getElementById('signup-box');
const verifyBox = document.getElementById('verify-box');

// Global state variable to store the email during the registration session
let sessionEmail = '';

// 1. Intercept the Signup Form Submission
if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault(); // Stop page reload

        const username = document.getElementById('signup-username').value.trim();
        const email = document.getElementById('signup-email').value.trim();
        const password = document.getElementById('signup-password').value;

        sessionEmail = email; // Save email for the verification step

        try {
            // Send signup payload to backend Node server
            const response = await fetch('/api/auth/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password })
            });

            const data = await response.json();

            if (data.success) {
                alert(data.message);
                // UI Switch: Slide the signup box out and reveal the 6-digit pin gate
                signupBox.classList.add('hidden');
                verifyBox.classList.remove('hidden');
            } else {
                alert(`Signup Failed: ${data.message}`);
            }
        } catch (error) {
            console.error('Error during signup fetch:', error);
            alert('Server error. Make sure your backend server is running.');
        }
    });
}

// 2. Intercept the 6-Digit Verification Form Submission
if (verifyForm) {
    verifyForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const code = document.getElementById('verify-code').value.trim();

        try {
            // Send the code and email payload to verify endpoint
            const response = await fetch('/api/auth/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: sessionEmail, code: code })
            });

            const data = await response.json();

            if (data.success) {
                alert(data.message);
                // Clear the authentication wrapper view or redirect to app dashboard
                document.getElementById('auth-container').innerHTML = `
                    <div class="form-card" style="text-align: center;">
                        <h2>Success! 🎉</h2>
                        <p style="color: #fff; margin-top: 15px;">Your account is fully activated. Welcome to Spookycloud Arcade!</p>
                    </div>
                `;
            } else {
                alert(`Verification Failed: ${data.message}`);
            }
        } catch (error) {
            console.error('Error during verification fetch:', error);
            alert('Server verification error. Try again.');
        }
    });
}