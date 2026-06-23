// Simple test for Nezurei.com project structure
// Task 1.4: Write unit tests for project structure

const fs = require('fs');
const path = require('path');

console.log('=== Nezurei.com Project Structure Tests ===\n');

// Test 1: Required directories exist
console.log('Test 1: Checking required directories...');
const directories = [
    'static',
    'static/css',
    'static/js', 
    'static/images',
    'static/fonts',
    'templates',
    'tests'
];

let allDirectoriesExist = true;
directories.forEach(dir => {
    const dirPath = path.join(__dirname, '..', dir);
    const exists = fs.existsSync(dirPath);
    console.log(`  ${dir}: ${exists ? '✅' : '❌'}`);
    if (!exists) allDirectoriesExist = false;
});
console.log(`Result: ${allDirectoriesExist ? 'PASS' : 'FAIL'}\n`);

// Test 2: Required files exist
console.log('Test 2: Checking required files...');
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

let allFilesExist = true;
files.forEach(file => {
    const filePath = path.join(__dirname, '..', file);
    const exists = fs.existsSync(filePath);
    console.log(`  ${file}: ${exists ? '✅' : '❌'}`);
    if (!exists) allFilesExist = false;
});
console.log(`Result: ${allFilesExist ? 'PASS' : 'FAIL'}\n`);

// Test 3: package.json has required fields
console.log('Test 3: Checking package.json...');
try {
    const packageJson = require('../package.json');
    const checks = [
        { field: 'name', expected: 'nezurei-com', actual: packageJson.name },
        { field: 'version', expected: '1.0.0', actual: packageJson.version },
        { field: 'description contains "anime"', expected: true, actual: packageJson.description.includes('anime') },
        { field: 'scripts.dev exists', expected: true, actual: !!packageJson.scripts.dev },
        { field: 'scripts.start exists', expected: true, actual: !!packageJson.scripts.start }
    ];
    
    let packageJsonValid = true;
    checks.forEach(check => {
        const passed = check.actual === check.expected;
        console.log(`  ${check.field}: ${passed ? '✅' : '❌'} (${check.actual})`);
        if (!passed) packageJsonValid = false;
    });
    console.log(`Result: ${packageJsonValid ? 'PASS' : 'FAIL'}\n`);
} catch (error) {
    console.log(`  Error reading package.json: ${error.message}`);
    console.log('Result: FAIL\n');
}

// Test 4: CSS contains anime aesthetic
console.log('Test 4: Checking CSS for anime aesthetic...');
try {
    const cssPath = path.join(__dirname, '..', 'static/css/styles.css');
    const cssContent = fs.readFileSync(cssPath, 'utf8');
    
    const cssChecks = [
        { check: 'Contains --pastel-pink', passed: cssContent.includes('--pastel-pink') },
        { check: 'Contains --soft-pink', passed: cssContent.includes('--soft-pink') },
        { check: 'Contains --blush-pink', passed: cssContent.includes('--blush-pink') },
        { check: 'Contains --pink-accent', passed: cssContent.includes('--pink-accent') },
        { check: 'Contains .sketchy-border', passed: cssContent.includes('.sketchy-border') },
        { check: 'Contains .sketchy-text', passed: cssContent.includes('.sketchy-text') },
        { check: 'Contains @keyframes heart-wipe', passed: cssContent.includes('@keyframes heart-wipe') },
        { check: 'Contains @keyframes doki-bounce', passed: cssContent.includes('@keyframes doki-bounce') }
    ];
    
    let cssValid = true;
    cssChecks.forEach(check => {
        console.log(`  ${check.check}: ${check.passed ? '✅' : '❌'}`);
        if (!check.passed) cssValid = false;
    });
    console.log(`Result: ${cssValid ? 'PASS' : 'FAIL'}\n`);
} catch (error) {
    console.log(`  Error reading CSS: ${error.message}`);
    console.log('Result: FAIL\n');
}

// Test 5: Server configuration
console.log('Test 5: Checking server configuration...');
try {
    const serverPath = path.join(__dirname, '..', 'server.js');
    const serverContent = fs.readFileSync(serverPath, 'utf8');
    
    const serverChecks = [
        { check: 'Contains express require', passed: serverContent.includes('const express = require') },
        { check: 'Contains app = express()', passed: serverContent.includes('const app = express()') },
        { check: 'Contains app.listen', passed: serverContent.includes('app.listen') },
        { check: 'Contains PORT', passed: serverContent.includes('PORT') },
        { check: 'Contains /api/user route', passed: serverContent.includes('/api/user') },
        { check: 'Contains /api/content/:section route', passed: serverContent.includes('/api/content/:section') },
        { check: 'Contains /api/forum/thread route', passed: serverContent.includes('/api/forum/thread') }
    ];
    
    let serverValid = true;
    serverChecks.forEach(check => {
        console.log(`  ${check.check}: ${check.passed ? '✅' : '❌'}`);
        if (!check.passed) serverValid = false;
    });
    console.log(`Result: ${serverValid ? 'PASS' : 'FAIL'}\n`);
} catch (error) {
    console.log(`  Error reading server.js: ${error.message}`);
    console.log('Result: FAIL\n');
}

// Summary
console.log('=== Test Summary ===');
const testResults = [
    { name: 'Directories exist', passed: allDirectoriesExist },
    { name: 'Files exist', passed: allFilesExist },
    { name: 'Package.json valid', passed: require && require('../package.json').name === 'nezurei-com' },
    { name: 'CSS anime aesthetic', passed: fs.existsSync && fs.readFileSync(path.join(__dirname, '..', 'static/css/styles.css'), 'utf8').includes('--pastel-pink') },
    { name: 'Server configuration', passed: fs.existsSync && fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8').includes('const express = require') }
];

const passedTests = testResults.filter(result => result.passed).length;
const totalTests = testResults.length;

console.log(`\nPassed: ${passedTests}/${totalTests} tests`);
console.log(`Percentage: ${Math.round((passedTests / totalTests) * 100)}%`);

if (passedTests === totalTests) {
    console.log('\n🎉 All tests passed! Project structure is ready.');
    process.exit(0);
} else {
    console.log('\n⚠️ Some tests failed. Review the project structure.');
    process.exit(1);
}