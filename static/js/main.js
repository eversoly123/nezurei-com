// Nezurei.com - Main JavaScript
// Anime Sketchbook Blog & Forum Website

document.addEventListener('DOMContentLoaded', function() {
    console.log('Nezurei.com - Anime Sketchbook Blog & Forum initializing...');
    
    // Initialize components in order
    initializeWebsite();
});

async function initializeWebsite() {
    try {
        // 1. Initialize Animation Engine first
        if (window.AnimationEngine) {
            window.animationEngine = new AnimationEngine();
            await window.animationEngine.initialize();
        }
        
        // 2. Initialize Navigation System
        if (window.NavigationSystem) {
            window.navigationSystem = new NavigationSystem();
            await window.navigationSystem.initialize();
        }
        
        // 3. Initialize Authentication Module
        if (window.AuthenticationModule) {
            window.authModule = new AuthenticationModule();
            await window.authModule.initialize();
        }
        
        // 4. Initialize Content Manager
        if (window.ContentManager) {
            window.contentManager = new ContentManager();
            await window.contentManager.initialize();
        }
        
        // 5. Hide loading screen and show main content
        await hideLoadingScreen();
        
        // 6. Start ambient animations
        if (window.animationEngine) {
            window.animationEngine.startAmbientAnimations();
        }
        
        // 7. Check for first-time visitors
        if (window.authModule) {
            await window.authModule.checkFirstVisit();
        }
        
        console.log('Nezurei.com initialization complete!');
        
    } catch (error) {
        console.error('Error initializing Nezurei.com:', error);
        showErrorState('Failed to initialize website. Please refresh the page.');
    }
}

async function hideLoadingScreen() {
    return new Promise((resolve) => {
        const loadingScreen = document.getElementById('loading-screen');
        const mainContainer = document.getElementById('main-container');
        
        if (loadingScreen && mainContainer) {
            // Add fade-out animation
            loadingScreen.style.opacity = '0';
            
            setTimeout(() => {
                loadingScreen.style.display = 'none';
                mainContainer.style.display = 'block';
                
                // Add entrance animation
                mainContainer.style.animation = 'fade-in 0.8s ease-out';
                setTimeout(() => {
                    mainContainer.style.animation = '';
                    resolve();
                }, 800);
            }, 500);
        } else {
            resolve();
        }
    });
}

function showErrorState(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-state sketchy-border';
    errorDiv.innerHTML = `
        <div class="error-icon">⚠️</div>
        <h3 class="sketchy-text">Something went wrong</h3>
        <p>${message}</p>
        <button class="btn sketchy-border" onclick="location.reload()">
            <i class="fas fa-redo"></i> Reload Page
        </button>
    `;
    
    // Style the error state
    errorDiv.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        padding: 2rem;
        background-color: var(--pastel-pink);
        text-align: center;
        max-width: 400px;
        z-index: 9999;
    `;
    
    document.body.appendChild(errorDiv);
}

// Global helper functions
window.nezurei = {
    // Format date for display
    formatDate: function(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    },
    
    // Truncate text with ellipsis
    truncateText: function(text, maxLength = 100) {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    },
    
    // Apply anime text styling
    applyAnimeStyling: function(text) {
        return text
            .replace(/\!/g, '！')
            .replace(/\?/g, '？')
            .replace(/\.{3}/g, '…');
    },
    
    // Debounce function for performance
    debounce: function(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    // Throttle function for performance
    throttle: function(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },
    
    // Generate random anime particle
    createParticle: function(type = 'heart') {
        const particles = {
            heart: '❤',
            star: '★',
            sparkle: '✨',
            flower: '🌸',
            music: '♪'
        };
        
        const particle = particles[type] || '❤';
        const size = 10 + Math.random() * 20;
        const rotation = Math.random() * 360;
        
        return {
            element: particle,
            size: size,
            rotation: rotation,
            x: Math.random() * 100,
            y: Math.random() * 100,
            speedX: (Math.random() - 0.5) * 2,
            speedY: (Math.random() - 0.5) * 2,
            opacity: 0.3 + Math.random() * 0.4
        };
    }
};

// Performance monitoring
window.addEventListener('load', function() {
    // Check if animations should be reduced
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (prefersReducedMotion && window.animationEngine) {
        window.animationEngine.reduceMotionForAccessibility();
    }
    
    // Monitor frame rate
    let frameCount = 0;
    let lastTime = performance.now();
    let fps = 60;
    
    function updateFPS() {
        frameCount++;
        const currentTime = performance.now();
        
        if (currentTime - lastTime >= 1000) {
            fps = Math.round((frameCount * 1000) / (currentTime - lastTime));
            frameCount = 0;
            lastTime = currentTime;
            
            // Adjust animations if FPS is low
            if (fps < 50 && window.animationEngine) {
                window.animationEngine.adjustForDeviceCapabilities('low');
            }
        }
        
        requestAnimationFrame(updateFPS);
    }
    
    requestAnimationFrame(updateFPS);
});

// Error handling
window.addEventListener('error', function(event) {
    console.error('Unhandled error:', event.error);
    
    // Show user-friendly error message for critical errors
    if (event.error && event.error.message.includes('critical')) {
        showErrorState('A critical error occurred. Please refresh the page.');
    }
});

// Online/offline detection
window.addEventListener('online', function() {
    if (window.animationEngine) {
        window.animationEngine.showNotification('Back online!', 'success');
    }
});

window.addEventListener('offline', function() {
    if (window.animationEngine) {
        window.animationEngine.showNotification('You are offline. Some features may be limited.', 'warning');
    }
});

// Export for testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initializeWebsite,
        hideLoadingScreen,
        showErrorState,
        nezurei: window.nezurei
    };
}