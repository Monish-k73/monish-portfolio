// Portfolio loaded successfully
console.log("Welcome to Monish K's Portfolio!");

// =====================================================
// SMOOTH SCROLLING FOR NAV LINKS
// =====================================================

document.querySelectorAll('nav a').forEach(link => {
    link.addEventListener('click', function (event) {
        event.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// =====================================================
// CURSOR — precise dot + soft trailing glow (lerp'd for smoothness)
// =====================================================

const cursorDot = document.getElementById('cursorDot');

document.addEventListener('mousemove', (e) => {
    if (cursorDot) {
        cursorDot.style.left = `${e.clientX}px`;
        cursorDot.style.top = `${e.clientY}px`;
    }
});

document.querySelectorAll('a, button, .skill, .project-card, .highlight, .interest-card, .certification-card, .contact-card')
    .forEach(el => {
        el.addEventListener('mouseenter', () => cursorDot && cursorDot.classList.add('active'));
        el.addEventListener('mouseleave', () => cursorDot && cursorDot.classList.remove('active'));
    });

// =====================================================
// LIVE CONSTELLATION BACKGROUND
// A drifting particle field that links nearby nodes and
// reaches toward the cursor — the page's signature visual.
// =====================================================

(function initConstellation() {
    const canvas = document.getElementById('constellation');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width, height, particles;
    let pointer = { x: null, y: null, active: false };

    const LINK_DISTANCE = 130;
    const POINTER_DISTANCE = 180;
    const DENSITY = 16000; // px^2 per particle — lower = more particles

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        const count = Math.min(140, Math.floor((width * height) / DENSITY));
        particles = Array.from({ length: count }, () => spawnParticle());
    }

    const PALETTE = [
        '56,189,248',   // cyan
        '124,143,255',  // violet
        '255,110,199',  // pink
        '255,202,107',  // gold
        '52,232,176'    // mint
    ];

    function spawnParticle() {
        return {
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.35,
            vy: (Math.random() - 0.5) * 0.35,
            r: Math.random() * 1.6 + 0.8,
            hue: PALETTE[Math.floor(Math.random() * PALETTE.length)]
        };
    }

    function step() {
        ctx.clearRect(0, 0, width, height);

        // Update + draw particles
        for (const p of particles) {
            p.x += p.vx;
            p.y += p.vy;

            if (p.x < 0 || p.x > width) p.vx *= -1;
            if (p.y < 0 || p.y > height) p.vy *= -1;

            // Gentle pull toward the cursor so the field feels alive to touch
            if (pointer.active) {
                const dx = pointer.x - p.x;
                const dy = pointer.y - p.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < POINTER_DISTANCE && dist > 0) {
                    const force = (1 - dist / POINTER_DISTANCE) * 0.02;
                    p.vx += (dx / dist) * force;
                    p.vy += (dy / dist) * force;
                }
            }

            // Speed cap so the pull never runs away
            const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
            const maxSpeed = 0.6;
            if (speed > maxSpeed) {
                p.vx = (p.vx / speed) * maxSpeed;
                p.vy = (p.vy / speed) * maxSpeed;
            }

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${p.hue}, 0.85)`;
            ctx.fill();
        }

        // Node-to-node links
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const a = particles[i], b = particles[j];
                const dx = a.x - b.x, dy = a.y - b.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < LINK_DISTANCE) {
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.strokeStyle = `rgba(${a.hue}, ${0.16 * (1 - dist / LINK_DISTANCE)})`;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }
        }

        // Node-to-cursor links
        if (pointer.active) {
            for (const p of particles) {
                const dx = pointer.x - p.x, dy = pointer.y - p.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < POINTER_DISTANCE) {
                    ctx.beginPath();
                    ctx.moveTo(pointer.x, pointer.y);
                    ctx.lineTo(p.x, p.y);
                    ctx.strokeStyle = `rgba(124, 143, 255, ${0.35 * (1 - dist / POINTER_DISTANCE)})`;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }
        }

        requestAnimationFrame(step);
    }

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', (e) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
    });
    window.addEventListener('mouseleave', () => { pointer.active = false; });

    resize();
    step();
})();

// =====================================================
// SCROLL REVEAL for sections
// =====================================================

const revealTargets = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window && revealTargets.length) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    revealTargets.forEach(section => observer.observe(section));
} else {
    // No IntersectionObserver support — just show everything
    revealTargets.forEach(section => section.classList.add('revealed'));
}

// =====================================================
// SKILL PERCENTAGE COUNT-UP (fires once skills section reveals)
// =====================================================

const skillsSection = document.getElementById('skills');

if (skillsSection && 'IntersectionObserver' in window) {
    const counters = skillsSection.querySelectorAll('.skill-percent');

    const countObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                counters.forEach(counter => {
                    const target = parseInt(counter.dataset.target, 10) || 0;
                    let current = 0;
                    const step = Math.max(1, Math.round(target / 40));

                    const tick = () => {
                        current = Math.min(target, current + step);
                        counter.textContent = `${current}%`;
                        if (current < target) requestAnimationFrame(tick);
                    };
                    tick();
                });
                countObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.4 });

    countObserver.observe(skillsSection);
}
