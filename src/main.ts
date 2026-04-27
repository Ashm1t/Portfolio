import rough from 'roughjs';
import { annotate } from 'rough-notation';
import './style.css';

type RoughTone = 'default' | 'soft';

function setupStarfield() {
    const canvas = document.getElementById('starfield') as HTMLCanvasElement | null;
    if (!canvas) {
        return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
        return;
    }

    const resize = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    };

    class Star {
        x = Math.random() * canvas.width;
        y = Math.random() * canvas.height;
        size = Math.random() * 2.2;
        speed = Math.random() * 0.55 + 0.1;
        alpha = Math.random() * 0.8 + 0.15;

        update() {
            this.y -= this.speed;
            if (this.y < 0) {
                this.y = canvas.height;
                this.x = Math.random() * canvas.width;
            }
        }

        draw() {
            ctx.fillStyle = `rgba(255, 255, 255, ${this.alpha})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    resize();
    window.addEventListener('resize', resize);

    const stars = Array.from({ length: 160 }, () => new Star());
    const animate = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        stars.forEach((star) => {
            star.update();
            star.draw();
        });
        window.requestAnimationFrame(animate);
    };

    animate();
}

function setupNavScroll() {
    const nav = document.getElementById('topnav') ?? document.querySelector<HTMLElement>('.site-nav');
    if (!nav) {
        return;
    }

    const sync = () => {
        nav.classList.toggle('scrolled', window.scrollY > 36);
    };

    sync();
    window.addEventListener('scroll', sync, { passive: true });
}

function buildFrame(target: HTMLElement, tone: RoughTone) {
    target.classList.add('rough-target');
    target.querySelector(':scope > .rough-frame')?.remove();

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'rough-frame');
    svg.setAttribute('aria-hidden', 'true');

    const width = Math.ceil(target.offsetWidth) + 16;
    const height = Math.ceil(target.offsetHeight) + 16;
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);

    const rc = rough.svg(svg);
    const stroke = tone === 'soft' ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.92)';
    const base = rc.rectangle(8, 8, Math.max(target.offsetWidth, 40), Math.max(target.offsetHeight, 40), {
        stroke,
        strokeWidth: tone === 'soft' ? 1.2 : 1.8,
        roughness: tone === 'soft' ? 1.7 : 2.6,
        bowing: tone === 'soft' ? 1.4 : 2.2,
        fill: 'rgba(255,255,255,0.015)',
        fillStyle: 'solid',
    });
    const echo = rc.rectangle(7, 9, Math.max(target.offsetWidth, 40), Math.max(target.offsetHeight, 40), {
        stroke: 'rgba(255,255,255,0.25)',
        strokeWidth: 0.8,
        roughness: 3.4,
        bowing: 2.6,
    });

    svg.append(base, echo);
    target.append(svg);
}

function setupSketchFrames() {
    const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-rough]'));
    if (!targets.length) {
        return;
    }

    const drawAll = () => {
        targets.forEach((target) => {
            const tone = (target.dataset.roughTone as RoughTone | undefined) ?? 'default';
            buildFrame(target, tone);
        });
    };

    drawAll();

    const observer = new ResizeObserver(drawAll);
    targets.forEach((target) => observer.observe(target));
    window.addEventListener('resize', drawAll);
}

function setupAnnotations() {
    const annotationTargets = Array.from(document.querySelectorAll<HTMLElement>('[data-annotation]'));
    if (!annotationTargets.length) {
        return;
    }

    annotationTargets.forEach((target, index) => {
        target.classList.add('rough-inline');
        const annotation = annotate(target, {
            type: (target.dataset.annotation as 'underline' | 'box' | 'circle' | 'highlight') ?? 'underline',
            color: '#f4f1e8',
            strokeWidth: 1.6,
            padding: 4,
            iterations: 2,
            multiline: true,
            animationDuration: 700,
        });

        window.setTimeout(() => annotation.show(), 180 + index * 120);
    });
}

function setupWorkHighlightLightbox() {
    const lightbox = document.getElementById('lightbox') as HTMLElement | null;
    if (!lightbox) {
        return;
    }

    const mediaSlot = lightbox.querySelector<HTMLElement>('.lightbox-media');
    const titleEl = lightbox.querySelector<HTMLElement>('.lightbox-title');
    const descEl = lightbox.querySelector<HTMLElement>('.lightbox-desc');
    const labelEl = lightbox.querySelector<HTMLElement>('.lightbox-label');
    const closeBtn = lightbox.querySelector<HTMLButtonElement>('.lightbox-close');

    const openLightbox = (card: HTMLElement) => {
        const mediaFrame = card.querySelector<HTMLElement>('.media-frame');
        const title = card.querySelector('h3')?.textContent ?? '';
        const desc = card.dataset.desc ?? '';
        const label = card.querySelector('.proof-label')?.textContent ?? '';

        if (mediaSlot) {
            mediaSlot.innerHTML = '';
            if (mediaFrame) {
                const clone = mediaFrame.cloneNode(true) as HTMLElement;
                clone.querySelectorAll('.rough-frame').forEach((el) => el.remove());
                mediaSlot.append(clone);
                const video = mediaSlot.querySelector('video');
                if (video) {
                    video.muted = true;
                    void video.play().catch(() => {});
                }
            }
        }

        if (titleEl) {
            titleEl.textContent = title;
        }
        if (descEl) {
            descEl.textContent = desc;
        }
        if (labelEl) {
            labelEl.textContent = label;
        }

        lightbox.hidden = false;
        lightbox.removeAttribute('aria-hidden');
        document.body.style.overflow = 'hidden';
        closeBtn?.focus();
    };

    const closeLightbox = () => {
        lightbox.hidden = true;
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        const video = lightbox.querySelector('video');
        if (video) {
            video.pause();
        }
    };

    document.querySelectorAll<HTMLElement>('.highlight-card').forEach((card) => {
        card.addEventListener('click', () => openLightbox(card));
    });

    closeBtn?.addEventListener('click', closeLightbox);

    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !lightbox.hidden) {
            closeLightbox();
        }
    });
}

function setupHashPanels() {
    const sync = () => {
        const id = window.location.hash.replace('#', '');
        if (!id) {
            return;
        }

        const target = document.getElementById(id);
        if (target instanceof HTMLDetailsElement) {
            target.open = true;
        }
    };

    sync();
    window.addEventListener('hashchange', sync);
}

setupStarfield();
setupNavScroll();
setupSketchFrames();
setupAnnotations();
setupHashPanels();
setupWorkHighlightLightbox();
