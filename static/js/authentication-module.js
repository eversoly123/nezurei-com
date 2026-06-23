// Authentication Module Component
// Handles username collection, cookie management, and personalized experience

class AuthenticationModule {
    constructor() {
        this.currentUsername = null;
        this.isLoggedIn = false;
        this.cookiesEnabled = true;
        this.isInitialized = false;
        
        // Cookie configuration
        this.cookieConfig = {
            name: 'nezurei_username',
            expires: 30, // days
            path: '/',
            secure: false, // Set to true in production with HTTPS
            sameSite: 'Strict'
        };
    }
    
    async initialize() {
        console.log('Initializing Authentication Module...');
        
        try {
            // 1. Check cookie support
            this.checkCookieSupport();
            
            // 2. Try to read existing username
            await this.readUsernameFromCookie();
            
            // 3. Set up username display
            this.setupUsernameDisplay();
            
            // 4. Set up username modal listeners
            this.setupUsernameModal();
            
            this.isInitialized = true;
            console.log('Authentication Module initialized successfully');
            
        } catch (error) {
            console.error('Failed to initialize Authentication Module:', error);
            // Continue without authentication - degraded functionality
            this.cookiesEnabled = false;
        }
    }
    
    checkCookieSupport() {
        try {
            // Test cookie support
            document.cookie = 'test_cookie=1; SameSite=Strict';
            this.cookiesEnabled = document.cookie.includes('test_cookie');
            
            // Clean up test cookie
            document.cookie = 'test_cookie=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
            
            if (!this.cookiesEnabled) {
                console.warn('Cookies are disabled or not supported');
            }
            
        } catch (error) {
            console.warn('Cookie test failed:', error);
            this.cookiesEnabled = false;
        }
    }
    
    async readUsernameFromCookie() {
        if (!this.cookiesEnabled) {
            console.log('Cookies disabled, skipping username read');
            return null;
        }
        
        try {
            const cookieName = this.cookieConfig.name + '=';
            const cookies = document.cookie.split(';');
            
            for (let cookie of cookies) {
                cookie = cookie.trim();
                if (cookie.indexOf(cookieName) === 0) {
                    const username = cookie.substring(cookieName.length, cookie.length);
                    
                    if (username && this.validateUsername(username)) {
                        this.currentUsername = username;
                        this.isLoggedIn = true;
                        console.log('Found username in cookie:', username);
                        return username;
                    } else {
                        // Invalid username in cookie, clear it
                        this.clearUsernameCookie();
                    }
                }
            }
            
            return null;
            
        } catch (error) {
            console.error('Error reading username from cookie:', error);
            return null;
        }
    }
    
    validateUsername(username) {
        if (!username || typeof username !== 'string') {
            return false;
        }
        
        const trimmed = username.trim();
        
        // Basic validation rules
        if (trimmed.length === 0) {
            return false;
        }
        
        if (trimmed.length > 30) {
            return false;
        }
        
        // Allow alphanumeric, spaces, and common symbols
        const validPattern = /^[a-zA-Z0-9 _\-\.!?@]+$/;
        if (!validPattern.test(trimmed)) {
            return false;
        }
        
        return true;
    }
    
    async checkFirstVisit() {
        // Check if we have a username
        if (this.currentUsername) {
            // Show username display
            this.updateUsernameDisplay();
            return;
        }
        
        // Check localStorage for previous skip
        try {
            const hasSkipped = localStorage.getItem('nezurei_username_skipped');
            if (hasSkipped === 'true') {
                console.log('User previously skipped username prompt');
                return;
            }
        } catch (error) {
            console.warn('Could not check localStorage:', error);
        }
        
        // Show username prompt after a short delay
        setTimeout(() => {
            this.showUsernamePrompt();
        }, 1000);
    }
    
    showUsernamePrompt() {
        const modal = document.getElementById('username-modal');
        if (!modal) {
            console.warn('Username modal not found');
            return;
        }
        
        // Show modal with animation
        modal.style.display = 'flex';
        setTimeout(() => {
            modal.style.opacity = '1';
        }, 10);
        
        // Focus input
        const input = document.getElementById('username-input');
        if (input) {
            input.focus();
        }
    }
    
    hideUsernamePrompt() {
        const modal = document.getElementById('username-modal');
        if (modal) {
            modal.style.opacity = '0';
            setTimeout(() => {
                modal.style.display = 'none';
            }, 300);
        }
    }
    
    setupUsernameModal() {
        const saveButton = document.getElementById('save-username');
        const skipButton = document.getElementById('skip-username');
        const usernameInput = document.getElementById('username-input');
        
        if (saveButton) {
            saveButton.addEventListener('click', async () => {
                await this.handleUsernameSubmit();
            });
        }
        
        if (skipButton) {
            skipButton.addEventListener('click', () => {
                this.handleUsernameSkip();
            });
        }
        
        if (usernameInput) {
            // Submit on Enter key
            usernameInput.addEventListener('keypress', async (event) => {
                if (event.key === 'Enter') {
                    await this.handleUsernameSubmit();
                }
            });
            
            // Real-time validation
            usernameInput.addEventListener('input', () => {
                this.validateUsernameInput(usernameInput);
            });
        }
    }
    
    async handleUsernameSubmit() {
        const input = document.getElementById('username-input');
        if (!input) return;
        
        const username = input.value.trim();
        
        if (!this.validateUsername(username)) {
            this.showInputError('Please enter a valid username (1-30 characters, letters/numbers only)');
            return;
        }
        
        try {
            // Save username
            await this.saveUsername(username);
            
            // Hide modal
            this.hideUsernamePrompt();
            
            // Show success animation
            this.showSuccessAnimation();
            
        } catch (error) {
            console.error('Failed to save username:', error);
            this.showInputError('Failed to save username. Please try again.');
        }
    }
    
    handleUsernameSkip() {
        // Remember skip in localStorage
        try {
            localStorage.setItem('nezurei_username_skipped', 'true');
        } catch (error) {
            console.warn('Could not save skip preference:', error);
        }
        
        // Hide modal
        this.hideUsernamePrompt();
        
        console.log('User skipped username entry');
    }
    
    validateUsernameInput(input) {
        const username = input.value.trim();
        const isValid = this.validateUsername(username);
        
        if (username.length === 0) {
            input.style.borderColor = '';
            return;
        }
        
        if (isValid) {
            input.style.borderColor = 'var(--pink-accent)';
        } else {
            input.style.borderColor = '#ff6b6b';
        }
    }
    
    showInputError(message) {
        // Find or create error element
        let errorElement = document.querySelector('.username-error');
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.className = 'username-error sketchy-border';
            
            const modalBody = document.querySelector('.modal-body');
            if (modalBody) {
                modalBody.appendChild(errorElement);
            }
        }
        
        errorElement.innerHTML = `
            <i class="fas fa-exclamation-circle"></i>
            <span>${message}</span>
        `;
        
        errorElement.style.cssText = `
            margin-top: 0.5rem;
            padding: 0.5rem;
            background-color: var(--pastel-pink);
            color: var(--text-dark);
            display: flex;
            align-items: center;
            gap: 0.5rem;
            font-size: 0.9rem;
        `;
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            if (errorElement.parentNode) {
                errorElement.remove();
            }
        }, 5000);
    }
    
    async saveUsername(username) {
        if (!this.validateUsername(username)) {
            throw new Error('Invalid username');
        }
        
        this.currentUsername = username;
        this.isLoggedIn = true;
        
        // Save to cookie if enabled
        if (this.cookiesEnabled) {
            await this.saveUsernameToCookie(username);
        }
        
        // Also save to localStorage as backup
        try {
            localStorage.setItem('nezurei_username_backup', username);
        } catch (error) {
            console.warn('Could not backup username to localStorage:', error);
        }
        
        // Update display
        this.updateUsernameDisplay();
        
        // Clear skip preference if it exists
        try {
            localStorage.removeItem('nezurei_username_skipped');
        } catch (error) {
            console.warn('Could not clear skip preference:', error);
        }
        
        console.log('Username saved:', username);
        return username;
    }
    
    async saveUsernameToCookie(username) {
        if (!this.cookiesEnabled) {
            throw new Error('Cookies are disabled');
        }
        
        try {
            const expires = new Date();
            expires.setDate(expires.getDate() + this.cookieConfig.expires);
            
            let cookieString = `${this.cookieConfig.name}=${encodeURIComponent(username)};`;
            cookieString += `expires=${expires.toUTCString()};`;
            cookieString += `path=${this.cookieConfig.path};`;
            cookieString += `SameSite=${this.cookieConfig.sameSite};`;
            
            if (this.cookieConfig.secure) {
                cookieString += 'secure;';
            }
            
            document.cookie = cookieString;
            
            // Verify cookie was set
            setTimeout(() => {
                const savedUsername = this.readUsernameFromCookie();
                if (savedUsername !== username) {
                    console.warn('Cookie verification failed');
                }
            }, 100);
            
        } catch (error) {
            console.error('Failed to save username cookie:', error);
            throw error;
        }
    }
    
    clearUsernameCookie() {
        try {
            document.cookie = `${this.cookieConfig.name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=${this.cookieConfig.path};`;
            this.currentUsername = null;
            this.isLoggedIn = false;
        } catch (error) {
            console.error('Failed to clear username cookie:', error);
        }
    }
    
    setupUsernameDisplay() {
        const changeButton = document.getElementById('change-username');
        if (changeButton) {
            changeButton.addEventListener('click', () => {
                this.showUsernameChangeDialog();
            });
        }
    }
    
    updateUsernameDisplay() {
        const display = document.getElementById('username-display');
        const text = document.getElementById('username-text');
        
        if (display && text && this.currentUsername) {
            text.textContent = this.currentUsername;
            display.style.display = 'flex';
            
            // Add entrance animation
            if (window.animationEngine) {
                window.animationEngine.playAnimation('doki-bounce', display);
            } else {
                display.style.animation = 'doki-bounce 0.5s ease';
                setTimeout(() => {
                    display.style.animation = '';
                }, 500);
            }
        } else if (display) {
            display.style.display = 'none';
        }
    }
    
    showUsernameChangeDialog() {
        const newUsername = prompt('Enter new username (or leave empty to logout):', this.currentUsername || '');
        
        if (newUsername === null) {
            return; // User cancelled
        }
        
        if (newUsername.trim() === '') {
            // Logout
            this.clearUsernameCookie();
            this.currentUsername = null;
            this.isLoggedIn = false;
            this.updateUsernameDisplay();
            console.log('User logged out');
            return;
        }
        
        if (this.validateUsername(newUsername)) {
            this.saveUsername(newUsername.trim());
        } else {
            alert('Invalid username. Please use 1-30 characters (letters, numbers, spaces, and common symbols).');
        }
    }
    
    showSuccessAnimation() {
        const successElement = document.createElement('div');
        successElement.className = 'success-animation';
        successElement.innerHTML = `
            <div class="success-icon">✓</div>
            <div class="success-text">Username saved!</div>
        `;
        
        successElement.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            padding: 1rem 2rem;
            background-color: var(--pastel-pink);
            border: 2px dashed var(--sketchy-line);
            border-radius: var(--border-radius-sketchy);
            text-align: center;
            z-index: 9999;
            opacity: 0;
            animation: success-fade 2s ease;
        `;
        
        // Add CSS animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes success-fade {
                0% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
                20% { opacity: 1; transform: translate(-50%, -50%) scale(1.1); }
                40% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
                80% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
                100% { opacity: 0; transform: translate(-50%, -50%) scale(0.9); }
            }
            
            .success-icon {
                font-size: 3rem;
                color: var(--pink-accent);
                margin-bottom: 0.5rem;
            }
            
            .success-text {
                font-family: var(--font-handwritten);
                font-size: 1.2rem;
                color: var(--text-dark);
            }
        `;
        
        document.head.appendChild(style);
        document.body.appendChild(successElement);
        
        // Clean up after animation
        setTimeout(() => {
            if (successElement.parentNode) {
                successElement.remove();
            }
            if (style.parentNode) {
                style.remove();
            }
        }, 2000);
    }
    
    // Public API
    getCurrentUsername() {
        return this.currentUsername;
    }
    
    isUserLoggedIn() {
        return this.isLoggedIn;
    }
    
    areCookiesEnabled() {
        return this.cookiesEnabled;
    }
    
    async changeUsername(newUsername) {
        if (!this.validateUsername(newUsername)) {
            throw new Error('Invalid username');
        }
        
        const oldUsername = this.currentUsername;
        await this.saveUsername(newUsername);
        
        console.log(`Username changed from "${oldUsername}" to "${newUsername}"`);
        return newUsername;
    }
    
    logout() {
        this.clearUsernameCookie();
        this.currentUsername = null;
        this.isLoggedIn = false;
        this.updateUsernameDisplay();
        
        // Clear localStorage backup
        try {
            localStorage.removeItem('nezurei_username_backup');
        } catch (error) {
            console.warn('Could not clear localStorage backup:', error);
        }
        
        console.log('User logged out');
    }
}

// Export for testing and global access
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AuthenticationModule;
}

// Make available globally
window.AuthenticationModule = AuthenticationModule;