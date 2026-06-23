// Animation Engine Component
// Implements Doki Doki-style animations and interactive effects

class AnimationEngine {
    constructor() {
        this.animations = {
            'page-transition': {
                type: 'css',
                duration: 800,
                easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
                effect: 'heart-wipe'
            },
            'section-loading': {
                type: 'css',
                duration: 1200,
                easing: 'ease-in-out',
                effect: 'page-turn'
            },
            'hover-bounce': {
                type: 'css',
                duration: 300,
                easing: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
                effect: 'doki-bounce'
            },
            'heartbeat': {
                type: 'css',
                duration: 1000,
                easing: 'ease-in-out',
                effect: 'heartbeat',
                iterationCount: 'infinite'
            },
            'float': {
                type: 'css',
                duration: 3000,
                easing: 'ease-in-out',
                effect: 'float',
                iterationCount: 'infinite'
            }
        };
        
        this.particleSystem = {
            enabled: true,
            maxParticles: 50,
            particles: [],
            animationId: null
        };
        
        this.performance = {
            fps: 60,
            lastFrameTime: 0,
            frameCount: 0,
            level: 'high' // high, medium, low
        };
        
        this.isInitialized = false;
        this.reducedMotion = false;
        
        // Check for reduced motion preference
        this.checkReducedMotion();
    }
    
    async initialize() {
        console.log('Initializing Animation Engine...');
        
        try {
            // 1. Add CSS animations to document
            this.addCSSAnimations();
            
            // 2. Initialize particle system
            if (this.particleSystem.enabled && !this.reducedMotion) {
                this.initializeParticleSystem();
            }
            
            // 3. Start performance monitoring
            this.startPerformanceMonitoring();
            
            // 4. Set up animation event listeners
            this.setupEventListeners();
            
            this.isInitialized = true;
            console.log('Animation Engine initialized successfully');
            
        } catch (error) {
            console.error('Failed to initialize Animation Engine:', error);
            // Continue with reduced animations
            this.particleSystem.enabled = false;
        }
    }
    
    checkReducedMotion() {
        this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        
        if (this.reducedMotion) {
            console.log('Reduced motion preference detected, simplifying animations');
            
            // Simplify animation configurations
            this.animations['page-transition'].duration = 300;
            this.animations['section-loading'].duration = 500;
            this.animations['hover-bounce'].duration = 0; // Disable
            this.animations['heartbeat'].iterationCount = 1;
            this.animations['float'].duration = 0; // Disable
            
            this.particleSystem.enabled = false;
        }
    }
    
    addCSSAnimations() {
        const style = document.createElement('style');
        style.id = 'nezurei-animations';
        
        style.textContent = `
            /* Heart-shaped wipe animation */
            @keyframes heart-wipe {
                0% {
                    clip-path: polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%);
                    opacity: 1;
                }
                100% {
                    clip-path: polygon(50% 15%, 61% 35%, 98% 35%, 68% 57%, 
                                       79% 91%, 50% 70%, 21% 91%, 32% 57%, 
                                       2% 35%, 39% 35%);
                    opacity: 0;
                }
            }
            
            /* Sketchbook page turn */
            @keyframes page-turn {
                0% {
                    transform: perspective(1000px) rotateY(0deg);
                    opacity: 1;
                }
                50% {
                    transform: perspective(1000px) rotateY(-90deg);
                    opacity: 0.5;
                }
                100% {
                    transform: perspective(1000px) rotateY(-180deg);
                    opacity: 0;
                }
            }
            
            /* Bouncing animation for interactive elements */
            @keyframes doki-bounce {
                0%, 100% {
                    transform: translateY(0) scale(1);
                }
                50% {
                    transform: translateY(-10px) scale(1.05);
                }
            }
            
            /* Heartbeat pulse effect */
            @keyframes heartbeat {
                0%, 100% {
                    transform: scale(1);
                }
                25% {
                    transform: scale(1.1);
                }
                50% {
                    transform: scale(1);
                }
                75% {
                    transform: scale(1.05);
                }
            }
            
            /* Floating animation for particles */
            @keyframes float {
                0%, 100% {
                    transform: translateY(0) rotate(0deg);
                }
                50% {
                    transform: translateY(-20px) rotate(180deg);
                }
            }
            
            /* Fade in animation */
            @keyframes fade-in {
                from {
                    opacity: 0;
                    transform: translateY(20px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
            
            /* Success animation */
            @keyframes success-pulse {
                0%, 100% {
                    transform: scale(1);
                    opacity: 1;
                }
                50% {
                    transform: scale(1.2);
                    opacity: 0.8;
                }
            }
            
            /* Warning animation */
            @keyframes warning-shake {
                0%, 100% {
                    transform: translateX(0);
                }
                25% {
                    transform: translateX(-5px);
                }
                75% {
                    transform: translateX(5px);
                }
            }
            
            /* Particle float variations */
            @keyframes particle-float-1 {
                0%, 100% { transform: translate(0, 0) rotate(0deg); }
                50% { transform: translate(10px, -15px) rotate(180deg); }
            }
            
            @keyframes particle-float-2 {
                0%, 100% { transform: translate(0, 0) rotate(0deg); }
                50% { transform: translate(-10px, -20px) rotate(180deg); }
            }
            
            @keyframes particle-float-3 {
                0%, 100% { transform: translate(0, 0) rotate(0deg); }
                50% { transform: translate(15px, -10px) rotate(180deg); }
            }
            
            /* Reduced motion alternatives */
            @media (prefers-reduced-motion: reduce) {
                .doki-bounce,
                .heartbeat,
                .float {
                    animation: none !important;
                }
                
                .particle {
                    display: none !important;
                }
            }
        `;
        
        document.head.appendChild(style);
    }
    
    async playAnimation(animationType, target, options = {}) {
        if (!this.animations[animationType]) {
            console.warn(`Unknown animation type: ${animationType}`);
            return null;
        }
        
        if (this.reducedMotion && animationType !== 'fade-in') {
            // Skip most animations in reduced motion mode
            return this.playReducedMotionAnimation(target);
        }
        
        const animation = this.animations[animationType];
        const element = typeof target === 'string' ? document.querySelector(target) : target;
        
        if (!element) {
            console.warn(`Animation target not found: ${target}`);
            return null;
        }
        
        // Check performance level and adjust if needed
        if (this.performance.level === 'low' && animationType !== 'fade-in') {
            return this.playSimplifiedAnimation(element, animationType);
        }
        
        return new Promise((resolve) => {
            const animationId = `animation-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            
            // Apply animation properties
            element.style.animation = `${animation.effect} ${animation.duration}ms ${animation.easing}`;
            if (animation.iterationCount) {
                element.style.animationIterationCount = animation.iterationCount;
            }
            
            // Add will-change for GPU acceleration
            element.style.willChange = 'transform, opacity';
            
            // Set up completion handler
            const onAnimationEnd = () => {
                element.removeEventListener('animationend', onAnimationEnd);
                element.removeEventListener('animationcancel', onAnimationEnd);
                
                // Clean up styles
                element.style.animation = '';
                element.style.willChange = '';
                
                if (options.callback) {
                    options.callback();
                }
                
                resolve(animationId);
            };
            
            element.addEventListener('animationend', onAnimationEnd);
            element.addEventListener('animationcancel', onAnimationEnd);
            
            // Auto-resolve if animation doesn't complete (fallback)
            setTimeout(() => {
                if (element.style.animation.includes(animation.effect)) {
                    element.style.animation = '';
                    element.style.willChange = '';
                    resolve(animationId);
                }
            }, animation.duration + 100);
        });
    }
    
    playReducedMotionAnimation(element) {
        return new Promise((resolve) => {
            // Simple fade for reduced motion
            if (element.style.opacity !== '1') {
                element.style.transition = 'opacity 0.3s ease';
                element.style.opacity = '1';
            }
            
            setTimeout(() => {
                element.style.transition = '';
                resolve('reduced-motion-animation');
            }, 300);
        });
    }
    
    playSimplifiedAnimation(element, animationType) {
        return new Promise((resolve) => {
            // Simplified versions for low-performance devices
            switch(animationType) {
                case 'hover-bounce':
                    element.style.transform = 'translateY(-5px)';
                    setTimeout(() => {
                        element.style.transform = '';
                        resolve('simplified-bounce');
                    }, 150);
                    break;
                    
                case 'heartbeat':
                    element.style.transform = 'scale(1.05)';
                    setTimeout(() => {
                        element.style.transform = '';
                        resolve('simplified-heartbeat');
                    }, 300);
                    break;
                    
                default:
                    // Simple fade for everything else
                    if (element.style.opacity !== '1') {
                        element.style.transition = 'opacity 0.3s ease';
                        element.style.opacity = '1';
                    }
                    setTimeout(() => {
                        element.style.transition = '';
                        resolve('simplified-fade');
                    }, 300);
            }
        });
    }
    
    async transitionToSection(toSection, fromSection = null) {
        console.log(`Animating transition to section: ${toSection}`);
        
        // Get section elements
        const fromElement = fromSection ? document.getElementById(`${fromSection}-section`) : null;
        const toElement = document.getElementById(`${toSection}-section`);
        
        if (!toElement) {
            console.warn(`Target section not found: ${toSection}`);
            return;
        }
        
        // Show loading state if available
        this.showLoadingState(toSection);
        
        // Animate out old section if exists
        if (fromElement && fromElement !== toElement) {
            await this.playAnimation('page-transition', fromElement);
            fromElement.style.display = 'none';
            fromElement.style.opacity = '0';
        }
        
        // Show and animate in new section
        toElement.style.display = 'block';
        toElement.style.opacity = '0';
        
        setTimeout(async () => {
            await this.playAnimation('fade-in', toElement);
            toElement.style.opacity = '1';
            
            // Hide loading state
            this.hideLoadingState();
        }, 100);
    }
    
    showLoadingState(section) {
        // Create or show loading indicator
        let loadingIndicator = document.querySelector('.section-loading');
        
        if (!loadingIndicator) {
            loadingIndicator = document.createElement('div');
            loadingIndicator.className = 'section-loading sketchy-border';
            loadingIndicator.innerHTML = `
                <div class="loading-heart">❤</div>
                <div class="loading-text">Loading ${section}...</div>
            `;
            
            loadingIndicator.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                padding: 2rem;
                background-color: var(--pastel-pink);
                text-align: center;
                z-index: 9998;
                display: none;
            `;
            
            document.body.appendChild(loadingIndicator);
        }
        
        // Style the loading heart
        const loadingHeart = loadingIndicator.querySelector('.loading-heart');
        if (loadingHeart) {
            loadingHeart.style.animation = 'heartbeat 1s ease-in-out infinite';
        }
        
        loadingIndicator.style.display = 'block';
        loadingIndicator.style.opacity = '0';
        
        setTimeout(() => {
            loadingIndicator.style.opacity = '1';
        }, 10);
    }
    
    hideLoadingState() {
        const loadingIndicator = document.querySelector('.section-loading');
        if (loadingIndicator) {
            loadingIndicator.style.opacity = '0';
            setTimeout(() => {
                loadingIndicator.style.display = 'none';
            }, 300);
        }
    }
    
    initializeParticleSystem() {
        if (!this.particleSystem.enabled || this.reducedMotion) {
            return;
        }
        
        const container = document.getElementById('particles-container');
        if (!container) {
            console.warn('Particles container not found');
            return;
        }
        
        // Create particles
        for (let i = 0; i < this.particleSystem.maxParticles; i++) {
            this.createParticle(container);
        }
        
        // Start animation loop
        this.startParticleAnimation();
    }
    
    createParticle(container) {
        const particleTypes = ['heart', 'star', 'sparkle', 'flower', 'music'];
        const type = particleTypes[Math.floor(Math.random() * particleTypes.length)];
        
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        // Get particle character
        const particles = {
            heart: '❤',
            star: '★',
            sparkle: '✨',
            flower: '🌸',
            music: '♪'
        };
        
        particle.textContent = particles[type];
        
        // Random properties
        const size = 10 + Math.random() * 20;
        const left = Math.random() * 100;
        const top = Math.random() * 100;
        const duration = 3 + Math.random() * 7;
        const delay = Math.random() * 5;
        const floatType = Math.floor(Math.random() * 3) + 1;
        
        particle.style.cssText = `
            position: absolute;
            left: ${left}%;
            top: ${top}%;
            font-size: ${size}px;
            color: var(--pink-accent);
            opacity: ${0.2 + Math.random() * 0.3};
            animation: particle-float-${floatType} ${duration}s ease-in-out ${delay}s infinite;
            z-index: -1;
            pointer-events: none;
            user-select: none;
        `;
        
        container.appendChild(particle);
        this.particleSystem.particles.push({
            element: particle,
            type: type,
            size: size,
            x: left,
            y: top,
            floatType: floatType
        });
    }
    
    startParticleAnimation() {
        if (!this.particleSystem.enabled || this.reducedMotion) {
            return;
        }
        
        const animate = () => {
            // Update particle positions based on performance
            if (this.performance.level === 'high') {
                this.updateParticles();
            }
            
            this.particleSystem.animationId = requestAnimationFrame(animate);
        };
        
        animate();
    }
    
    updateParticles() {
        // Simple update - mostly handled by CSS animations
        // This could be expanded for more complex particle behaviors
    }
    
    stopParticleAnimation() {
        if (this.particleSystem.animationId) {
            cancelAnimationFrame(this.particleSystem.animationId);
            this.particleSystem.animationId = null;
        }
    }
    
    startPerformanceMonitoring() {
        let lastTime = performance.now();
        let frameCount = 0;
        
        const updatePerformance = () => {
            frameCount++;
            const currentTime = performance.now();
            
            if (currentTime - lastTime >= 1000) {
                this.performance.fps = Math.round((frameCount * 1000) / (currentTime - lastTime));
                frameCount = 0;
                lastTime = currentTime;
                
                // Update performance level
                this.updatePerformanceLevel();
                
                // Adjust animations based on performance
                this.adjustForPerformance();
            }
            
            requestAnimationFrame(updatePerformance);
        };
        
        requestAnimationFrame(updatePerformance);
    }
    
    updatePerformanceLevel() {
        const fps = this.performance.fps;
        
        if (fps >= 55) {
            this.performance.level = 'high';
        } else if (fps >= 40) {
            this.performance.level = 'medium';
        } else {
            this.performance.level = 'low';
        }
    }
    
    adjustForPerformance() {
        if (this.performance.level === 'low') {
            // Reduce particle count
            if (this.particleSystem.particles.length > 20) {
                this.reduceParticleCount(20);
            }
            
            // Simplify animations
            this.particleSystem.enabled = false;
            
        } else if (this.performance.level === 'medium') {
            // Moderate particle count
            if (this.particleSystem.particles.length > 35) {
                this.reduceParticleCount(35);
            }
        }
    }
    
    reduceParticleCount(maxCount) {
        const particles = this.particleSystem.particles;
        const container = document.getElementById('particles-container');
        
        if (!container || particles.length <= maxCount) {
            return;
        }
        
        // Remove excess particles
        for (let i = maxCount; i < particles.length; i++) {
            if (particles[i].element && particles[i].element.parentNode === container) {
                container.removeChild(particles[i].element);
            }
        }
        
        // Update particles array
        this.particleSystem.particles = particles.slice(0, maxCount);
    }
    
    setupEventListeners() {
        // Add hover effects to interactive elements
        document.addEventListener('mouseover', (event) => {
            const target = event.target;
            
            if (target.matches('.nav-link, .btn, .control-button, .interactive')) {
                this.playAnimation('hover-bounce', target);
            }
        });
        
        // Add click effects
        document.addEventListener('click', (event) => {
            const target = event.target;
            
            if (target.matches('button, .clickable, [data-action]')) {
                this.playAnimation('heartbeat', target);
            }
        });
    }
    
    startAmbientAnimations() {
        if (this.reducedMotion) {
            return;
        }
        
        // Start subtle ambient animations
        const elements = document.querySelectorAll('.mandy-archive, .copyright-text');
        elements.forEach(element => {
            this.playAnimation('float', element);
        });
    }
    
    reduceMotionForAccessibility() {
        this.reducedMotion = true;
        this.particleSystem.enabled = false;
        
        // Stop all active animations
        this.stopParticleAnimation();
        
        // Update animation configurations
        this.animations['hover-bounce'].duration = 0;
        this.animations['heartbeat'].iterationCount = 1;
        this.animations['float'].duration = 0;
        
        console.log('Animations reduced for accessibility');
    }
    
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification sketchy-border notification-${type}`;
        notification.textContent = message;
        
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            padding: 1rem 1.5rem;
            background-color: var(--pastel-pink);
            border: 2px dashed var(--sketchy-line);
            border-radius: var(--border-radius-sketchy);
            z-index: 9999;
            opacity: 0;
            transform: translateX(100px);
            transition: all 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        // Show with animation
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateX(0)';
        }, 10);
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100px)';
            
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }, 5000);
    }
    
    // Public API
    getPerformanceLevel() {
        return this.performance.level;
    }
    
    getFPS() {
        return this.performance.fps;
    }
    
    isReducedMotion() {
        return this.reducedMotion;
    }
    
    pauseAllAnimations() {
        // Pause CSS animations
        document.querySelectorAll('*').forEach(element => {
            const style = window.getComputedStyle(element);
            if (style.animationPlayState === 'running') {
                element.style.animationPlayState = 'paused';
            }
        });
        
        // Stop particle system
        this.stopParticleAnimation();
    }
    
    resumeAllAnimations() {
        // Resume CSS animations
        document.querySelectorAll('*').forEach(element => {
            if (element.style.animationPlayState === 'paused') {
                element.style.animationPlayState = 'running';
            }
        });
        
        // Restart particle system
        if (this.particleSystem.enabled && !this.reducedMotion) {
            this.startParticleAnimation();
        }
    }
}

// Export for testing and global access
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AnimationEngine;
}

// Make available globally
window.AnimationEngine = AnimationEngine;