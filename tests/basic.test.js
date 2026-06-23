// Basic test for Nezurei.com project structure
// Task 1.4: Write unit tests for project structure

const fs = require('fs');
const path = require('path');

describe('Nezurei.com Project Structure', () => {
    test('Required directories exist', () => {
        const directories = [
            'static',
            'static/css',
            'static/js', 
            'static/images',
            'static/fonts',
            'templates',
            'tests'
        ];
        
        directories.forEach(dir => {
            const dirPath = path.join(__dirname, '..', dir);
            expect(fs.existsSync(dirPath)).toBe(true);
        });
    });
    
    test('Required files exist', () => {
        const files = [
            'package.json',
            'server.js',
            'templates/index.ejs',
            'static/css/styles.css',
            'static/js/main.js',
            'static/js/animation-engine.js',
            'static/js/navigation-system.js',
            'static/js/authentication-module.js',
            'README.md'
        ];
        
        files.forEach(file => {
            const filePath = path.join(__dirname, '..', file);
            expect(fs.existsSync(filePath)).toBe(true);
        });
    });
    
    test('package.json has required fields', () => {
        const packageJson = require('../package.json');
        
        expect(packageJson.name).toBe('nezurei-com');
        expect(packageJson.version).toBe('1.0.0');
        expect(packageJson.description).toContain('anime');
        expect(packageJson.scripts.dev).toBeDefined();
        expect(packageJson.scripts.start).toBeDefined();
    });
    
    test('CSS file contains anime aesthetic variables', () => {
        const cssPath = path.join(__dirname, '..', 'static/css/styles.css');
        const cssContent = fs.readFileSync(cssPath, 'utf8');
        
        // Check for pink pastel color variables
        expect(cssContent).toContain('--pastel-pink');
        expect(cssContent).toContain('--soft-pink');
        expect(cssContent).toContain('--blush-pink');
        expect(cssContent).toContain('--pink-accent');
        
        // Check for sketchy border styles
        expect(cssContent).toContain('.sketchy-border');
        expect(cssContent).toContain('.sketchy-text');
        
        // Check for Doki Doki animations
        expect(cssContent).toContain('@keyframes heart-wipe');
        expect(cssContent).toContain('@keyframes doki-bounce');
    });
    
    test('JavaScript files export required classes', () => {
        // Check main.js exports
        const mainPath = path.join(__dirname, '..', 'static/js/main.js');
        const mainContent = fs.readFileSync(mainPath, 'utf8');
        expect(mainContent).toContain('initializeWebsite');
        expect(mainContent).toContain('AnimationEngine');
        expect(mainContent).toContain('NavigationSystem');
        expect(mainContent).toContain('AuthenticationModule');
    });
    
    test('HTML template has anime sketchbook structure', () => {
        const templatePath = path.join(__dirname, '..', 'templates/index.ejs');
        const templateContent = fs.readFileSync(templatePath, 'utf8');
        
        // Check for required sections
        expect(templateContent).toContain('the mandy archive');
        expect(templateContent).toContain('data-section="comics"');
        expect(templateContent).toContain('data-section="wikis"');
        expect(templateContent).toContain('data-section="descriptions"');
        expect(templateContent).toContain('data-section="forum"');
        
        // Check for copyright notice
        expect(templateContent).toContain('Author: Mandy');
        expect(templateContent).toContain('Creator: blazewing/spare_theblox');
        
        // Check for animation elements
        expect(templateContent).toContain('loading-screen');
        expect(templateContent).toContain('heart-animation');
    });
});

describe('Server Configuration', () => {
    test('server.js has Express setup', () => {
        const serverPath = path.join(__dirname, '..', 'server.js');
        const serverContent = fs.readFileSync(serverPath, 'utf8');
        
        expect(serverContent).toContain('const express = require');
        expect(serverContent).toContain('const app = express()');
        expect(serverContent).toContain('app.listen');
        expect(serverContent).toContain('PORT');
        
        // Check for API routes
        expect(serverContent).toContain('/api/user');
        expect(serverContent).toContain('/api/content/:section');
        expect(serverContent).toContain('/api/forum/thread');
    });
});

// Run tests if this file is executed directly
if (require.main === module) {
    const jest = require('jest');
    jest.run(['--testPathPattern', __filename]);
}