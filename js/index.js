/* ==========================================================================
   Christmas monthsary — interactions
   Everything you might want to personalize lives in CONFIG below.
   ========================================================================== */

const CONFIG = {
    total: 13, // 1 year + 1 month = 13 ornaments
    signature: 'Charles',
    typeSpeedMs: 34,

    // One note per ornament, in the order she hangs them (Month 1 ... Month 13).
    // These are sweet placeholders: swap in your real memories.
    messages: [
        'the month everything started to glow.',
        'you made ordinary days feel like holidays.',
        'my favorite sound is still your laugh.',
        'you became my favorite person to text first.',
        'every plan is better with you in it.',
        "half a year, and I'd still pick you.",
        'you make quiet moments feel full.',
        'home started to look a lot like you.',
        "you're my favorite kind of adventure.",
        'even the cold days feel warm with you.',
        "you're the reason I smile at my phone.",
        'one whole year of you. best year ever.',
        "and we're only just getting started."
    ],

    finishNote: "13 ornaments for 13 months. There's one more thing waiting under the tree…",
    freeNote: 'the tree is all yours. poke the snowman, tap the star, catch the sleigh!',

    // The letter: two paragraphs.
    paragraphs: [
        "My love, Merry Christmas! A year and a month ago I didn't know December could feel this warm. You are the one gift I never had to wrap, and the one I get to keep every single day.",
        "Thank you for thirteen months of laughing, loving, and being my home. Here's to Christmas lights, cold hands, and you holding mine for every season still to come."
    ],

    snowmanLines: [
        "you two are so cute!",
        "13 months, wow!",
        "I'm melting... for you",
        "perfect snuggle weather!",
        "merry christmas!",
        "go on, hang the ornaments"
    ]
};

(function () {
    'use strict';

    const reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const $ = (id) => document.getElementById(id);
    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, reduced ? ms * 0.4 : ms));
    const rand = (a, b) => a + Math.random() * (b - a);
    const pick = (list) => list[Math.floor(Math.random() * list.length)];
    const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

    const scene = $('scene');
    const gate = $('gate');
    const enterBtn = $('enterBtn');
    const treeWrap = $('treeWrap');
    const spotsEl = $('spots');
    const ornamentsEl = $('ornaments');
    const starEl = $('star');
    const gift = $('gift');
    const snowman = $('snowman');
    const bubble = $('bubble');
    const sleighEl = $('sleigh');
    const placedEl = $('placed');
    const countPill = $('countPill');
    const noteInner = $('noteInner');
    const noteMonth = $('noteMonth');
    const noteText = $('noteText');
    const overlay = $('letterOverlay');
    const backBtn = $('backBtn');
    const letterSign = $('letterSign');
    const bgMusic = $('bgMusic');
    const soundToggle = $('soundToggle');
    const soundIcon = $('soundIcon');

    $('total').textContent = CONFIG.total;
    letterSign.innerHTML = 'Merry Christmas &amp; happy 1 year, 1 month.<br>— ' + CONFIG.signature;

    /* ======================================================================
       Snowfall + sparkle/heart bursts
       ====================================================================== */

    const fx = (function () {
        const canvas = $('particles');
        const ctx = canvas.getContext && canvas.getContext('2d');

        if (!ctx) {
            const noop = function () {};
            return { resize: noop, start: noop, setSnow: noop, radial: noop };
        }

        const COLORS = ['#ff5a7a', '#ffd35a', '#fff8ee', '#9dffb0', '#7fd6ff', '#ffb7c5'];
        const flakes = [];
        const bits = [];
        let W = 0;
        let H = 0;
        let snow = 0.45;
        let snowTarget = 0.45;
        let last = 0;
        let clock = 0;

        function resize() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            W = window.innerWidth;
            H = window.innerHeight;
            canvas.width = Math.round(W * dpr);
            canvas.height = Math.round(H * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            buildFlakes();
        }

        function buildFlakes() {
            flakes.length = 0;
            const n = clamp(Math.round((W * H) / 5200), 70, 190);
            for (let i = 0; i < n; i += 1) {
                const r = rand(1, 3.4);
                flakes.push({
                    x0: rand(0, W),
                    y: rand(0, H),
                    r: r,
                    vy: rand(18, 52) * (0.55 + r / 4),
                    sway: rand(6, 22),
                    phase: rand(0, 6.283),
                    a: rand(0.4, 0.9),
                    rank: i / n
                });
            }
        }

        function heartPath(s) {
            ctx.beginPath();
            ctx.moveTo(0, s * 0.35);
            ctx.bezierCurveTo(-s * 0.9, -s * 0.35, -s * 0.5, -s * 0.95, 0, -s * 0.45);
            ctx.bezierCurveTo(s * 0.5, -s * 0.95, s * 0.9, -s * 0.35, 0, s * 0.35);
            ctx.closePath();
        }

        function starPath(s) {
            ctx.beginPath();
            ctx.moveTo(0, -s);
            ctx.lineTo(s * 0.25, -s * 0.25);
            ctx.lineTo(s, 0);
            ctx.lineTo(s * 0.25, s * 0.25);
            ctx.lineTo(0, s);
            ctx.lineTo(-s * 0.25, s * 0.25);
            ctx.lineTo(-s, 0);
            ctx.lineTo(-s * 0.25, -s * 0.25);
            ctx.closePath();
        }

        function radial(x, y, n, opt) {
            const o = Object.assign({
                minSpeed: 120, maxSpeed: 420, g: 260, heartRatio: 0.5,
                minSize: 7, maxSize: 15, lifeScale: 1
            }, opt || {});
            const count = reduced ? Math.ceil(n * 0.5) : n;
            for (let i = 0; i < count; i += 1) {
                const angle = rand(0, 6.283);
                const speed = rand(o.minSpeed, o.maxSpeed);
                bits.push({
                    kind: Math.random() < o.heartRatio ? 'heart' : 'spark',
                    x: x, y: y,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    g: o.g,
                    size: rand(o.minSize, o.maxSize),
                    rot: rand(-0.6, 0.6),
                    vr: rand(-2, 2),
                    life: 0,
                    max: rand(1.2, 2.4) * o.lifeScale,
                    color: o.color || pick(COLORS)
                });
            }
        }

        function frame(now) {
            const dt = Math.min(0.05, (now - last) / 1000 || 0);
            last = now;
            clock += dt;
            snow += (snowTarget - snow) * Math.min(1, dt * 1.2);
            ctx.clearRect(0, 0, W, H);

            ctx.globalCompositeOperation = 'source-over';
            for (let i = 0; i < flakes.length; i += 1) {
                const f = flakes[i];
                if (f.rank > snow) continue;
                if (!reduced) {
                    f.y += f.vy * dt * (0.7 + snow * 0.5);
                    if (f.y > H + 6) {
                        f.y = -6;
                        f.x0 = rand(0, W);
                    }
                }
                const x = f.x0 + Math.sin(clock * 0.5 + f.phase) * f.sway;
                ctx.globalAlpha = f.a;
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(x, f.y, f.r, 0, 6.283);
                ctx.fill();
            }
            ctx.globalAlpha = 1;

            for (let i = bits.length - 1; i >= 0; i -= 1) {
                const b = bits[i];
                b.life += dt;
                if (b.life >= b.max) {
                    bits.splice(i, 1);
                    continue;
                }
                b.vy += b.g * dt;
                b.x += b.vx * dt;
                b.y += b.vy * dt;
                b.rot += b.vr * dt;

                ctx.save();
                ctx.globalAlpha = Math.min(1, (1 - b.life / b.max) * 2.2);
                ctx.globalCompositeOperation = b.kind === 'spark' ? 'lighter' : 'source-over';
                ctx.translate(b.x, b.y);
                ctx.rotate(b.rot);
                ctx.fillStyle = b.color;
                if (b.kind === 'heart') {
                    heartPath(b.size);
                } else {
                    starPath(b.size * 0.75);
                }
                ctx.fill();
                ctx.restore();
            }
            requestAnimationFrame(frame);
        }

        return {
            resize: resize,
            start: function () { requestAnimationFrame(frame); },
            setSnow: function (v) { snowTarget = v; },
            radial: radial
        };
    })();

    /* ======================================================================
       Building the tree: string lights + the hooks for the ornaments
       ====================================================================== */

    const SVGNS = 'http://www.w3.org/2000/svg';

    function svgEl(name, attrs) {
        const el = document.createElementNS(SVGNS, name);
        Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
        return el;
    }

    // Swags of lights across each tier: start, control point, end, bulb count.
    const GARLANDS = [
        { p0: [80, 246], c: [150, 310], p1: [220, 246], n: 9 },
        { p0: [100, 178], c: [150, 222], p1: [200, 178], n: 7 },
        { p0: [124, 124], c: [150, 150], p1: [176, 124], n: 5 }
    ];
    const BULB_COLORS = ['#ff5a7a', '#ffd35a', '#7fd6ff', '#9dffb0', '#ffa6d1'];

    function buildLights() {
        const g = $('lights');
        let idx = 0;
        GARLANDS.forEach(function (gar) {
            g.appendChild(svgEl('path', {
                d: 'M' + gar.p0[0] + ' ' + gar.p0[1] + ' Q' + gar.c[0] + ' ' + gar.c[1] + ' ' + gar.p1[0] + ' ' + gar.p1[1],
                fill: 'none', stroke: '#0b3a26', 'stroke-width': 1.4
            }));
            for (let i = 0; i < gar.n; i += 1) {
                const t = (i + 0.5) / gar.n;
                const u = 1 - t;
                const x = u * u * gar.p0[0] + 2 * u * t * gar.c[0] + t * t * gar.p1[0];
                const y = u * u * gar.p0[1] + 2 * u * t * gar.c[1] + t * t * gar.p1[1];
                const bulb = svgEl('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 3.3, fill: 'currentColor', 'class': 'bulb' });
                bulb.style.color = BULB_COLORS[idx % BULB_COLORS.length];
                bulb.style.setProperty('--i', idx);
                g.appendChild(bulb);
                idx += 1;
            }
        });
    }

    // Where each ornament's ball sits, in the tree's 300 x 380 drawing.
    const SPOTS = [
        [150, 112],
        [128, 150], [172, 150],
        [104, 192], [150, 186], [196, 192],
        [122, 232], [178, 232],
        [92, 264], [150, 262], [208, 264],
        [62, 290], [238, 290]
    ];
    const ORN_W = 28.5; // ornament width in drawing units (matches the 9.5% in the css)
    const ORN_COLORS = [
        ['#ff8a9b', '#b01e3c'], ['#ffe08a', '#c58a22'], ['#c8ecff', '#4a9fd1'],
        ['#ffd0dc', '#e0708f'], ['#fffaf0', '#cdb890'], ['#bdf5d1', '#3a9a68']
    ];

    function ornamentSvg(light, dark, uid) {
        return '<svg viewBox="0 0 30 40" xmlns="http://www.w3.org/2000/svg">' +
            '<defs><radialGradient id="og' + uid + '" cx="0.35" cy="0.3" r="0.8">' +
            '<stop offset="0" stop-color="' + light + '"/><stop offset="1" stop-color="' + dark + '"/>' +
            '</radialGradient></defs>' +
            '<rect x="11" y="0" width="8" height="6" rx="1.5" fill="#f3c777"/>' +
            '<path d="M15 6 V11" stroke="#f3c777" stroke-width="1.4"/>' +
            '<circle cx="15" cy="25" r="14" fill="url(#og' + uid + ')"/>' +
            '<path d="M2 25 Q15 31 28 25" stroke="rgba(255,255,255,0.5)" stroke-width="2" fill="none"/>' +
            '<ellipse cx="10.5" cy="19" rx="4" ry="2.6" fill="#fff" opacity="0.55" transform="rotate(-30 10.5 19)"/>' +
            '</svg>';
    }

    function rectCenter(el) {
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }

    /* ======================================================================
       The note card
       ====================================================================== */

    function setNote(month, text) {
        noteInner.classList.add('swap');
        setTimeout(function () {
            noteMonth.textContent = month || '';
            noteMonth.style.display = month ? '' : 'none';
            noteText.textContent = text;
            noteInner.classList.remove('swap');
        }, reduced ? 40 : 180);
    }

    /* ======================================================================
       The story
       ====================================================================== */

    let state = 'dark'; // dark -> lit -> done -> letter -> free
    let placed = 0;
    let starLit = false;
    let giftOpened = false;
    let letterTyped = false;
    let typing = false;
    let skipTyping = false;

    function placeOrnament(btn, index) {
        if (state !== 'lit' || btn.classList.contains('gone')) return;
        btn.classList.add('gone');

        const spot = SPOTS[index];
        const colors = ORN_COLORS[placed % ORN_COLORS.length];
        const orn = document.createElement('div');
        orn.className = 'ornament';
        orn.style.left = (spot[0] / 300 * 100) + '%';
        orn.style.top = ((spot[1] - ORN_W * 0.8333) / 380 * 100) + '%';
        orn.style.setProperty('--sw', (3.4 + Math.random() * 1.8).toFixed(2) + 's');
        orn.innerHTML = ornamentSvg(colors[0], colors[1], placed);
        orn.addEventListener('click', function () {
            orn.classList.remove('ring');
            void orn.offsetWidth;
            orn.classList.add('ring');
            const c = rectCenter(orn);
            fx.radial(c.x, c.y, 6, { minSpeed: 40, maxSpeed: 160, g: 160, heartRatio: 0.3, minSize: 5, maxSize: 9, lifeScale: 0.7 });
        });
        ornamentsEl.appendChild(orn);

        placed += 1;
        placedEl.textContent = placed;
        setNote('Month ' + placed, CONFIG.messages[placed - 1] || '');

        const c = rectCenter(btn);
        fx.radial(c.x, c.y, 14, { minSpeed: 50, maxSpeed: 220, g: 120, heartRatio: 0.25, minSize: 5, maxSize: 10, lifeScale: 0.8, color: '#ffe9b0' });

        if (placed === CONFIG.total) finish();
    }

    async function finish() {
        state = 'done';
        await sleep(1500);
        countPill.textContent = 'all ' + CONFIG.total + ' hung!';
        setNote('', CONFIG.finishNote);
        await sleep(1300);

        starEl.classList.add('lit');
        starLit = true;
        const s = rectCenter(starEl);
        fx.radial(s.x, s.y, 44, { minSpeed: 80, maxSpeed: 360, g: 140, heartRatio: 0.2, color: '#ffe9b0' });
        fx.setSnow(1);
        await sleep(1600);
        gift.classList.add('show');
    }

    async function lightTree() {
        bgMusic.volume = 0.5;
        bgMusic.play().catch(function () {
            /* If autoplay is blocked, the sound button lets her start it. */
        });
        gate.classList.add('gate-hidden');
        soundToggle.classList.add('show');
        await sleep(500);
        scene.classList.add('lit');
        const c = rectCenter(treeWrap);
        fx.radial(c.x, c.y, 26, { minSpeed: 60, maxSpeed: 300, g: 40, heartRatio: 0.1, color: '#ffe9b0' });
        await sleep(1800);
        state = 'lit';
        setNote('', 'tap a glowing sparkle to hang your first ornament');
    }

    /* typewriter for the letter (full text is laid out up front, hidden) */

    function prepareTyper(el, text) {
        const typed = document.createElement('span');
        const cursor = document.createElement('span');
        const ghost = document.createElement('span');
        cursor.className = 'cursor';
        cursor.style.visibility = 'hidden';
        ghost.className = 'ghost';
        ghost.textContent = text;
        el.textContent = '';
        el.appendChild(typed);
        el.appendChild(cursor);
        el.appendChild(ghost);
        return { typed: typed, cursor: cursor, ghost: ghost, text: text };
    }

    async function typeInto(t) {
        t.cursor.style.visibility = 'visible';
        for (let i = 1; i <= t.text.length; i += 1) {
            if (skipTyping) {
                t.typed.textContent = t.text;
                t.ghost.textContent = '';
                return;
            }
            t.typed.textContent = t.text.slice(0, i);
            t.ghost.textContent = t.text.slice(i);
            await sleep(CONFIG.typeSpeedMs * (/[,.;!—]/.test(t.text[i - 1]) ? 5 : 1));
        }
    }

    async function openLetter() {
        state = 'letter';
        overlay.classList.add('show');
        if (letterTyped) return;
        letterTyped = true;

        await sleep(700);
        typing = true;
        skipTyping = false;
        const t1 = prepareTyper($('para1'), CONFIG.paragraphs[0]);
        const t2 = prepareTyper($('para2'), CONFIG.paragraphs[1]);
        await typeInto(t1);
        t1.cursor.style.visibility = 'hidden';
        if (!skipTyping) await sleep(450);
        await typeInto(t2);
        typing = false;
        await sleep(400);
        letterSign.classList.add('show');
        backBtn.classList.add('show');
    }

    async function openGift() {
        if (!gift.classList.contains('show')) return;
        if (giftOpened) {
            openLetter();
            return;
        }
        giftOpened = true;
        gift.classList.add('open');
        const c = rectCenter(gift);
        fx.radial(c.x, c.y, 46, { minSpeed: 100, maxSpeed: 460, g: 300, heartRatio: 0.7, minSize: 8, maxSize: 17 });
        await sleep(1100);
        openLetter();
    }

    function closeLetter() {
        overlay.classList.remove('show');
        state = 'free';
        setNote('', CONFIG.freeNote);
        fx.radial(window.innerWidth / 2, window.innerHeight * 0.55, 30, { minSpeed: 100, maxSpeed: 380, g: 240, heartRatio: 0.6 });
    }

    /* ======================================================================
       Little extras: snowman, sleigh, star, free taps
       ====================================================================== */

    let snowIdx = 0;
    let bubbleTimer = null;

    snowman.addEventListener('click', function () {
        bubble.textContent = CONFIG.snowmanLines[snowIdx % CONFIG.snowmanLines.length];
        snowIdx += 1;
        bubble.classList.add('show');
        snowman.classList.remove('hop');
        void snowman.offsetWidth;
        snowman.classList.add('hop');
        clearTimeout(bubbleTimer);
        bubbleTimer = setTimeout(function () { bubble.classList.remove('show'); }, 2400);
        const c = rectCenter(snowman);
        fx.radial(c.x, c.y - 24, 10, { minSpeed: 60, maxSpeed: 220, g: 200, heartRatio: 0.8 });
    });

    sleighEl.addEventListener('click', function () {
        const c = rectCenter(sleighEl);
        fx.radial(c.x, c.y, 30, { minSpeed: 60, maxSpeed: 280, g: 240, heartRatio: 0.85, minSize: 8, maxSize: 16 });
    });

    starEl.addEventListener('click', function () {
        if (!starLit) return;
        starEl.classList.remove('spin');
        void starEl.getBoundingClientRect();
        starEl.classList.add('spin');
        const c = rectCenter(starEl);
        fx.radial(c.x, c.y, 34, { minSpeed: 80, maxSpeed: 340, g: 160, heartRatio: 0.2, color: '#ffe9b0' });
    });

    document.addEventListener('pointerdown', function (e) {
        if (state !== 'free') return;
        if (e.target && e.target.closest && e.target.closest('button, .sleigh, .sound-toggle, .star')) return;
        fx.radial(e.clientX, e.clientY, 8, { minSpeed: 60, maxSpeed: 240, g: 200, heartRatio: 0.5, minSize: 6, maxSize: 12, lifeScale: 0.8 });
    });

    overlay.addEventListener('pointerdown', function () {
        if (typing) skipTyping = true;
    });

    /* ======================================================================
       Wiring
       ====================================================================== */

    buildLights();
    SPOTS.forEach(function (spot, i) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'spot';
        b.style.left = (spot[0] / 300 * 100) + '%';
        b.style.top = (spot[1] / 380 * 100) + '%';
        b.style.setProperty('--d', (i * 0.17).toFixed(2) + 's');
        b.setAttribute('aria-label', 'Hang ornament ' + (i + 1));
        b.addEventListener('click', function () { placeOrnament(b, i); });
        spotsEl.appendChild(b);
    });

    enterBtn.addEventListener('click', lightTree, { once: true });
    gift.addEventListener('click', openGift);
    backBtn.addEventListener('click', closeLetter);

    soundToggle.addEventListener('click', function () {
        if (bgMusic.paused) {
            bgMusic.play().catch(function () {});
            soundToggle.classList.remove('muted');
            soundIcon.textContent = '♪';
        } else {
            bgMusic.pause();
            soundToggle.classList.add('muted');
            soundIcon.textContent = '♪̸';
        }
    });

    window.addEventListener('resize', fx.resize);

    // "23 sleeps until christmas" on the gate
    (function () {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const xmas = new Date(now.getFullYear(), 11, 25);
        const days = Math.round((xmas - today) / 86400000);
        const el = $('gateSleeps');
        if (days > 1) {
            el.textContent = days + ' sleeps until christmas';
        } else if (days === 1) {
            el.textContent = '1 sleep until christmas';
        } else if (days === 0) {
            el.textContent = "it's christmas day!";
        }
    })();

    fx.resize();
    fx.start();
})();