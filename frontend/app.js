(function () {
      var footerDt = document.getElementById('footer-datetime');
      if (footerDt) {
        var now = new Date();
        var dateStr = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
        var timeStr = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
        footerDt.textContent = dateStr + ' · ' + timeStr;
      }

      var homeBagButton = document.getElementById('bag-button');
      var homeBagCount = document.querySelector('#bag-count [data-design-text-token="label-sm"]');
      function syncHomeBagCount() {
        var savedBag = {};
        try {
          if (localStorage.getItem('munchboxCart') === null) {
            savedBag = {};
            localStorage.setItem('munchboxCart', JSON.stringify(savedBag));
          } else savedBag = JSON.parse(localStorage.getItem('munchboxCart') || '{}');
        } catch (e) {}
        var total = 0;
        if (savedBag && typeof savedBag === 'object') Object.keys(savedBag).forEach(function (name) { total += parseInt(savedBag[name], 10) || 0; });
        if (homeBagCount) homeBagCount.textContent = String(total);
        if (homeBagButton) homeBagButton.setAttribute('aria-label', 'Bag with ' + total + ' items');
      }
      syncHomeBagCount();
      window.addEventListener('storage', function (event) { if (event.key === 'munchboxCart') syncHomeBagCount(); });

      var timeMoodEl = document.getElementById('time-mood-label');
      var hour = new Date().getHours();
      if (timeMoodEl) {
        if (hour >= 12 && hour < 19) {
          timeMoodEl.textContent = 'AFTERNOON FUEL INCOMING';
        } else if (hour >= 19) {
          timeMoodEl.textContent = 'NIGHT CRAVINGS INCOMING';
        } else {
          timeMoodEl.textContent = 'MORNING BITES INCOMING';
        }
      }

      // Admin-controlled availability state
      var adminState = {
        ordersAvailable: true,
        deliveryAvailable: true,
        ordersRestartTime: '10:30 PM',
        roomNumber: ''
      };

      var activeWing = 'Noyyal';
      var activeEta = '8 min';
      var activeNote = 'Common Room drop or door knock.';

      var ordersBox = document.getElementById('orders-status-box');
      var ordersIcon = document.getElementById('orders-icon');
      var ordersHeadline = document.getElementById('orders-headline');
      var ordersTimingBox = document.getElementById('orders-timing-box');
      var ordersResumeTime = document.getElementById('orders-resume-time');
      var pickupRoomBox = document.getElementById('pickup-room-box');
      var pickupRoomNumber = document.getElementById('pickup-room-number');

      var deliveryBadge = document.getElementById('delivery-status-badge');
      var deliveryBanner = document.getElementById('delivery-banner');
      var pulseRing = document.getElementById('status-pulse-ring');
      var pulseDot = document.getElementById('status-pulse-dot');
      var statusPill = document.getElementById('delivery-status-pill');
      var deliveryIcon = document.getElementById('delivery-icon');
      var deliveryHeadline = document.getElementById('delivery-headline');
      var deliverySubBadge = document.getElementById('delivery-sub-badge');
      var runnerTrackBar = document.getElementById('runner-track-bar');
      var exploreBtn = document.getElementById('explore-snacks-btn');
      var exploreHint = document.getElementById('explore-status-hint');
      var wingEta = document.getElementById('wing-eta');
      var wingNote = document.getElementById('wing-note');

      function setExploreEnabled(enabled, hintText) {
        if (exploreBtn) {
          exploreBtn.disabled = !enabled;
          if (enabled) {
            exploreBtn.className = 'inline-flex items-center justify-center gap-gutter-md px-gutter-lg py-gutter-md rounded-sm bg-dark-primary text-dark-on-primary font-label uppercase tracking-wider transition-colors duration-state-change ease-state-change hover:bg-dark-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-primary';
          } else {
            exploreBtn.className = 'inline-flex items-center justify-center gap-gutter-md px-gutter-lg py-gutter-md rounded-sm bg-dark-surface-container-high text-dark-on-surface-variant font-label uppercase tracking-wider opacity-50 cursor-not-allowed';
          }
        }
        if (exploreHint) {
          if (enabled || !hintText) {
            exploreHint.hidden = true;
          } else {
            exploreHint.textContent = hintText;
            exploreHint.hidden = false;
          }
        }
      }

      var deliveryResumeBox = document.getElementById('delivery-resume-box');
      var deliveryResumeTime = document.getElementById('delivery-resume-time');
      try {
        var savedAdmin = localStorage.getItem('munchboxAdminState');
        if (savedAdmin) {
          var parsed = JSON.parse(savedAdmin);
          if (typeof parsed.ordersAvailable === 'boolean') adminState.ordersAvailable = parsed.ordersAvailable;
          if (typeof parsed.deliveryAvailable === 'boolean') adminState.deliveryAvailable = parsed.deliveryAvailable;
          if (parsed.restartTime) adminState.restartTime = parsed.restartTime;
          if (parsed.roomNumber) adminState.roomNumber = parsed.roomNumber;
          if (parsed.ordersRestartTime) adminState.ordersRestartTime = parsed.ordersRestartTime;
        }
      } catch (e) {}

      function renderState() {
        var isAnnex = activeWing === 'Annex';

        if (isAnnex) {
          if (ordersBox) ordersBox.className = 'w-full rounded-sm bg-dark-surface-container border border-dark-outline-variant p-gutter-md flex items-center justify-between gap-gutter-md opacity-50 pointer-events-none transition-opacity duration-state-change ease-state-change';
          if (ordersIcon) {
            ordersIcon.textContent = 'inventory_2';
            ordersIcon.className = 'material-symbols-outlined text-title-md text-dark-on-surface-variant';
          }
          if (ordersHeadline) ordersHeadline.textContent = 'Orders Disabled · Annex';
          if (ordersTimingBox) ordersTimingBox.hidden = true;
          if (deliveryResumeBox) deliveryResumeBox.hidden = true;
          if (pickupRoomBox) pickupRoomBox.hidden = true;

          if (deliveryBadge) deliveryBadge.hidden = false;
          if (pulseRing) pulseRing.className = 'hidden';
          if (pulseDot) pulseDot.className = 'relative inline-flex rounded-full h-2 w-2 bg-dark-on-surface-variant';
          if (statusPill) {
            statusPill.textContent = 'Soon';
            statusPill.className = 'font-label text-label-sm uppercase text-dark-on-surface-variant';
          }

          if (deliveryBanner) {
            deliveryBanner.hidden = false;
            deliveryBanner.className = 'relative overflow-hidden rounded-sm bg-dark-surface-container border border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-sm opacity-50 pointer-events-none transition-opacity duration-state-change ease-state-change';
          }
          if (deliveryIcon) {
            deliveryIcon.textContent = 'electric_moped';
            deliveryIcon.className = 'material-symbols-outlined text-title-md text-dark-on-surface-variant';
          }
          if (deliveryHeadline) deliveryHeadline.textContent = 'Delivery Disabled · Annex';
          if (deliverySubBadge) deliverySubBadge.textContent = 'SOON';
          if (runnerTrackBar) runnerTrackBar.className = 'h-full w-full bg-dark-outline-variant rounded-full';

          setExploreEnabled(false, 'It would be available soon.');
          if (wingEta) wingEta.textContent = 'Soon';
          if (wingNote) wingNote.textContent = 'Annex: It would be available soon.';
          return;
        }

        if (ordersBox) ordersBox.className = 'w-full rounded-sm bg-dark-surface-container border border-dark-outline-variant p-gutter-md flex items-center justify-between gap-gutter-md transition-opacity duration-state-change ease-state-change';

        if (!adminState.ordersAvailable) {
          if (ordersIcon) {
            ordersIcon.textContent = 'schedule';
            ordersIcon.className = 'material-symbols-outlined text-title-md text-error';
          }
          if (ordersHeadline) ordersHeadline.textContent = 'Orders Not Available';
          if (ordersTimingBox) ordersTimingBox.hidden = false;
          if (ordersResumeTime) ordersResumeTime.textContent = adminState.ordersRestartTime || 'Not set';
          if (deliveryResumeBox) deliveryResumeBox.hidden = true;
          if (pickupRoomBox) pickupRoomBox.hidden = true;
          if (deliveryBanner) deliveryBanner.hidden = true;
          if (deliveryBadge) deliveryBadge.hidden = true;
          setExploreEnabled(false, 'We would come back soon.');
          if (wingEta) wingEta.textContent = '--';
          if (wingNote) wingNote.textContent = activeWing + ': Orders are currently closed.';
          return;
        }

        if (ordersIcon) {
          ordersIcon.textContent = 'inventory_2';
          ordersIcon.className = 'material-symbols-outlined text-title-md text-success';
        }
        if (ordersHeadline) ordersHeadline.textContent = 'Orders Available';
        if (ordersTimingBox) ordersTimingBox.hidden = true;
        if (deliveryBanner) {
          deliveryBanner.hidden = false;
          deliveryBanner.className = 'relative overflow-hidden rounded-sm bg-dark-surface-container border border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-sm transition-opacity duration-state-change ease-state-change';
        }
        if (deliveryBadge) deliveryBadge.hidden = false;

        if (adminState.deliveryAvailable) {
          if (deliveryResumeBox) deliveryResumeBox.hidden = true;
          if (pickupRoomBox) pickupRoomBox.hidden = true;
          if (pulseRing) pulseRing.className = 'animate-delivery-pulse absolute inline-flex h-full w-full rounded-full bg-success opacity-75';
          if (pulseDot) pulseDot.className = 'relative inline-flex rounded-full h-2 w-2 bg-success';
          if (statusPill) {
            statusPill.textContent = 'Available';
            statusPill.className = 'font-label text-label-sm uppercase text-success';
          }
          if (deliveryIcon) {
            deliveryIcon.textContent = 'electric_moped';
            deliveryIcon.className = 'material-symbols-outlined text-title-md text-success';
          }
          if (deliveryHeadline) deliveryHeadline.textContent = 'Delivery Available';
          if (deliverySubBadge) deliverySubBadge.textContent = 'LIVE';
          if (runnerTrackBar) runnerTrackBar.className = 'animate-runner-sweep h-full w-1/3 bg-success rounded-full';
          setExploreEnabled(true, '');
          if (wingEta) wingEta.textContent = activeEta;
          if (wingNote) wingNote.textContent = activeWing + ': ' + activeNote;
        } else {
          var resumeAt = adminState.restartTime || '10:30 PM';
          if (deliveryResumeBox) deliveryResumeBox.hidden = false;
          if (deliveryResumeTime) deliveryResumeTime.textContent = resumeAt;
          if (pickupRoomBox) pickupRoomBox.hidden = false;
          if (pickupRoomNumber) pickupRoomNumber.textContent = adminState.roomNumber || 'TBD';
          if (pulseRing) pulseRing.className = 'hidden';
          if (pulseDot) pulseDot.className = 'relative inline-flex rounded-full h-2 w-2 bg-error';
          if (statusPill) {
            statusPill.textContent = 'Unavailable';
            statusPill.className = 'font-label text-label-sm uppercase text-error';
          }
          if (deliveryIcon) {
            deliveryIcon.textContent = 'pause_circle';
            deliveryIcon.className = 'material-symbols-outlined text-title-md text-error';
          }
          if (deliveryHeadline) deliveryHeadline.textContent = 'Delivery Not Available';
          if (deliverySubBadge) deliverySubBadge.textContent = 'PAUSED';
          if (runnerTrackBar) runnerTrackBar.className = 'h-full w-full bg-error opacity-30 rounded-full';
          setExploreEnabled(false, 'Delivery paused · Resumes at ' + resumeAt + '.');
          if (wingEta) wingEta.textContent = '--';
          if (wingNote) wingNote.textContent = 'Noyyal: Runner resumes at ' + resumeAt + '.';
        }
      }

      document.querySelectorAll('.wing-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          document.querySelectorAll('.wing-btn').forEach(function (b) {
            b.className = 'wing-btn px-gutter-md py-gutter-sm rounded-sm bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant hover:text-dark-on-surface font-label text-label-lg transition-colors duration-state-change ease-state-change';
          });
          btn.className = 'wing-btn px-gutter-md py-gutter-sm rounded-sm bg-dark-primary text-dark-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change';
          activeWing = btn.getAttribute('data-wing') || 'Noyyal';
          activeEta = btn.getAttribute('data-eta') || '8 min';
          activeNote = btn.getAttribute('data-note') || '';
          renderState();
        });
      });

      var bagBtn = document.getElementById('bag-button');
      if (bagBtn) {
        bagBtn.addEventListener('click', function () {
          window.location.href = 'cart.html';
        });
      }

      if (exploreBtn) {
        exploreBtn.addEventListener('click', function () {
          if (!exploreBtn.disabled) {
            window.location.href = 'stock.html';
          }
        });
      }

      document.querySelectorAll('.admin-settings-btn').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.preventDefault();
          var target = btn.getAttribute('href');
          var icon = btn.querySelector('.admin-settings-icon');
          if (icon) {
            icon.style.transform = 'rotate(180deg) scale(1.15)';
          }
          setTimeout(function () {
            if (target) window.location.href = target;
          }, 220);
        });
      });

      renderState();
    })();
