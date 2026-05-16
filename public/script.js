document.addEventListener("DOMContentLoaded", function () {

  // HAMBURGER
  const hamburger = document.querySelector('.hamburger');
  const navLinks  = document.querySelector('.nav-links');
  if (hamburger) {
    hamburger.addEventListener('click', () => navLinks.classList.toggle('active'));
  }

  // Fire confirmation alert when returning from login
  const confirmed = sessionStorage.getItem('bookingConfirmed');
  if (confirmed === 'true') {
    sessionStorage.removeItem('bookingConfirmed');
    alert('✅ Booking submitted! 2K2J Services will confirm your booking via email.');
  }

  // =============================================
  // SESSION CHECK
  // =============================================
  const isGuest  = sessionStorage.getItem('isGuest') === 'true';
  const userName = sessionStorage.getItem('regName') ||
                   sessionStorage.getItem('username') || null;
  const loggedIn = !isGuest && !!userName;

  const authLoggedOut = document.getElementById('authLoggedOut');
  const authLoggedIn  = document.getElementById('authLoggedIn');
  const welcomeEl     = document.getElementById('welcomeUser');

  if (authLoggedOut && authLoggedIn) {
    if (loggedIn) {
      authLoggedOut.style.display = 'none';
      authLoggedIn.style.display  = 'flex';
      if (welcomeEl) welcomeEl.textContent =  userName;
    } else {
      authLoggedOut.style.display = 'flex';
      authLoggedIn.style.display  = 'none';
    }
  }

 

  // =============================================
  // TRUCK SETTINGS
  // fuelEff  = km per liter
  // opFee    = operational fee per trip (driver + maintenance + profit)
  // maxWeight = max cargo in kg
  // =============================================
  const TRUCKS = {
    "L300 Cargo Van": { label: "L300 Cargo Van",   fuelEff: 10, opFee: 1800, maxWeight: 1000  },
    "4-wheeler":      { label: "4-Wheeler Traviz",  fuelEff: 8,  opFee: 2200, maxWeight: 2000  },
    "6-wheeler":      { label: "6-Wheeler",          fuelEff: 5,  opFee: 3000, maxWeight: 10000 },
  };

  const SPECIAL_SURCHARGE = {
    "None":       { label: "None",                rate: 0    },
    "Fragile":    { label: "Fragile Items",        rate: 0.10 },
    "Hazardous":  { label: "Hazardous Materials",  rate: 0.20 },
    "Perishable": { label: "Perishable Items",     rate: 0.15 },
    "High value": { label: "High Value Goods",     rate: 0.25 },
  };

  const DIESEL_PRICE   = 65;
  const VAT            = 0.12;
  const WEIGHT_RATE    = 10;
  const BASE_WEIGHT_KG = 500;

  function fmt(n) {
    return "₱" + Number(n).toLocaleString("en-PH", {
      minimumFractionDigits: 2, maximumFractionDigits: 2
    });
  }

  // =============================================
  // TRIP COUNT CALCULATOR
  // Uses actual start & end dates + frequency
  // to compute the real number of trips
  // =============================================
  function computeTrips(frequency, startDateStr, endDateStr) {

    // If no dates given, fall back to single-period defaults
    if (!startDateStr || !endDateStr) {
      const defaults = { once: 1, daily: 1, weekly: 1, monthly: 1 };
      return {
        trips: defaults[frequency] || 1,
        label: "No dates selected — showing 1 trip estimate",
        days:  0,
      };
    }

    const start = new Date(startDateStr);
    const end   = new Date(endDateStr);

    // Normalize to midnight to avoid timezone drift
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    if (end < start) {
      return { trips: 1, label: "Invalid date range", days: 0 };
    }

    // Total calendar days inclusive (e.g. Mon→Fri = 5 days)
    const totalDays = Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;

    let trips = 1;
    let label = "";

    if (frequency === "once") {
      trips = 1;
      label = "1 trip (Once)";

    } else if (frequency === "daily") {
      // Count working days (Mon–Sat) in the date range
      let workingDays = 0;
      const cursor = new Date(start);
      while (cursor <= end) {
        const day = cursor.getDay(); // 0=Sun, 6=Sat
        if (day !== 0) workingDays++; // exclude Sundays only
        cursor.setDate(cursor.getDate() + 1);
      }
      trips = workingDays;
      label = `${trips} working days (Daily, ${totalDays} calendar days)`;

    } else if (frequency === "weekly") {
      // Count how many weeks (rounded up) fit in the range
      // Each week = 1 trip
      trips = Math.ceil(totalDays / 7);
      label = `${trips} trips (Weekly over ${totalDays} days)`;

    } else if (frequency === "monthly") {
      // Count how many full or partial months in the range
      const startYear  = start.getFullYear();
      const startMonth = start.getMonth();
      const endYear    = end.getFullYear();
      const endMonth   = end.getMonth();
      trips = (endYear - startYear) * 12 + (endMonth - startMonth) + 1;
      label = `${trips} trip${trips > 1 ? "s" : ""} (Monthly over ${totalDays} days)`;
    }

    return { trips, label, days: totalDays };
  }

  // =============================================
  // CALCULATE ESTIMATE
  // =============================================
  window.calculateEstimate = function () {

    const pickup       = document.getElementById("pickup").value.trim();
    const delivery     = document.getElementById("delivery").value.trim();
    const distanceRaw  = parseFloat(document.getElementById("distanceKm").value);
    const truckKey     = document.getElementById("truckType").value;
    const special      = document.getElementById("Specialized-Transport").value || "None";
    const weight       = parseFloat(document.getElementById("cargoWeight").value) || 0;
    const weightUnit   = document.getElementById("weightUnit").value;
    const frequency    = document.getElementById("frequency").value || "once";
    const startDateStr = document.getElementById("startDate").value;
    const endDateStr   = document.getElementById("endDate").value;

    // VALIDATION
    if (!pickup)                          { alert("⚠️ Please enter a Pickup Location."); return; }
    if (!delivery)                        { alert("⚠️ Please enter a Delivery Location."); return; }
    if (!distanceRaw || distanceRaw <= 0) { alert("⚠️ Please enter a valid distance in km."); return; }
    if (!truckKey)                        { alert("⚠️ Please select a Truck Type."); return; }
    if (weight <= 0)                      { alert("⚠️ Please enter a valid Cargo Weight."); return; }

    // Warn if frequency is not "once" but no dates are set
    if (frequency !== "once" && (!startDateStr || !endDateStr)) {
      alert("⚠️ Please select a Start Date and End Date so we can calculate the number of trips accurately.");
      return;
    }

    // Validate date order
    if (startDateStr && endDateStr && endDateStr < startDateStr) {
      alert("⚠️ End Date cannot be earlier than Start Date.");
      return;
    }

    const truck    = TRUCKS[truckKey];
    const specData = SPECIAL_SURCHARGE[special] || SPECIAL_SURCHARGE["None"];
    const weightKg = weightUnit === "tons" ? weight * 1000 : weight;

    // Overweight check
    if (weightKg > truck.maxWeight) {
      alert(
        `⚠️ ${truck.label} max capacity is ${truck.maxWeight.toLocaleString()} kg.\n` +
        `Your cargo: ${weightKg.toLocaleString()} kg.\nPlease select a bigger truck.`
      );
      return;
    }

    // ── DISTANCE ──────────────────────────────
    const distanceOneWay = distanceRaw;
    const distanceTwoWay = distanceRaw * 2;

    // ── FUEL ──────────────────────────────────
    const fuelNeeded = distanceTwoWay / truck.fuelEff;
    const fuelCost   = fuelNeeded * DIESEL_PRICE;

    // ── OPERATIONAL FEE ───────────────────────
    const opFee = truck.opFee;

    // ── WEIGHT SURCHARGE ──────────────────────
    const excessKg     = Math.max(0, weightKg - BASE_WEIGHT_KG);
    const weightCharge = excessKg * WEIGHT_RATE;

    // ── BASE COST PER TRIP ────────────────────
    const basePerTrip = fuelCost + opFee + weightCharge;

    // ── SPECIAL SURCHARGE ─────────────────────
    const specialCharge = basePerTrip * specData.rate;

    // ── TOTAL COST PER TRIP ───────────────────
    const costPerTrip = basePerTrip + specialCharge;

    // ── TRIP COUNT (based on real dates) ──────
    const { trips, label: tripsLabel, days } = computeTrips(frequency, startDateStr, endDateStr);

    // ── SUBTOTAL (all trips) ──────────────────
    const subtotalAll = costPerTrip * trips;

    // ── VAT ───────────────────────────────────
    const vatAmount = subtotalAll * VAT;

    // ── GRAND TOTAL ───────────────────────────
    const grandTotal = subtotalAll + vatAmount;

    // ── FORMAT DATE RANGE DISPLAY ─────────────
    const dateRangeDisplay = startDateStr && endDateStr
      ? `${startDateStr} → ${endDateStr} (${days} day${days !== 1 ? "s" : ""})`
      : "No dates selected";

    // ── POPULATE RESULT ───────────────────────
    document.getElementById("estPickup").textContent      = pickup;
    document.getElementById("estDelivery").textContent    = delivery;
    document.getElementById("estOneWay").textContent      = distanceOneWay + " km";
    document.getElementById("estDistance").textContent    = distanceTwoWay + " km";
    document.getElementById("estTruck").textContent       = truck.label;
    document.getElementById("estWeight").textContent      = weightKg.toLocaleString() + " kg";
    document.getElementById("estFuelNeeded").textContent  = fuelNeeded.toFixed(2) + " liters";
    document.getElementById("estFuelCost").textContent    = fmt(fuelCost);
    document.getElementById("estOpFee").textContent       = fmt(opFee);
    document.getElementById("estWeightCharge").textContent =
      excessKg > 0
        ? fmt(weightCharge) + ` (${excessKg.toLocaleString()} kg excess × ₱${WEIGHT_RATE})`
        : "Included (within 500 kg)";
    document.getElementById("estSpecial").textContent     =
      specData.rate > 0
        ? fmt(specialCharge) + ` (${specData.label} — ${specData.rate * 100}%)`
        : "None";
    document.getElementById("estSubtrip").textContent     = fmt(costPerTrip);
    document.getElementById("estTrips").textContent       = tripsLabel;
    document.getElementById("estSubtotal").textContent    = fmt(subtotalAll) + ` (${trips} trip${trips !== 1 ? "s" : ""} × ${fmt(costPerTrip)})`;
    document.getElementById("estVat").textContent         = fmt(vatAmount);
    document.getElementById("estTotal").textContent       = fmt(grandTotal);

    // Show date range row if it exists in your HTML
    const dateRangeEl = document.getElementById("estDateRange");
    if (dateRangeEl) dateRangeEl.textContent = dateRangeDisplay;

    const result = document.getElementById("estimateResult");
    result.style.display = "block";
    result.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  // =============================================
  // FORM SUBMIT
  // =============================================
  const form = document.getElementById("bookingForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      const person     = document.getElementById("contactPersonName").value.trim();
      const phone      = document.getElementById("contactNumber").value.trim();
      const email      = document.getElementById("contactEmail").value.trim();
      const pickup     = document.getElementById("pickup").value.trim();
      const delivery   = document.getElementById("delivery").value.trim();
      const distance   = parseFloat(document.getElementById("distanceKm").value);
      const truck      = document.getElementById("truckType").value;
      const special    = document.getElementById("Specialized-Transport").value || "None";
      const weight     = parseFloat(document.getElementById("cargoWeight").value);
      const weightUnit = document.getElementById("weightUnit").value;
      const frequency  = document.getElementById("frequency").value;
      const startDate  = document.getElementById("startDate").value;
      const endDate    = document.getElementById("endDate").value;
      const company    = document.getElementById("companyName").value.trim();
      const details    = document.getElementById("details").value.trim();

      if (!person || !phone || !email || !pickup || !delivery ||
          !truck || isNaN(weight) || weight <= 0 ||
          isNaN(distance) || distance <= 0) {
        alert("⚠️ Please fill in all required fields.");
        return;
      }
      if (!email.includes("@") || !email.includes(".")) {
        alert("⚠️ Invalid email format."); return;
      }
      if (phone.length < 10) {
        alert("⚠️ Invalid phone number."); return;
      }
      if (frequency !== "once" && (!startDate || !endDate)) {
        alert("⚠️ Please select a Start Date and End Date for your chosen frequency."); return;
      }
      if (startDate && endDate && endDate < startDate) {
        alert("⚠️ End Date cannot be earlier than Start Date."); return;
      }

      const booking = {
        id:             "BK-" + Date.now(),
        date:           new Date().toLocaleDateString("en-PH"),
        status:         "pending",
        company, person, phone, email,
        pickup, delivery, distance,
        truck, special, weight, weightUnit,
        frequency, startDate, endDate, details,
        estimatedTotal: document.getElementById("estTotal").textContent || "—",
      };

      if (loggedIn) {
        booking.userName = userName;
        const existing = JSON.parse(sessionStorage.getItem('userBookings') || '[]');
        existing.push(booking);
        sessionStorage.setItem('userBookings', JSON.stringify(existing));
        alert('✅ Booking confirmed! You can track it under My Bookings.');
        window.location.href = 'my-bookings.html';
      } else {
        sessionStorage.setItem('pendingBooking', JSON.stringify(booking));
        sessionStorage.setItem('bookingConfirmed', 'true');
        window.location.href = 'user_login.html';
      }
    });
  }

});