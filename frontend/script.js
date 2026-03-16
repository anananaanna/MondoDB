const apiUrl = "http://localhost:8800/api/blogs";
const korisnikApiUrl = "http://localhost:8800/api/korisnici";
const trenerApiUrl = "http://localhost:8800/api/treneri";
const uslugaApiUrl = "http://localhost:8800/api/usluge";
const terminApiUrl = "http://localhost:8800/api/termini";
const napredakApiUrl = "http://localhost:8800/api/napredak";

const blogForm = document.getElementById("blogForm");
const blogLista = document.getElementById("blogLista");
const blogIdInput = document.getElementById("blogId");
const korisnikTrenerSelect = document.getElementById("trenerId");
const korisnikUslugeSelect = document.getElementById("usluge");
const korisnikForm = document.getElementById("korisnikForm");
const korisnikLista = document.getElementById("korisnikLista");
const korisnikIdInput = document.getElementById("korisnikId");

let trenutnaStranicaBloga = 1;
const poStranici = 3;          
const poStraniciUsluga = 3;    


let sviBlogovi = []; 
let filtriraniBlogoviSacuvan = []; 
let sveUslugeSacuvan = []; 


let trenutniBrojBlogova = 3;   
let trenutniBrojUsluga = 3;    

let trenutnaAktivnaKategorija = 'Sve'; 

let ulogovanKorisnik = null;

try {
    const data = localStorage.getItem('user');
    if (data) {
        ulogovanKorisnik = JSON.parse(data);
    }
} catch (e) {
    console.error("Greška pri čitanju korisnika:", e);
}

document.addEventListener('DOMContentLoaded', async () => {
    await getBlogs();
    await getUsluge();
    await getTreneri();
    await ucitajGlobalnuRangListu();

    const user = JSON.parse(localStorage.getItem('user'));
    const logoutBtn = document.getElementById('logoutBtn');
    const heroAuth = document.getElementById('heroAuth');
    const userInfo = document.getElementById('prijavljenKorisnik');

    if (!user) {
        console.log("Gost na stranici.");
        if(logoutBtn) logoutBtn.style.display = 'none';
        if(heroAuth) heroAuth.style.display = 'flex';
        document.querySelectorAll('.admin-only, .auth-only').forEach(el => el.style.display = 'none');
        return; 
    }

    const profilBtn = document.getElementById('profilBtn');
    if(logoutBtn) logoutBtn.style.display = 'block';
    if(profilBtn) profilBtn.style.display = 'block';
    if(heroAuth) heroAuth.style.display = 'none';
    if(userInfo) userInfo.innerText = `👤 ${user.ime} (${user.uloga})`;

    await popuniSelecteZaTermine(); 
    await getTermini();
    await getNapredak();

    if (user.uloga === 'trener') {
        await getKorisnici();
        await getTreneri();
        document.querySelectorAll('.admin-only').forEach(el => el.style.display = 'block');
    } else {
        document.querySelectorAll('.admin-only').forEach(el => el.style.display = 'none');
    }

    document.querySelectorAll('.auth-only').forEach(el => el.style.display = 'block');
});
async function getBlogs() {
    try {
        const res = await fetch(apiUrl);
        const data = await res.json();
        
        sviBlogovi = data; 
        filtriraniBlogoviSacuvan = data; 
        
        trenutniBrojBlogova = poStranici; 
        
        prikaziBlogove(filtriraniBlogoviSacuvan);
    } catch (err) {
        console.log("Greška prilikom GET blogova:", err);
    }
}

function vratiBojuTaga(tag) {
    const t = tag ? tag.toLowerCase().trim() : "";
    
    switch(t) {
        case 'ishrana':
            return "#27ae60"; 
        case 'zdravlje':
            return "#2980b9"; 
        case 'trening':
            return "#c0392b"; 
        case 'fitnes':
            return "#f39c12"; 
        default:
            return "var(--accent)"; 
    }
}

function prikaziBlogove(data) {
    const lista = document.getElementById("blogLista");
    if (!lista) return;

    lista.innerHTML = "";
    const vidljivi = data.slice(0, trenutniBrojBlogova);

    vidljivi.forEach(blog => {
        const datum = blog.createdAt ? new Date(blog.createdAt).toLocaleDateString('sr-RS') : "Nedavno";
        const bojaPozadine = vratiBojuTaga(blog.tagovi);
        const punTekst = blog.tekst || blog.sadrzaj || ""; 

        const li = document.createElement("li");
        li.style.listStyle = "none";
        
        li.innerHTML = `
            <div class="card blog-card" style="max-width: 600px; margin: 0 auto 25px auto; background: rgba(255,255,255,0.05); border-radius: 15px; overflow: hidden; border: 1px solid rgba(255,255,255,0.1); box-shadow: 0 4px 15px rgba(0,0,0,0.2);">
                
                <div style="position: relative;">
                    <img src="${blog.slika || 'https://placehold.co/600x400'}" 
                         style="width: 100%; height: 220px; object-fit: cover; display: block;">
                    <span style="position: absolute; top: 12px; right: 12px; background: ${bojaPozadine}; color: white; padding: 4px 10px; border-radius: 6px; font-size: 0.7rem; font-weight: bold; text-transform: uppercase;">
                        ${blog.tagovi || 'Blog'}
                    </span>
                </div>

                <div style="padding: 20px;">
                    <p style="font-size: 0.75rem; opacity: 0.5; margin-bottom: 8px;">📅 ${datum}</p>
                    <h3 style="margin-bottom: 15px; color: var(--accent); font-size: 1.4rem; line-height: 1.2;">${blog.naslov}</h3>
                    
                    <div style="font-size: 0.95rem; color: #eee; line-height: 1.6; white-space: pre-line;">
                        ${punTekst}
                    </div>

                    ${blog.kratakopis ? `
                        <div style="margin-top: 15px; padding-top: 10px; border-top: 1px solid rgba(255,255,255,0.05); font-style: italic; opacity: 0.5; font-size: 0.85rem;">
                            📌 ${blog.kratakopis}
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
        lista.appendChild(li);
    });

    upravljajBlogDugmetom(data.length);
}
function upravljajBlogDugmetom(ukupno) {
    const kontejner = document.getElementById("blogPaginacija");
    if (!kontejner) return;

    kontejner.innerHTML = ""; 

    if (trenutniBrojBlogova < ukupno) {
        const btn = document.createElement("button");
        btn.innerText = "UČITAJ JOŠ BLOGOVA";
        btn.className = "filter-btn"; 
        btn.style.cssText = "padding: 12px 30px; border: 2px solid var(--accent); background: transparent; color: var(--accent); cursor: pointer; font-weight: bold; margin-top: 20px;";
        
        btn.onclick = () => {
            trenutniBrojBlogova += poStranici; 
            prikaziBlogove(filtriraniBlogoviSacuvan);
        };
        kontejner.appendChild(btn);
    }
}


function filtrirajBlogove(kategorija) {
    trenutniBrojBlogova = poStranici;
    
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if(btn.innerText === kategorija) btn.classList.add('active');
    });

    if (kategorija === 'Sve') {
        filtriraniBlogoviSacuvan = sviBlogovi;
    } else {
        filtriraniBlogoviSacuvan = sviBlogovi.filter(blog => 
            blog.tagovi && blog.tagovi.toLowerCase() === kategorija.toLowerCase()
        );
    }
    prikaziBlogove(filtriraniBlogoviSacuvan);
}

async function getUsluge() {
    try {
        const res = await fetch(uslugaApiUrl);
        const data = await res.json();
        
        sveUslugeSacuvan = data; 
        trenutniBrojUsluga = poStraniciUsluga; 
        
        prikaziUsluge(sveUslugeSacuvan);
    } catch (err) {
        console.error("Greška pri učitavanju usluga:", err);
    }
}

function prikaziUsluge(data) {
    const lista = document.getElementById("uslugaLista");
    if (!lista) return;

    const vidljiveUsluge = data.slice(0, trenutniBrojUsluga);

    lista.innerHTML = vidljiveUsluge.map(u => {
        const slikaIzBaze = u.slika || 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?q=80&w=500';

        return `
        <div class="card service-card" style="background: rgba(255,255,255,0.03); border-radius: 15px; overflow: hidden; border: 1px solid rgba(255,255,255,0.1); transition: 0.3s;">
            <img src="${slikaIzBaze}" style="width: 100%; height: 180px; object-fit: cover;">
            <div class="card-content" style="padding: 20px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                    <h3 style="margin: 0; color: var(--accent); font-size: 1.2rem;">${u.naziv}</h3>
                    <span style="color: var(--accent); font-weight: 900; font-size: 1.1rem;">
                        ${u.cena} RSD
                    </span>
                </div>
                <p style="font-size: 0.85rem; opacity: 0.6; line-height: 1.5;">
                    ${u.opis || "Aktivna ponuda u FITPRO centru."}
                </p>
            </div>
        </div>`;
    }).join("");

    upravljajUslugaDugmetom(data.length);
}

function upravljajUslugaDugmetom(ukupno) {
    const kontejner = document.getElementById("uslugaPaginacija");
    if (!kontejner) return;

    kontejner.innerHTML = ""; 

    if (trenutniBrojUsluga < ukupno) {
        const btn = document.createElement("button");
        btn.innerText = "UČITAJ JOŠ USLUGA";
        btn.className = "filter-btn"; 
        btn.style.cssText = "padding: 12px 30px; border: 2px solid var(--accent); background: transparent; color: var(--accent); cursor: pointer; font-weight: bold; margin: 20px auto; display: block;";
        
        btn.addEventListener("click", (e) => {
            e.preventDefault(); 
            trenutniBrojUsluga += poStraniciUsluga; 
            prikaziUsluge(sveUslugeSacuvan); 
        });

        kontejner.appendChild(btn);
    }
}
async function getTermini() {
    if (!ulogovanKorisnik) return;
    try {
        const res = await fetch(terminApiUrl);
        let data = await res.json();
        const lista = document.getElementById("terminLista");
        if (!lista) return;

        lista.innerHTML = "";

        if (ulogovanKorisnik.uloga === "korisnik") {
            data = data.filter(t => t.korisnikId?._id === ulogovanKorisnik._id);
        }

        data.forEach(t => {
            const li = document.createElement("li");
            li.innerHTML = `
                <div class="card" style="border-left: 10px solid var(--accent);">
                    <div class="card-content">
                        <h3>📅 ${new Date(t.datum).toLocaleDateString('sr-RS')} u ${t.vreme}h</h3>
                        <p><strong>👤 Korisnik:</strong> ${t.korisnikId?.ime || "Nema"} ${t.korisnikId?.prezime || ""}</p>
                        <p><strong>🏋️ Trener:</strong> ${t.trenerId?.ime || "Nema"} ${t.trenerId?.prezime || ""}</p>
                        <p><strong>🔥 Usluga:</strong> ${t.uslugaId?.naziv || "Nema"}</p>
                    </div>
                    ${ulogovanKorisnik.uloga === 'trener' ? `
                    <div class="card-buttons">
                        <button class="btn-delete" onclick="obrisiTermin('${t._id}')">Obriši</button>
                    </div>` : ''}
                </div>
            `;
            lista.appendChild(li);
        });
    } catch (err) {
        console.log("Greška pri GET termina:", err);
    }
}

async function getKorisnici() {
    if (ulogovanKorisnik?.uloga !== 'trener') return;
    try {
        const res = await fetch(korisnikApiUrl);
        const data = await res.json();
        if (!korisnikLista) return;
        korisnikLista.innerHTML = "";

        data.forEach(korisnik => {
            const li = document.createElement("li");
            const trenerIme = korisnik.trenerId ? `${korisnik.trenerId.ime} ${korisnik.trenerId.prezime}` : "Nije dodeljen";
            const ispisUsluga = korisnik.usluge?.map(u => u.naziv).join(", ") || "Nema usluga";

            li.innerHTML = `
                <div class="card" style="border-top: 5px solid #3498db;">
                    <div class="card-content">
                        <h3>${korisnik.ime} ${korisnik.prezime}</h3>
                        <p><strong>📧 Email:</strong> ${korisnik.email}</p>
                        <p><strong>🏋️ Trener:</strong> ${trenerIme}</p>
                        <p><strong>📋 Usluge:</strong> ${ispisUsluga}</p>
                    </div>
                    <div class="card-buttons">
                        <button class="btn-edit" onclick="popuniKorisnikFormu('${korisnik._id}')">Izmeni</button>
                        <button class="btn-delete" onclick="obrisiKorisnika('${korisnik._id}')">Obriši</button>
                    </div>
                </div>
            `;
            korisnikLista.appendChild(li);
        });
    } catch (err) {
        console.log("Greška pri GET korisnika:", err);
    }
}

async function popuniTrenereIUslugeSelect() {
    try {
        if (!korisnikTrenerSelect || !korisnikUslugeSelect) return;
        const [tRes, uRes] = await Promise.all([fetch(trenerApiUrl), fetch(uslugaApiUrl)]);
        const treneri = await tRes.json();
        const usluge = await uRes.json();

        korisnikTrenerSelect.innerHTML = '<option value="">--Izaberi trenera--</option>';
        treneri.forEach(t => {
            korisnikTrenerSelect.innerHTML += `<option value="${t._id}">${t.ime} ${t.prezime}</option>`;
        });

        korisnikUslugeSelect.innerHTML = '';
        usluge.forEach(u => {
            korisnikUslugeSelect.innerHTML += `<option value="${u._id}">${u.naziv}</option>`;
        });
    } catch (e) { console.error("Greška pri popunjavanju selecta", e); }
}

async function popuniSelecteZaTermine() {
    const kSelect = document.getElementById("korisnikSelect");
    const tSelect = document.getElementById("trenerSelect");
    if (kSelect) {
        const res = await fetch(korisnikApiUrl);
        const korisnici = await res.json();
        kSelect.innerHTML = '<option value="">-- Korisnik --</option>' +
            korisnici.map(k => `<option value="${k._id}">${k.ime} ${k.prezime}</option>`).join("");
    }
}

function odjaviSe() {
    localStorage.removeItem('user');
    window.location.href = 'login.html';
}

function idiNaMojProfil() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    if (user.uloga === 'trener') {
        window.location.href = 'trener_panel.html';
    } else {
        window.location.href = 'korisnik_panel.html';
    }
}

function prikaziSekciju(idSekcije) {
    document.querySelectorAll('.admin-section').forEach(s => s.style.display = 'none');
    const aktivna = document.getElementById(idSekcije);
    if (aktivna) aktivna.style.display = 'block';
}

async function ucitajGlobalnuRangListu() {
    try {
        const res = await fetch(`http://localhost:8800/api/termini/rang-lista`);
        let data = await res.json();
        const kontejner = document.getElementById("rangListaPrikaz");
        if (!kontejner) return;

        if (data.length === 0) {
            kontejner.innerHTML = "<p style='text-align:center; opacity:0.5; font-size: 1.2rem;'>Još uvek nema podataka.</p>";
            return;
        }

        const top5Data = data.slice(0, 5);

        let prikazaniRang = 1;
        const medalje = ['🥇', '🥈', '🥉'];

        const rows = top5Data.map((k, index) => {
            if (index > 0 && k.brojTreninga < top5Data[index - 1].brojTreninga) {
                prikazaniRang++;
            }

            const pozicijaPrikaz = prikazaniRang <= 3 ? medalje[prikazaniRang - 1] : `${prikazaniRang}.`;
            const jePrvi = prikazaniRang === 1;

            const avatarFallback = `https://ui-avatars.com/api/?name=${k.ime}+${k.prezime}&background=random&color=fff&size=128`;

            return `
                <tr style="border-bottom: 1px solid rgba(255,255,255,0.08); background: ${jePrvi ? 'rgba(255,255,255,0.04)' : 'transparent'};">
                    <td style="padding: 25px 10px; font-weight: bold; font-size: 1.8rem; width: 60px;">
                        ${pozicijaPrikaz}
                    </td>

                    <td style="padding: 25px 10px;">
                        <div style="display: flex; align-items: center; gap: 16px;">

                            <div style="
                                width: 55px;
                                height: 55px;
                                border-radius: 50%;
                                overflow: hidden;
                                border: 2px solid ${jePrvi ? 'var(--accent)' : 'rgba(255,255,255,0.2)'};
                                box-shadow: ${jePrvi ? '0 0 12px var(--accent)' : 'none'};
                                flex-shrink: 0;
                            ">
                                <img src="${k.profilnaSlika || avatarFallback}"
                                     onerror="this.onerror=null; this.src='${avatarFallback}'"
                                     style="width:100%; height:100%; object-fit: cover;">
                            </div>

                            <div>
                                <div style="font-weight: 700; font-size: 1.4rem; color: ${jePrvi ? 'var(--accent)' : '#fff'};">
                                    ${k.ime} ${k.prezime}
                                </div>

                                ${k.clanarina && k.clanarina.naziv ? `
                                    <span style="
                                        background: var(--accent);
                                        color: #000;
                                        padding: 2px 10px;
                                        border-radius: 6px;
                                        font-size: 0.65rem;
                                        font-weight: 900;
                                        text-transform: uppercase;
                                        display: inline-block;
                                        margin-top: 4px;
                                    ">
                                        ${k.clanarina.naziv}
                                    </span>
                                ` : ''}
                            </div>
                        </div>
                    </td>

                    <td style="text-align: right; padding-right: 20px;">
                        <span style="
                            background: ${jePrvi ? 'var(--accent)' : 'rgba(255,255,255,0.1)'};
                            color: ${jePrvi ? '#000' : 'var(--accent)'};
                            padding: 10px 25px;
                            border-radius: 12px;
                            font-weight: 900;
                            font-size: 1.5rem;
                            display: inline-block;
                            box-shadow: ${jePrvi ? '0 0 15px var(--accent)' : 'none'};
                        ">
                            ${k.brojTreninga}
                        </span>
                    </td>
                </tr>`;
        }).join('');

        kontejner.innerHTML = `
            <table style="width:100%; border-collapse: collapse; color: white; font-family: sans-serif;">
                <thead>
                    <tr style="text-align: left; opacity: 0.5; font-size: 1rem; text-transform: uppercase; border-bottom: 2px solid rgba(255,255,255,0.1);">
                        <th style="padding: 15px 10px;">Poz</th>
                        <th style="padding: 15px 10px;">Član</th>
                        <th style="text-align: right; padding: 15px 20px;">Treninzi</th>
                    </tr>
                </thead>
                <tbody>
                    ${rows}
                </tbody>
            </table>`;

    } catch (err) {
        console.error("Greška pri učitavanju rang liste:", err);
    }
}
if (korisnikForm) {
    korisnikForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const id = korisnikIdInput.value;
        
        let visinaVal = document.getElementById("visina").value;
        let tezinaVal = document.getElementById("tezina").value;

        if (document.getElementById("visina").disabled) {
            visinaVal = null;
            tezinaVal = null;
        }

        const podaci = {
            ime: document.getElementById("ime").value,
            prezime: document.getElementById("prezime").value,
            email: document.getElementById("email").value,
            visina: visinaVal,
            tezina: tezinaVal,
            trenerId: document.getElementById("trenerId").value,
            tipClanarine: document.getElementById("tipClanarine").value 
        };

        const passwordInput = document.getElementById("password");
        if (passwordInput && passwordInput.value) {
            podaci.password = passwordInput.value;
        }

        try {
            let res;
            if (id) {
                res = await fetch(`${korisnikApiUrl}/${id}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(podaci)
                });
            } else {
                res = await fetch(korisnikApiUrl, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(podaci)
                });
            }

            if (res.ok) {
                alert("Uspešno sačuvano u bazi!");
                korisnikForm.reset();
                korisnikIdInput.value = "";
                location.reload();
            } else {
                const errorData = await res.json();
                alert("Greška: " + errorData.error);
            }
        } catch (err) {
            console.error("Greška:", err);
            alert("Greška na serveru.");
        }
    });
}


async function popuniBlogFormu(id) {
    try {
        const res = await fetch(`${apiUrl}/${id}`);
        const blog = await res.json();
        
        document.getElementById("blogId").value = blog._id;
        document.getElementById("naslov").value = blog.naslov;
        document.getElementById("kratakopis").value = blog.kratakopis;
        document.getElementById("tagovi").value = blog.tagovi;
        document.getElementById("slika").value = blog.slika;
        blogForm.scrollIntoView({ behavior: 'smooth' });
    } catch (err) {
        console.error("Greška pri popunjavanju blog forme:", err);
    }
}

async function obrisiBlog(id) {
    if (!confirm("Da li ste sigurni da želite da obrišete ovaj blog?")) return;
    try {
        const res = await fetch(`${apiUrl}/${id}`, { method: "DELETE" });
        if (res.ok) location.reload();
    } catch (err) {
        console.error("Greška pri brisanju bloga:", err);
    }
}

async function popuniKorisnikFormu(id) {
    try {
        const res = await fetch(`${korisnikApiUrl}/${id}`);
        const k = await res.json();

        korisnikIdInput.value = k._id;
        document.getElementById("ime").value = k.ime;
        document.getElementById("prezime").value = k.prezime;
        document.getElementById("email").value = k.email;

        const vInp = document.getElementById("visina");
        const tInp = document.getElementById("tezina");

        vInp.value = k.visina || "";
        tInp.value = k.tezina || "";

        if (k.uloga === 'trener') {
            vInp.disabled = true;
            tInp.disabled = true;
            vInp.style.opacity = "0.5";
            tInp.style.opacity = "0.5";
            vInp.title = "Treneri nemaju ove podatke";
            tInp.title = "Treneri nemaju ove podatke";
        } else {
            vInp.disabled = false;
            tInp.disabled = false;
            vInp.style.opacity = "1";
            tInp.style.opacity = "1";
        }

        document.getElementById("trenerId").value = k.trenerId?._id || k.trenerId || "";
        document.getElementById("tipClanarine").value = k.tipClanarine || "";

        korisnikForm.scrollIntoView({ behavior: 'smooth' });
    } catch (err) {
        console.error("Greška pri popunjavanju korisničke forme:", err);
    }
}
async function obrisiKorisnika(id) {
    if (!confirm("Brišete korisnika? Ovo je nepovratno.")) return;
    try {
        const res = await fetch(`${korisnikApiUrl}/${id}`, { method: "DELETE" });
        if (res.ok) location.reload();
    } catch (err) {
        console.error("Greška pri brisanju korisnika:", err);
    }
}

async function getNapredak() {
    if (!ulogovanKorisnik) return;
    try {
        const res = await fetch(napredakApiUrl);
        const data = await res.json();
        console.log("Napredak učitan:", data);
    } catch (err) {
        console.log("Greška pri GET napretka:", err);
    }
}
async function getTreneri() {
    try {
        const res = await fetch(trenerApiUrl);
        const treneri = await res.json();
        const listaPocetna = document.getElementById("trenerListaPocetna");

        if (!listaPocetna) return;

        listaPocetna.innerHTML = treneri.map(t => {
            const sertifikatiTekst = (t.sertifikati && Array.isArray(t.sertifikati)) 
                ? t.sertifikati.join(", ") 
                : "Licencirani trener";


const slikaUrl = t.slika && t.slika.trim() !== "" 
    ? t.slika 
    : "https://cdn-icons-png.flaticon.com/512/2964/2964514.png";

            return `
                <div class="trener-card">
                    <img src="${slikaUrl}" class="trener-img" alt="Trener">
                    
                    <h3 style="text-transform: capitalize; margin-bottom: 5px;">${t.ime} ${t.prezime}</h3>
                    <p style="color: var(--accent); font-size: 0.8rem; font-weight: bold; letter-spacing: 1px; margin-bottom: 20px;">FITNESS TRENER</p>
                    
                    <div style="text-align: left; background: rgba(0,0,0,0.2); padding: 15px; border-radius: 12px; font-size: 0.85rem;">
                        <p style="margin-bottom: 8px;">
                            <span style="color: var(--accent);">📜</span> 
                            <strong>Sertifikati:</strong> <span style="opacity: 0.8;">${sertifikatiTekst}</span>
                        </p>
                        <p style="margin: 0;">
                            <span style="color: var(--accent);">⏳</span> 
                            <strong>Iskustvo:</strong> <span style="opacity: 0.8;">${t.iskustvo || '9 godina'}</span>
                        </p>
                    </div>
                </div>
            `;
        }).join("");

    } catch (err) {
        console.error("Greška pri učitavanju dizajna trenera:", err);
    }
}