/* ==========================================================================
   Mariem Abdelhedi — Portfolio Interactions, Lightbox & Portfolio Assistant
   ========================================================================== */

(() => {
  'use strict';

  // Footer Year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Mobile Navigation
  const menuBtn = document.getElementById('menu');
  const nav = document.getElementById('nav');

  function setMenuOpen(open) {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.innerHTML = open
      ? '<i class="fa-solid fa-xmark"></i>'
      : '<i class="fa-solid fa-bars"></i>';
  }

  menuBtn.addEventListener('click', () => {
    setMenuOpen(!nav.classList.contains('open'));
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  // Scroll Progress, Active Nav & Back-to-Top
  const progressBar = document.getElementById('scrollProgress');
  const topButton = document.getElementById('backToTop');
  const sectionLinks = [...document.querySelectorAll('#nav a[href^="#"]')];
  const pageSections = sectionLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  function updatePageUI() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = (maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0) + '%';
    topButton.classList.toggle('visible', window.scrollY > 480);

    let currentId = 'home';
    pageSections.forEach((sec) => {
      if (window.scrollY >= sec.offsetTop - 160) {
        currentId = sec.id;
      }
    });

    sectionLinks.forEach((a) => {
      a.classList.toggle('active', a.getAttribute('href') === `#${currentId}`);
    });
  }

  window.addEventListener('scroll', updatePageUI, { passive: true });
  window.addEventListener('resize', updatePageUI);
  updatePageUI();

  topButton.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Reveal on Scroll
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('show');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  // Toast Helper
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  // Copy Email Button
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.dataset.email;
      try {
        await navigator.clipboard.writeText(email);
        showToast('Email copied: ' + email);
      } catch {
        showToast('Email: ' + email);
      }
    });
  }

  // ========================================================================
  // PDF.js Rendering for HCF Certificate (with graceful iframe fallback)
  // ========================================================================
  let hcfCachedDataUrl = null;

  async function renderPdfToCanvas(pdfUrl, canvas, scale = 1.6) {
    if (typeof pdfjsLib === 'undefined') {
      throw new Error('PDF.js not loaded');
    }
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    const pdf = await pdfjsLib.getDocument(pdfUrl).promise;
    const page = await pdf.getPage(1);
    const viewport = page.getViewport({ scale });

    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext('2d');
    await page.render({ canvasContext: ctx, viewport }).promise;
    return canvas;
  }

  async function initHcfThumbnail() {
    const container = document.getElementById('hcfThumbContainer');
    const canvas = document.getElementById('hcfThumbCanvas');
    if (!container || !canvas) return;

    try {
      await renderPdfToCanvas('assets/cert-hcf.pdf', canvas, 1.5);
      hcfCachedDataUrl = canvas.toDataURL('image/png');
    } catch {
      const iframe = document.createElement('iframe');
      iframe.src = 'assets/cert-hcf.pdf#toolbar=0&navpanes=0&scrollbar=0&view=Fit';
      iframe.title = 'Hedera Certified Foundation HCF Certificate';
      canvas.replaceWith(iframe);
    }
  }

  initHcfThumbnail();

  // ========================================================================
  // Certificate Lightbox Modal
  // ========================================================================
  const lightbox = document.getElementById('lightbox');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxMeta = document.getElementById('lightboxMeta');
  const lightboxStage = document.getElementById('lightboxStage');
  const lightboxNav = document.getElementById('lightboxNav');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxOpenOriginal = document.getElementById('lightboxOpenOriginal');

  const certCards = [...document.querySelectorAll('.cert-card')];
  let activeCertIndex = -1;

  function openCertificateAt(index) {
    const safeIndex = (index + certCards.length) % certCards.length;
    activeCertIndex = safeIndex;
    const card = certCards[safeIndex];
    const title = card.dataset.title;
    const meta = `${card.dataset.issuer} · Completed ${card.dataset.date}`;
    const type = card.dataset.type;
    const src = card.dataset.src;

    lightboxTitle.textContent = title;
    lightboxMeta.textContent = meta;
    lightboxOpenOriginal.href = src;
    lightboxNav.style.display = 'flex';
    lightboxStage.innerHTML = '';

    if (type === 'image') {
      const img = document.createElement('img');
      img.src = src;
      img.alt = title;
      lightboxStage.appendChild(img);
    } else if (type === 'pdf') {
      if (hcfCachedDataUrl) {
        const img = document.createElement('img');
        img.src = hcfCachedDataUrl;
        img.alt = title;
        lightboxStage.appendChild(img);
      } else {
        const iframe = document.createElement('iframe');
        iframe.src = `${src}#toolbar=1&view=Fit`;
        iframe.title = title;
        lightboxStage.appendChild(iframe);
      }
    }

    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lightboxClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    activeCertIndex = -1;
  }

  certCards.forEach((card, idx) => {
    card.addEventListener('click', () => openCertificateAt(idx));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openCertificateAt(idx);
      }
    });
  });

  lightboxPrev.addEventListener('click', () => {
    if (activeCertIndex >= 0) openCertificateAt(activeCertIndex - 1);
  });

  lightboxNext.addEventListener('click', () => {
    if (activeCertIndex >= 0) openCertificateAt(activeCertIndex + 1);
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft' && activeCertIndex >= 0) openCertificateAt(activeCertIndex - 1);
    if (e.key === 'ArrowRight' && activeCertIndex >= 0) openCertificateAt(activeCertIndex + 1);
  });

  // ========================================================================
  // Portfolio Assistant Chatbot
  // ========================================================================
  const chatbotToggle = document.getElementById('chatbotToggle');
  const chatbotWindow = document.getElementById('chatbotWindow');
  const chatbotClose = document.getElementById('chatbotClose');
  const chatbotReset = document.getElementById('chatbotReset');
  const chatbotMessages = document.getElementById('chatbotMessages');
  const chatbotForm = document.getElementById('chatbotForm');
  const chatbotInput = document.getElementById('chatbotInput');
  const chatbotChips = document.getElementById('chatbotChips');

  function setChatbotOpen(open) {
    chatbotWindow.classList.toggle('open', open);
    chatbotWindow.setAttribute('aria-hidden', String(!open));
    chatbotToggle.setAttribute('aria-expanded', String(open));
    if (open) {
      setTimeout(() => chatbotInput.focus(), 220);
    }
  }

  function appendChatMessage(sender, html) {
    const msg = document.createElement('div');
    msg.className = `chat-msg ${sender}`;

    if (sender === 'bot') {
      const avatar = document.createElement('div');
      avatar.className = 'chat-msg-avatar';
      avatar.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><use href="#portfolio-bot-icon"/></svg>';
      msg.appendChild(avatar);
    }

    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble';
    bubble.innerHTML = html;
    msg.appendChild(bubble);

    chatbotMessages.appendChild(msg);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
  }

  function initChatWelcome() {
    chatbotMessages.innerHTML = '';
    appendChatMessage(
      'bot',
      'Hello! 👋 I’m <strong>Mariem’s Portfolio Assistant</strong>. Ask me anything about her <strong>education, skills &amp; tools, certifications, projects, or internship availability</strong>!'
    );
  }

  function generateBotReply(rawQuery) {
    const q = rawQuery.toLowerCase();

    if (/certif|hedera|hcf|hcda|hbf|hashgraph|git|badge|diplom/.test(q)) {
      return 'Mariem holds <strong>4 verified certificates</strong>:<br>• <strong>HCF</strong> – Hedera Certified Foundation (21 Nov 2026)<br>• <strong>HCDA</strong> – Hedera Certified Developer Associate (22 Nov 2026)<br>• <strong>HBF</strong> – Hedera Business Foundation (23 Nov 2026)<br>• <strong>Git Training</strong> – Certificate of Presence, InfoLab ESSECT (26 Feb 2026). <a href="#certifications">View certificates →</a>';
    }

    if (/skill|tech|tool|stack|program|web|database|sql|java|php|c#|office|visual studio|ollama/.test(q) && !/speak|arabic|french|english|langue/.test(q)) {
      return 'Mariem’s toolkit includes:<br>• <strong>Programming &amp; Web:</strong> C, C#, Java, JavaScript, PHP, HTML5 &amp; CSS3, Tailwind CSS<br>• <strong>Databases &amp; CS:</strong> SQL, MySQL, Algorithms, Data Structures, Information Systems<br>• <strong>IT Tools:</strong> Visual Studio, VS Code, Git, GitHub, Code::Blocks, Ollama, Microsoft Office (Word, PowerPoint, Excel)<br>• <strong>Web3:</strong> DLT, Blockchain, Hashgraph, Hedera. <a href="#skills">Explore skills →</a>';
    }

    if (/project|nextskill|careerquest|task|portfolio|work/.test(q)) {
      return 'Her featured projects include:<br>1. <strong>NextSkill</strong> – Full-stack skill-sharing platform (PHP, MySQL, HTML/CSS, JS)<br>2. <strong>CareerQuest – Vivid 2026</strong> – Career-orientation app with local Ollama AI Coach<br>3. <strong>Task Management System</strong> – Dynamic linked-list system in C<br>4. <strong>Blockchain &amp; Web3</strong> – Hedera &amp; DLT exploration. <a href="#projects">See projects →</a>';
    }

    if (/intern|stage|stb|bank|experience|availab|hire|recruit|job/.test(q)) {
      return 'Mariem is <strong>actively seeking an internship</strong> in IT, web development, or digital solutions! She previously completed a 1-month internship at <strong>STB Bank</strong> (Hammam Lif Branch, June 2026). <a href="#contact">Contact her →</a>';
    }

    if (/educat|essect|study|degree|bac|school|univ/.test(q)) {
      return 'Mariem is pursuing a <strong>Bachelor’s Degree in Business Computing (E-Business)</strong> at <strong>ESSECT</strong> (2025 – Present), following her <strong>Baccalaureate in Mathematics</strong> at Lycée Ibn Rachik Ezzahra (2025). <a href="#education">View education →</a>';
    }

    if (/contact|email|mail|phone|tel|linkedin|reach|connect|location|tunis/.test(q)) {
      return 'You can reach Mariem in <strong>Boumhal El Bassatine, Ben Arous, Tunis</strong>:<br>• <strong>Email:</strong> mariemabdelhedi27@gmail.com<br>• <strong>Phone:</strong> +216 99 055 194<br>• <strong>LinkedIn:</strong> <a href="https://www.linkedin.com/in/mariem-abdelhedi-5405b3425" target="_blank" rel="noopener">Mariem Abdelhedi</a><br><a href="#contact">Go to Contact →</a>';
    }

    if (/speak|arabic|french|english|langue|activit|infolab|interest|travel/.test(q)) {
      return 'Mariem speaks <strong>Arabic (Native)</strong>, <strong>French (B1/B2)</strong>, and <strong>English (A2/B1)</strong>. She is an active member of the <strong>InfoLab Club Event Department</strong> (since Nov 2026) and enjoys new technologies and travel. <a href="#activities">See activities →</a>';
    }

    if (/who|about|mariem|bonjour|hello|hi|salut|present/.test(q)) {
      return '<strong>Mariem Abdelhedi</strong> is a 2nd-year Business Computing (E-Business) student at ESSECT passionate about software development, web technologies, and information systems, currently seeking an internship. <a href="#about">Read About Me →</a>';
    }

    return 'I can help you explore Mariem’s <strong>education</strong>, <strong>skills &amp; IT tools</strong>, <strong>4 certificates</strong>, <strong>projects</strong>, <strong>STB Bank experience</strong>, or <strong>contact details</strong>. Try one of the quick topics below!';
  }

  function handleUserQuery(text) {
    const trimmed = text.trim();
    if (!trimmed) return;
    appendChatMessage('user', trimmed.replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c])));
    setTimeout(() => {
      appendChatMessage('bot', generateBotReply(trimmed));
    }, 260);
  }

  initChatWelcome();

  chatbotToggle.addEventListener('click', () => {
    setChatbotOpen(!chatbotWindow.classList.contains('open'));
  });

  chatbotClose.addEventListener('click', () => setChatbotOpen(false));
  chatbotReset.addEventListener('click', initChatWelcome);

  chatbotForm.addEventListener('submit', (e) => {
    e.preventDefault();
    handleUserQuery(chatbotInput.value);
    chatbotInput.value = '';
  });

  chatbotChips.querySelectorAll('.chat-chip').forEach((chip) => {
    chip.addEventListener('click', () => handleUserQuery(chip.dataset.prompt));
  });

  chatbotMessages.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (link && window.innerWidth < 640) {
      setChatbotOpen(false);
    }
  });
})();
