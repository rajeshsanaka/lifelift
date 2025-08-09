document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('donation-form');
    const methodSelect = document.getElementById('method');
    const cardFields = document.getElementById('card-fields');
    const upiSection = document.getElementById('upi-section');
    const upiImg = document.getElementById('upi-qr');
  
    const cardName = document.getElementById('card-name');
    const cardNumber = document.getElementById('card-number');
    const expiry = document.getElementById('expiry');
    const cvv = document.getElementById('cvv');
    const donationMsg = document.getElementById('donation-msg');
  
    if (!form || !methodSelect) return;
  
    const isCard = () => (methodSelect.value || '').toLowerCase() === 'card';
    const isUpi = () => (methodSelect.value || '').toLowerCase() === 'upi';
  
    function setCardVisibility(visible) {
      if (!cardFields) return;
      cardFields.classList.toggle('hidden', !visible);
      [cardName, cardNumber, expiry, cvv].forEach((el) => {
        if (!el) return;
        if (visible) {
          el.setAttribute('required', 'true');
        } else {
          el.removeAttribute('required');
          el.setCustomValidity('');
        }
      });
    }
  
    function ensureUpiQr() {
      if (!upiImg) return;
  
      const onErrorOnce = () => {
        const vpa = upiImg.getAttribute('data-upi-vpa') || 'yourvpa@upi';
        const name = encodeURIComponent(upiImg.getAttribute('data-upi-name') || 'HopeBridge');
        const amount = document.getElementById('amount')?.value || '';
        const note = encodeURIComponent(document.getElementById('note')?.value || 'Donation');
  
        const upiIntent = `upi://pay?pa=${encodeURIComponent(vpa)}&pn=${name}${amount ? `&am=${encodeURIComponent(amount)}` : ''}&tn=${note}`;
        const api = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(upiIntent)}`;
  
        upiImg.src = api;
      };
  
      // Attach a one-time error handler if current src is local file
      if (
        /assets\/(.*)upi-qr\.(png|jpg|jpeg|webp|svg)$/i.test(upiImg.src) ||
        upiImg.getAttribute('src') === 'assets/upi-qr.png'
      ) {
        upiImg.addEventListener('error', onErrorOnce, { once: true });
      }
    }
  
    // Initial state
    setCardVisibility(isCard());
    upiSection && upiSection.classList.toggle('hidden', !isUpi());
    ensureUpiQr();
  
    // Toggle on method change
    methodSelect.addEventListener('change', () => {
      setCardVisibility(isCard());
      if (upiSection) upiSection.classList.toggle('hidden', !isUpi());
      ensureUpiQr();
    });
  
    function validateCardFields() {
      if (!isCard()) return true;
  
      const numberOk = /^(?:\d[\s-]?){12,19}$/.test((cardNumber?.value || '').replace(/-/g, ''));
      const nameOk = (cardName?.value || '').trim().length >= 2;
      const expiryOk = /^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry?.value || '');
      const cvvOk = /^\d{3,4}$/.test(cvv?.value || '');
  
      cardNumber && cardNumber.setCustomValidity(numberOk ? '' : 'Enter a valid card number');
      cardName && cardName.setCustomValidity(nameOk ? '' : 'Enter the cardholder name');
      expiry && expiry.setCustomValidity(expiryOk ? '' : 'Use MM/YY format');
      cvv && cvv.setCustomValidity(cvvOk ? '' : 'CVV must be 3 or 4 digits');
  
      return numberOk && nameOk && expiryOk && cvvOk;
    }
  
    form.addEventListener('submit', (e) => {
      if (isCard()) {
        if (cardFields?.classList.contains('hidden')) {
          e.preventDefault();
          setCardVisibility(true);
          cardNumber?.focus();
          return;
        }
  
        if (!validateCardFields()) {
          e.preventDefault();
          form.reportValidity();
          return;
        }
      } else {
        setCardVisibility(false);
      }
  
      // Toggle UPI section appropriately and ensure QR visibility
      if (upiSection) upiSection.classList.toggle('hidden', !isUpi());
      ensureUpiQr();
  
      // Demo: prevent actual submission and show success
      e.preventDefault();
      donationMsg?.classList.remove('hidden');
      donationMsg?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  
    // Optional: mobile nav toggle
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.getElementById('nav-menu');
    hamburger?.addEventListener('click', () => {
      const expanded = hamburger.getAttribute('aria-expanded') === 'true';
      hamburger.setAttribute('aria-expanded', String(!expanded));
      navMenu?.classList.toggle('open');
    });
  });
  