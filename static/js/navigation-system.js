// Navigation System Component
// Manages routing between content sections with anime sketchbook aesthetic

class NavigationSystem {
    constructor() {
        this.sections = [
            { id: 'comics', title: 'Comics', icon: 'fas fa-book-open' },
            { id: 'wikis', title: 'Character Wikis', icon: 'fas fa-user-ninja' },
            { id: 'descriptions', title: 'Random Descriptions', icon: 'fas fa-feather-alt' },
            { id: 'forum', title: 'Forum', icon: 'fas fa-comments' }
        ];
        
        this.currentSection = 'comics';
        this.previousSection = null;
        this.isInitialized = false;
    }
    
    async initialize() {
        console.log('Initializing Navigation System...');
        
        try {
            // 1. Render navigation menu
            this.renderNavigationMenu();
            
            // 2. Set up event listeners
            this.setupEventListeners();
            
            // 3. Restore previous navigation state
            this.restoreNavigationState();
            
            // 4. Set up hash change listener
            this.setupHashChangeListener();
            
            // 5. Set up mobile menu
            this.setupMobileMenu();
            
            this.isInitialized = true;
            console.log('Navigation System initialized successfully');
            
        } catch (error) {
            console.error('Failed to initialize Navigation System:', error);
            throw error;
        }
    }
    
    renderNavigationMenu() {
        // Check if navigation already exists
        const existingNav = document.querySelector('.sketchy-navigation .nav-menu');
        if (existingNav) {
            return existingNav;
        }
        
        const navContainer = document.querySelector('.sketchy-navigation');
        if (!navContainer) {
            throw new Error('Navigation container not found');
        }
        
        // Create navigation menu HTML
        const navMenu = document.createElement('ul');
        navMenu.className = 'nav-menu';
        
        this.sections.forEach(section => {
            const navItem = document.createElement('li');
            navItem.className = 'nav-item';
            
            const navLink = document.createElement('a');
            navLink.href = `#${section.id}`;
            navLink.className = 'sketchy-border nav-link';
            navLink.setAttribute('data-section', section.id);
            navLink.innerHTML = `
                <i class="${section.icon}"></i>
                <span>${section.title}</span>
            `;
            
            navItem.appendChild(navLink);
            navMenu.appendChild(navItem);
        });
        
        // Find where to insert the menu (after mandy-archive)
        const mandyArchive = navContainer.querySelector('.mandy-archive');
        if (mandyArchive) {
            navContainer.insertBefore(navMenu, mandyArchive.nextSibling);
        } else {
            navContainer.appendChild(navMenu);
        }
        
        return navMenu;
    }
    
    setupEventListeners() {
        // Navigation link clicks
        document.addEventListener('click', (event) => {
            const navLink = event.target.closest('.nav-link');
            if (navLink && navLink.hasAttribute('data-section')) {
                event.preventDefault();
                const sectionId = navLink.getAttribute('data-section');
                this.navigateTo(sectionId, { animate: true, updateHistory: true });
            }
        });
        
        // Browser back/forward buttons
        window.addEventListener('popstate', (event) => {
            if (event.state && event.state.section) {
                this.navigateTo(event.state.section, { animate: false, updateHistory: false });
            }
        });
    }
    
    async navigateTo(sectionId, options = {}) {
        const defaultOptions = {
            animate: true,
            updateHistory: true,
            force: false
        };
        
        const opts = { ...defaultOptions, ...options };
        
        // Validate section exists
        if (!this.sections.find(s => s.id === sectionId)) {
            console.warn(`Unknown section: ${sectionId}`);
            return false;
        }
        
        // Check if already on this section
        if (!opts.force && this.currentSection === sectionId) {
            return false;
        }
        
        console.log(`Navigating to section: ${sectionId}`);
        
        // Store previous section
        this.previousSection = this.currentSection;
        this.currentSection = sectionId;
        
        // Update visual state
        this.updateMenuHighlight(sectionId);
        
        // Save navigation state
        this.saveNavigationState();
        
        // Update browser history if requested
        if (opts.updateHistory) {
            window.history.pushState({ section: sectionId }, '', `#${sectionId}`);
        }
        
        // Trigger transition animation if enabled
        if (opts.animate) {
            await this.transitionToSection(sectionId);
        } else {
            await this.showSection(sectionId);
        }
        
        // Load section content
        await this.loadSectionContent(sectionId);
        
        return true;
    }
    
    updateMenuHighlight(activeSection) {
        // Remove active class from all nav items
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        
        // Add active class to current section
        const activeLink = document.querySelector(`[data-section="${activeSection}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
            
            // Trigger bounce animation
            activeLink.style.animation = 'none';
            setTimeout(() => {
                activeLink.style.animation = 'doki-bounce 0.5s ease';
            }, 10);
        }
    }
    
    async transitionToSection(toSection) {
        const fromSection = this.previousSection;
        
        // Get section elements
        const fromElement = document.getElementById(`${fromSection}-section`);
        const toElement = document.getElementById(`${toSection}-section`);
        
        if (!fromElement || !toElement) {
            // Fallback to simple show/hide
            await this.showSection(toSection);
            return;
        }
        
        // Use AnimationEngine if available
        if (window.animationEngine && window.animationEngine.transitionToSection) {
            await window.animationEngine.transitionToSection(toSection, fromSection);
            return;
        }
        
        // Fallback transition
        fromElement.style.opacity = '0';
        fromElement.style.display = 'none';
        
        setTimeout(() => {
            toElement.style.display = 'block';
            setTimeout(() => {
                toElement.style.opacity = '1';
            }, 50);
        }, 300);
    }
    
    async showSection(sectionId) {
        // Hide all sections
        document.querySelectorAll('.content-section').forEach(section => {
            section.style.display = 'none';
            section.style.opacity = '0';
        });
        
        // Show target section
        const targetSection = document.getElementById(`${sectionId}-section`);
        if (targetSection) {
            targetSection.style.display = 'block';
            setTimeout(() => {
                targetSection.style.opacity = '1';
            }, 50);
        }
    }
    
    async loadSectionContent(sectionId) {
        // Use ContentManager if available
        if (window.contentManager && window.contentManager.loadContent) {
            try {
                await window.contentManager.loadContent(sectionId);
            } catch (error) {
                console.error(`Failed to load content for section ${sectionId}:`, error);
                this.showEmptyState(sectionId);
            }
        } else {
            // Show empty state for now
            this.showEmptyState(sectionId);
        }
    }
    
    showEmptyState(sectionId) {
        const sectionElement = document.getElementById(`${sectionId}-section`);
        if (!sectionElement) return;
        
        const emptyStates = {
            comics: {
                icon: '🎨',
                title: 'No comics loaded yet',
                message: 'Check back soon for beautiful anime comics!'
            },
            wikis: {
                icon: '👤',
                title: 'No character wikis yet',
                message: 'Be the first to create a character wiki!'
            },
            descriptions: {
                icon: '✨',
                title: 'No descriptions yet',
                message: 'Add some whimsical anime descriptions!'
            },
            forum: {
                icon: '💬',
                title: 'No threads yet',
                message: 'Start the first conversation!'
            }
        };
        
        const emptyState = emptyStates[sectionId] || {
            icon: '📝',
            title: 'Nothing here yet!',
            message: 'Check back soon or contribute to the archive!'
        };
        
        // Find or create empty state container
        let emptyStateContainer = sectionElement.querySelector('.empty-state');
        if (!emptyStateContainer) {
            emptyStateContainer = document.createElement('div');
            emptyStateContainer.className = 'empty-state';
            
            const contentContainer = sectionElement.querySelector('.comics-gallery') ||
                                   sectionElement.querySelector('.wikis-container') ||
                                   sectionElement.querySelector('.descriptions-container') ||
                                   sectionElement.querySelector('.thread-list') ||
                                   sectionElement;
            
            if (contentContainer) {
                contentContainer.innerHTML = '';
                contentContainer.appendChild(emptyStateContainer);
            }
        }
        
        emptyStateContainer.innerHTML = `
            <div class="empty-icon">${emptyState.icon}</div>
            <h3 class="sketchy-text">${emptyState.title}</h3>
            <p>${emptyState.message}</p>
        `;
    }
    
    saveNavigationState() {
        try {
            localStorage.setItem('nezurei_nav_state', JSON.stringify({
                currentSection: this.currentSection,
                previousSection: this.previousSection,
                timestamp: Date.now()
            }));
        } catch (error) {
            console.warn('Failed to save navigation state:', error);
        }
    }
    
    restoreNavigationState() {
        try {
            const savedState = localStorage.getItem('nezurei_nav_state');
            if (savedState) {
                const state = JSON.parse(savedState);
                
                // Check if saved state is recent (within 24 hours)
                const isRecent = Date.now() - state.timestamp < 24 * 60 * 60 * 1000;
                
                if (isRecent && this.sections.find(s => s.id === state.currentSection)) {
                    this.currentSection = state.currentSection;
                    this.previousSection = state.previousSection;
                    return true;
                }
            }
        } catch (error) {
            console.warn('Failed to restore navigation state:', error);
        }
        return false;
    }
    
    setupHashChangeListener() {
        window.addEventListener('hashchange', () => {
            const hash = window.location.hash.substring(1); // Remove #
            if (hash && this.sections.find(s => s.id === hash)) {
                this.navigateTo(hash, { updateHistory: false });
            }
        });
        
        // Initial hash check
        const initialHash = window.location.hash.substring(1);
        if (initialHash && this.sections.find(s => s.id === initialHash)) {
            this.navigateTo(initialHash, { updateHistory: false, animate: false });
        }
    }
    
    setupMobileMenu() {
        const menuToggle = document.getElementById('mobile-toggle');
        const navMenu = document.querySelector('.nav-menu');
        
        if (menuToggle && navMenu) {
            menuToggle.addEventListener('click', () => {
                navMenu.classList.toggle('mobile-visible');
                menuToggle.classList.toggle('active');
                
                // Add Doki Doki animation
                if (navMenu.classList.contains('mobile-visible')) {
                    if (window.animationEngine) {
                        window.animationEngine.playAnimation('heartbeat', menuToggle);
                    } else {
                        menuToggle.style.animation = 'heartbeat 0.5s ease';
                        setTimeout(() => {
                            menuToggle.style.animation = '';
                        }, 500);
                    }
                }
            });
            
            // Close mobile menu when clicking outside
            document.addEventListener('click', (event) => {
                if (navMenu.classList.contains('mobile-visible') &&
                    !navMenu.contains(event.target) &&
                    !menuToggle.contains(event.target)) {
                    navMenu.classList.remove('mobile-visible');
                    menuToggle.classList.remove('active');
                }
            });
            
            // Close mobile menu when selecting a section
            navMenu.addEventListener('click', (event) => {
                if (navMenu.classList.contains('mobile-visible')) {
                    setTimeout(() => {
                        navMenu.classList.remove('mobile-visible');
                        menuToggle.classList.remove('active');
                    }, 300);
                }
            });
        }
    }
    
    // Public API
    getCurrentSection() {
        return this.currentSection;
    }
    
    getPreviousSection() {
        return this.previousSection;
    }
    
    getSections() {
        return [...this.sections];
    }
    
    // Utility methods
    isMobile() {
        return window.innerWidth <= 768;
    }
    
    updateForViewport() {
        if (this.isMobile()) {
            document.body.classList.add('mobile-view');
        } else {
            document.body.classList.remove('mobile-view');
        }
    }
}

// Export for testing and global access
if (typeof module !== 'undefined' && module.exports) {
    module.exports = NavigationSystem;
}

// Make available globally
window.NavigationSystem = NavigationSystem;