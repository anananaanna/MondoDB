/* --- COMPONENTS.JS --- */

// Funkcija koja kreira Header (Navigaciju)
function loadHeader() {
    if (window.location.pathname.includes('trener_panel.html') || 
        window.location.pathname.includes('korisnik_panel.html')) return;

    const user = JSON.parse(localStorage.getItem('user'));
    
    const header = document.createElement('header');
    header.className = 'public-header';
    header.innerHTML = `
        <div class="header-container">
            <div class="logo-sekcija">
                <span class="logo-tekst" onclick="window.location.href='admin.html'" style="cursor:pointer">FIT<span class="highlight">PRO</span></span>
            </div>
            <nav class="nav-sekcija">
                <a href="admin.html">Početna</a>
                ${!user ? `
                    <a href="login.html" class="btn-prijava">Prijavi se</a>
                    <a href="register.html" class="btn-registracija">Postani član</a>
                ` : `
                    <a href="${user.uloga === 'trener' ? 'trener_panel.html' : 'korisnik_panel.html'}" class="btn-prijava">Moj Panel</a>
                    <a href="#" onclick="logout()" class="btn-prijava" style="background:rgba(255,0,0,0.2)">Odjavi se</a>
                `}
            </nav>
        </div>
    `;
    document.body.prepend(header);
}

// Funkcija za Sidebar
function loadSidebar() {
    const sidebarContainer = document.getElementById('sidebar-container');
    if (!sidebarContainer) return;

    const user = JSON.parse(localStorage.getItem('user'));
    const uloga = user ? user.uloga : 'gost';

    let menuItems = '';

    if (uloga === 'trener') {
        menuItems = `
            <a href="trener_panel.html" class="nav-btn">👥 Moji Klijenti</a>
            <a href="trener_termini.html" class="nav-btn">📅 Svi Termini</a>
            <a href="trener_blog.html" class="nav-btn">📝 Upravljaj Blogom</a>
        `;
    } else {
        // KORISNIK - Koristimo javascript:void(0) da sprečimo osvežavanje stranice
        menuItems = `
            <a href="javascript:void(0)" class="nav-btn" onclick="prikaziSekciju('sekcija-dashboard')">🏠 Moj Dashboard</a>
            <a href="javascript:void(0)" class="nav-btn" onclick="prikaziSekciju('sekcija-termini')">💪 Moji Termini</a>
            <a href="javascript:void(0)" class="nav-btn" onclick="prikaziSekciju('sekcija-napredak')">📈 Moj Napredak</a>
            <a href="javascript:void(0)" class="nav-btn" onclick="prikaziSekciju('sekcija-blogovi')">📰 Fitnes Novosti</a>
        `;
    }

    sidebarContainer.innerHTML = `
        <div class="sidebar">
            <div class="logo-sekcija" style="margin-bottom: 30px; padding: 0 15px;">
                <span class="logo-tekst">FIT<span class="highlight">PRO</span></span>
            </div>
            <nav class="side-nav">
                ${menuItems}
                <hr style="opacity: 0.1; margin: 20px 0;">
                <a href="admin.html" class="nav-btn">🏠 Početna</a>
                <a href="javascript:void(0)" onclick="logout()" class="nav-btn" style="color: #ff4757;">🚪 Odjavi se</a>
            </nav>
        </div>
    `;
}

// Funkcija za odjavu
window.logout = function() {
    localStorage.removeItem('user');
    window.location.href = 'login.html';
}

function loadFooter() {
    if (window.location.pathname.includes('trener_panel.html') || 
        window.location.pathname.includes('korisnik_panel.html')) return;

    const footer = document.createElement('footer');
    footer.className = 'public-footer';
    footer.innerHTML = `
        <div class="footer-container">
            <div class="footer-content">
                <div class="footer-logo">FIT<span>PRO</span></div>
                <p>Premium sistem za upravljanje treningom i napretkom članova.</p>
            </div>
            <hr class="footer-divider">
            <p class="copyright">&copy; 2026 <strong>FitPro</strong>. Sva prava zadržana.</p>
        </div>
    `;
    document.body.appendChild(footer);
}

document.addEventListener('DOMContentLoaded', () => {
    loadHeader();
    loadSidebar();
    loadFooter();
});