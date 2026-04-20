document.addEventListener('DOMContentLoaded', () => {

    /* ─────────────────────────────────────────
       UTILITY: resize a canvas to fill its parent
       ───────────────────────────────────────── */
    const fitCanvas = (canvas) => {
        canvas.width  = canvas.offsetWidth  || canvas.parentElement.offsetWidth  || window.innerWidth;
        canvas.height = canvas.offsetHeight || canvas.parentElement.offsetHeight || window.innerHeight;
    };

    /* ═══════════════════════════════════════════
       1. PRELOADER
       ═══════════════════════════════════════════ */
    window.addEventListener('load', () => {
        const loader = document.getElementById('loader');
        if (loader) {
            loader.style.opacity = '0';
            setTimeout(() => { loader.style.display = 'none'; }, 500);
        }
    });

    /* ═══════════════════════════════════════════
       2. VIDEO (Contact) — play once, never stop
       ═══════════════════════════════════════════ */
    const video = document.getElementById('bg-video');
    const muteToggle = document.getElementById('mute-toggle');
    let videoStarted = false;

    const startVideo = () => {
        if (!video) return;
        if (videoStarted) return; // already playing — do nothing
        videoStarted = true;
        video.muted = true; // start muted for safe autoplay
        video.currentTime = 0;
        video.play().catch(() => {});
        if(muteToggle) {
            muteToggle.textContent = '🔇 Unmute';
        }
    };

    // Video Mute Toggle Logic
    if (muteToggle && video) {
        muteToggle.addEventListener('click', () => {
            video.muted = !video.muted;
            muteToggle.textContent = video.muted ? '🔇 Unmute' : '🔊 Mute';
        });
    }

    /* ═══════════════════════════════════════════
       3. TAB SWITCHING
       ═══════════════════════════════════════════ */
    const tabLinks   = document.querySelectorAll('.tab-link');
    const tabPanes   = document.querySelectorAll('.tab-pane');
    const hamburger  = document.querySelector('.hamburger');
    const navLinks   = document.querySelector('.nav-links');

    const started = { about: false, culture: false, gallery: false, contact: false };

    tabLinks.forEach(link => {
        link.addEventListener('click', () => {
            const target = link.getAttribute('data-tab');

            tabLinks.forEach(l => l.classList.remove('active'));
            tabPanes.forEach(p => p.classList.remove('active'));
            link.classList.add('active');
            document.getElementById(target).classList.add('active');

            // Sync nav highlight when click comes from inside a pane
            navLinks.querySelectorAll('.tab-link').forEach(l => l.classList.remove('active'));
            const match = navLinks.querySelector(`.tab-link[data-tab="${target}"]`);
            if (match) match.classList.add('active');

            window.scrollTo({ top: 0, behavior: 'smooth' });
            if (navLinks.classList.contains('active')) navLinks.classList.remove('active');

            // Initialize canvases if they haven't been already
            if (['about','culture','gallery','contact'].includes(target)) {
                ensureAnimation(target);
            }

            // Video
            if (target === 'contact') startVideo();
        });
    });

    /* ═══════════════════════════════════════════
       4. SUB-TABS (Culture)
       ═══════════════════════════════════════════ */
    document.querySelectorAll('.sub-tab-link').forEach(link => {
        link.addEventListener('click', () => {
            const t = link.getAttribute('data-subtab');
            document.querySelectorAll('.sub-tab-link').forEach(l => l.classList.remove('active'));
            document.querySelectorAll('.sub-tab-pane').forEach(p => p.classList.remove('active'));
            link.classList.add('active');
            document.getElementById(t).classList.add('active');
        });
    });

    /* ═══════════════════════════════════════════
       5. MOBILE MENU
       ═══════════════════════════════════════════ */
    hamburger.addEventListener('click', () => navLinks.classList.toggle('active'));

    /* ═══════════════════════════════════════════
       6. LIGHTBOX
       ═══════════════════════════════════════════ */
    const lightbox      = document.getElementById('lightbox');
    const lightboxImg   = document.getElementById('lightbox-img');
    const closeLightbox = document.querySelector('.close-lightbox');

    document.querySelectorAll('.gallery-grid img').forEach(img => {
        img.addEventListener('click', () => {
            lightbox.style.display = 'flex';
            setTimeout(() => lightbox.classList.add('show'), 10);
            lightboxImg.src = img.src;
        });
    });
    const closeBox = () => {
        lightbox.classList.remove('show');
        setTimeout(() => { lightbox.style.display = 'none'; }, 300);
    };
    closeLightbox.addEventListener('click', closeBox);
    lightbox.addEventListener('click', e => { if (e.target !== lightboxImg) closeBox(); });

    /* ═══════════════════════════════════════════
       7. HOME — RAIN
       ═══════════════════════════════════════════ */
    const createRain = () => {
        const rc = document.getElementById('rain-container');
        if (!rc) return;
        const colors = ['#FF3F3F','#3FFF3F','#3F3FFF','#FFFF3F','#FF3FFF','#3FFFFF'];
        for (let i = 0; i < 100; i++) {
            const d = document.createElement('div');
            d.classList.add('drop');
            d.style.left = Math.random() * 100 + 'vw';
            d.style.animationDuration = Math.random() * 2 + 1 + 's';
            d.style.animationDelay    = Math.random() * 2 + 's';
            const c = colors[Math.floor(Math.random() * colors.length)];
            d.style.background = `linear-gradient(to bottom, transparent, ${c})`;
            d.style.color = c;
            rc.appendChild(d);
        }
    };
    setTimeout(createRain, 1000);

    /* ═══════════════════════════════════════════
       8. HOME — LIGHTNING
       ═══════════════════════════════════════════ */
    const createLightning = () => {
        const canvas = document.getElementById('lightning-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
        window.addEventListener('resize', resize); resize();

        const seg = (x1,y1,x2,y2,w) => {
            ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2);
            ctx.lineWidth = w; ctx.strokeStyle = 'white';
            ctx.shadowBlur = 10; ctx.shadowColor = 'white'; ctx.stroke();
            ctx.shadowBlur = 20; ctx.shadowColor = '#3F3FFF'; ctx.stroke();
        };
        const bolt = (x1,y1,w,a,len) => {
            if (len < 10) return;
            const x2 = x1 + Math.sin(a) * len + (Math.random()-0.5)*50;
            const y2 = y1 + Math.cos(a) * len;
            seg(x1,y1,x2,y2,w);
            bolt(x2,y2,w*0.9, a+(Math.random()-0.5)*0.5, len*0.8);
            if (Math.random()<0.15) bolt(x2,y2,w*0.5, a+(Math.random()-0.5)*1.5, len*0.5);
        };
        const strike = () => {
            const ov = document.querySelector('.hero-overlay');
            if (ov) { ov.style.backgroundColor='rgba(255,255,255,0.4)'; setTimeout(()=>{ ov.style.backgroundColor=''; },100); }
            ctx.clearRect(0,0,canvas.width,canvas.height);
            bolt(Math.random()*canvas.width, 0, 3, 0, canvas.height/2);
            setTimeout(()=>ctx.clearRect(0,0,canvas.width,canvas.height), 200);
        };
        const plan = () => setTimeout(()=>{ strike(); plan(); }, Math.random()*1000+3000);
        setTimeout(plan, 3000);
    };
    setTimeout(createLightning, 1500);

    /* ═══════════════════════════════════════════
       ANIMATION ENGINE ROUTER
       ═══════════════════════════════════════════ */
    const ensureAnimation = (tab) => {
        if (started[tab]) return; // already initialized
        started[tab] = true;
        if (tab === 'about')   initIdentity();
        if (tab === 'culture') initCulture();
        if (tab === 'gallery') initGallery();
        if (tab === 'contact') initContact();
    };

    /* ═══════════════════════════════════════════
       9. IDENTITY — Butterflies & Falling Flowers
       ═══════════════════════════════════════════ */
    const initIdentity = () => {
        const canvas = document.getElementById('identity-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        fitCanvas(canvas);
        window.addEventListener('resize', () => fitCanvas(canvas));

        const bfPalettes = [
            { w1:'#FF6B6B', w2:'#FFD93D', body:'#C0392B' },
            { w1:'#845EC2', w2:'#FF9671', body:'#5A2D82' },
            { w1:'#00C9A7', w2:'#FFC75F', body:'#007A65' },
            { w1:'#FF5E78', w2:'#A8EDEA', body:'#C0185A' },
            { w1:'#F9A826', w2:'#EE5A24', body:'#B07D1A' },
            { w1:'#6C5CE7', w2:'#FD79A8', body:'#4A3FB5' },
            { w1:'#00B894', w2:'#FDCB6E', body:'#007A65' },
            { w1:'#E17055', w2:'#74B9FF', body:'#A0522D' },
        ];
        const flowerPalettes = [
            ['#FF6B9D','#FF9DC8','#FFD6E7'],
            ['#FF8C42','#FFA966','#FFD0A8'],
            ['#A855F7','#C084FC','#E9D5FF'],
            ['#F59E0B','#FCD34D','#FEF3C7'],
            ['#EC4899','#F472B6','#FBD5E8'],
            ['#EF4444','#F87171','#FEE2E2'],
            ['#06B6D4','#67E8F9','#CFFAFE'],
        ];

        class Butterfly {
            constructor(init) { this.init = init; this.reset(init); }
            reset(init) {
                this.x = Math.random() * canvas.width;
                this.y = init ? Math.random() * canvas.height : canvas.height + 40;
                this.p = bfPalettes[Math.floor(Math.random() * bfPalettes.length)];
                this.s = Math.random() * 22 + 12;
                this.vx = (Math.random()-0.5) * 1.2;
                this.vy = -(Math.random() * 0.7 + 0.3);
                this.waveAmp = Math.random() * 55 + 25;
                this.waveFreq = Math.random() * 0.02 + 0.008;
                this.wavePhase = Math.random() * Math.PI * 2;
                this.flap = Math.random() * Math.PI * 2;
                this.flapSpd = Math.random() * 0.13 + 0.06;
                this.bob = Math.random() * Math.PI * 2;
                this.bobSpd = Math.random() * 0.03 + 0.01;
                this.alpha = 0;
                this.baseX = this.x;
                this.t = 0;
            }
            update() {
                this.t++;
                this.flap += this.flapSpd;
                this.bob  += this.bobSpd;
                this.x = this.baseX + Math.sin(this.t * this.waveFreq + this.wavePhase) * this.waveAmp;
                this.y += this.vy + Math.sin(this.bob) * 0.35;
                this.baseX += this.vx * 0.35;
                const edge = Math.min(this.y, canvas.height - this.y, this.x + 80, canvas.width - this.x + 80);
                this.alpha = Math.min(1, this.alpha + 0.015, edge / 60);
                if (this.y < -60 || this.x < -100 || this.x > canvas.width + 100) {
                    this.baseX = Math.random() * canvas.width;
                    this.x = this.baseX;
                    this.y = canvas.height + 40;
                    this.alpha = 0; this.t = 0;
                }
            }
            draw() {
                const fs = Math.abs(Math.cos(this.flap));
                const s = this.s;
                const p = this.p;
                ctx.save();
                ctx.translate(this.x, this.y);
                ctx.globalAlpha = this.alpha * 0.9;

                const wing = (mirror) => {
                    ctx.save();
                    if (mirror) ctx.scale(-1,1);
                    ctx.scale(fs, 1);
                    ctx.beginPath();
                    ctx.moveTo(0,0);
                    ctx.bezierCurveTo(s*1.1,-s*0.5, s*1.6,s*0.8, s*0.2,s*0.9);
                    ctx.closePath();
                    ctx.fillStyle = p.w1;
                    ctx.globalAlpha = this.alpha * 0.85;
                    ctx.fill();
                    ctx.beginPath();
                    ctx.moveTo(0,s*0.2);
                    ctx.bezierCurveTo(s*0.9,s*0.6, s*1.0,s*1.7, s*0.1,s*1.4);
                    ctx.closePath();
                    ctx.fillStyle = p.w2;
                    ctx.globalAlpha = this.alpha * 0.75;
                    ctx.fill();
                    ctx.globalAlpha = this.alpha * 0.55;
                    ctx.fillStyle = p.w2;
                    ctx.beginPath(); ctx.arc(fs*s*0.7, s*0.3, s*0.11, 0, Math.PI*2); ctx.fill();
                    ctx.restore();
                };
                wing(false); wing(true);

                ctx.globalAlpha = this.alpha;
                ctx.fillStyle = p.body;
                ctx.beginPath();
                ctx.ellipse(0, s*0.5, s*0.09, s*0.65, 0, 0, Math.PI*2);
                ctx.fill();

                ctx.strokeStyle = p.body; ctx.lineWidth = 0.8;
                ctx.globalAlpha = this.alpha * 0.8;
                [1,-1].forEach(d => {
                    ctx.beginPath();
                    ctx.moveTo(0,-s*0.1);
                    ctx.quadraticCurveTo(d*s*0.3,-s*0.8, d*s*0.5,-s*1.1);
                    ctx.stroke();
                    ctx.beginPath(); ctx.arc(d*s*0.5,-s*1.1,s*0.07,0,Math.PI*2); ctx.fill();
                });
                ctx.restore();
            }
        }

        class Flower {
            constructor(init) { this.reset(init); }
            reset(init) {
                this.x = Math.random() * canvas.width;
                this.y = init ? Math.random() * canvas.height * 0.6 : -40;
                this.s = Math.random() * 13 + 6;
                this.cols = flowerPalettes[Math.floor(Math.random() * flowerPalettes.length)];
                this.petals = Math.floor(Math.random()*3)+4;
                this.rot = Math.random() * Math.PI * 2;
                this.rotSpd = (Math.random()-0.5) * 0.025;
                this.vy = Math.random() * 0.9 + 0.35;
                this.vx = (Math.random()-0.5) * 0.7;
                this.swayAmp = Math.random() * 28 + 10;
                this.swayFreq = Math.random() * 0.02 + 0.007;
                this.swayPhase = Math.random() * Math.PI * 2;
                this.alpha = 0; this.t = 0;
                this.baseX = this.x;
                this.blossom = Math.random() < 0.55;
            }
            update() {
                this.t++;
                this.rot += this.rotSpd;
                this.y += this.vy;
                this.x = this.baseX + Math.sin(this.t * this.swayFreq + this.swayPhase) * this.swayAmp;
                this.baseX += this.vx * 0.25;
                this.alpha = Math.min(0.9, this.alpha + 0.022);
                if (this.y > canvas.height * 0.82) this.alpha = Math.max(0, this.alpha - 0.03);
                if (this.y > canvas.height + 40) this.reset(false);
            }
            draw() {
                const [outer, inner, center] = this.cols;
                const s = this.s;
                ctx.save();
                ctx.translate(this.x, this.y);
                ctx.rotate(this.rot);
                ctx.globalAlpha = this.alpha;
                if (this.blossom) {
                    for (let i = 0; i < this.petals; i++) {
                        ctx.save();
                        ctx.rotate((Math.PI*2/this.petals)*i);
                        ctx.beginPath();
                        ctx.moveTo(0,0);
                        ctx.bezierCurveTo(s*0.6,-s*0.4, s*0.6,-s*1.6, 0,-s*1.8);
                        ctx.bezierCurveTo(-s*0.6,-s*1.6,-s*0.6,-s*0.4, 0,0);
                        ctx.closePath();
                        ctx.fillStyle = outer; ctx.fill();
                        ctx.beginPath();
                        ctx.moveTo(0,-s*0.2);
                        ctx.bezierCurveTo(s*0.22,-s*0.5, s*0.22,-s*1.3, 0,-s*1.5);
                        ctx.bezierCurveTo(-s*0.22,-s*1.3,-s*0.22,-s*0.5, 0,-s*0.2);
                        ctx.closePath();
                        ctx.fillStyle = inner; ctx.globalAlpha = this.alpha * 0.6; ctx.fill();
                        ctx.restore();
                    }
                    ctx.globalAlpha = this.alpha;
                    ctx.beginPath(); ctx.arc(0,0,s*0.42,0,Math.PI*2);
                    ctx.fillStyle = center; ctx.fill();
                    ctx.beginPath(); ctx.arc(0,0,s*0.2,0,Math.PI*2);
                    ctx.fillStyle = '#ffffffaa'; ctx.fill();
                } else {
                    ctx.beginPath();
                    ctx.moveTo(0,0);
                    ctx.bezierCurveTo(s,-s*0.5, s,s, 0,s*1.6);
                    ctx.bezierCurveTo(-s,s,-s,-s*0.5, 0,0);
                    ctx.closePath();
                    ctx.fillStyle = outer; ctx.fill();
                    ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,s*1.4);
                    ctx.strokeStyle = inner; ctx.lineWidth = 0.8;
                    ctx.globalAlpha = this.alpha*0.55; ctx.stroke();
                }
                ctx.restore();
            }
        }

        class Sparkle {
            constructor() { this.reset(); }
            reset() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.r = Math.random() * 2.2 + 0.4;
                this.alpha = Math.random();
                this.dAlpha = (Math.random()*0.015+0.004) * (Math.random()<0.5?1:-1);
                this.color = `hsl(${Math.random()*60+20},100%,${Math.random()*30+60}%)`;
                this.vx = (Math.random()-0.5)*0.25;
                this.vy = (Math.random()-0.5)*0.25;
            }
            update() {
                this.x += this.vx; this.y += this.vy;
                this.alpha += this.dAlpha;
                if (this.alpha > 1) { this.alpha = 1; this.dAlpha *= -1; }
                if (this.alpha < 0) this.reset();
            }
            draw() {
                ctx.save();
                ctx.globalAlpha = this.alpha * 0.65;
                ctx.fillStyle = this.color;
                ctx.beginPath(); ctx.arc(this.x,this.y,this.r,0,Math.PI*2); ctx.fill();
                ctx.restore();
            }
        }

        const butterflies = Array.from({length:18}, (_,i) => new Butterfly(i < 12));
        const flowers     = Array.from({length:28}, (_,i) => new Flower(i < 20));
        const sparkles    = Array.from({length:80}, () => new Sparkle());

        const loop = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            sparkles.forEach(s => { s.update(); s.draw(); });
            flowers.forEach(f  => { f.update(); f.draw(); });
            butterflies.forEach(b => { b.update(); b.draw(); });
            requestAnimationFrame(loop);
        };
        loop();
    };

    /* ═══════════════════════════════════════════
       10. CULTURE — Fireflies, Lanterns & Sparks
       ═══════════════════════════════════════════ */
    const initCulture = () => {
        const canvas = document.getElementById('culture-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        fitCanvas(canvas);
        window.addEventListener('resize', () => fitCanvas(canvas));

        const festPalettes = [
            { w1:'#FF4500', w2:'#FFD700', body:'#8B1A00' },
            { w1:'#FF1493', w2:'#FF69B4', body:'#8B0045' },
            { w1:'#7B2FBE', w2:'#FF8C00', body:'#4A0080' },
            { w1:'#00FF7F', w2:'#FFD700', body:'#006644' },
            { w1:'#00BFFF', w2:'#FF6347', body:'#004080' },
            { w1:'#FF6600', w2:'#FFFF00', body:'#8B3300' },
            { w1:'#DA70D6', w2:'#FFB6C1', body:'#8B008B' },
            { w1:'#40E0D0', w2:'#FF4500', body:'#006060' },
        ];

        const festFlowers = [
            ['#FF4500','#FF8C00','#FFD700'],
            ['#FF1493','#FF69B4','#FFC0CB'],
            ['#7B2FBE','#DA70D6','#E6CFFF'],
            ['#00FF7F','#7FFF00','#CCFFCC'],
            ['#FF6600','#FFAA00','#FFEECC'],
            ['#00BFFF','#87CEFA','#CCF0FF'],
            ['#FF3366','#FF99BB','#FFDDEE'],
        ];

        class Firefly {
            constructor() { this.reset(true); }
            reset(init) {
                this.x = Math.random() * canvas.width;
                this.y = init ? Math.random() * canvas.height : canvas.height + 10;
                this.r = Math.random() * 3 + 1.5;
                this.vx = (Math.random()-0.5) * 0.8;
                this.vy = -(Math.random() * 0.5 + 0.1);
                this.alpha = 0;
                this.glowPhase = Math.random() * Math.PI * 2;
                this.glowSpd = Math.random() * 0.04 + 0.02;
                this.color = `hsl(${Math.random()*60+40},100%,70%)`;
            }
            update() {
                this.x += this.vx + Math.sin(this.glowPhase * 0.5) * 0.4;
                this.y += this.vy;
                this.glowPhase += this.glowSpd;
                this.alpha = Math.min(0.9, this.alpha + 0.01);
                if (this.y < -10 || this.x < -10 || this.x > canvas.width + 10) this.reset(false);
            }
            draw() {
                const glow = 0.5 + 0.5 * Math.sin(this.glowPhase);
                const a = this.alpha * glow;
                const grad = ctx.createRadialGradient(this.x,this.y,0, this.x,this.y,this.r*4);
                grad.addColorStop(0,   this.color.replace(')', `,${a})`).replace('hsl','hsla'));
                grad.addColorStop(0.4, this.color.replace(')', `,${a*0.6})`).replace('hsl','hsla'));
                grad.addColorStop(1,   'rgba(0,0,0,0)');
                ctx.save();
                ctx.beginPath(); ctx.arc(this.x,this.y,this.r*4,0,Math.PI*2);
                ctx.fillStyle = grad; ctx.fill();
                ctx.globalAlpha = a;
                ctx.fillStyle = '#ffffff';
                ctx.beginPath(); ctx.arc(this.x,this.y,this.r*0.5,0,Math.PI*2); ctx.fill();
                ctx.restore();
            }
        }

        class Lantern {
            constructor(init) { this.reset(init); }
            reset(init) {
                this.x = Math.random() * canvas.width;
                this.y = init ? Math.random() * canvas.height : canvas.height + 60;
                this.w = Math.random() * 22 + 14;
                this.h = this.w * 1.6;
                this.vx = (Math.random()-0.5) * 0.5;
                this.vy = -(Math.random() * 0.4 + 0.15);
                this.sway = 0; this.swaySpd = Math.random()*0.02+0.008;
                this.alpha = 0;
                this.hue = Math.random()*60 + 0; 
                this.glowPhase = Math.random() * Math.PI * 2;
                this.glowSpd = Math.random() * 0.03 + 0.01;
            }
            update() {
                this.sway += this.swaySpd;
                this.x += this.vx + Math.sin(this.sway) * 0.5;
                this.y += this.vy;
                this.glowPhase += this.glowSpd;
                this.alpha = Math.min(0.85, this.alpha + 0.008);
                if (this.y < -80) this.reset(false);
            }
            draw() {
                const glow = 0.7 + 0.3 * Math.sin(this.glowPhase);
                const a = this.alpha * glow;
                const hw = this.w / 2, hh = this.h / 2;
                ctx.save();
                ctx.translate(this.x, this.y);
                ctx.globalAlpha = a;

                const grad = ctx.createRadialGradient(0,0,0, 0,0,this.w*2.2);
                grad.addColorStop(0,   `hsla(${this.hue},100%,75%,${a*0.5})`);
                grad.addColorStop(0.5, `hsla(${this.hue},100%,50%,${a*0.2})`);
                grad.addColorStop(1,   'rgba(0,0,0,0)');
                ctx.beginPath(); ctx.arc(0,0,this.w*2.2,0,Math.PI*2);
                ctx.fillStyle = grad; ctx.fill();

                ctx.beginPath();
                ctx.moveTo(-hw, -hh*0.5);
                ctx.bezierCurveTo(-hw*1.2,-hh*0.1, -hw*1.2,hh*0.1, -hw,hh*0.5);
                ctx.lineTo(-hw*0.7, hh);
                ctx.lineTo(hw*0.7, hh);
                ctx.lineTo(hw, hh*0.5);
                ctx.bezierCurveTo(hw*1.2,hh*0.1, hw*1.2,-hh*0.1, hw,-hh*0.5);
                ctx.lineTo(hw*0.7,-hh);
                ctx.lineTo(-hw*0.7,-hh);
                ctx.closePath();
                ctx.fillStyle = `hsla(${this.hue},100%,55%,0.85)`;
                ctx.fill();

                ctx.beginPath();
                ctx.ellipse(0,0,hw*0.55,hh*0.45,0,0,Math.PI*2);
                ctx.fillStyle = `hsla(${this.hue+20},100%,90%,0.6)`;
                ctx.fill();

                ctx.fillStyle = `hsla(${this.hue},80%,35%,0.9)`;
                ctx.fillRect(-hw*0.6,-hh-this.h*0.08,hw*1.2,this.h*0.08);
                ctx.fillRect(-hw*0.6,hh,hw*1.2,this.h*0.08);
                
                ctx.strokeStyle = `hsla(${this.hue},80%,60%,0.7)`;
                ctx.lineWidth = 1;
                ctx.beginPath(); ctx.moveTo(-hw*0.3,hh+this.h*0.08); ctx.lineTo(-hw*0.3,hh+this.h*0.3); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(0,hh+this.h*0.08); ctx.lineTo(0,hh+this.h*0.35); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(hw*0.3,hh+this.h*0.08); ctx.lineTo(hw*0.3,hh+this.h*0.3); ctx.stroke();

                ctx.restore();
            }
        }

        class FestButterfly {
            constructor(init) { this.reset(init); }
            reset(init) {
                this.x = Math.random() * canvas.width;
                this.y = init ? Math.random() * canvas.height : canvas.height + 40;
                this.p = festPalettes[Math.floor(Math.random()*festPalettes.length)];
                this.s = Math.random()*20+10;
                this.vx = (Math.random()-0.5)*1.0;
                this.vy = -(Math.random()*0.6+0.25);
                this.waveAmp = Math.random()*50+20;
                this.waveFreq = Math.random()*0.02+0.008;
                this.wavePhase = Math.random()*Math.PI*2;
                this.flap = Math.random()*Math.PI*2;
                this.flapSpd = Math.random()*0.12+0.06;
                this.bob = Math.random()*Math.PI*2;
                this.bobSpd = Math.random()*0.03+0.01;
                this.alpha = 0; this.baseX = this.x; this.t = 0;
            }
            update() {
                this.t++;
                this.flap += this.flapSpd;
                this.bob  += this.bobSpd;
                this.x = this.baseX + Math.sin(this.t*this.waveFreq+this.wavePhase)*this.waveAmp;
                this.y += this.vy + Math.sin(this.bob)*0.3;
                this.baseX += this.vx*0.3;
                this.alpha = Math.min(1, this.alpha+0.012);
                if (this.y<-60||this.x<-100||this.x>canvas.width+100) {
                    this.baseX=Math.random()*canvas.width; this.x=this.baseX;
                    this.y=canvas.height+40; this.alpha=0; this.t=0;
                }
            }
            draw() {
                const fs = Math.abs(Math.cos(this.flap));
                const s = this.s; const p = this.p;
                ctx.save();
                ctx.translate(this.x,this.y);
                ctx.globalAlpha = this.alpha * 0.9;
                [false,true].forEach(mirror => {
                    ctx.save();
                    if (mirror) ctx.scale(-1,1);
                    ctx.scale(fs,1);
                    ctx.beginPath();
                    ctx.moveTo(0,0);
                    ctx.bezierCurveTo(s*1.1,-s*0.5, s*1.6,s*0.8, s*0.2,s*0.9);
                    ctx.closePath();
                    ctx.fillStyle=p.w1; ctx.globalAlpha=this.alpha*0.85; ctx.fill();
                    ctx.beginPath();
                    ctx.moveTo(0,s*0.2);
                    ctx.bezierCurveTo(s*0.9,s*0.6, s,s*1.7, s*0.1,s*1.4);
                    ctx.closePath();
                    ctx.fillStyle=p.w2; ctx.globalAlpha=this.alpha*0.75; ctx.fill();
                    ctx.restore();
                });
                ctx.globalAlpha=this.alpha;
                ctx.fillStyle=p.body;
                ctx.beginPath(); ctx.ellipse(0,s*0.5,s*0.09,s*0.65,0,0,Math.PI*2); ctx.fill();
                [1,-1].forEach(d => {
                    ctx.strokeStyle=p.body; ctx.lineWidth=0.8;
                    ctx.globalAlpha=this.alpha*0.7;
                    ctx.beginPath();
                    ctx.moveTo(0,-s*0.1);
                    ctx.quadraticCurveTo(d*s*0.3,-s*0.8,d*s*0.5,-s*1.1);
                    ctx.stroke();
                    ctx.beginPath(); ctx.arc(d*s*0.5,-s*1.1,s*0.07,0,Math.PI*2);
                    ctx.fillStyle=p.body; ctx.fill();
                });
                ctx.restore();
            }
        }

        class FestFlower {
            constructor(init) { this.reset(init); }
            reset(init) {
                this.x = Math.random()*canvas.width;
                this.y = init ? Math.random()*canvas.height*0.7 : -40;
                this.s = Math.random()*12+5;
                this.cols = festFlowers[Math.floor(Math.random()*festFlowers.length)];
                this.petals = Math.floor(Math.random()*3)+4;
                this.rot = Math.random()*Math.PI*2;
                this.rotSpd = (Math.random()-0.5)*0.022;
                this.vy = Math.random()*0.8+0.3;
                this.vx = (Math.random()-0.5)*0.6;
                this.swayAmp = Math.random()*25+8;
                this.swayFreq = Math.random()*0.02+0.007;
                this.swayPhase = Math.random()*Math.PI*2;
                this.alpha=0; this.t=0; this.baseX=this.x;
            }
            update() {
                this.t++;
                this.rot+=this.rotSpd;
                this.y+=this.vy;
                this.x=this.baseX+Math.sin(this.t*this.swayFreq+this.swayPhase)*this.swayAmp;
                this.baseX+=this.vx*0.22;
                this.alpha=Math.min(0.9,this.alpha+0.022);
                if(this.y>canvas.height*0.85) this.alpha=Math.max(0,this.alpha-0.03);
                if(this.y>canvas.height+40) this.reset(false);
            }
            draw() {
                const [outer,inner,center]=this.cols; const s=this.s;
                ctx.save();
                ctx.translate(this.x,this.y); ctx.rotate(this.rot); ctx.globalAlpha=this.alpha;
                for(let i=0;i<this.petals;i++){
                    ctx.save(); ctx.rotate((Math.PI*2/this.petals)*i);
                    ctx.beginPath();
                    ctx.moveTo(0,0);
                    ctx.bezierCurveTo(s*0.6,-s*0.4,s*0.6,-s*1.6,0,-s*1.8);
                    ctx.bezierCurveTo(-s*0.6,-s*1.6,-s*0.6,-s*0.4,0,0);
                    ctx.closePath(); ctx.fillStyle=outer; ctx.fill();
                    ctx.restore();
                }
                ctx.beginPath(); ctx.arc(0,0,s*0.42,0,Math.PI*2);
                ctx.fillStyle=center; ctx.fill();
                ctx.beginPath(); ctx.arc(0,0,s*0.2,0,Math.PI*2);
                ctx.fillStyle='rgba(255,255,255,0.7)'; ctx.fill();
                ctx.restore();
            }
        }

        class Spark {
            constructor() { this.reset(); }
            reset() {
                this.x = Math.random()*canvas.width;
                this.y = Math.random()*canvas.height;
                this.r = Math.random()*1.5+0.5;
                this.alpha = Math.random()*0.5+0.2;
                this.dA = (Math.random()*0.012+0.003)*(Math.random()<0.5?1:-1);
                this.color = `hsl(${Math.random()*80+10},100%,${Math.random()*30+65}%)`;
                this.vx=(Math.random()-0.5)*0.4; this.vy=(Math.random()-0.5)*0.4;
            }
            update() {
                this.x+=this.vx; this.y+=this.vy;
                this.alpha+=this.dA;
                if(this.alpha>0.7){this.alpha=0.7;this.dA*=-1;}
                if(this.alpha<0) this.reset();
            }
            draw() {
                ctx.save(); ctx.globalAlpha=this.alpha; ctx.fillStyle=this.color;
                ctx.beginPath(); ctx.arc(this.x,this.y,this.r,0,Math.PI*2); ctx.fill();
                ctx.restore();
            }
        }

        const fireflies   = Array.from({length:35}, (_,i)=>new Firefly());
        const lanterns    = Array.from({length:10}, (_,i)=>new Lantern(i<7));
        const fbutter     = Array.from({length:14}, (_,i)=>new FestButterfly(i<8));
        const fflowers    = Array.from({length:22}, (_,i)=>new FestFlower(i<15));
        const sparks      = Array.from({length:60}, ()=>new Spark());

        const loop = () => {
            ctx.clearRect(0,0,canvas.width,canvas.height);
            sparks.forEach(s=>{s.update();s.draw();});
            fflowers.forEach(f=>{f.update();f.draw();});
            fireflies.forEach(f=>{f.update();f.draw();});
            fbutter.forEach(b=>{b.update();b.draw();});
            lanterns.forEach(l=>{l.update();l.draw();});
            requestAnimationFrame(loop);
        };
        loop();
    };

    /* ═══════════════════════════════════════════
       11. GALLERY — Heritage Leaves & Dust Motes
       ═══════════════════════════════════════════ */
    const initGallery = () => {
        const canvas = document.getElementById('gallery-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        fitCanvas(canvas);
        window.addEventListener('resize', () => fitCanvas(canvas));

        // Floating dust motes
        class Mote {
            constructor() { this.reset(true); }
            reset(init) {
                this.x = Math.random() * canvas.width;
                this.y = init ? Math.random() * canvas.height : canvas.height + 10;
                this.r = Math.random() * 2.5 + 0.5;
                this.vx = (Math.random() - 0.5) * 0.3;
                this.vy = -(Math.random() * 0.3 + 0.1);
                this.alpha = 0;
                this.targetAlpha = Math.random() * 0.6 + 0.2;
                this.color = `hsla(${Math.random() * 30 + 30}, 80%, 70%, `; // golden hue
            }
            update() {
                this.x += this.vx;
                this.y += this.vy;
                if (this.alpha < this.targetAlpha) this.alpha += 0.005;
                if (this.y < -10 || this.x < -10 || this.x > canvas.width + 10) this.reset(false);
            }
            draw() {
                ctx.save();
                ctx.globalAlpha = this.alpha;
                ctx.fillStyle = this.color + this.alpha + ')';
                ctx.beginPath(); ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2); ctx.fill();
                ctx.restore();
            }
        }

        // Falling heritage leaves
        const leafColors = ['#C15B3D', '#8A3A22', '#E2B04A', '#8B4513', '#CD7F32'];
        class Leaf {
            constructor(init) { this.reset(init); }
            reset(init) {
                this.x = Math.random() * canvas.width;
                this.y = init ? Math.random() * canvas.height : -30;
                this.s = Math.random() * 8 + 4;
                this.color = leafColors[Math.floor(Math.random() * leafColors.length)];
                this.rot = Math.random() * Math.PI * 2;
                this.rotSpd = (Math.random() - 0.5) * 0.02;
                this.vy = Math.random() * 0.6 + 0.2;
                this.vx = (Math.random() - 0.5) * 0.5;
                this.swayAmp = Math.random() * 35 + 15;
                this.swayFreq = Math.random() * 0.015 + 0.005;
                this.swayPhase = Math.random() * Math.PI * 2;
                this.alpha = 0; this.t = 0; this.baseX = this.x;
            }
            update() {
                this.t++;
                this.rot += this.rotSpd;
                this.y += this.vy;
                this.x = this.baseX + Math.sin(this.t * this.swayFreq + this.swayPhase) * this.swayAmp;
                this.baseX += this.vx * 0.15;
                this.alpha = Math.min(0.7, this.alpha + 0.015);
                if (this.y > canvas.height * 0.88) this.alpha = Math.max(0, this.alpha - 0.02);
                if (this.y > canvas.height + 30) this.reset(false);
            }
            draw() {
                ctx.save();
                ctx.translate(this.x, this.y);
                ctx.rotate(this.rot);
                ctx.globalAlpha = this.alpha;
                ctx.fillStyle = this.color;
                ctx.beginPath();
                ctx.moveTo(0, -this.s);
                ctx.quadraticCurveTo(this.s, 0, 0, this.s * 1.5);
                ctx.quadraticCurveTo(-this.s, 0, 0, -this.s);
                ctx.fill();
                ctx.restore();
            }
        }

        const motes = Array.from({length: 60}, () => new Mote());
        const leaves = Array.from({length: 25}, (_, i) => new Leaf(i < 15));

        const loop = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            motes.forEach(m => { m.update(); m.draw(); });
            leaves.forEach(l => { l.update(); l.draw(); });
            requestAnimationFrame(loop);
        };
        loop();
    };

    /* ═══════════════════════════════════════════
       12. CONTACT — Stars, Meteors & Rose Petals
       ═══════════════════════════════════════════ */
    const initContact = () => {
        const canvas = document.getElementById('contact-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        fitCanvas(canvas);
        window.addEventListener('resize', () => fitCanvas(canvas));

        class Star {
            constructor() { this.reset(true); }
            reset(init) {
                this.x = Math.random()*canvas.width;
                this.y = init ? Math.random()*canvas.height : Math.random()*canvas.height*0.6;
                this.r = Math.random()*1.8+0.3;
                this.alpha = Math.random();
                this.dA = (Math.random()*0.008+0.002)*(Math.random()<0.5?1:-1);
                this.color = Math.random()<0.7 ? '#ffffff' :
                             Math.random()<0.5 ? '#FFD580' : '#A8D8FF';
            }
            update() {
                this.alpha+=this.dA;
                if(this.alpha>0.95){this.alpha=0.95;this.dA*=-1;}
                if(this.alpha<0.05){this.alpha=0.05;this.dA*=-1;}
            }
            draw() {
                ctx.save(); ctx.globalAlpha=this.alpha;
                ctx.fillStyle=this.color;
                ctx.beginPath(); ctx.arc(this.x,this.y,this.r,0,Math.PI*2); ctx.fill();
                if(this.r>1.2) {
                    ctx.globalAlpha=this.alpha*0.25;
                    ctx.beginPath(); ctx.arc(this.x,this.y,this.r*3,0,Math.PI*2);
                    ctx.fillStyle=this.color; ctx.fill();
                }
                ctx.restore();
            }
        }

        class Meteor {
            constructor() { this.reset(); }
            reset() {
                this.x = Math.random()*canvas.width*1.5 - canvas.width*0.25;
                this.y = -30;
                this.len = Math.random()*100+60;
                this.speed = Math.random()*6+4;
                this.angle = Math.PI/4 + (Math.random()-0.5)*0.3;
                this.alpha = 0;
                this.delay = Math.random()*6000+1000;
                this.active = false;
                setTimeout(()=>{ this.active=true; }, this.delay);
            }
            update() {
                if(!this.active) return;
                this.x += Math.cos(this.angle)*this.speed;
                this.y += Math.sin(this.angle)*this.speed;
                this.alpha = Math.min(0.9, this.alpha+0.06);
                if(this.y > canvas.height+40 || this.x > canvas.width+40) {
                    this.active=false; this.alpha=0;
                    setTimeout(()=>{
                        this.x=Math.random()*canvas.width*1.5-canvas.width*0.25;
                        this.y=-30; this.active=true;
                    }, Math.random()*5000+2000);
                }
            }
            draw() {
                if(!this.active) return;
                const tx = this.x - Math.cos(this.angle)*this.len;
                const ty = this.y - Math.sin(this.angle)*this.len;
                const grad = ctx.createLinearGradient(this.x,this.y,tx,ty);
                grad.addColorStop(0, `rgba(255,255,200,${this.alpha})`);
                grad.addColorStop(0.3, `rgba(255,220,100,${this.alpha*0.4})`);
                grad.addColorStop(1, 'rgba(255,220,100,0)');
                ctx.save();
                ctx.strokeStyle=grad; ctx.lineWidth=1.8;
                ctx.beginPath(); ctx.moveTo(this.x,this.y); ctx.lineTo(tx,ty); ctx.stroke();
                ctx.restore();
            }
        }

        const rosePalettes = [
            ['#FF2D55','#FF6B8A'],
            ['#FF9500','#FFCC44'],
            ['#AF52DE','#DA8FFF'],
            ['#FF3B30','#FF7F7F'],
            ['#FF6EBA','#FFB3D9'],
        ];

        class RosePetal {
            constructor(init) { this.reset(init); }
            reset(init) {
                this.x = Math.random()*canvas.width;
                this.y = init ? Math.random()*canvas.height : -30;
                this.s = Math.random()*14+6;
                this.cols = rosePalettes[Math.floor(Math.random()*rosePalettes.length)];
                this.rot = Math.random()*Math.PI*2;
                this.rotSpd = (Math.random()-0.5)*0.03;
                this.vy = Math.random()*0.7+0.25;
                this.vx = (Math.random()-0.5)*0.6;
                this.swayAmp = Math.random()*22+8;
                this.swayFreq = Math.random()*0.018+0.006;
                this.swayPhase = Math.random()*Math.PI*2;
                this.alpha=0; this.t=0; this.baseX=this.x;
            }
            update() {
                this.t++;
                this.rot+=this.rotSpd;
                this.y+=this.vy;
                this.x=this.baseX+Math.sin(this.t*this.swayFreq+this.swayPhase)*this.swayAmp;
                this.baseX+=this.vx*0.2;
                this.alpha=Math.min(0.85,this.alpha+0.02);
                if(this.y>canvas.height*0.88) this.alpha=Math.max(0,this.alpha-0.025);
                if(this.y>canvas.height+30) this.reset(false);
            }
            draw() {
                const [outer,inner]=this.cols; const s=this.s;
                ctx.save();
                ctx.translate(this.x,this.y); ctx.rotate(this.rot); ctx.globalAlpha=this.alpha;
                ctx.beginPath();
                ctx.moveTo(0,0);
                ctx.bezierCurveTo(s*0.9,-s*0.5, s*0.9,s*0.9, 0,s*1.5);
                ctx.bezierCurveTo(-s*0.9,s*0.9,-s*0.9,-s*0.5,0,0);
                ctx.closePath();
                ctx.fillStyle=outer; ctx.fill();
                ctx.beginPath();
                ctx.moveTo(0,s*0.2);
                ctx.bezierCurveTo(s*0.4,s*0.2, s*0.4,s*0.9, 0,s*1.3);
                ctx.bezierCurveTo(-s*0.4,s*0.9,-s*0.4,s*0.2,0,s*0.2);
                ctx.closePath();
                ctx.fillStyle=inner; ctx.globalAlpha=this.alpha*0.6; ctx.fill();
                ctx.restore();
            }
        }

        const darkBFPalettes = [
            { w1:'#FF2D55', w2:'#FF9500', body:'#8B001A' },
            { w1:'#AF52DE', w2:'#5AC8FA', body:'#5B0080' },
            { w1:'#FF3B30', w2:'#FFCC00', body:'#7A0000' },
            { w1:'#34C759', w2:'#FFD700', body:'#006622' },
            { w1:'#007AFF', w2:'#FF375F', body:'#003080' },
        ];

        class DarkButterfly {
            constructor(init) { this.reset(init); }
            reset(init) {
                this.x=Math.random()*canvas.width;
                this.y=init?Math.random()*canvas.height:canvas.height+40;
                this.p=darkBFPalettes[Math.floor(Math.random()*darkBFPalettes.length)];
                this.s=Math.random()*18+10;
                this.vx=(Math.random()-0.5)*0.9;
                this.vy=-(Math.random()*0.55+0.2);
                this.waveAmp=Math.random()*45+18;
                this.waveFreq=Math.random()*0.018+0.007;
                this.wavePhase=Math.random()*Math.PI*2;
                this.flap=Math.random()*Math.PI*2;
                this.flapSpd=Math.random()*0.11+0.05;
                this.bob=Math.random()*Math.PI*2;
                this.bobSpd=Math.random()*0.025+0.008;
                this.alpha=0; this.baseX=this.x; this.t=0;
            }
            update() {
                this.t++;
                this.flap+=this.flapSpd; this.bob+=this.bobSpd;
                this.x=this.baseX+Math.sin(this.t*this.waveFreq+this.wavePhase)*this.waveAmp;
                this.y+=this.vy+Math.sin(this.bob)*0.28;
                this.baseX+=this.vx*0.28;
                this.alpha=Math.min(1,this.alpha+0.012);
                if(this.y<-60||this.x<-100||this.x>canvas.width+100){
                    this.baseX=Math.random()*canvas.width; this.x=this.baseX;
                    this.y=canvas.height+40; this.alpha=0; this.t=0;
                }
            }
            draw() {
                const fs=Math.abs(Math.cos(this.flap)); const s=this.s; const p=this.p;
                ctx.save(); ctx.translate(this.x,this.y); ctx.globalAlpha=this.alpha*0.88;
                [false,true].forEach(mirror=>{
                    ctx.save(); if(mirror) ctx.scale(-1,1); ctx.scale(fs,1);
                    ctx.beginPath();
                    ctx.moveTo(0,0);
                    ctx.bezierCurveTo(s*1.1,-s*0.5,s*1.6,s*0.8,s*0.2,s*0.9);
                    ctx.closePath(); ctx.fillStyle=p.w1; ctx.globalAlpha=this.alpha*0.8; ctx.fill();
                    ctx.beginPath();
                    ctx.moveTo(0,s*0.2);
                    ctx.bezierCurveTo(s*0.9,s*0.6,s,s*1.7,s*0.1,s*1.4);
                    ctx.closePath(); ctx.fillStyle=p.w2; ctx.globalAlpha=this.alpha*0.7; ctx.fill();
                    ctx.restore();
                });
                ctx.globalAlpha=this.alpha; ctx.fillStyle=p.body;
                ctx.beginPath(); ctx.ellipse(0,s*0.5,s*0.09,s*0.65,0,0,Math.PI*2); ctx.fill();
                [1,-1].forEach(d=>{
                    ctx.strokeStyle=p.body; ctx.lineWidth=0.7; ctx.globalAlpha=this.alpha*0.65;
                    ctx.beginPath(); ctx.moveTo(0,-s*0.1); ctx.quadraticCurveTo(d*s*0.3,-s*0.8,d*s*0.5,-s*1.1); ctx.stroke();
                    ctx.fillStyle=p.body; ctx.beginPath(); ctx.arc(d*s*0.5,-s*1.1,s*0.07,0,Math.PI*2); ctx.fill();
                });
                ctx.restore();
            }
        }

        const stars    = Array.from({length:120}, () => new Star());
        const meteors  = Array.from({length:5},   () => new Meteor());
        const petals   = Array.from({length:25},  (_,i)=>new RosePetal(i<16));
        const dbutters = Array.from({length:10},  (_,i)=>new DarkButterfly(i<6));

        const loop = () => {
            ctx.clearRect(0,0,canvas.width,canvas.height);
            stars.forEach(s=>{s.update();s.draw();});
            meteors.forEach(m=>{m.update();m.draw();});
            petals.forEach(p=>{p.update();p.draw();});
            dbutters.forEach(b=>{b.update();b.draw();});
            requestAnimationFrame(loop);
        };
        loop();
    };

    /* ═══════════════════════════════════════════
       AUTO-START: whichever tab is active on load
       ═══════════════════════════════════════════ */
    ['about','culture','gallery','contact'].forEach(id => {
        if (document.getElementById(id)?.classList.contains('active')) {
            ensureAnimation(id);
        }
    });

}); // end DOMContentLoaded