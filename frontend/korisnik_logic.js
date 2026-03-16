const apiUrl = "http://localhost:8800/api";
const ulogovan = JSON.parse(localStorage.getItem('user'));

if (!ulogovan || !ulogovan._id) {
    console.error("Korisnik nije validno ulogovan.");
    window.location.href = 'login.html';
}

let sviBlogovi = [];
let trenutniBrojBlogova = 3;
let trenutniBrojTermina = 3;
window.prikaziSekciju = function(idSekcije, e) {
    if (e) e.preventDefault();
    if (window.event) window.event.preventDefault();

    console.log("Prikazujem sekciju:", idSekcije);

    const sekcije = ['sekcija-dashboard', 'sekcija-termini', 'sekcija-napredak', 'sekcija-blogovi'];

    sekcije.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.style.setProperty('display', 'none', 'important');
        }
    });

    const aktivna = document.getElementById(idSekcije);
    if (aktivna) {
        const tip = (idSekcije === 'sekcija-dashboard') ? 'grid' : 'block';
        aktivna.style.setProperty('display', tip, 'important');
    }


    if (idSekcije === 'sekcija-termini') trenutniBrojTermina = 3;
    if (idSekcije === 'sekcija-blogovi') trenutniBrojBlogova = 3;


    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    if (e && e.currentTarget) e.currentTarget.classList.add('active');

    return false; 
};

async function ucitajSve() {
    try {
        const [resT, resN, resB] = await Promise.all([
            fetch(`${apiUrl}/termini`),
            fetch(`${apiUrl}/napredak`),
            fetch(`${apiUrl}/blogs`)
        ]);

        const termini = await resT.json();
        const napredak = await resN.json();
        const blogovi = await resB.json();
        sviBlogovi = blogovi;
        prikaziBlogove(sviBlogovi);

        const mojiTermini = termini.filter(t => 
            (t.korisnikId?._id === ulogovan._id) || (t.korisnikId === ulogovan._id)
        );
        
        const mojNapredak = napredak.filter(n => 
            (n.korisnikId?._id === ulogovan._id) || (n.korisnikId === ulogovan._id)
        );

        prikaziTermine(mojiTermini);
        prikaziNapredak(mojNapredak);
        prikaziBlogove(blogovi);

        await popuniAnalitiku();

    } catch (err) {
        console.error("Greška pri komunikaciji sa serverom:", err);
    }
}

function prikaziTermine(data) {
    const lista = document.getElementById("mojiTerminiLista");
    if (!lista) return;
    
    if (data.length === 0) {
        lista.innerHTML = `
            <div class="card" style="text-align:center; padding:40px; opacity:0.5;">
                <div style="font-size:3rem; margin-bottom:10px;">📅</div>
                <p>Još uvek nemaš zakazanih treninga.<br>Kontaktiraj trenera za prvi termin!</p>
            </div>`;
        return;
    }

    const vidljivi = data.slice(0, trenutniBrojTermina);

   lista.innerHTML = vidljivi.map(t => `
    <div class="card">
        <div class="tag-label">Termin: ${t.status || 'zakazano'}</div>
        <h3>📅 ${new Date(t.datum).toLocaleDateString('sr-RS')}</h3>
        <p><strong style="color:var(--accent)">⏰ Vreme:</strong> ${t.vreme}h</p>
        <p><strong>🏋️ Trener:</strong> ${t.trenerId?.ime || 'Dežurni trener'}</p>
        
        ${t.status !== 'Završeno' ? `
            <button onclick="otkaziTermin('${t._id}')" 
                    style="margin-top:10px; background:#ff4757; color:white; border:none; padding:8px 15px; border-radius:5px; cursor:pointer;">
                ❌ Otkaži termin
            </button>
        ` : ''}
    </div>
`).join("");

    upravljajDugmetomZaTermine(data);
}
function upravljajDugmetomZaTermine(sviPodaci) {
    let btn = document.getElementById('loadMoreTerminiBtn');

    if (!btn) {
        btn = document.createElement('button');
        btn.id = 'loadMoreTerminiBtn';
        btn.innerText = 'UČITAJ VIŠE TERMINA';
        btn.style = "display: block; margin: 20px auto; padding: 12px 30px; background: transparent; border: 2px solid var(--accent); color: var(--accent); cursor: pointer; border-radius: 5px; font-weight: bold;";
        
        const sekcija = document.getElementById('sekcija-termini');
        if (sekcija) sekcija.appendChild(btn);
    }
    

    btn.onclick = (e) => {
        e.preventDefault();
        console.log("Kliknuto! Trenutni podaci u memoriji:", sviPodaci.length);
        trenutniBrojTermina += 3; 
        prikaziTermine(sviPodaci); 
    };
    

    btn.style.display = trenutniBrojTermina >= sviPodaci.length ? 'none' : 'block';
}

async function otkaziTermin(terminId) {
    if (!confirm("Da li si sigurna da želiš da obrišeš ovaj termin?")) return;

    try {
        const res = await fetch(`${apiUrl}/termini/${terminId}`, {
            method: 'DELETE' 
        });

        if (res.ok) {
            alert("Termin je obrisan.");
    
            await ucitajSve(); 
        } else {
            alert("Greška pri brisanju.");
        }
    } catch (err) {
        console.error("Greška:", err);
    }
}

function prikaziNapredak(data) {
    const lista = document.getElementById("mojNapredakLista");
    if (!lista) return;

    if (data.length === 0) {
        lista.innerHTML = `<div class="card" style="text-align:center; padding:50px; opacity:0.5;"><h3>Nema podataka</h3></div>`;
        return;
    }

    data.sort((a, b) => new Date(b.datum) - new Date(a.datum));
    const meseci = ["JAN", "FEB", "MAR", "APR", "MAJ", "JUN", "JUL", "AVG", "SEP", "OKT", "NOV", "DEC"];

    let sliderHtml = `<div class="slider-kontejner">`;

    sliderHtml += data.map((n, index) => {
        const d = new Date(n.datum);
        const formatiranDatum = `${d.getDate()}. ${meseci[d.getMonth()]} ${d.getFullYear()}.`;
        const isLatest = index === 0;

        let trendIkona = "●";
        let trendBoja = "#555";
        if (index < data.length - 1) {
            const prethodna = data[index + 1].tezina;
            if (index < data.length - 1) {
                const prethodna = data[index + 1].tezina;
                const cilj = ulogovan.zeljenaTezina || 0; 

                if (n.tezina < prethodna) {
                    trendIkona = "▼";
                    trendBoja = (cilj > 0 && cilj < n.tezina) ? "#2ecc71" : "#e74c3c";
                }
                else if (n.tezina > prethodna) {
                    trendIkona = "▲";
                    trendBoja = (cilj > 0 && cilj > n.tezina) ? "#2ecc71" : "#e74c3c";
                }
            }
        }

        return `
            <div class="card" style="
                min-width: 320px; /* Ovo sprečava sabijanje */
                flex-shrink: 0;
                padding: 25px; 
                background: ${isLatest ? 'linear-gradient(145deg, #111 0%, #000 100%)' : '#1a1a1a'};
                border-radius: 15px;
                border: 1px solid ${isLatest ? 'var(--accent)' : '#333'};
                box-shadow: ${isLatest ? '0 0 20px rgba(0, 210, 255, 0.25)' : 'none'};
                position: relative;
            ">
                ${isLatest ? `<div style="position: absolute; top: 10px; right: 10px; width: 6px; height: 6px; background: var(--accent); border-radius: 50%; box-shadow: 0 0 10px var(--accent);"></div>` : ''}

                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                    <div style="display: flex; flex-direction: column; gap: 4px;">
                        <span style="font-size: 0.75rem; color: ${isLatest ? 'var(--accent)' : '#555'}; font-weight: 900; letter-spacing: 2px;">
                            ${isLatest ? '● TRENUTNO STANJE' : 'ISTORIJA'}
                        </span>
                        <h3 style="margin: 0; font-size: 1.4rem; color: #fff; font-weight: bold;">${formatiranDatum}</h3>
                    </div>
                    <div style="text-align: right;">
                        <span style="color: ${trendBoja}; font-size: 1.2rem;">${trendIkona}</span>
                    </div>
                </div>

                <div style="display: flex; background: rgba(255,255,255,0.02); border-radius: 12px; padding: 20px; border: 1px solid rgba(255,255,255,0.05);">
                    <div style="flex: 1; text-align: center; border-right: 1px solid rgba(255,255,255,0.05);">
                        <small style="color: #666; display: block; margin-bottom: 8px;">TEŽINA</small>
                        <span style="font-size: 2rem; font-weight: 900; color: #fff;">${n.tezina}</span>
                    </div>
                    <div style="flex: 1; text-align: center;">
                        <small style="color: #666; display: block; margin-bottom: 8px;">OBIM</small>
                        <span style="font-size: 2rem; font-weight: 900; color: #fff;">${n.obim || '/'}</span>
                    </div>
                </div>
            </div>
        `;
    }).join("");

   

    sliderHtml += `</div>`; 
    lista.innerHTML = sliderHtml;
}

async function getBlogs() {
    try {
        const res = await fetch('TVOJ_API_URL/blogovi'); 
        sviBlogovi = await res.json();
        prikaziBlogove(sviBlogovi);
    } catch (err) {
        console.error("Greška:", err);
    }
}

function prikaziBlogove(podaci) {
    const lista = document.getElementById('blogLista');
    if (!lista) return;
    const vidljivi = podaci.slice(0, trenutniBrojBlogova);

    lista.innerHTML = vidljivi.map(blog => `
        <li class="card">
            <div style="position: relative;">
                <img src="${blog.slika || 'gym.jpg'}" alt="Blog Slika">
                <span class="tag-label" style="position: absolute; top: 10px; right: 10px;">
                    ${blog.tagovi}
                </span>
            </div>
            <div class="card-content">
                <small style="color: var(--accent)">${new Date(blog.createdAt).toLocaleDateString()}</small>
                <h3>${blog.naslov}</h3>
                <p>${blog.opis || blog.kratakopis}</p>
                <button class="btn-edit" style="margin-top:10px">Pročitaj više</button>
            </div>
        </li>
    `).join("");

    upravljajDugmetomZaBlogove(podaci.length);
}

function upravljajDugmetomZaBlogove(ukupno) {
    let btn = document.getElementById('loadMoreBtn');
    if (!btn) {
        btn = document.createElement('button');
        btn.id = 'loadMoreBtn';
        btn.innerText = 'UČITAJ JOŠ BLOGOVA';
        btn.style = "display: block; margin: 20px auto; padding: 10px 25px; background: transparent; border: 1px solid var(--accent); color: var(--accent); cursor: pointer; border-radius: 5px; font-weight: bold;";
        btn.onclick = () => {
            trenutniBrojBlogova += 3; 
            prikaziBlogove(sviBlogovi);
        };
        document.getElementById('sekcija-blogovi').appendChild(btn);
    }
    btn.style.display = trenutniBrojBlogova >= ukupno ? 'none' : 'block';
}


function filtrirajBlogove(kategorija) {
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if(btn.innerText === kategorija) btn.classList.add('active');
    });

    if (kategorija === 'Sve') {
        prikaziBlogove(sviBlogovi);
    } else {
        const filtrirani = sviBlogovi.filter(b => b.tagovi === kategorija);
        prikaziBlogove(filtrirani);
    }
}


async function sacuvajIzmeneProfila() {
    if (!ulogovan || !ulogovan._id) {
        return alert("Greška: Korisnik nije prepoznat. Prijavi se ponovo.");
    }

    let izabraniTrenerId = document.getElementById('trenerSelect').value;

    if (!izabraniTrenerId && ulogovan.trenerId) {
        izabraniTrenerId = ulogovan.trenerId._id || ulogovan.trenerId;
    }

    const data = {
        zeljenaTezina: document.getElementById('inputZeljenaTezina').value, 
        profilnaSlika: document.getElementById('profilnaSlikaInput').value,
        trenerId: izabraniTrenerId 
    };

    try {
        const res = await fetch(`${apiUrl}/korisnici/${ulogovan._id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const rezultatPodaci = await res.json();

        if (res.ok) {

            const podaciZaStorage = {
                ...ulogovan,       
                ...rezultatPodaci, 
                zeljenaTezina: data.zeljenaTezina 
            };

            localStorage.setItem('user', JSON.stringify(podaciZaStorage));
            
            alert("Sve izmene su uspešno sačuvane!");
            location.reload(); 
        } else {
            alert("Greška pri čuvanju: " + (rezultatPodaci.error || "Nepoznata greška"));
        }
    } catch (err) {
        console.error("Mrežna greška:", err);
        alert("Neuspela veza sa serverom.");
    }
}
async function obrisiMojNalog() {
    if (!confirm("Da li ste sigurni da želite da obrišete nalog? Svi vaši termini i napredak će biti trajno obrisani!")) return;

    try {
        const res = await fetch(`http://localhost:8800/api/korisnici/${ulogovan._id}`, {
            method: "DELETE"
        });

        if (res.ok) {
            alert("Nalog uspešno obrisan.");
            localStorage.removeItem('user'); 
            window.location.href = "login.html";
        } else {
            alert("Greška pri brisanju naloga.");
        }
    } catch (err) {
        console.error(err);
    }
}

function prikaziBlogove(podaci) {
    const lista = document.getElementById('blogLista');
    if (!lista) return;

    const vidljivi = podaci.slice(0, trenutniBrojBlogova);

    lista.innerHTML = vidljivi.map(blog => `
        <li class="card">
            <div style="position: relative;">
                <img src="${blog.slika || 'gym.jpg'}" alt="Blog Slika" style="width:100%; height:200px; object-fit:cover;">
                <span class="tag-label" style="position: absolute; top: 10px; right: 10px;">
                    ${blog.tagovi || 'Blog'}
                </span>
            </div>
            <div class="card-content" style="padding:15px;">
                <small style="color: var(--accent)">${new Date(blog.createdAt).toLocaleDateString()}</small>
                <h3 style="margin:10px 0;">${blog.naslov}</h3>
                <p style="font-size:0.9rem; opacity:0.8;">${blog.opis || blog.kratakopis || ''}</p>
            </div>
        </li>
    `).join("");

    upravljajDugmetomZaBlogove(podaci.length);
}

function upravljajDugmetomZaBlogove(ukupno) {
    let btn = document.getElementById('loadMoreBtn');
    
    if (!btn) {
        btn = document.createElement('button');
        btn.id = 'loadMoreBtn';
        btn.innerText = 'UČITAJ JOŠ BLOGOVA';
        btn.className = "filter-btn"; 
        btn.style = "display: block; margin: 20px auto; padding: 12px 30px; background: transparent; border: 2px solid var(--accent); color: var(--accent); cursor: pointer; border-radius: 5px; font-weight: bold;";
        
        btn.onclick = (e) => {
            e.preventDefault();
            trenutniBrojBlogova += 3; 
            prikaziBlogove(sviBlogovi);
        };
        
        const sekcija = document.getElementById('sekcija-blogovi');
        if (sekcija) sekcija.appendChild(btn);
    }
    
    btn.style.display = trenutniBrojBlogova >= ukupno ? 'none' : 'block';
}
function inicijalizujForme() {
    if (ulogovan) {
        const inputVisina = document.getElementById('inputVisina');
        const inputTezina = document.getElementById('inputTezina');
        const inputCilj = document.getElementById('inputZeljenaTezina');
        const inputSlika = document.getElementById('profilnaSlikaInput');

        if (inputVisina) inputVisina.value = ulogovan.visina || "";
        if (inputTezina) inputTezina.value = ulogovan.tezina || "";
        if (inputCilj) inputCilj.value = ulogovan.zeljenaTezina || "";
        if (inputSlika) inputSlika.value = ulogovan.profilnaSlika || "";
    }
}

async function popuniListuTrenera() {
    try {
        const res = await fetch(`${apiUrl}/treneri`);
        const treneri = await res.json();
        const select = document.getElementById("trenerSelect");
        if (select) {
            select.innerHTML = '<option value="">-- Izaberi trenera --</option>' + 
                treneri.map(t => `<option value="${t._id}">${t.ime} ${t.prezime}</option>`).join("");
            
            if(ulogovan.trenerId) {
                select.value = ulogovan.trenerId._id || ulogovan.trenerId;
            }
        }
    } catch (err) { console.error(err); }
}
async function ucitajPoslednjuTezinu() {
    try {
        const res = await fetch(`${apiUrl}/napredak/poslednjaTezina/${ulogovan._id}`);
        const data = await res.json();

        return data?.tezina ?? null;

    } catch (err) {
        console.error("Greška pri učitavanju težine:", err);
        return null;
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    window.prikaziSekciju('sekcija-dashboard');

    osveziUI();

    await popuniListuTrenera();
    await ucitajSve();


    osveziUI();
});


async function osveziUI() {
    if (!ulogovan) return;

    try {
            const t = await ucitajPoslednjuTezinu();

        const imeEl = document.getElementById('imeKorisnika');
        const emailEl = document.getElementById('infoEmail');
        const visinaEl = document.getElementById('infoVisina');
        const tezinaEl = document.getElementById('infoTezina');
        const ciljEl = document.getElementById('infoZeljenaTezina');

        if (imeEl) imeEl.textContent = ulogovan.ime || 'Korisniče';
        if (emailEl) emailEl.textContent = ulogovan.email || '/';
        if (visinaEl) visinaEl.textContent = ulogovan.visina || '/';


        if (tezinaEl) tezinaEl.textContent = t || ulogovan.tezina || '/';  
        
        if (ciljEl) ciljEl.textContent = ulogovan.zeljenaTezina || '/';

        const badge = document.getElementById('badgePaket');
        if (badge) {
            let p = ulogovan.tipClanarine || ulogovan.paket;
            let tekstPaketa = "standard";

            if (p) {
                if (typeof p === 'object' && p.naziv) {
                    tekstPaketa = p.naziv; 
                } else if (typeof p === 'string' && p !== "/") {
                    tekstPaketa = p; 
                }
        }

    badge.textContent = tekstPaketa.toUpperCase();
    
    if (tekstPaketa.toLowerCase() === 'premium') {
        badge.style.setProperty('background-color', '#f1c40f', 'important');
        badge.style.setProperty('color', '#000', 'important');
    } else {
        badge.style.setProperty('background-color', '#444', 'important');
        badge.style.setProperty('color', '#fff', 'important');
    }
}

        const imgElement = document.getElementById('prikazProfilneSlike');
        const inicijaliElement = document.getElementById('inicijaliKorisnika');
        
        if (imgElement && inicijaliElement) {
            if (ulogovan.profilnaSlika && ulogovan.profilnaSlika.trim() !== "") {
                imgElement.src = ulogovan.profilnaSlika;
                imgElement.style.display = "block";
                inicijaliElement.style.display = "none";
            } else {
                imgElement.style.display = "none";
                inicijaliElement.style.display = "block";
                inicijaliElement.textContent = ulogovan.ime ? ulogovan.ime.charAt(0).toUpperCase() : "P";
            }
        }

        const trenerEl = document.getElementById('imeAktivnogTrenera');
        if (trenerEl && ulogovan.trenerId) {
            const imeTrenera = ulogovan.trenerId.ime 
                ? `${ulogovan.trenerId.ime} ${ulogovan.trenerId.prezime}` 
                : "Tvoj mentor";
            trenerEl.textContent = imeTrenera;
        }
    } catch (e) {
        console.warn("Neki elementi UI-ja nisu pronađeni...", e);
    }
}

async function popuniAnalitiku() {
    try {
        const res = await fetch(`${apiUrl}/napredak/statistika/${ulogovan._id}`);
        const data = await res.json();

        if (data) {
            const prosekEl = document.getElementById('stat-prosek');
            const razlikaEl = document.getElementById('stat-razlika');
            const brojEl = document.getElementById('stat-broj');

            if (prosekEl) prosekEl.textContent = `${data.prosecnaTezina || 0} kg`;
            if (brojEl) brojEl.textContent = data.brojMerenja || 0;

            if (razlikaEl) {
                const razlika = data.razlika || 0;
                if (razlika > 0) {
                    razlikaEl.textContent = `-${razlika.toFixed(1)} kg`;
                    razlikaEl.style.color = "#2ecc71"; 
                } else if (razlika < 0) {
                    razlikaEl.textContent = `+${Math.abs(razlika).toFixed(1)} kg`;
                    razlikaEl.style.color = "#ff4b2b"; 
                } else {
                    razlikaEl.textContent = "0 kg";
                    razlikaEl.style.color = "white";
                }
            }
        }
    } catch (err) {
        console.error("Greška pri popunjavanju analitike na frontendu:", err);
    }
}

async function promeniPaket() {
    const selectElement = document.getElementById('mojPaketSelect');
    if (!selectElement) return console.error("Element mojPaketSelect nije pronađen!");

    const izabraniPaket = selectElement.value;

    const postojeciTrenerId = ulogovan.trenerId?._id || ulogovan.trenerId;

    const data = { 
        tipClanarine: izabraniPaket,
        trenerId: postojeciTrenerId || null, 
        visina: ulogovan.visina || null,
        tezina: ulogovan.tezina || null,
        profilnaSlika: ulogovan.profilnaSlika || ""
    };

    console.log("Menjam paket, ali čuvam trenera:", data);

    try {
        const res = await fetch(`${apiUrl}/korisnici/${ulogovan._id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (res.ok) {
            const azuriranUser = await res.json();

            const podaciZaStorage = {
                ...ulogovan,       
                ...azuriranUser,  
                tipClanarine: izabraniPaket 
            };

            localStorage.setItem('user', JSON.stringify(podaciZaStorage));
            // ----------------------------

            alert(`Paket ${izabraniPaket.toUpperCase()} je uspešno aktiviran!`);
            location.reload();
        }
    } catch (err) {
        console.error("Greška:", err);
        alert("Neuspešna veza sa serverom.");
    }
}

function inicijalizujForme() {
    if (ulogovan) { 
        const inputCilj = document.getElementById('inputZeljenaTezina');

        if (inputCilj) inputCilj.value = ulogovan.zeljenaTezina || "";
        
        document.getElementById('profilnaSlikaInput').value = ulogovan.profilnaSlika || "";
    }
}
inicijalizujForme();

function proveriStatusTrenera(korisnik) {
    if (!korisnik.trenerId) {
        const infoSekcija = document.getElementById('imeAktivnogTrenera');
        if (infoSekcija) {
            infoSekcija.innerHTML = `
                <span style="color: #ff4b2b; font-weight: bold; animation: blinker 1.5s linear infinite;">
                    ⚠️ TRENER NIJE ODABRAN
                </span>`;
        }

        const dashboardSekcija = document.getElementById('sekcija-dashboard'); 
        if (dashboardSekcija) {
            const obavestenje = document.createElement('div');
            obavestenje.className = "card error-card";
            obavestenje.style = "border: 2px solid #ff4b2b; background: rgba(255, 75, 43, 0.1); margin-bottom: 25px; padding: 20px;";
            obavestenje.innerHTML = `
                <h2 style="color: #ff4b2b; margin-top: 0;">Vaš trener više nije dostupan 🛑</h2>
                <p style="color: white;">Izgleda da je vaš prethodni trener obrisao profil ili je došlo do promene. Kako biste nastavili sa praćenjem termina i napretka, molimo vas da odaberete novog mentora.</p>
                <button onclick="prikaziSekciju('sekcija-napredak')" class="btn-primary" style="background: #ff4b2b; border: none;">
                    ODABERI NOVOG TRENERA
                </button>
            `;
            dashboardSekcija.prepend(obavestenje);
        }
    }
}

