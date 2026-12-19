/* ============================================
   CLOUDDISTRICT - Main JavaScript
   Premium Interactive Experience
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  initCustomCursor();
  initNavigation();
  initCalendar();
  initScrollReveal();
  initSmoothScroll();
});

/* ---------- Custom Cursor ---------- */
function initCustomCursor() {
  // Skip on touch devices
  if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
    return;
  }

  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');
  const cursorGlow = document.getElementById('cursor-glow');

  if (!cursorDot || !cursorRing || !cursorGlow) return;

  let mouseX = 0;
  let mouseY = 0;
  let dotX = 0;
  let dotY = 0;
  let ringX = 0;
  let ringY = 0;
  let glowX = 0;
  let glowY = 0;

  // Track mouse position
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  // Smooth cursor animation
  function animateCursor() {
    // Dot follows closely
    dotX += (mouseX - dotX) * 0.3;
    dotY += (mouseY - dotY) * 0.3;
    cursorDot.style.left = `${dotX}px`;
    cursorDot.style.top = `${dotY}px`;

    // Ring follows with more delay
    ringX += (mouseX - ringX) * 0.15;
    ringY += (mouseY - ringY) * 0.15;
    cursorRing.style.left = `${ringX}px`;
    cursorRing.style.top = `${ringY}px`;

    // Glow follows with most delay
    glowX += (mouseX - glowX) * 0.08;
    glowY += (mouseY - glowY) * 0.08;
    cursorGlow.style.left = `${glowX}px`;
    cursorGlow.style.top = `${glowY}px`;

    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Hover effect on interactive elements
  const hoverElements = document.querySelectorAll('a, button, [role="button"], .calendar-day.available, .time-slot:not(.disabled), input, select, textarea');

  hoverElements.forEach((el) => {
    el.addEventListener('mouseenter', () => {
      document.body.classList.add('cursor-hover');
    });

    el.addEventListener('mouseleave', () => {
      document.body.classList.remove('cursor-hover');
    });
  });

  // Click effect
  document.addEventListener('mousedown', () => {
    document.body.classList.add('cursor-click');
  });

  document.addEventListener('mouseup', () => {
    document.body.classList.remove('cursor-click');
  });

  // Hide cursor when leaving window
  document.addEventListener('mouseleave', () => {
    cursorDot.style.opacity = '0';
    cursorRing.style.opacity = '0';
    cursorGlow.style.opacity = '0';
  });

  document.addEventListener('mouseenter', () => {
    cursorDot.style.opacity = '1';
    cursorRing.style.opacity = '1';
    cursorGlow.style.opacity = '0.6';
  });
}

/* ---------- Navigation ---------- */
function initNavigation() {
  const nav = document.getElementById('nav');
  if (!nav) return;

  let lastScrollY = window.scrollY;

  window.addEventListener('scroll', () => {
    const currentScrollY = window.scrollY;

    if (currentScrollY > 100) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }

    lastScrollY = currentScrollY;
  }, { passive: true });
}

/* ---------- Calendar ---------- */
function initCalendar() {
  const calendarGrid = document.getElementById('calendar-grid');
  const calendarMonth = document.getElementById('calendar-month');
  const prevMonthBtn = document.getElementById('prev-month');
  const nextMonthBtn = document.getElementById('next-month');
  const timeSlotsContainer = document.getElementById('time-slots');
  const timeSlotsGrid = document.getElementById('time-slots-grid');
  const selectedDateEl = document.getElementById('selected-date');
  const confirmBtn = document.getElementById('confirm-booking');

  if (!calendarGrid) return;

  // Current date
  let currentDate = new Date();
  let currentMonth = currentDate.getMonth();
  let currentYear = currentDate.getFullYear();

  // Selected date and time
  let selectedDate = null;
  let selectedTime = null;

  // Example booked dates (would come from backend in production)
  const bookedDates = [
    { date: '2026-12-22', times: ['10:00', '11:00', '14:00'] },
    { date: '2026-12-23', times: ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'] }, // Fully booked
    { date: '2026-12-28', times: ['14:00', '15:00'] },
    { date: '2027-01-05', times: ['10:00', '11:00', '12:00'] },
    { date: '2027-01-12', times: ['09:00', '14:00', '15:00', '16:00'] },
  ];

  // Available time slots
  const allTimeSlots = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];

  // Polish month names
  const monthNames = [
    'Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec',
    'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień'
  ];

  const weekdayNames = ['Pon', 'Wt', 'Śr', 'Czw', 'Pt', 'Sob', 'Ndz'];

  function formatDate(year, month, day) {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }

  function isDatePast(year, month, day) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkDate = new Date(year, month, day);
    return checkDate < today;
  }

  function isToday(year, month, day) {
    const today = new Date();
    return today.getFullYear() === year && today.getMonth() === month && today.getDate() === day;
  }

  function getBookedTimes(dateStr) {
    const booking = bookedDates.find(b => b.date === dateStr);
    return booking ? booking.times : [];
  }

  function isFullyBooked(dateStr) {
    const bookedTimes = getBookedTimes(dateStr);
    return bookedTimes.length >= allTimeSlots.length;
  }

  function renderCalendar() {
    // Update month display
    calendarMonth.textContent = `${monthNames[currentMonth]} ${currentYear}`;

    // Clear grid
    calendarGrid.innerHTML = '';

    // Add weekday headers
    weekdayNames.forEach(day => {
      const weekdayEl = document.createElement('div');
      weekdayEl.className = 'calendar-weekday';
      weekdayEl.textContent = day;
      calendarGrid.appendChild(weekdayEl);
    });

    // Get first day of month (0 = Sunday, adjust for Monday start)
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const adjustedFirstDay = firstDay === 0 ? 6 : firstDay - 1;

    // Get number of days in month
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    // Add empty cells for days before first of month
    for (let i = 0; i < adjustedFirstDay; i++) {
      const emptyCell = document.createElement('div');
      emptyCell.className = 'calendar-day empty';
      calendarGrid.appendChild(emptyCell);
    }

    // Add day cells
    for (let day = 1; day <= daysInMonth; day++) {
      const dayEl = document.createElement('div');
      dayEl.className = 'calendar-day';
      dayEl.textContent = day;

      const dateStr = formatDate(currentYear, currentMonth, day);

      if (isDatePast(currentYear, currentMonth, day)) {
        dayEl.classList.add('past');
      } else if (isFullyBooked(dateStr)) {
        dayEl.classList.add('booked');
        dayEl.setAttribute('title', 'Wszystkie terminy zarezerwowane');
      } else {
        dayEl.classList.add('available');

        // Check if partially booked
        const bookedTimes = getBookedTimes(dateStr);
        if (bookedTimes.length > 0) {
          dayEl.classList.add('booked');
        }

        // Click handler
        dayEl.addEventListener('click', () => selectDate(currentYear, currentMonth, day));
      }

      if (isToday(currentYear, currentMonth, day)) {
        dayEl.classList.add('today');
      }

      // Check if this date is selected
      if (selectedDate && selectedDate === dateStr) {
        dayEl.classList.add('selected');
      }

      calendarGrid.appendChild(dayEl);
    }
  }

  function selectDate(year, month, day) {
    const dateStr = formatDate(year, month, day);
    selectedDate = dateStr;
    selectedTime = null;

    // Update calendar
    renderCalendar();

    // Show time slots
    renderTimeSlots(dateStr);

    // Update confirm button
    updateConfirmButton();
  }

  function renderTimeSlots(dateStr) {
    if (!timeSlotsContainer || !timeSlotsGrid || !selectedDateEl) return;

    // Parse date for display
    const [year, month, day] = dateStr.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    const dayName = ['Niedziela', 'Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota'][date.getDay()];

    selectedDateEl.textContent = `${dayName}, ${day} ${monthNames[parseInt(month) - 1]} ${year}`;

    // Get booked times for this date
    const bookedTimes = getBookedTimes(dateStr);

    // Clear and populate time slots
    timeSlotsGrid.innerHTML = '';

    allTimeSlots.forEach(time => {
      const slotEl = document.createElement('button');
      slotEl.className = 'time-slot';
      slotEl.textContent = time;

      if (bookedTimes.includes(time)) {
        slotEl.classList.add('disabled');
        slotEl.disabled = true;
      } else {
        slotEl.addEventListener('click', () => selectTime(time));
      }

      if (selectedTime === time) {
        slotEl.classList.add('selected');
      }

      timeSlotsGrid.appendChild(slotEl);
    });

    // Show container with animation
    timeSlotsContainer.classList.add('active');
  }

  function selectTime(time) {
    selectedTime = time;

    // Update time slot visuals
    document.querySelectorAll('.time-slot').forEach(slot => {
      slot.classList.remove('selected');
      if (slot.textContent === time) {
        slot.classList.add('selected');
      }
    });

    // Update confirm button
    updateConfirmButton();
  }

  function updateConfirmButton() {
    if (!confirmBtn) return;

    if (selectedDate && selectedTime) {
      confirmBtn.disabled = false;
    } else {
      confirmBtn.disabled = true;
    }
  }

  // Event listeners
  if (prevMonthBtn) {
    prevMonthBtn.addEventListener('click', () => {
      currentMonth--;
      if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
      }
      renderCalendar();
    });
  }

  if (nextMonthBtn) {
    nextMonthBtn.addEventListener('click', () => {
      currentMonth++;
      if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
      }
      renderCalendar();
    });
  }

  if (confirmBtn) {
    confirmBtn.addEventListener('click', () => {
      if (selectedDate && selectedTime) {
        // In production, this would send to backend
        // For now, show confirmation message
        showBookingConfirmation(selectedDate, selectedTime);
      }
    });
  }

  // Initial render
  renderCalendar();
}

function showBookingConfirmation(date, time) {
  // Create modal
  const modal = document.createElement('div');
  modal.className = 'booking-modal';
  modal.innerHTML = `
    <div class="booking-modal-content glass">
      <div class="booking-modal-icon">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
          <polyline points="22 4 12 14.01 9 11.01"/>
        </svg>
      </div>
      <h3>Rezerwacja wysłana</h3>
      <p>Twoja rezerwacja na <strong>${date}</strong> o godzinie <strong>${time}</strong> została przyjęta.</p>
      <p class="booking-modal-note">Skontaktujemy się z Tobą w celu potwierdzenia.</p>
      <button class="btn btn-primary booking-modal-close">Zamknij</button>
    </div>
  `;

  // Add modal styles
  const style = document.createElement('style');
  style.textContent = `
    .booking-modal {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(5, 3, 10, 0.9);
      backdrop-filter: blur(10px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10001;
      opacity: 0;
      animation: modalFadeIn 0.3s ease forwards;
    }
    @keyframes modalFadeIn {
      to { opacity: 1; }
    }
    .booking-modal-content {
      max-width: 400px;
      padding: 3rem;
      border-radius: 1.5rem;
      text-align: center;
      transform: scale(0.9);
      animation: modalScaleIn 0.3s ease 0.1s forwards;
    }
    @keyframes modalScaleIn {
      to { transform: scale(1); }
    }
    .booking-modal-icon {
      width: 80px;
      height: 80px;
      margin: 0 auto 1.5rem;
      background: linear-gradient(135deg, #9333ea, #a855f7);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 0 40px rgba(168, 85, 247, 0.5);
    }
    .booking-modal-icon svg {
      width: 40px;
      height: 40px;
      color: white;
    }
    .booking-modal-content h3 {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 1.5rem;
      margin-bottom: 1rem;
    }
    .booking-modal-content p {
      color: #b8b0c8;
      margin-bottom: 0.5rem;
    }
    .booking-modal-note {
      font-size: 0.85rem;
      margin-bottom: 1.5rem !important;
    }
    .booking-modal-close {
      margin-top: 1rem;
    }
  `;

  document.head.appendChild(style);
  document.body.appendChild(modal);

  // Close modal on button click
  modal.querySelector('.booking-modal-close').addEventListener('click', () => {
    modal.style.opacity = '0';
    setTimeout(() => {
      modal.remove();
      style.remove();
    }, 300);
  });

  // Close on background click
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.style.opacity = '0';
      setTimeout(() => {
        modal.remove();
        style.remove();
      }, 300);
    }
  });
}

/* ---------- Scroll Reveal ---------- */
function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal, .reveal-stagger');

  if (reveals.length === 0) return;

  // Użyj IntersectionObserver - znacznie wydajniejsze niż scroll event
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target); // Przestań obserwować po aktywacji
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    reveals.forEach(el => observer.observe(el));
  } else {
    // Fallback dla starych przeglądarek - dodaj wszystkie od razu
    reveals.forEach(el => el.classList.add('active'));
  }
}

/* ---------- Smooth Scroll ---------- */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();

      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        const navHeight = document.getElementById('nav')?.offsetHeight || 0;
        const targetPosition = targetEl.getBoundingClientRect().top + window.scrollY - navHeight;

        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });
}

/* ---------- Utility: Debounce ---------- */
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/* ---------- Interactive Blob Movement ---------- */
(function initInteractiveBlobs() {
  // Skip na touch devices - bloby reagują tylko na mysz
  if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
    return;
  }

  const blobs = document.querySelectorAll('.blob');
  if (blobs.length === 0) return;

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function animateBlobs() {
    blobs.forEach((blob, index) => {
      const speed = 0.02 + (index * 0.005);
      const rect = blob.getBoundingClientRect();
      const blobCenterX = rect.left + rect.width / 2;
      const blobCenterY = rect.top + rect.height / 2;

      const deltaX = (mouseX - blobCenterX) * speed;
      const deltaY = (mouseY - blobCenterY) * speed;

      const currentTransform = blob.style.transform || '';
      const translateMatch = currentTransform.match(/translate\(([^)]+)\)/);
      let currentX = 0, currentY = 0;

      if (translateMatch) {
        const values = translateMatch[1].split(',').map(v => parseFloat(v));
        currentX = values[0] || 0;
        currentY = values[1] || 0;
      }

      const newX = currentX + (deltaX - currentX) * 0.02;
      const newY = currentY + (deltaY - currentY) * 0.02;

      // Preserve other transforms, add translate
      const newTransform = currentTransform.replace(/translate\([^)]+\)/, '').trim();
      blob.style.transform = `translate(${newX}px, ${newY}px) ${newTransform}`;
    });

    requestAnimationFrame(animateBlobs);
  }

  animateBlobs();
})();
