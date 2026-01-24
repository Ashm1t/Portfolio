import './style.css';

// ===== STARFIELD ANIMATION (NO GAME) =====
const canvas = document.getElementById('starfield') as HTMLCanvasElement;
if (canvas) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
        // Resize canvas
        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        window.addEventListener('resize', resize);
        resize();

        // Stars
        class Star {
            x: number;
            y: number;
            size: number;
            speed: number;
            alpha: number;

            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.size = Math.random() * 2;
                this.speed = Math.random() * 0.5 + 0.1;
                this.alpha = Math.random() * 0.8 + 0.2;
            }

            update() {
                this.y -= this.speed; // Stars move up
                if (this.y < 0) {
                    this.y = canvas.height;
                    this.x = Math.random() * canvas.width;
                }
            }

            draw() {
                ctx!.fillStyle = `rgba(255, 255, 255, ${this.alpha})`;
                ctx!.beginPath();
                ctx!.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx!.fill();
            }
        }

        // Create stars
        const stars: Star[] = [];
        for (let i = 0; i < 150; i++) {
            stars.push(new Star());
        }

        // Animation loop
        function animate() {
            ctx!.clearRect(0, 0, canvas.width, canvas.height);
            stars.forEach(star => {
                star.update();
                star.draw();
            });
            requestAnimationFrame(animate);
        }

        animate();
    }
}

// Navbar scroll effect
window.addEventListener('scroll', () => {
    const nav = document.getElementById('topnav');
    if (nav) {
        if (window.scrollY > 50) {
            nav.classList.add('scrolled');
        } else {
            nav.classList.remove('scrolled');
        }
    }
});
