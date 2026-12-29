document.addEventListener('DOMContentLoaded', () => {
  const MENU = document.getElementById('menu');

  function toggleSidebar(e) {
    if (e.target.id === 'menu' && !e.target.classList.contains('act')) {
      e.preventDefault();
      MENU.classList.toggle('act');
    } else MENU.classList.remove('act');
    animation ? stop() : start();
  }

  document.addEventListener('click', toggleSidebar);
  const header = document.getElementById('header');
  const canvas = document.getElementById('canvas');
  canvas.width = header.offsetWidth;
  canvas.height = header.offsetHeight;
  const c = canvas.getContext('2d');
  window.addEventListener('resize', function () {
    canvas.width = header.offsetWidth;
    canvas.height = header.offsetHeight;
    init();
    start();
  });

  const colorArray = ['#c6d5ff33', '#ffffff33', '#ffffee33'];

  function Circle(x, y, dx, dy, radius) {
    this.x = x;
    this.y = y;
    this.dx = dx;
    this.dy = dy;
    this.radius = radius;
    this.minRadius = radius;
    this.color = colorArray[Math.floor(Math.random() * colorArray.length)];

    this.draw = function () {
      c.beginPath();
      c.arc(this.x, this.y, this.radius, 0, Math.PI * 2, false);
      c.strokeStyle = '#fff';
      c.lineWidth = 0.3;
      c.fillStyle = this.color;
      c.stroke();
      c.fill();
    };

    this.update = function () {
      if (this.y + this.radius < 0 || this.y - this.radius < 0) {
        this.y = canvas.height;
      }
      this.x += Math.random() * 0.2 * (Math.round(Math.random()) ? 1 : -1);
      this.y -= 0.4;
      this.draw();
    };
  }

  let circleArray = [];

  function init() {
    circleArray = [];
    for (let i = 0; i < 777; ++i) {
      const radius = Math.random() * 7;
      const x = Math.random() * (canvas.offsetWidth - radius * 2) + radius;
      const y = Math.random() * (canvas.offsetHeight - radius * 2) + radius;
      const dx = Math.random() * 1;
      const dy = Math.random() * 2;
      circleArray.push(new Circle(x, y, dx, dy, radius));
    }
  }
  init();

  function animate() {
    animation = undefined;
    c.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (let i = 0; i < circleArray.length; ++i) {
      circleArray[i].update();
    }
    start();
  }

  let animation;
  function start() {
    if (!animation) {
      animation = window.requestAnimationFrame(animate);
    }
  }
  start();

  function stop() {
    if (animation) {
      window.cancelAnimationFrame(animation);
      animation = undefined;
    }
  }

  //for the wheel
  const ul = document.querySelector('.wheel-list');
  const textInput = document.getElementById('text-input');
  const paypalBtn = document.getElementById('paypal-btn'); // Bottom spun-amount button

  const PAYPAL_EMAIL = 'kostas.sliazas@gmail.com'; // Your personal PayPal email
  const CURRENCY_CODE = 'EUR';

  let begin = 0;
  let isSpinning = false;
  let lastSpunAmount = null;

  computeRadius();
  resetPayPalButton();

  document.addEventListener('click', handleDocumentClick);

  function handleDocumentClick(event) {
    const target = event.target;

    if (target.closest('#ok')) handleOkClick();
    else if (target.closest('#close')) toggleVisibility('text-wrap', false);
    else if (target.closest('#toggle')) handleToggleClick();
    else if (target.closest('#labels')) handleLabelClick(target.closest('#labels'));
    else if (target.closest('#paypal-btn')) handlePayPalClick();
    else if (target.closest('[data-share]')) handleShareClick(target.closest('[data-share]'));
  }

  function handleOkClick() {
    const textWrap = document.getElementById('text-wrap');
    toggleVisibility(textWrap, false);
    ul.innerHTML = '';
    updateInputs();
    computeRadius();
    lastSpunAmount = null;
    resetPayPalButton();
  }

  function handleToggleClick() {
    const textWrap = document.getElementById('text-wrap');
    toggleVisibility(textWrap, true);
    setTimeout(() => textInput?.focus(), 50);
  }

  function handleLabelClick(label) {
    if (isSpinning) return;
    const listItems = ul.querySelectorAll('li');
    if (!listItems.length) return;

    isSpinning = true;
    resetPayPalButton();

    const inputs = Array.from(document.querySelectorAll('input'));
    inputs.forEach((input) => {
      input.disabled = true;
    });

    const previousText = label.innerText;
    label.innerText = 'Please wait...';

    const randomTime = rand(3000, 7777);
    const rotationAngle = begin + rand(720, 9999);
    begin = rotationAngle;

    ul.style.transitionDuration = `${randomTime / 1000}s`;
    ul.style.transform = `rotate3d(0, 0, 1, ${rotationAngle}deg)`;

    setTimeout(() => {
      const currentInputs = Array.from(document.querySelectorAll('input'));
      currentInputs.forEach((input) => {
        input.checked = false;
        input.disabled = false;
      });

      const winner = computeElementPositions();
      const winnerText = winner ? winner.innerText.trim() : '';
      const amount = parseDonationAmount(winnerText);

      if (amount !== null) {
        lastSpunAmount = amount;
        setPayPalButtonAmount(amount);
        label.innerText = 'Spin again';
      } else {
        label.innerText = previousText === 'Please wait...' ? winnerText || 'No winners' : winnerText;
        resetPayPalButton();
      }

      isSpinning = false;
    }, randomTime);
  }

  function handlePayPalClick() {
    if (lastSpunAmount === null) return;
    const url = buildPersonalPayPalUrl(lastSpunAmount);
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  function buildPersonalPayPalUrl(amount) {
    const params = new URLSearchParams({
      cmd: '_xclick',
      business: PAYPAL_EMAIL,
      item_name: 'Wheel Spin Support', // Shown on the PayPal checkout screen
      amount: amount.toFixed(2),
      currency_code: CURRENCY_CODE
    });
    return `https://www.paypal.com/cgi-bin/webscr?${params.toString()}`;
  }

  function parseDonationAmount(rawText) {
    if (!rawText) return null;
    const match = rawText.match(/(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?/);
    if (!match) return null;
    const value = Number.parseFloat(match[0].replace(/,/g, ''));
    return Number.isFinite(value) && value > 0 ? value : null;
  }

  function setPayPalButtonAmount(amount) {
    if (!paypalBtn) return;
    paypalBtn.disabled = false;
    paypalBtn.hidden = false;
    paypalBtn.classList.remove('invisible');
    paypalBtn.textContent = `Donate $${amount.toFixed(2)}`;
    paypalBtn.dataset.amount = amount.toFixed(2);
  }

  function resetPayPalButton() {
    if (!paypalBtn) return;
    paypalBtn.disabled = true;
    paypalBtn.hidden = false;
    paypalBtn.classList.add('invisible');
    delete paypalBtn.dataset.amount;
  }

  function toggleVisibility(elementIdOrElement, isVisible) {
    const element = typeof elementIdOrElement === 'string' ? document.getElementById(elementIdOrElement) : elementIdOrElement;

    if (element) {
      element.classList.toggle('hide', !isVisible);
    }
  }

  function computeRadius() {
    const listItems = Array.from(ul.querySelectorAll('li'));
    if (!listItems.length) return;
    const rotationAngle = 360 / listItems.length;

    listItems.forEach((item, index) => {
      item.style.transform = `rotate3d(0, 0, 1, ${rotationAngle * index}deg)`;
    });
  }

  function computeElementPositions() {
    const spans = Array.from(ul.querySelectorAll('span'));
    if (!spans.length) return null;

    // Largest `top` = closest to the bottom pointer
    return spans.reduce((bestSpan, currentSpan) => (currentSpan.getBoundingClientRect().top > bestSpan.getBoundingClientRect().top ? currentSpan : bestSpan));
  }

  function rand(min, max) {
    return Math.floor(Math.random() * (max - min)) + Math.ceil(min);
  }

  function updateInputs() {
    const text = textInput.value.trim();
    const filters = text.split(/[\s,]+/).filter((word) => word.length > 0);

    filters.forEach((word) => {
      const li = document.createElement('li');
      const span = document.createElement('span');
      span.innerText = word;
      li.appendChild(span);
      ul.appendChild(li);
    });
  }

  function handleShareClick(btn) {
    const network = btn.dataset.share;
    const pageUrl = window.location.href;
    const shareText = lastSpunAmount !== null ? `I just spun $${lastSpunAmount.toFixed(2)} on the donation wheel! Try your luck:` : 'Try the donation wheel — way more fun than a boring donate button!';

    const encodedUrl = encodeURIComponent(pageUrl);
    const encodedText = encodeURIComponent(shareText);

    if (network === 'x') {
      window.open(`https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`, '_blank', 'noopener,noreferrer');
    } else if (network === 'facebook') {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`, '_blank', 'noopener,noreferrer');
    } else if (network === 'whatsapp') {
      window.open(`https://wa.me/?text=${encodedText}%20${encodedUrl}`, '_blank', 'noopener,noreferrer');
    } else if (network === 'copy') {
      const original = btn.textContent;
      navigator.clipboard
        ?.writeText(pageUrl)
        .then(() => {
          btn.textContent = 'Copied!';
          setTimeout(() => {
            btn.textContent = original;
          }, 1500);
        })
        .catch(() => {
          prompt('Copy this link:', pageUrl);
        });
    }
  }
});
