/* ================================================================
   AVENGERS: DOOMSDAY — JAVASCRIPT
   All interactive features: particles, loading, navigation,
   carousel, lightbox, scroll reveal, and ripple effects
   ================================================================ */

document.addEventListener('DOMContentLoaded', () => {

    // ==================== LOADING SCREEN ====================
    const loadingScreen = document.getElementById('loadingScreen');

    window.addEventListener('load', () => {
        setTimeout(() => {
            loadingScreen.classList.add('hidden');
            // Remove from DOM after animation completes
            setTimeout(() => loadingScreen.remove(), 800);
        }, 1500);
    });

    // ==================== PARTICLE BACKGROUND ====================
    const canvas = document.getElementById('particleCanvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animationId;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class Particle {
        constructor() {
            this.reset();
        }

        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 0.5;
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.speedY = (Math.random() - 0.5) * 0.5;
            this.opacity = Math.random() * 0.5 + 0.1;
            // Mix of red and white particles
            this.isRed = Math.random() > 0.7;
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            // Wrap around edges
            if (this.x < 0) this.x = canvas.width;
            if (this.x > canvas.width) this.x = 0;
            if (this.y < 0) this.y = canvas.height;
            if (this.y > canvas.height) this.y = 0;

            // Subtle pulsing
            this.opacity += (Math.random() - 0.5) * 0.01;
            this.opacity = Math.max(0.05, Math.min(0.6, this.opacity));
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            if (this.isRed) {
                ctx.fillStyle = `rgba(230, 36, 41, ${this.opacity})`;
            } else {
                ctx.fillStyle = `rgba(192, 192, 192, ${this.opacity * 0.5})`;
            }
            ctx.fill();
        }
    }

    // Create particles
    const particleCount = Math.min(80, Math.floor(window.innerWidth / 15));
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });

        // Draw connections between nearby particles
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 120) {
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(230, 36, 41, ${0.05 * (1 - dist / 120)})`;
                    ctx.lineWidth = 0.5;
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }

        animationId = requestAnimationFrame(animateParticles);
    }

    animateParticles();

    // ==================== STICKY NAVIGATION ====================
    const navbar = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 80) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Update active nav link based on scroll position
        updateActiveNavLink();
    });

    function updateActiveNavLink() {
        const sections = document.querySelectorAll('section[id]');
        const scrollPos = window.scrollY + 200;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === '#' + sectionId) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }

    // ==================== MOBILE HAMBURGER MENU ====================
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Close menu on link click
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    // ==================== SMOOTH SCROLLING ====================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const offset = 70; // navbar height
                const targetPos = target.getBoundingClientRect().top + window.scrollY - offset;
                window.scrollTo({
                    top: targetPos,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ==================== SCROLL REVEAL ANIMATIONS ====================
    const revealElements = document.querySelectorAll('[data-reveal]');

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Stagger animation for sibling cards
                const parent = entry.target.parentElement;
                const siblings = parent.querySelectorAll('[data-reveal]');
                const index = Array.from(siblings).indexOf(entry.target);

                setTimeout(() => {
                    entry.target.classList.add('revealed');
                }, index * 100);

                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // ==================== MOVIE TIMELINE CAROUSEL ====================
    const timelineTrack = document.getElementById('timelineTrack');
    const timelinePrev = document.getElementById('timelinePrev');
    const timelineNext = document.getElementById('timelineNext');
    const timelineDotsContainer = document.getElementById('timelineDots');
    const timelineSlides = document.querySelectorAll('.timeline-slide');

    let currentSlide = 0;
    let slidesPerView = getSlidesPerView();
    let totalPages = Math.ceil(timelineSlides.length / slidesPerView);
    let autoplayInterval;

    function getSlidesPerView() {
        if (window.innerWidth <= 768) return 1;
        if (window.innerWidth <= 992) return 2;
        return 3;
    }

    // Create dots
    function createDots() {
        timelineDotsContainer.innerHTML = '';
        totalPages = Math.ceil(timelineSlides.length / slidesPerView);

        for (let i = 0; i < totalPages; i++) {
            const dot = document.createElement('span');
            dot.classList.add('timeline-dot');
            if (i === 0) dot.classList.add('active');
            dot.addEventListener('click', () => goToSlide(i));
            timelineDotsContainer.appendChild(dot);
        }
    }

    createDots();

    function goToSlide(index) {
        currentSlide = Math.max(0, Math.min(index, totalPages - 1));

        const slideWidth = timelineSlides[0].offsetWidth + 25; // gap
        timelineTrack.scrollTo({
            left: currentSlide * slidesPerView * slideWidth,
            behavior: 'smooth'
        });

        updateDots();
    }

    function updateDots() {
        const dots = timelineDotsContainer.querySelectorAll('.timeline-dot');
        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === currentSlide);
        });
    }

    timelineNext.addEventListener('click', () => {
        currentSlide = (currentSlide + 1) % totalPages;
        goToSlide(currentSlide);
        resetAutoplay();
    });

    timelinePrev.addEventListener('click', () => {
        currentSlide = (currentSlide - 1 + totalPages) % totalPages;
        goToSlide(currentSlide);
        resetAutoplay();
    });

    // Autoplay
    function startAutoplay() {
        autoplayInterval = setInterval(() => {
            currentSlide = (currentSlide + 1) % totalPages;
            goToSlide(currentSlide);
        }, 4000);
    }

    function resetAutoplay() {
        clearInterval(autoplayInterval);
        startAutoplay();
    }

    startAutoplay();

    // Handle resize
    window.addEventListener('resize', () => {
        slidesPerView = getSlidesPerView();
        createDots();
        goToSlide(0);
    });

    // ==================== GALLERY LIGHTBOX ====================
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');
    let currentGalleryIndex = 0;
    const galleryImages = [];

    galleryItems.forEach((item, index) => {
        const img = item.querySelector('img');
        galleryImages.push(img.src.replace('w=600&h=400', 'w=1200&h=800'));

        item.addEventListener('click', () => {
            currentGalleryIndex = index;
            openLightbox();
        });
    });

    function openLightbox() {
        lightboxImg.src = galleryImages[currentGalleryIndex];
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
    }

    lightboxClose.addEventListener('click', closeLightbox);

    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
    });

    lightboxNext.addEventListener('click', (e) => {
        e.stopPropagation();
        currentGalleryIndex = (currentGalleryIndex + 1) % galleryImages.length;
        lightboxImg.src = galleryImages[currentGalleryIndex];
    });

    lightboxPrev.addEventListener('click', (e) => {
        e.stopPropagation();
        currentGalleryIndex = (currentGalleryIndex - 1 + galleryImages.length) % galleryImages.length;
        lightboxImg.src = galleryImages[currentGalleryIndex];
    });

    // Keyboard navigation for lightbox
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;

        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowRight') {
            currentGalleryIndex = (currentGalleryIndex + 1) % galleryImages.length;
            lightboxImg.src = galleryImages[currentGalleryIndex];
        }
        if (e.key === 'ArrowLeft') {
            currentGalleryIndex = (currentGalleryIndex - 1 + galleryImages.length) % galleryImages.length;
            lightboxImg.src = galleryImages[currentGalleryIndex];
        }
    });

    // ==================== BUTTON RIPPLE EFFECTS ====================
    document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('click', function (e) {
            // Remove existing ripple
            const existingRipple = this.querySelector('.btn-ripple');
            if (existingRipple) existingRipple.remove();

            const ripple = document.createElement('span');
            ripple.classList.add('btn-ripple');

            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
            ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';

            this.appendChild(ripple);

            setTimeout(() => ripple.remove(), 600);
        });
    });

    // ==================== NEWSLETTER FORM ====================
    const joinForm = document.getElementById('joinForm');

    joinForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const nameInput = document.getElementById('heroName');
        const emailInput = document.getElementById('heroEmail');
        const submitBtn = joinForm.querySelector('.join-btn .btn-text');

        if (nameInput.value && emailInput.value) {
            submitBtn.textContent = 'Welcome, Hero! ⚡';
            joinForm.querySelector('.join-btn').style.background = 'linear-gradient(135deg, #2ecc71, #27ae60)';
            joinForm.querySelector('.join-btn').style.borderColor = '#2ecc71';

            setTimeout(() => {
                nameInput.value = '';
                emailInput.value = '';
                submitBtn.textContent = 'Join the Initiative';
                joinForm.querySelector('.join-btn').style.background = '';
                joinForm.querySelector('.join-btn').style.borderColor = '';
            }, 3000);
        }
    });

    // ==================== INTERACTIVE HERO CARDS ====================
    const heroCards = document.querySelectorAll('.hero-card');

    heroCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = (y - centerY) / 20;
            const rotateY = (centerX - x) / 20;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-10px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });

    // ==================== POWER BAR ANIMATIONS ====================
    const powerBars = document.querySelectorAll('.power-fill');

    const powerObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const targetWidth = entry.target.style.width;
                entry.target.style.width = '0%';
                setTimeout(() => {
                    entry.target.style.width = targetWidth;
                }, 300);
                powerObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    powerBars.forEach(bar => powerObserver.observe(bar));

});
