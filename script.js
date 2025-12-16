// Main initialization
document.addEventListener('DOMContentLoaded', function() {
    Navigation.init();
    ProductCarousel.init();
    CategoryTabs.init();
    ScrollAnimations.init();
    ProductCards.init();
    Testimonials.init();
    SearchBar.init();
    SmoothScroll.init();
    ParallaxEffects.init();
    CartInteraction.init();
});

// Mobile Navigation
const Navigation = {
    init() {
        this.mobileMenuBtn = document.querySelector('.mobile-menu-btn');
        this.mobileNav = document.querySelector('.mobile-nav');
        this.overlay = document.querySelector('.mobile-nav-overlay');
        this.closeBtn = document.querySelector('.close-nav');
        
        if (this.mobileMenuBtn) {
            this.mobileMenuBtn.addEventListener('click', () => this.openNav());
        }
        
        if (this.closeBtn) {
            this.closeBtn.addEventListener('click', () => this.closeNav());
        }
        
        if (this.overlay) {
            this.overlay.addEventListener('click', () => this.closeNav());
        }
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.mobileNav?.classList.contains('active')) {
                this.closeNav();
            }
        });
        
        this.handleHeaderScroll();
    },
    
    openNav() {
        this.mobileNav?.classList.add('active');
        this.overlay?.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        const links = this.mobileNav.querySelectorAll('.mobile-nav-links li');
        links.forEach((link, index) => {
            link.style.animation = `slideIn 0.3s ease ${index * 0.1}s forwards`;
            link.style.opacity = '0';
        });
    },
    
    closeNav() {
        this.mobileNav?.classList.remove('active');
        this.overlay?.classList.remove('active');
        document.body.style.overflow = '';
    },
    
    handleHeaderScroll() {
        const header = document.querySelector('.header');
        
        window.addEventListener('scroll', () => {
            const scroll = window.pageYOffset;
            
            if (scroll > 100) {
                header.style.boxShadow = '0 4px 20px rgba(0,0,0,0.1)';
            } else {
                header.style.boxShadow = '0 1px 3px rgba(0,0,0,0.08)';
            }
        });
    }
};

// Product Carousel
const ProductCarousel = {
    init() {
        this.track = document.querySelector('.products-track');
        this.prevBtn = document.querySelector('.carousel-btn.prev');
        this.nextBtn = document.querySelector('.carousel-btn.next');
        this.cards = document.querySelectorAll('.product-card');
        
        if (!this.track || !this.cards.length) return;
        
        this.currentIndex = 0;
        this.cardWidth = 0;
        this.gap = 24;
        this.visibleCards = 4;
        
        this.updateDimensions();
        
        if (this.prevBtn) {
            this.prevBtn.addEventListener('click', () => this.prev());
        }
        
        if (this.nextBtn) {
            this.nextBtn.addEventListener('click', () => this.next());
        }
        
        this.setupTouchEvents();
        window.addEventListener('resize', () => this.updateDimensions());
    },
    
    updateDimensions() {
        const containerWidth = this.track.parentElement.offsetWidth;
        
        if (window.innerWidth <= 768) {
            this.visibleCards = 2;
        } else if (window.innerWidth <= 1024) {
            this.visibleCards = 3;
        } else {
            this.visibleCards = 4;
        }
        
        this.cardWidth = (containerWidth - (this.gap * (this.visibleCards - 1))) / this.visibleCards;
    },
    
    prev() {
        if (this.currentIndex > 0) {
            this.currentIndex--;
            this.updatePosition();
        }
    },
    
    next() {
        const maxIndex = this.cards.length - this.visibleCards;
        if (this.currentIndex < maxIndex) {
            this.currentIndex++;
            this.updatePosition();
        }
    },
    
    updatePosition() {
        const offset = this.currentIndex * (this.cardWidth + this.gap);
        this.track.style.transform = `translateX(-${offset}px)`;
        this.track.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
    },
    
    setupTouchEvents() {
        let startX = 0;
        let currentX = 0;
        let isDragging = false;
        
        this.track.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            isDragging = true;
        }, { passive: true });
        
        this.track.addEventListener('touchmove', (e) => {
            if (!isDragging) return;
            currentX = e.touches[0].clientX;
        }, { passive: true });
        
        this.track.addEventListener('touchend', () => {
            if (!isDragging) return;
            
            const diff = startX - currentX;
            if (Math.abs(diff) > 50) {
                if (diff > 0) {
                    this.next();
                } else {
                    this.prev();
                }
            }
            
            isDragging = false;
        });
    }
};

// Category Tabs
const CategoryTabs = {
    init() {
        this.tabs = document.querySelectorAll('.tab-btn');
        
        this.tabs.forEach(tab => {
            tab.addEventListener('click', (e) => this.switchTab(e));
        });
    },
    
    switchTab(e) {
        const clickedTab = e.currentTarget;
        
        this.tabs.forEach(tab => tab.classList.remove('active'));
        clickedTab.classList.add('active');
        
        this.createRipple(e, clickedTab);
        this.animateProducts();
    },
    
    createRipple(e, element) {
        const ripple = document.createElement('span');
        ripple.classList.add('ripple');
        
        const rect = element.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        
        ripple.style.width = ripple.style.height = `${size}px`;
        ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
        
        element.appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 600);
    },
    
    animateProducts() {
        const products = document.querySelectorAll('.product-card');
        
        products.forEach((product, index) => {
            product.style.opacity = '0';
            product.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                product.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
                product.style.opacity = '1';
                product.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }
};

// Scroll Animations
const ScrollAnimations = {
    init() {
        this.animatedElements = document.querySelectorAll(
            '.section-title, .product-card, .category-card, .occasion-card, ' +
            '.testimonial-card, .feature-item, .banner-card, .ethos-content, .ethos-image'
        );
        
        this.observer = new IntersectionObserver(
            (entries) => this.handleIntersection(entries),
            {
                root: null,
                rootMargin: '0px 0px -100px 0px',
                threshold: 0.1
            }
        );
        
        this.animatedElements.forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            el.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
            this.observer.observe(el);
        });
    },
    
    handleIntersection(entries) {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, index * 50);
                
                this.observer.unobserve(entry.target);
            }
        });
    }
};

// Product Cards
const ProductCards = {
    init() {
        this.cards = document.querySelectorAll('.product-card');
        
        this.cards.forEach(card => {
            const wishlistBtn = card.querySelector('.wishlist');
            if (wishlistBtn) {
                wishlistBtn.addEventListener('click', (e) => this.toggleWishlist(e, wishlistBtn));
            }
            
            const quickViewBtn = card.querySelector('.quick-view');
            if (quickViewBtn) {
                quickViewBtn.addEventListener('click', (e) => this.openQuickView(e, card));
            }
            
            const colorOpts = card.querySelectorAll('.color-opt');
            colorOpts.forEach(opt => {
                opt.addEventListener('click', (e) => this.selectColor(e, colorOpts));
            });
            
            card.addEventListener('mousemove', (e) => this.handleTilt(e, card));
            card.addEventListener('mouseleave', () => this.resetTilt(card));
        });
    },
    
    toggleWishlist(e, btn) {
        e.preventDefault();
        e.stopPropagation();
        
        btn.classList.toggle('active');
        
        const svg = btn.querySelector('svg');
        
        if (btn.classList.contains('active')) {
            svg.style.fill = '#e74c3c';
            svg.style.stroke = '#e74c3c';
            btn.style.animation = 'pulse 0.3s ease';
            setTimeout(() => btn.style.animation = '', 300);
            this.showNotification('Added to wishlist!');
        } else {
            svg.style.fill = 'none';
            svg.style.stroke = 'currentColor';
            this.showNotification('Removed from wishlist');
        }
    },
    
    openQuickView(e, card) {
        e.preventDefault();
        e.stopPropagation();
        
        const modal = document.createElement('div');
        modal.className = 'quick-view-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <button class="modal-close">×</button>
                <div class="modal-grid">
                    <div class="modal-image">
                        <img src="${card.querySelector('.product-image img').src}" alt="Product">
                    </div>
                    <div class="modal-info">
                        <h3>${card.querySelector('.product-name').textContent}</h3>
                        <div class="modal-price">${card.querySelector('.product-price').innerHTML}</div>
                        <p class="modal-desc">Exquisite handcrafted jewellery piece made with premium materials. Perfect for any occasion.</p>
                        <button class="btn btn-primary add-to-cart">Add to Cart</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        document.body.style.overflow = 'hidden';
        
        requestAnimationFrame(() => {
            modal.classList.add('active');
        });
        
        modal.querySelector('.modal-close').addEventListener('click', () => this.closeModal(modal));
        modal.addEventListener('click', (e) => {
            if (e.target === modal) this.closeModal(modal);
        });
        
        modal.querySelector('.add-to-cart').addEventListener('click', () => {
            CartInteraction.addToCart();
            this.closeModal(modal);
        });
    },
    
    closeModal(modal) {
        modal.classList.remove('active');
        setTimeout(() => {
            modal.remove();
            document.body.style.overflow = '';
        }, 300);
    },
    
    selectColor(e, colorOpts) {
        e.preventDefault();
        colorOpts.forEach(opt => opt.classList.remove('active'));
        e.currentTarget.classList.add('active');
    },
    
    handleTilt(e, card) {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = (y - centerY) / 20;
        const rotateY = (centerX - x) / 20;
        
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
    },
    
    resetTilt(card) {
        card.style.transform = '';
    },
    
    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        requestAnimationFrame(() => {
            notification.classList.add('show');
        });
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 2000);
    }
};

// Testimonials
const Testimonials = {
    init() {
        this.container = document.querySelector('.testimonials-carousel');
        this.cards = document.querySelectorAll('.testimonial-card');
        
        if (window.innerWidth <= 768 && this.cards.length > 1) {
            this.setupMobileCarousel();
        }
        
        this.cards.forEach(card => {
            card.addEventListener('mouseenter', () => this.highlight(card));
            card.addEventListener('mouseleave', () => this.unhighlight(card));
        });
    },
    
    setupMobileCarousel() {
        let currentIndex = 0;
        
        setInterval(() => {
            currentIndex = (currentIndex + 1) % this.cards.length;
            this.scrollToCard(currentIndex);
        }, 5000);
    },
    
    scrollToCard(index) {
        if (this.container) {
            const card = this.cards[index];
            const offset = card.offsetLeft - (this.container.offsetWidth - card.offsetWidth) / 2;
            this.container.scrollTo({ left: offset, behavior: 'smooth' });
        }
    },
    
    highlight(card) {
        card.style.transform = 'scale(1.02)';
        card.style.boxShadow = '0 12px 40px rgba(0,0,0,0.12)';
    },
    
    unhighlight(card) {
        card.style.transform = '';
        card.style.boxShadow = '';
    }
};

// Search Bar
const SearchBar = {
    init() {
        this.searchInput = document.querySelector('.search-input');
        this.searchBtn = document.querySelector('.header-actions .search-btn');
        this.searchContainer = document.querySelector('.search-bar-container');
        
        if (this.searchInput) {
            this.searchInput.addEventListener('focus', () => this.onFocus());
            this.searchInput.addEventListener('blur', () => this.onBlur());
            this.searchInput.addEventListener('input', (e) => this.onInput(e));
        }
        
        if (this.searchBtn) {
            this.searchBtn.addEventListener('click', () => this.toggleDesktopSearch());
        }
        
        this.animatePlaceholder();
    },
    
    onFocus() {
        const bar = this.searchInput.parentElement;
        bar.style.borderColor = '#1B4D3E';
        bar.style.boxShadow = '0 0 0 3px rgba(27, 77, 62, 0.1)';
    },
    
    onBlur() {
        const bar = this.searchInput.parentElement;
        bar.style.borderColor = '';
        bar.style.boxShadow = '';
    },
    
    onInput(e) {
        const value = e.target.value;
        
        if (value.length > 2) {
            console.log('Searching for:', value);
        }
    },
    
    toggleDesktopSearch() {
        if (this.searchContainer) {
            this.searchContainer.style.display = 
                this.searchContainer.style.display === 'block' ? 'none' : 'block';
            
            if (this.searchContainer.style.display === 'block') {
                this.searchInput?.focus();
            }
        }
    },
    
    animatePlaceholder() {
        if (!this.searchInput) return;
        
        const placeholders = [
            'Search for Earrings..',
            'Search for Rings..',
            'Search for Necklaces..',
            'Search for Bracelets..'
        ];
        
        let index = 0;
        
        setInterval(() => {
            index = (index + 1) % placeholders.length;
            this.searchInput.placeholder = placeholders[index];
        }, 3000);
    }
};

// Smooth Scroll
const SmoothScroll = {
    init() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                const href = anchor.getAttribute('href');
                if (href === '#') return;
                
                e.preventDefault();
                const target = document.querySelector(href);
                
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }
};

// Parallax Effects
const ParallaxEffects = {
    init() {
        this.hero = document.querySelector('.hero-image img');
        this.banners = document.querySelectorAll('.banner-card img');
        
        if (!this.hero && !this.banners.length) return;
        
        window.addEventListener('scroll', () => this.handleScroll());
    },
    
    handleScroll() {
        const scrollY = window.pageYOffset;
        
        if (this.hero && scrollY < 800) {
            this.hero.style.transform = `translateY(${scrollY * 0.3}px) scale(1.1)`;
        }
        
        this.banners.forEach(banner => {
            const rect = banner.getBoundingClientRect();
            if (rect.top < window.innerHeight && rect.bottom > 0) {
                const offset = (window.innerHeight - rect.top) * 0.1;
                banner.style.transform = `translateY(${-offset}px) scale(1.05)`;
            }
        });
    }
};

// Cart
const CartInteraction = {
    cartCount: 0,
    
    init() {
        this.cartBtn = document.querySelector('.cart-btn');
        this.cartCountEl = document.querySelector('.cart-count');
        
        if (this.cartBtn) {
            this.cartBtn.addEventListener('click', (e) => this.handleCartClick(e));
        }
    },
    
    handleCartClick(e) {
        e.preventDefault();
        
        this.cartBtn.style.transform = 'scale(1.2)';
        setTimeout(() => {
            this.cartBtn.style.transform = '';
        }, 200);
        
        ProductCards.prototype.showNotification.call(this, 'Cart is empty!');
    },
    
    addToCart() {
        this.cartCount++;
        
        if (this.cartCountEl) {
            this.cartCountEl.textContent = this.cartCount;
            
            this.cartCountEl.style.animation = 'pulse 0.3s ease';
            setTimeout(() => {
                this.cartCountEl.style.animation = '';
            }, 300);
        }
        
        ProductCards.prototype.showNotification.call(this, 'Added to cart!');
    }
};

// Add dynamic styles
const addDynamicStyles = () => {
    const style = document.createElement('style');
    style.textContent = `
        .tab-btn {
            position: relative;
            overflow: hidden;
        }
        
        .ripple {
            position: absolute;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.4);
            transform: scale(0);
            animation: ripple-effect 0.6s ease-out;
            pointer-events: none;
        }
        
        @keyframes ripple-effect {
            to {
                transform: scale(4);
                opacity: 0;
            }
        }
        
        .quick-view-modal {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.7);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 3000;
            opacity: 0;
            visibility: hidden;
            transition: all 0.3s ease;
            padding: 20px;
        }
        
        .quick-view-modal.active {
            opacity: 1;
            visibility: visible;
        }
        
        .modal-content {
            background: white;
            border-radius: 12px;
            max-width: 900px;
            width: 100%;
            max-height: 90vh;
            overflow: hidden;
            transform: scale(0.9) translateY(20px);
            transition: transform 0.3s ease;
            position: relative;
        }
        
        .quick-view-modal.active .modal-content {
            transform: scale(1) translateY(0);
        }
        
        .modal-close {
            position: absolute;
            top: 15px;
            right: 15px;
            width: 40px;
            height: 40px;
            border-radius: 50%;
            background: white;
            border: none;
            font-size: 24px;
            cursor: pointer;
            z-index: 10;
            transition: all 0.2s;
        }
        
        .modal-close:hover {
            background: #f0f0f0;
            transform: rotate(90deg);
        }
        
        .modal-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
        }
        
        @media (max-width: 768px) {
            .modal-grid {
                grid-template-columns: 1fr;
            }
        }
        
        .modal-image {
            aspect-ratio: 1;
            overflow: hidden;
        }
        
        .modal-image img {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }
        
        .modal-info {
            padding: 40px;
            display: flex;
            flex-direction: column;
            justify-content: center;
        }
        
        .modal-info h3 {
            font-size: 20px;
            font-weight: 600;
            margin-bottom: 16px;
        }
        
        .modal-price {
            margin-bottom: 16px;
        }
        
        .modal-desc {
            color: #666;
            line-height: 1.6;
            margin-bottom: 24px;
        }
        
        .notification {
            position: fixed;
            bottom: 30px;
            left: 50%;
            transform: translateX(-50%) translateY(100px);
            background: #1B4D3E;
            color: white;
            padding: 14px 28px;
            border-radius: 8px;
            font-size: 14px;
            font-weight: 500;
            z-index: 4000;
            opacity: 0;
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
        }
        
        .notification.show {
            transform: translateX(-50%) translateY(0);
            opacity: 1;
        }
        
        .wishlist.active svg {
            fill: #e74c3c;
            stroke: #e74c3c;
        }
        
        @keyframes slideIn {
            from {
                opacity: 0;
                transform: translateX(-20px);
            }
            to {
                opacity: 1;
                transform: translateX(0);
            }
        }
    `;
    
    document.head.appendChild(style);
};

addDynamicStyles();

// Lazy loading
const LazyImages = {
    init() {
        const images = document.querySelectorAll('img[data-src]');
        
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.src = img.dataset.src;
                        img.classList.add('loaded');
                        imageObserver.unobserve(img);
                    }
                });
            });
            
            images.forEach(img => imageObserver.observe(img));
        } else {
            images.forEach(img => {
                img.src = img.dataset.src;
            });
        }
    }
};

LazyImages.init();

// Page load animations
window.addEventListener('load', () => {
    document.body.classList.add('loaded');
    
    const heroContent = document.querySelector('.hero-content');
    if (heroContent) {
        heroContent.style.opacity = '0';
        heroContent.style.transform = 'translateY(30px)';
        
        setTimeout(() => {
            heroContent.style.transition = 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1)';
            heroContent.style.opacity = '1';
            heroContent.style.transform = 'translateY(0)';
        }, 200);
    }
    
    const features = document.querySelectorAll('.hero-features .feature');
    features.forEach((feature, index) => {
        feature.style.opacity = '0';
        feature.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            feature.style.transition = 'all 0.5s ease';
            feature.style.opacity = '1';
            feature.style.transform = 'translateY(0)';
        }, 500 + (index * 100));
    });
});
