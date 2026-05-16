document.addEventListener("DOMContentLoaded", function () {

  // ── SESSION CHECK ──────────────────────────────────────────────
  const userName = sessionStorage.getItem('regName') ||
                   sessionStorage.getItem('username') || null;
  const isGuest  = sessionStorage.getItem('isGuest') === 'true';

  if (!userName || isGuest) {
    window.location.href = 'user_login.html';
    return;
  }

  // ── WELCOME MESSAGE ───────────────────────────────────────────
  const welcomeEl = document.getElementById('mybookingsUser');
  if (welcomeEl) welcomeEl.textContent = 'Logged in as ' + userName;

  // ── LOAD BOOKINGS ──────────────────────────────────────────────
  let allBookings  = JSON.parse(sessionStorage.getItem('userBookings') || '[]');
  let cancelTarget = null;

  renderBookings(allBookings, 'all');

  // ── FILTER ────────────────────────────────────────────────────
  window.filterBookings = function (status, btn) {
    document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    renderBookings(allBookings, status);
  };

  // ── RENDER ────────────────────────────────────────────────────
  function renderBookings(bookings, status) {
    const list  = document.getElementById('bookingsList');
    const empty = document.getElementById('emptyState');
    list.innerHTML = '';

    const filtered = status === 'all'
      ? bookings
      : bookings.filter(b => b.status === status);

    if (filtered.length === 0) {
      empty.style.display = 'block';
      return;
    }

    empty.style.display = 'none';

    filtered.slice().reverse().forEach(booking => {
      const card = document.createElement('div');
      card.className = `booking-card status-${booking.status}`;
      card.innerHTML = `
        <div class="booking-card-top">
          <div>
            <div class="booking-card-id">Booking ID: ${booking.id}</div>
            <div class="booking-card-route">
              ${booking.pickup} <span>→</span> ${booking.delivery}
            </div>
          </div>
          <span class="status-badge ${booking.status}">
            ${booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
          </span>
        </div>

        <div class="booking-card-details">
          <div class="booking-detail-item">
            <span class="booking-detail-label">Date Booked</span>
            <span class="booking-detail-value">${booking.date}</span>
          </div>
          <div class="booking-detail-item">
            <span class="booking-detail-label">Truck Type</span>
            <span class="booking-detail-value">${booking.truck}</span>
          </div>
          <div class="booking-detail-item">
            <span class="booking-detail-label">Distance</span>
            <span class="booking-detail-value">${booking.distance} km (one-way)</span>
          </div>
          <div class="booking-detail-item">
            <span class="booking-detail-label">Cargo Weight</span>
            <span class="booking-detail-value">${booking.weight} ${booking.weightUnit}</span>
          </div>
          <div class="booking-detail-item">
            <span class="booking-detail-label">Frequency</span>
            <span class="booking-detail-value">${capitalize(booking.frequency)}</span>
          </div>
          <div class="booking-detail-item">
            <span class="booking-detail-label">Start Date</span>
            <span class="booking-detail-value">${booking.startDate || '—'}</span>
          </div>
          <div class="booking-detail-item">
            <span class="booking-detail-label">End Date</span>
            <span class="booking-detail-value">${booking.endDate || '—'}</span>
          </div>
          <div class="booking-detail-item">
            <span class="booking-detail-label">Special Transport</span>
            <span class="booking-detail-value">${booking.special || 'None'}</span>
          </div>
          <div class="booking-detail-item">
            <span class="booking-detail-label">Estimated Total</span>
            <span class="booking-detail-value" style="color:#f7931e; font-weight:800;">
              ${booking.estimatedTotal || '—'}
            </span>
          </div>
          ${booking.details ? `
          <div class="booking-detail-item" style="grid-column: 1 / -1;">
            <span class="booking-detail-label">Special Instructions</span>
            <span class="booking-detail-value">${booking.details}</span>
          </div>` : ''}
        </div>

        <div class="booking-card-actions">
          ${booking.status === 'pending' ? `
            <button class="cancel-booking-btn" onclick="openModal('${booking.id}')">
              ✕ Cancel Booking
            </button>` : ''}
        </div>
      `;
      list.appendChild(card);
    });
  }
   // LOGOUT
  window.logoutUser = function () {
    if (!confirm("Are you sure you want to logout?")) return;
    sessionStorage.removeItem('regName');
    sessionStorage.removeItem('username');
    sessionStorage.removeItem('isGuest');
    sessionStorage.removeItem('userBookings');
    window.location.href = 'user_login.html';
  };

  // ── CANCEL MODAL ──────────────────────────────────────────────
  window.openModal = function (id) {
    cancelTarget = id;
    document.getElementById('cancelModal').style.display = 'flex';
  };

  window.closeModal = function () {
    cancelTarget = null;
    document.getElementById('cancelModal').style.display = 'none';
  };

  window.confirmCancel = function () {
    if (!cancelTarget) return;
    allBookings = allBookings.map(b =>
      b.id === cancelTarget ? { ...b, status: 'cancelled' } : b
    );
    sessionStorage.setItem('userBookings', JSON.stringify(allBookings));
    closeModal();
    const activeTab = document.querySelector('.filter-tab.active');
    const status = activeTab ? activeTab.textContent.trim().toLowerCase() : 'all';
    renderBookings(allBookings, status);
  };

  // ── HELPERS ───────────────────────────────────────────────────
  function capitalize(str) {
    if (!str) return '—';
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

});