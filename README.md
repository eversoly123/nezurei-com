# Nezurei.com - Anime Sketchbook Blog & Forum

A beautiful pink pastel anime-style blog and forum website with an aesthetic reminiscent of an anime sketchbook. The website features imperfect/sketchy line art, a pink and pastel color scheme, and Doki Doki-style animations.

## Project Status: ✅ Phase 1 Complete

### What's Been Implemented (Task 1.1 & 1.3)

**✅ Project Structure Setup:**
- Complete Node.js/Express project structure
- Anime sketchbook aesthetic HTML/CSS foundation
- Pink pastel color scheme with CSS custom properties
- Doki Doki animation system with heart-shaped transitions

**✅ Core Components Implemented:**
1. **Animation Engine** - Doki Doki-style animations with performance monitoring
2. **Navigation System** - Four-section navigation with "the mandy archive" display
3. **Authentication Module** - Cookie-based username system with graceful degradation
4. **Main Application Logic** - Component initialization and error handling

**✅ Technical Architecture:**
- Frontend: HTML5, CSS3, JavaScript (ES6+)
- Backend: Node.js with Express (ready for deployment)
- Styling: Custom CSS with sketchy borders and pastel colors
- Animations: CSS keyframes with GPU acceleration
- Responsive: Mobile-first design with anime aesthetic preservation

## Project Structure

```
nezurei-com/
├── package.json          # Node.js dependencies and scripts
├── server.js            # Express server with API endpoints
├── README.md           # This file
├── templates/
│   └── index.ejs       # Main HTML template with anime aesthetic
├── static/
│   ├── css/
│   │   └── styles.css  # Pink pastel color scheme & sketchy borders
│   └── js/
│       ├── main.js              # Main application logic
│       ├── animation-engine.js  # Doki Doki animation system
│       ├── navigation-system.js # Four-section navigation
│       └── authentication-module.js # Username cookie management
└── tests/              # (Future) Test directory
```

## Key Features Implemented

### Anime Sketchbook Aesthetic
- **Sketchy Line Art**: SVG-based borders with irregular edges
- **Pink Pastel Colors**: Custom CSS variables for consistent theme
- **Hand-drawn Text**: Multiple text shadows for imperfect look
- **Doki Doki Animations**: Heart-shaped transitions and bouncing effects

### Navigation System
- Four main sections: Comics, Character Wikis, Random Descriptions, Forum
- "the mandy archive" display in top corner with hand-drawn styling
- Mobile-responsive menu with touch-friendly interactions
- Hash-based routing with browser history support

### Authentication
- Cookie-based username persistence (30-day expiration)
- Graceful degradation when cookies are disabled
- Username change functionality
- First-time visitor prompts with anime-styled modal

### Animation Engine
- Heart-shaped page transitions using CSS clip-path
- Performance monitoring (60 FPS target)
- Reduced motion support for accessibility
- Particle system for ambient effects (hearts, stars, sparkles)

### Responsive Design
- Mobile-first CSS with anime aesthetic preservation
- Touch-friendly navigation for mobile devices
- Adaptive animation complexity based on device performance

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm (v6 or higher)

### Installation
```bash
cd nezurei-com
npm install
```

### Development
```bash
npm run dev
```
This starts a live development server at `http://localhost:3000`

### Production
```bash
npm start
```

## API Endpoints

- `GET /` - Main page with anime aesthetic
- `GET /api/user` - Get current username status
- `POST /api/user` - Save username to cookie
- `GET /api/content/:section` - Get content for section (comics, wikis, descriptions, forum)
- `POST /api/forum/thread` - Create new forum thread

## Next Steps (Following Task List)

**Task 1.4**: Write unit tests for project structure
**Task 2**: Checkpoint - Basic project setup  
**Task 3**: Implement anime sketchbook visual design system
**Task 4**: Checkpoint - Visual design system
**Task 5**: Build navigation system with anime aesthetics
... and continue through the 20-task implementation plan

## Design Specifications

### Color Palette
```css
--pastel-pink: #ffd1dc;
--soft-pink: #ffb6c1;
--blush-pink: #ff9eb5;
--pink-accent: #ff69b4;
--text-dark: #5d3954;
```

### Typography
- **Headings**: 'Fredoka One', 'Comic Neue' (rounded, friendly)
- **Body**: 'M PLUS Rounded 1c' (readable with slight rounding)
- **Handwritten**: 'Comic Neue' (for decorative text)

### Animation Patterns
1. **Heart-shaped wipes** for page transitions
2. **Sketchbook page turns** for loading sequences
3. **Bouncing effects** for interactive elements
4. **Floating particles** for ambient background

## Browser Support
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Performance Targets
- 60 FPS for animations
- Mobile-responsive with touch support
- Progressive enhancement (works without JavaScript)
- Graceful degradation for older browsers

## Accessibility
- WCAG AA compliance for color contrast
- Keyboard navigation support
- Reduced motion preference respect
- Screen reader compatibility

---

**Note**: This implementation follows the requirements-first workflow and has completed Phase 1 of the 20-task implementation plan. The foundation is now ready for content section implementation and further feature development.