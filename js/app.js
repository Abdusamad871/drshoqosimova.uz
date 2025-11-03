// Modern Medical Website Application Logic

class App {
    constructor() {
        this.initializeApp();
    }

    initializeApp() {
        this.setupEventListeners();
        this.initializeComponents();
        this.checkAuthentication();
        this.setupScrollEffects();
    }

    setupEventListeners() {
        // Mobile menu
        const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
        const navLinks = document.querySelector('.nav-links');

        if (mobileMenuBtn && navLinks) {
            mobileMenuBtn.addEventListener('click', () => {
                mobileMenuBtn.classList.toggle('active');
                navLinks.classList.toggle('active');
            });
        }

        // Close mobile menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.nav-links') && !e.target.closest('.mobile-menu-btn')) {
                if (navLinks?.classList.contains('active')) {
                    navLinks.classList.remove('active');
                    mobileMenuBtn?.classList.remove('active');
                }
            }
        });

        // Smooth scrolling
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target) {
                    const headerOffset = 80;
                    const elementPosition = target.offsetTop;
                    const offsetPosition = elementPosition - headerOffset;

                    window.scrollTo({
                        top: offsetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }

    initializeComponents() {
        // Initialize all form validations
        this.initializeForms();
        
        // Initialize animations
        this.initializeAnimations();
        
        // Initialize dark mode
        this.initializeDarkMode();
    }

    initializeForms() {
        // Appointment form
        const appointmentForm = document.getElementById('appointmentForm');
        if (appointmentForm) {
            appointmentForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                try {
                    await this.submitAppointment(new FormData(appointmentForm));
                    this.showNotification('Qabulga yozilish muvaffaqiyatli amalga oshirildi!', 'success');
                    appointmentForm.reset();
                } catch (error) {
                    this.showNotification('Xatolik yuz berdi. Iltimos, qayta urinib ko\'ring.', 'error');
                }
            });
        }
    }

    async submitAppointment(formData) {
        // Encode appointment data and open Telegram deep link so the bot receives it.
        const data = {};
        for (const pair of formData.entries()) {
            data[pair[0]] = pair[1];
        }

        // Add source URL for context
        data.from = window.location.href;

        // URL-safe base64 encoding for UTF-8
        function toBase64Url(str) {
            const utf8 = new TextEncoder().encode(str);
            let binary = '';
            for (let i = 0; i < utf8.byteLength; i++) {
                binary += String.fromCharCode(utf8[i]);
            }
            const b64 = btoa(binary);
            return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        }

        const payload = toBase64Url(JSON.stringify(data));

        // Use the bot username from header; change if different
        const BOT_USERNAME = 'DrShoqosimova_bot';
        const tgUrl = `https://t.me/${BOT_USERNAME}?start=${payload}`;

        // Open Telegram deep link
        window.open(tgUrl, '_blank');

        // Resolve immediately for UI feedback; actual delivery occurs when user opens bot and presses Start
        return Promise.resolve(true);
    }

    initializeAnimations() {
        // Counter animation
        const counters = document.querySelectorAll('.counter');
        counters.forEach(counter => {
            const target = parseInt(counter.getAttribute('data-target'));
            this.animateCounter(counter, target);
        });
    }

    animateCounter(element, target) {
        let current = 0;
        const increment = target / 50;
        const animate = () => {
            current += increment;
            element.textContent = Math.floor(current);
            if (current < target) {
                requestAnimationFrame(animate);
            } else {
                element.textContent = target;
            }
        };
        animate();
    }

    checkAuthentication() {
        const currentUser = localStorage.getItem('currentUser');
        if (!currentUser && !window.location.pathname.includes('login.html')) {
            window.location.href = 'login.html';
        }
    }

    setupScrollEffects() {
        // Header scroll effect
        const header = document.querySelector('.header');
        window.addEventListener('scroll', () => {
            if (window.scrollY > 100) {
                header?.classList.add('scrolled');
            } else {
                header?.classList.remove('scrolled');
            }
        });

        // Scroll animations
        const scrollElements = document.querySelectorAll('.scroll-animate');
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                    }
                });
            },
            { threshold: 0.1 }
        );

        scrollElements.forEach(element => observer.observe(element));
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;

        document.body.appendChild(notification);
        setTimeout(() => notification.classList.add('show'), 10);
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    initializeDarkMode() {
        const darkModeToggle = document.getElementById('darkModeToggle');
        if (darkModeToggle) {
            darkModeToggle.addEventListener('click', () => {
                document.body.classList.toggle('dark-mode');
                localStorage.setItem('darkMode', document.body.classList.contains('dark-mode'));
            });

            // Check saved preference
            if (localStorage.getItem('darkMode') === 'true') {
                document.body.classList.add('dark-mode');
            }
        }

        // Check system preference
        if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
            document.body.classList.add('dark-mode');
        }
    }
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});