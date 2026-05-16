// TAB SWITCHER
function switchTab(tab) {
    const panels = ['loginPanel', 'guestPanel', 'registerPanel'];

    panels.forEach(id => {
        document.getElementById(id).style.display = 'none';
    });

    if (tab === 'login') {
        document.getElementById('loginPanel').style.display = 'block';
        document.getElementById('tabLogin').classList.add('active');
        document.getElementById('tabGuest').classList.remove('active');
    } else if (tab === 'guest') {
        document.getElementById('guestPanel').style.display = 'block';
        document.getElementById('tabGuest').classList.add('active');
        document.getElementById('tabLogin').classList.remove('active');
    } else if (tab === 'register') {
        document.getElementById('registerPanel').style.display = 'block';
        document.getElementById('tabLogin').classList.remove('active');
        document.getElementById('tabGuest').classList.remove('active');
    }
}

// LOGIN
function login() {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const err      = document.getElementById('error');

    err.textContent = '';

    if (!username || !password) {
        err.textContent = '⚠️ Please enter your details.';
        return;
    }

    const users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    const match  = users.find(u =>
        (u.username === username || u.name === username || u.email === username) &&
        u.password === password
    );

    if (!match) {
        err.textContent = '⚠️ Invalid username or password.';
        return;
    }

    // ✅ Set session as registered user
    sessionStorage.setItem('regName', match.name);
    sessionStorage.setItem('username', match.username);
    sessionStorage.setItem('isGuest', 'false');

    // ✅ If there's a pending booking, attach it to this user and save it
    const pendingBooking = sessionStorage.getItem('pendingBooking');
    const bookingConfirmed = sessionStorage.getItem('bookingConfirmed');

    if (pendingBooking && bookingConfirmed === 'true') {
        const booking = JSON.parse(pendingBooking);

        // Tag the booking with the logged-in user
        booking.userName = match.name;

        // Save to userBookings in sessionStorage
        const existing = JSON.parse(sessionStorage.getItem('userBookings') || '[]');
        existing.push(booking);
        sessionStorage.setItem('userBookings', JSON.stringify(existing));

        // Clear the pending flags
        sessionStorage.removeItem('pendingBooking');
        sessionStorage.removeItem('bookingConfirmed');

        // Redirect to My Bookings so they see it immediately
        alert('✅ Booking confirmed! You can track it under My Bookings.');
        window.location.href = 'my-bookings.html';
        return;
    }

    // No pending booking — just go back to book page
    window.location.href = 'book.html';
}

// GUEST LOGIN
function guestLogin() {
    const name = document.getElementById('guestName').value.trim();
    const err  = document.getElementById('guestError');

    if (!name) {
        err.textContent = '⚠️ Please enter your name.';
        return;
    }

    err.textContent = '';
    sessionStorage.setItem('guestName', name);
    sessionStorage.setItem('isGuest', 'true');

    const confirmed = sessionStorage.getItem('bookingConfirmed');
    if (confirmed === 'true') {
        sessionStorage.removeItem('bookingConfirmed');
        sessionStorage.removeItem('pendingBooking');
        alert('✅ Booking submitted! 2K2J Services will confirm via email.');
    }

    window.location.href = 'book.html';
}

// REGISTER
function register() {
    const name     = document.getElementById('regName').value.trim();
    const phone    = document.getElementById('regPhone').value.trim();
    const password = document.getElementById('regPassword').value;
    const confirm  = document.getElementById('regConfirm').value;
    const err      = document.getElementById('registerError');
    const success  = document.getElementById('registerSuccess');

    err.textContent     = '';
    success.textContent = '';

    if (!name || !phone || !password || !confirm) { err.textContent = '⚠️ Please fill in all fields.'; return; }
    if (phone.length < 10)                        { err.textContent = '⚠️ Invalid phone number.'; return; }
    if (password.length < 6)                      { err.textContent = '⚠️ Password must be at least 6 characters.'; return; }
    if (password !== confirm)                     { err.textContent = '⚠️ Passwords do not match.'; return; }

    const users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    if (users.find(u => u.phone === phone)) {
        err.textContent = '⚠️ An account with this number already exists.';
        return;
    }

    users.push({ username: phone, name, phone, password });
    localStorage.setItem('registeredUsers', JSON.stringify(users));

    success.textContent = '✅ Account created! You can now log in.';
    document.getElementById('registerForm').reset();
    setTimeout(() => switchTab('login'), 3000);
}