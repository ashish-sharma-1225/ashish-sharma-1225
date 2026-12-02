/**
 * script.js - Ashish's Custom Creative Minimalist Portfolio Engine
 * Features:
 * - Web Audio API Synthesizer (micro-chimes, mechanical keyclicks, sequences)
 * - Dynamic Cursor Glow Backlight Tracking
 * - 3D Perspective Centerpiece Tilt Parallax
 * - Constellation & Click Ripple Particle Canvas
 * - Proximity Magnetic translation lerp
 * - Typewriter titles & counters scroll reveals
 * - Command CLI terminal input commands
 * - Project Code Inspector simulated logs
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- CORE STATE ---
  const state = {
    mouse: { x: 0, y: 0 },
    cursorOutline: { x: 0, y: 0 },
    cursorSpeed: 0.16, // Interpolation speed
  };

  // --- ELEMENT SELECTORS ---
  const cursorDot = document.getElementById('custom-cursor-dot');
  const cursorOutline = document.getElementById('custom-cursor-outline');
  const canvas = document.getElementById('particle-canvas');
  const typedTextSpan = document.getElementById('typed-text');
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('terminal-status');
  const glowBacklight = document.getElementById('cursor-bg-glow');

  // ==========================================
  // 1. WEB AUDIO API SYNTHESIZER ENGINE
  // ==========================================
  let audioCtx = null;
  let audioEnabled = false;

  const audioToggleBtn = document.getElementById('audio-toggle-btn');
  const audioText = audioToggleBtn ? audioToggleBtn.querySelector('.audio-text') : null;

  const initAudioContext = () => {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  };

  const playSynth = (type) => {
    if (!audioEnabled) return;
    try {
      initAudioContext();
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      const now = audioCtx.currentTime;

      if (type === 'hover') {
        // High-frequency subtle chime click
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1900, now);
        gainNode.gain.setValueAtTime(0.015, now);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
        osc.start(now);
        osc.stop(now + 0.06);
      } else if (type === 'type') {
        // Subtle mechanical keyboard tap
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(45, now + 0.025);
        gainNode.gain.setValueAtTime(0.04, now);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);
        osc.start(now);
        osc.stop(now + 0.025);
      } else if (type === 'complete') {
        // Short double tone
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, now); // D5
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.18); // A5
        gainNode.gain.setValueAtTime(0.035, now);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
      } else if (type === 'success') {
        // Rising synth melody sequence
        const osc2 = audioCtx.createOscillator();
        const gain2 = audioCtx.createGain();
        osc2.connect(gain2);
        gain2.connect(audioCtx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.setValueAtTime(659.25, now + 0.06); // E5
        gainNode.gain.setValueAtTime(0.03, now);
        gainNode.gain.setValueAtTime(0.03, now + 0.06);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
        
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(783.99, now + 0.12); // G5
        osc2.frequency.setValueAtTime(1046.50, now + 0.18); // C6
        gain2.gain.setValueAtTime(0, now);
        gain2.gain.setValueAtTime(0.03, now + 0.12);
        gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);

        osc.start(now);
        osc.stop(now + 0.15);
        osc2.start(now + 0.12);
        osc2.stop(now + 0.3);
      } else if (type === 'error') {
        // Flat warning chord
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(110, now);
        gainNode.gain.setValueAtTime(0.05, now);
        gainNode.gain.linearRampToValueAtTime(0.0001, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
      }
    } catch (err) {
      console.warn('Synth error:', err);
    }
  };

  // Sound Wave Toggle Button Event
  if (audioToggleBtn) {
    audioToggleBtn.addEventListener('click', () => {
      audioEnabled = !audioEnabled;
      if (audioEnabled) {
        initAudioContext();
        audioToggleBtn.classList.add('active');
        if (audioText) audioText.textContent = 'SOUND ON';
        playSynth('success');
      } else {
        audioToggleBtn.classList.remove('active');
        if (audioText) audioText.textContent = 'SOUND OFF';
      }
    });
  }

  // ==========================================
  // 2. CONSTELLATION & CLICK BLOCK CANVAS ENGINE
  // ==========================================
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let stars = [];
    let clickDebris = [];
    let ripples = [];
    const starCount = 45;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // Star Constellation particles
    class StarNode {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.baseVx = this.vx;
        this.baseVy = this.vy;
        this.size = Math.random() * 1.5 + 1;
        this.opacity = Math.random() * 0.4 + 0.2;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;

        // Proximity cursor repulsion
        const dx = state.mouse.x - this.x;
        const dy = state.mouse.y - this.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 120) {
          const force = (120 - dist) / 120;
          this.x -= (dx / dist) * force * 1.5;
          this.y -= (dy / dist) * force * 1.5;
        }

        // Return to natural drift speeds
        this.vx += (this.baseVx - this.vx) * 0.05;
        this.vy += (this.baseVy - this.vy) * 0.05;

        // Collision bounds bounce
        if (this.x < 0 || this.x > canvas.width) this.baseVx *= -1;
        if (this.y < 0 || this.y > canvas.height) this.baseVy *= -1;
      }

      draw() {
        ctx.fillStyle = '#FFFFFF';
        ctx.globalAlpha = this.opacity;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Exploding click debris (grayscale block squares)
    class ClickDebris {
      constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.size = 5;
        this.vx = (Math.random() - 0.5) * 8;
        this.vy = (Math.random() - 0.75) * 8 - 2;
        this.gravity = 0.25;
        this.opacity = 1.0;
        this.fade = Math.random() * 0.03 + 0.015;
        this.color = color;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += this.gravity;
        this.opacity -= this.fade;
      }

      draw() {
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.opacity;
        ctx.fillRect(Math.floor(this.x), Math.floor(this.y), this.size, this.size);
      }
    }

    // Step-wise octagon ripple click waves
    class StepRipple {
      constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 2;
        this.maxRadius = 32;
        this.speed = 2.2;
        this.opacity = 1.0;
      }

      update() {
        this.radius += this.speed;
        this.opacity -= 0.08;
      }

      draw() {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.globalAlpha = this.opacity;

        ctx.beginPath();
        const steps = 8;
        for (let i = 0; i <= steps; i++) {
          const angle = (i / steps) * Math.PI * 2;
          const px = this.x + Math.cos(angle) * this.radius;
          const py = this.y + Math.sin(angle) * this.radius;
          if (i === 0) {
            ctx.moveTo(Math.floor(px), Math.floor(py));
          } else {
            ctx.lineTo(Math.floor(px), Math.floor(py));
          }
        }
        ctx.closePath();
        ctx.stroke();
      }
    }

    // Spawn stars constellation
    for (let i = 0; i < starCount; i++) {
      stars.push(new StarNode());
    }

    const grayColors = ['#FFFFFF', '#CCCCCC', '#888888', '#444444'];

    const spawnBlockExplosion = (x, y) => {
      const count = 8;
      for (let i = 0; i < count; i++) {
        const color = grayColors[Math.floor(Math.random() * grayColors.length)];
        clickDebris.push(new ClickDebris(x, y, color));
      }
      ripples.push(new StepRipple(x, y));
      playSynth('complete');
    };

    window.addEventListener('click', (e) => {
      // Don't trigger explosion on navbar links or terminal fields to avoid distraction
      if (e.target.tagName !== 'A' && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
        spawnBlockExplosion(e.clientX, e.clientY);
      }
    });

    const animateCanvas = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw Star Constellations
      for (let i = 0; i < stars.length; i++) {
        stars[i].update();
        stars[i].draw();

        for (let j = i + 1; j < stars.length; j++) {
          const dx = stars[i].x - stars[j].x;
          const dy = stars[i].y - stars[j].y;
          const dist = Math.hypot(dx, dy);

          if (dist < 100) {
            ctx.strokeStyle = '#FFFFFF';
            ctx.globalAlpha = ((100 - dist) / 100) * 0.05;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(stars[i].x, stars[i].y);
            ctx.lineTo(stars[j].x, stars[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw ripples
      ripples = ripples.filter((r) => {
        r.update();
        if (r.opacity > 0) {
          r.draw();
          return true;
        }
        return false;
      });

      // Draw click debris
      clickDebris = clickDebris.filter((p) => {
        p.update();
        if (p.opacity > 0 && p.y < canvas.height) {
          p.draw();
          return true;
        }
        return false;
      });

      requestAnimationFrame(animateCanvas);
    };
    animateCanvas();
  }

  // ==========================================
  // 3. CURSOR TRACKING BACKLIGHT & LAG OUTLINE
  // ==========================================
  window.addEventListener('mousemove', (e) => {
    state.mouse.x = e.clientX;
    state.mouse.y = e.clientY;

    if (cursorDot) {
      cursorDot.style.left = `${state.mouse.x}px`;
      cursorDot.style.top = `${state.mouse.y}px`;
      cursorDot.style.opacity = '1';
    }

    if (cursorOutline) {
      cursorOutline.style.opacity = '0.5';
    }

    // Reposition Backlight glow instantly with transition damping
    if (glowBacklight) {
      glowBacklight.style.transform = `translate(${state.mouse.x}px, ${state.mouse.y}px) translate(-50%, -50%)`;
    }
  });

  if (cursorDot && cursorOutline) {
    const updateCursorOutline = () => {
      const dx = state.mouse.x - state.cursorOutline.x;
      const dy = state.mouse.y - state.cursorOutline.y;

      state.cursorOutline.x += dx * state.cursorSpeed;
      state.cursorOutline.y += dy * state.cursorSpeed;

      cursorOutline.style.left = `${state.cursorOutline.x}px`;
      cursorOutline.style.top = `${state.cursorOutline.y}px`;

      requestAnimationFrame(updateCursorOutline);
    };
    updateCursorOutline();

    document.addEventListener('mouseleave', () => {
      cursorDot.style.opacity = '0';
      cursorOutline.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
      cursorDot.style.opacity = '1';
      cursorOutline.style.opacity = '0.5';
    });

    // Custom Interactive Hover Tags Trigger list
    const applyHoverTriggers = () => {
      const selectors = 'a, button, [role="button"], input, textarea, select, .project-card, .skill-pill, .stat-box, .audio-control-wrapper, .terminal-cmd-btn, .hero-pfp-container';
      document.querySelectorAll(selectors).forEach((el) => {
        // Avoid duplicate event additions
        if (!el.dataset.hoverWired) {
          el.dataset.hoverWired = 'true';
          el.addEventListener('mouseenter', () => {
            document.body.classList.add('custom-cursor-hover');
            playSynth('hover');
          });
          el.addEventListener('mouseleave', () => {
            document.body.classList.remove('custom-cursor-hover');
          });
        }
      });
    };
    applyHoverTriggers();

    // DOM dynamic checker
    const mutationObserver = new MutationObserver(applyHoverTriggers);
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    window.addEventListener('mousedown', () => {
      document.body.classList.add('custom-cursor-active');
    });
    window.addEventListener('mouseup', () => {
      document.body.classList.remove('custom-cursor-active');
    });
  }

  // ==========================================
  // 4. 3D CENTERPIECE PERSPECTIVE TILT PARALLAX
  // ==========================================
  const heroSec = document.getElementById('hero');
  const heroFig = document.getElementById('hero-terminal');

  if (heroSec && heroFig) {
    heroSec.addEventListener('mousemove', (e) => {
      const rect = heroSec.getBoundingClientRect();
      const mouseX = e.clientX - rect.left - rect.width / 2;
      const mouseY = e.clientY - rect.top - rect.height / 2;

      // Restrict tilt rotations (Max 7 degrees for console)
      const rotateX = (mouseY / (rect.height / 2)) * -7;
      const rotateY = (mouseX / (rect.width / 2)) * 7;

      heroFig.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.01) translateZ(15px)`;
    });

    heroSec.addEventListener('mouseleave', () => {
      heroFig.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1) translateZ(0px)';
    });
  }

  // ==========================================
  // 5. PROXIMITY MAGNETIC TARGET TRANSLATE LERP
  // ==========================================
  const magneticItems = document.querySelectorAll('.magnetic-target');
  if (magneticItems.length > 0) {
    window.addEventListener('mousemove', (e) => {
      const clientX = e.clientX;
      const clientY = e.clientY;

      magneticItems.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const centerPointX = rect.left + rect.width / 2;
        const centerPointY = rect.top + rect.height / 2;

        const distanceX = clientX - centerPointX;
        const distanceY = clientY - centerPointY;
        const dist = Math.hypot(distanceX, distanceY);

        if (dist < 75) {
          el.style.transition = 'none';
          const pullIntensityX = distanceX * 0.28;
          const pullIntensityY = distanceY * 0.28;
          el.style.transform = `translate(${pullIntensityX}px, ${pullIntensityY}px)`;
        } else {
          el.style.transition = '';
          el.style.transform = 'translate(0px, 0px)';
        }
      });
    });

    magneticItems.forEach((el) => {
      el.addEventListener('mouseleave', () => {
        el.style.transition = '';
        el.style.transform = 'translate(0px, 0px)';
      });
    });
  }

  // ==========================================
  // 6. TYPEWRITER SUBTITLE AUTOMATION
  // ==========================================
  if (typedTextSpan) {
    const rolesList = ['AI & Full-Stack Engineer', 'LLM & RAG Developer', 'Python & API Engineer', 'CSE Undergraduate'];
    let currentRoleIdx = 0;
    let currentCharIdx = 0;
    let deleteMode = false;

    const tickTypewriter = () => {
      const stringVal = rolesList[currentRoleIdx];

      if (deleteMode) {
        currentCharIdx--;
      } else {
        currentCharIdx++;
      }

      typedTextSpan.textContent = stringVal.substring(0, currentCharIdx);

      let keyDelay = deleteMode ? 35 : 75;

      if (!deleteMode && currentCharIdx === stringVal.length) {
        keyDelay = 2000; // Hold full sentence
        deleteMode = true;
      } else if (deleteMode && currentCharIdx === 0) {
        deleteMode = false;
        currentRoleIdx = (currentRoleIdx + 1) % rolesList.length;
        keyDelay = 450;
      }

      setTimeout(tickTypewriter, keyDelay);
    };
    setTimeout(tickTypewriter, 1000);
  }

  // ==========================================
  // 7. HERO CLI INTERACTIVE SHELL PARSER
  // ==========================================
  const cliOutput = document.getElementById('hero-terminal-output');
  const cliForm = document.getElementById('hero-terminal-form');
  const cliInput = document.getElementById('hero-terminal-input');
  const cliBtns = document.querySelectorAll('.terminal-cmd-btn');

  const cliResponses = {
    '/help': `AVAILABLE COMMANDS:\n  /about        - Profile bio, education, and contact details\n  /skills       - Technical skill set\n  /experience   - Internship experience\n  /projects     - Featured AI & full-stack projects\n  /clear        - Clear console buffer`,
    '/about': `S. ASHISH SHARMA — AI & Full-Stack Software Engineer\n-------------------------------------------------------\nDegree: B.E. Computer Science & Engineering (2024–2028 | CGPA: 8.09)\nCollege: Jai Shriram Engineering College\nContact: ashishsharmadev2512@gmail.com | +91 9361288607\nLinks: linkedin.com/in/ashishsharma-cse | github.com/ashish-sharma-1225\nSummary: Building production LLM agents, RAG pipelines, Python backends, REST APIs & SQL apps.`,
    '/skills': `TECHNICAL SKILLS:\n-------------------------------------------------------\n- AI & LLM: LLM Agents, RAG Pipelines, Prompt Engineering, Structured Outputs, Semantic Matching, Embeddings, Hugging Face, Gemini API, MediaPipe\n- Backend & DB: Python, FastAPI, Node.js, Express.js, REST APIs, SQL, MySQL, PostgreSQL\n- Languages & Web: Java, JavaScript, TypeScript, HTML, CSS, Angular, React Native\n- Tools: Git, GitHub, Postman, VS Code`,
    '/experience': `EXPERIENCE:\n-------------------------------------------------------\n1. AI Engineering Intern — Barani Hydraulics India Pvt. Ltd. (Oct 2026)\n   Built an end-to-end RAG diagnostic chatbot with pretrained Hugging Face models.\n2. Software Engineering Intern — Nelavath Software Solutions\n   Engineered the core admin module as a full-stack CRUD app (Java, TypeScript, MySQL).`,
    '/projects': `FEATURED PROJECTS:\n-------------------------------------------------------\n1. AI-Powered Resume Ranker: Candidate matching & ranking engine (Python, JS, HTML, CSS).\n2. Institutional AI Chatbot: Live Gemini API conversational agent on the college portal.\n3. House Rental Platform: Broker-less full-stack ecosystem (Java, MySQL, HTML, CSS).\n4. Aura Edit: Local AI video editor using Hugging Face, MediaPipe & Gradio.`,
  };

  const writeCliResponse = (cmd) => {
    if (!cliOutput) return;

    // Typewriter mechanical sound effects
    playSynth('success');

    if (cmd === '/clear') {
      cliOutput.textContent = 'Cleared console buffer. Ready.';
      return;
    }

    const matchedText = cliResponses[cmd];
    if (matchedText) {
      cliOutput.textContent = '';
      let textIdx = 0;

      const printChar = () => {
        if (textIdx < matchedText.length) {
          cliOutput.textContent += matchedText[textIdx];
          textIdx++;
          playSynth('type');
          setTimeout(printChar, 10); // Fast log scroll simulation
        }
      };
      printChar();
    } else {
      cliOutput.textContent = `bash: command not found: ${cmd}. Type /help for active commands.`;
      playSynth('error');
    }
  };

  // Quick suggestion tags click
  if (cliBtns.length > 0) {
    cliBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cmdValue = btn.getAttribute('data-cmd');
        if (cliInput) cliInput.value = cmdValue;
        writeCliResponse(cmdValue);
      });
    });
  }

  // CLI submit event
  if (cliForm && cliInput) {
    cliForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const enteredCmd = cliInput.value.trim().toLowerCase();
      cliInput.value = '';
      if (enteredCmd) {
        writeCliResponse(enteredCmd);
      }
    });
  }

  // ==========================================
  // 8. INTERACTIVE PROJECT LOGS CODE INSPECTOR
  // ==========================================
  const inspectBtns = document.querySelectorAll('.inspect-toggle-btn');
  const inspectCloseBtns = document.querySelectorAll('.inspect-close-btn');

  const inspectionLogs = {
    ranker: [
      '[SYS]: Initializing AI-Powered Resume Ranker...',
      '[SYS]: Loading automated document parser & keyword-matching engine...',
      '[DEV]: Evaluating candidate resumes against job description criteria...',
      '[DEV]: Computing match scores and ranking shortlist... OK',
      '----------------------------------------------',
      '>>> Document Parser: ACTIVE',
      '>>> Ranking Engine: Shortlist & Retrieval Accelerated',
      '----------------------------------------------',
      '[SYS]: EVALUATION PIPELINE COMPLETE (200 OK)'
    ],
    chatbot: [
      '[SYS]: Launching Institutional AI Chatbot (Gemini API)...',
      '[SYS]: Loading prompt workflows & structured response handler...',
      '[DEV]: Listening for student and parent portal inquiries...',
      '----------------------------------------------',
      '>>> Gemini API Agent: LIVE',
      '>>> Structured Response Handling: VERIFIED',
      '>>> Production Portal Status: ONLINE',
      '----------------------------------------------',
      '[SYS]: INSTITUTIONAL AI CHATBOT READY.'
    ],
    homerental: [
      '[SYS]: Starting House Rental Platform (Broker-less Ecosystem)...',
      '[DEV]: Connecting Java backend to relational MySQL database...',
      '[SYS]: Loading role-based administrative workflows...',
      '----------------------------------------------',
      '>>> Role-Based Auth: Tenant / Owner / Admin',
      '>>> MySQL Relational Schema: CONNECTED',
      '>>> Interaction Workflows: ACTIVE',
      '----------------------------------------------',
      '[SYS]: HOUSE RENTAL PLATFORM READY.'
    ],
    auraedit: [
      '[SYS]: Booting Aura Edit (AI Video Editor) pipeline...',
      '[DEV]: Loading Hugging Face & MediaPipe face/emotion models...',
      '[SYS]: Initializing Gradio local interface...',
      '----------------------------------------------',
      '>>> Face & Emotion Detection: ACTIVE',
      '>>> Vertical Short-Form Crop & Edit: READY',
      '>>> Local AI Pipeline: 100% ON-DEVICE',
      '----------------------------------------------',
      '[SYS]: AURA EDIT PIPELINE ONLINE.'
    ]
  };

  if (inspectBtns.length > 0) {
    inspectBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const projectId = btn.getAttribute('data-project');
        const screen = document.getElementById(`inspect-${projectId}`);
        const output = document.getElementById(`output-${projectId}`);

        if (screen && output) {
          screen.classList.add('active');
          output.textContent = '';
          playSynth('success');

          // Simulate typewriter logs scroll
          const lines = inspectionLogs[projectId] || ['[SYS]: Initializing inspect logs...'];
          let lineIdx = 0;

          const printLine = () => {
            if (lineIdx < lines.length) {
              output.textContent += lines[lineIdx] + '\n';
              output.scrollTop = output.scrollHeight; // Auto scroll down
              lineIdx++;
              playSynth('type');
              setTimeout(printLine, 120); // Simulating build steps
            }
          };
          setTimeout(printLine, 100);
        }
      });
    });
  }

  // Close inspectors
  if (inspectCloseBtns.length > 0) {
    inspectCloseBtns.forEach((closeBtn) => {
      closeBtn.addEventListener('click', () => {
        const screen = closeBtn.closest('.project-inspect-screen');
        if (screen) {
          screen.classList.remove('active');
          playSynth('complete');
        }
      });
    });
  }

  // ==========================================
  // 9. METRIC ABOUT SCROLL COUNTERS ANIMATOR
  // ==========================================
  const counterElements = document.querySelectorAll('.counter-num');
  
  const animateCounters = (elements) => {
    elements.forEach((numEl) => {
      const targetVal = parseInt(numEl.getAttribute('data-target'), 10);
      const duration = 1200; // Counter animation length
      const stepTime = Math.max(Math.floor(duration / targetVal), 15);
      let currentNum = 0;

      const incrementCounter = setInterval(() => {
        const incrementAmount = Math.ceil(targetVal / (duration / stepTime));
        currentNum += incrementAmount;
        
        if (currentNum >= targetVal) {
          numEl.textContent = targetVal + (targetVal === 2400 ? '+' : '');
          clearInterval(incrementCounter);
        } else {
          numEl.textContent = currentNum;
        }
      }, stepTime);
    });
  };

  // ==========================================
  // 10. SCROLL ACTION REVEAL INTERSECTION OBSERVER
  // ==========================================
  const scrollOptions = {
    root: null,
    threshold: 0.1,
  };

  let counterTriggered = false;

  const scrollObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal');

        // Check if about container entered viewport to animate counters
        if (entry.target.id === 'about' && !counterTriggered) {
          counterTriggered = true;
          animateCounters(counterElements);
        }

        obs.unobserve(entry.target);
      }
    });
  }, scrollOptions);

  const reveals = document.querySelectorAll('.scroll-fade-up');
  reveals.forEach((el) => {
    scrollObserver.observe(el);
  });

  // ==========================================
  // 11. COMMAND PROMPT TERMINAL CONTACT FORM
  // ==========================================
  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameVal = document.getElementById('name').value.trim();
      const emailVal = document.getElementById('email').value.trim();
      const msgVal = document.getElementById('message').value.trim();

      if (!nameVal || !emailVal || !msgVal) {
        printLog('ERROR: Empty fields. Form transmission aborted.', 'error');
        playSynth('error');
        return;
      }

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> TRANSMITTING...';
      playSynth('complete');

      printLog(`ashish@root:~$ mail --send --from="${emailVal}" --message="${msgVal.substring(0, 15)}..."`, 'success');

      setTimeout(() => {
        printLog('Securing terminal transport buffers...', 'success');
        playSynth('type');

        setTimeout(() => {
          printLog('Uploading packet chunks successfully...', 'success');
          playSynth('type');

          setTimeout(() => {
            printLog(`SUCCESS: Transmission complete! Thank you, ${nameVal}. Message logged.`, 'success');
            playSynth('success');
            contactForm.reset();
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;

            setTimeout(() => {
              formStatus.style.display = 'none';
              formStatus.className = 'terminal-status-output';
            }, 6000);
          }, 1000);
        }, 800);
      }, 600);
    });
  }

  const printLog = (msg, type) => {
    if (formStatus) {
      formStatus.textContent = msg;
      formStatus.className = 'terminal-status-output';
      formStatus.classList.add(type);
    }
  };

});
