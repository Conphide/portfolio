// CONFIGURATION
const GITHUB_USERNAME = 'conphide'; // Placeholder, user to update
const REPO_LIMIT = 6;

// DOM Elements
const canvas = document.getElementById('bgParams');
const ctx = canvas.getContext('2d');
const repoGrid = document.getElementById('repo-grid');
const apiNote = document.querySelector('.api-note');
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');
const links = document.querySelectorAll('.nav-links li');

// Toggle Mobile Menu
hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    hamburger.classList.toggle('open');
});

// Close menu when clicking a link
links.forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        hamburger.classList.remove('open');
    });
});

/* =========================================
   CANVAS ANIMATION (Geometric Shapes)
   ========================================= */
let width, height;
const shapes = [];

function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}

class Shape {
    constructor() {
        this.init();
    }

    init() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 200 + 50;
        this.sides = Math.floor(Math.random() * 3) + 3; // 3 to 5 sides
        this.angle = Math.random() * Math.PI * 2;
        this.speed = Math.random() * 0.2 - 0.1;
        this.rotationSpeed = Math.random() * 0.002 - 0.001;
        this.color = Math.random() > 0.5 ? 'rgba(0, 243, 255, 0.05)' : 'rgba(188, 19, 254, 0.05)';
    }

    update() {
        this.angle += this.rotationSpeed;
        this.x += Math.cos(this.angle) * this.speed;
        this.y += Math.sin(this.angle) * this.speed;

        // Wrap around screen
        if (this.x < -this.size) this.x = width + this.size;
        if (this.x > width + this.size) this.x = -this.size;
        if (this.y < -this.size) this.y = height + this.size;
        if (this.y > height + this.size) this.y = -this.size;
    }

    draw() {
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 0; i < this.sides; i++) {
            const theta = this.angle + (i * Math.PI * 2) / this.sides;
            const px = this.x + Math.cos(theta) * this.size;
            const py = this.y + Math.sin(theta) * this.size;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();

        // Connect specific points (optional for cooler geometric effect)
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        const theta = this.angle;
        const px = this.x + Math.cos(theta) * this.size;
        const py = this.y + Math.sin(theta) * this.size;
        ctx.lineTo(px, py);
        ctx.stroke();
    }
}

function initShapes() {
    shapes.length = 0;
    const numShapes = Math.floor((width * height) / 150000); // Responsive count
    for (let i = 0; i < numShapes; i++) {
        shapes.push(new Shape());
    }
}

function animate() {
    ctx.clearRect(0, 0, width, height);
    shapes.forEach(shape => {
        shape.update();
        shape.draw();
    });
    requestAnimationFrame(animate);
}

window.addEventListener('resize', () => {
    resize();
    initShapes();
});

// Start Canvas
resize();
initShapes();
animate();


/* =========================================
   GITHUB API INTEGRATION
   ========================================= */
async function fetchRepos() {
    try {
        const response = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=${REPO_LIMIT}`);

        if (!response.ok) {
            if (response.status === 404) throw new Error('User not found');
            if (response.status === 403) throw new Error('Rate limit exceeded');
            throw new Error('Failed to fetch repositories');
        }

        const repos = await response.json();

        apiNote.style.display = 'none';

        if (repos.length === 0) {
            repoGrid.innerHTML = '<p class="subtitle" style="text-align:center; grid-column: 1/-1;">No public repositories found.</p>';
            return;
        }

        renderRepos(repos);
    } catch (error) {
        console.error(error);
        apiNote.textContent = '';

        // Render fallback data so the section isn't empty
        renderFallback();
    }
}

function renderRepos(repos) {
    repoGrid.innerHTML = '';
    repos.forEach(repo => {
        const card = document.createElement('a');
        card.href = repo.html_url;
        card.target = "_blank";
        card.className = 'repo-card reveal-up';

        // Format date
        const date = new Date(repo.updated_at).toLocaleDateString();

        card.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: start;">
                <h3 class="repo-name">${repo.name}</h3>
                <span style="font-size: 0.8rem; color: var(--accent-color);">${date}</span>
            </div>
            <p class="repo-desc">${repo.description || 'No description available for this project.'}</p>
            <div class="repo-meta">
                <span>⭐ ${repo.stargazers_count}</span>
                <span>🍴 ${repo.forks_count}</span>
                <span>${repo.language || 'Code'}</span>
            </div>
        `;
        repoGrid.appendChild(card);
    });

    observeElements(); // Re-observe new elements
}

function renderFallback() {
    // User's actual GitHub repositories
    const fallbackData = [
        {
            name: 'panel',
            description: 'Pterodactyl® - Free, open-source game server management panel built with PHP, React, and Go.',
            stargazers_count: '⭐',
            forks_count: 'Fork',
            language: 'PHP',
            html_url: 'https://github.com/Conphide/panel',
            updated_at: new Date().toISOString()
        },
        {
            name: 'MythicalDash',
            description: 'The best Pterodactyl client area! Feature-rich dashboard for game server management.',
            stargazers_count: '⭐',
            forks_count: 'Fork',
            language: 'PHP',
            html_url: 'https://github.com/Conphide/MythicalDash',
            updated_at: new Date().toISOString()
        },
        {
            name: 'levanter',
            description: 'Feature-rich WhatsApp bot supporting multiple sessions.',
            stargazers_count: '⭐',
            forks_count: 'Fork',
            language: 'JavaScript',
            html_url: 'https://github.com/Conphide/levanter',
            updated_at: new Date().toISOString()
        },
        {
            name: 'exodus',
            description: 'Exodus web - Web interface and utilities.',
            stargazers_count: '⭐',
            forks_count: 'Fork',
            language: 'HTML',
            html_url: 'https://github.com/Conphide/exodus',
            updated_at: new Date().toISOString()
        },
        {
            name: 'Conphide',
            description: 'My personal README and profile configuration.',
            stargazers_count: '⭐',
            forks_count: '-',
            language: 'Markdown',
            html_url: 'https://github.com/Conphide/Conphide',
            updated_at: new Date().toISOString()
        },
        {
            name: 'Eduphide',
            description: 'Educational resources and platform development.',
            stargazers_count: '⭐',
            forks_count: '-',
            language: 'JavaScript',
            html_url: 'https://github.com/Conphide/Eduphide',
            updated_at: new Date().toISOString()
        }
    ];

    renderRepos(fallbackData);
}

// Trigger Fetch
fetchRepos();


/* =========================================
   INTERSECTION OBSERVER (Scroll Animations)
   ========================================= */
const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px"
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('reveal-visible');
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

function observeElements() {
    const elements = document.querySelectorAll('.reveal-text, .reveal-up');
    elements.forEach(el => observer.observe(el));
}

// Initial observation
document.addEventListener('DOMContentLoaded', observeElements);
