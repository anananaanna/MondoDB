// --- KONSTANTE I API RUTE ---
const korisnikApiUrl = "http://localhost:8800/api/korisnici";
const terminApiUrl = "http://localhost:8800/api/termini";
const uslugaApiUrl = "http://localhost:8800/api/usluge";
const napredakApiUrl = "http://localhost:8800/api/napredak";
const blogApiUrl = "http://localhost:8800/api/blogs";
const trenerApiUrl = "http://localhost:8800/api/treneri";

const ulogovanKorisnik = JSON.parse(localStorage.getItem('user'));
let mojTrenerProfilId = null; 

let prikazanoBlogova = 3; // Početni broj blogova
let sviBlogovi = [];

let prikazanoTermina = 3; // Broj termina koji se inicijalno vidi
let sviMojiTermini = [];  // Ovde ćemo čuvati sve termine nakon fetch-a

// --- INICIJALIZACIJA ---
document.addEventListener('DOMContentLoaded', async () => {
    if (!ulogovanKorisnik || ulogovanKorisnik.uloga !== 'trener') {
        window.location.href = 'login.html';
        return;
    }
    document.getElementById('prijavljenKorisnik').innerText = `👤 Trener: ${ulogovanKorisnik.ime}`;
    
    await osveziSve();
    postaviPretragu();
});

async function osveziSve() {
    try {
        console.log("🔄 Inicijalizacija podataka...");
        const resT = await fetch(trenerApiUrl);
        const treneri = await resT.json();
        
        const anaProfil = treneri.find(t => 
            t.email === ulogovanKorisnik.email || 
            String(t.korisnikId?._id || t.korisnikId) === String(ulogovanKorisnik._id)
        );

        if (anaProfil) {
            mojTrenerProfilId = anaProfil._id; 
            console.log("✅ Povezan Trener ID:", mojTrenerProfilId);
            await popuniProfilFormu();
        } else {
            console.error("❌ Profil trenera nije pronađen!");
        }

        await Promise.all([
            popuniSelecte(),
            getMojiKlijenti(),
            getTermini(),
            getNapredak(),
            getBlogs()
        ]);
        
        console.log("🚀 Podaci osveženi.");
    } catch (err) {
        console.error("🔥 Greška:", err);
    }
}

// --- 1. POPUNJAVANJE SELECT POLJA ---
async function popuniSelecte() {
    try {
        const [resK, resU] = await Promise.all([fetch(korisnikApiUrl), fetch(uslugaApiUrl)]);
        const klijenti = await resK.json();
        const usluge = await resU.json();

        const mojiKlijenti = klijenti.filter(k => {
            const tId = k.trenerId?._id || k.trenerId;
            return String(tId) === String(mojTrenerProfilId);
        });

        const opcije = '<option value="">-- Izaberi klijenta --</option>' + 
            mojiKlijenti.map(k => `<option value="${k._id}">${k.ime} ${k.prezime}</option>`).join("");

        document.getElementById("korisnikSelect").innerHTML = opcije;
        document.getElementById("korisnikNapredak").innerHTML = opcije;
        document.getElementById("uslugaSelect").innerHTML = '<option value="">-- Izaberi uslugu --</option>' + 
            usluge.map(u => `<option value="${u._id}">${u.naziv}</option>`).join("");
    } catch (err) { console.error(err); }
}

// --- 2. KLIJENTI ---
async function getMojiKlijenti() {
    try {
        const resK = await fetch(korisnikApiUrl);
        const klijenti = await resK.json();
        
        const resN = await fetch(napredakApiUrl);
        const savNapredak = await resN.json();

        const moji = klijenti.filter(k => k.uloga === "korisnik" && String(k.trenerId?._id || k.trenerId) === String(mojTrenerProfilId));
        
        const listaElement = document.getElementById("korisnikLista");
        
        // DODAJ OVO: Osiguravamo da kontejner dozvoljava velike kartice
        listaElement.style.display = "flex";
        listaElement.style.flexWrap = "wrap";
        listaElement.style.gap = "30px";
        listaElement.style.justifyContent = "center";

        listaElement.innerHTML = moji.map(k => {
            const merenjaKlijenta = savNapredak
                .filter(n => String(n.korisnikId?._id || n.korisnikId) === String(k._id))
                .sort((a, b) => new Date(a.datum) - new Date(b.datum));

            // Logika za Badge
            let badgeHtml = "";
            if (merenjaKlijenta.length >= 2) {
                const razlika = (merenjaKlijenta[0].tezina - merenjaKlijenta[merenjaKlijenta.length - 1].tezina).toFixed(1);
                if (razlika > 0) badgeHtml = `<span style="background: #27ae60; color: white; padding: 6px 12px; border-radius: 20px; font-size: 0.8rem; font-weight: bold; box-shadow: 0 4px 10px rgba(39, 174, 96, 0.3);">🔥 -${razlika} kg</span>`;
                else if (razlika < 0) badgeHtml = `<span style="background: #e67e22; color: white; padding: 6px 12px; border-radius: 20px; font-size: 0.8rem; font-weight: bold; box-shadow: 0 4px 10px rgba(230, 126, 34, 0.3);">💪 +${Math.abs(razlika)} kg</span>`;
            }

            // Logika za Progres Bar (Cilj)
            let progresHtml = "";
            const cilj = k.zeljenaTezina;
            if (cilj && merenjaKlijenta.length > 0) {
                const trenutna = merenjaKlijenta[merenjaKlijenta.length - 1].tezina;
                const pocetna = merenjaKlijenta[0].tezina;
                let procenat = Math.round(((pocetna - trenutna) / (pocetna - cilj)) * 100);
                procenat = Math.max(0, Math.min(100, procenat));

                progresHtml = `
                    <div style="margin-top: 25px; background: rgba(255,255,255,0.05); padding: 15px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.1);">
                        <div style="display: flex; justify-content: space-between; font-size: 0.85rem; margin-bottom: 8px; color: #fff;">
                            <span>🎯 Cilj: <strong>${cilj} kg</strong></span>
                            <span style="color: var(--accent); font-weight: bold;">${procenat}%</span>
                        </div>
                        <div style="width: 100%; height: 10px; background: rgba(255,255,255,0.1); border-radius: 20px; overflow: hidden;">
                            <div style="width: ${procenat}%; height: 100%; background: linear-gradient(90deg, var(--accent), #00d2ff); box-shadow: 0 0 15px var(--accent); transition: width 1.5s ease-in-out;"></div>
                        </div>
                    </div>
                `;
            }

            // VRAĆAMO VELIKU KARTICU (min-width: 380px umesto 320px)
            return `
            <div class="card" style="min-width: 380px; padding: 25px; position: relative; background: rgba(20, 20, 20, 0.8); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1); border-radius: 20px;">
                <div style="position: absolute; top: 20px; right: 20px;">${badgeHtml}</div>
                
                <div style="display: flex; align-items: center; gap: 20px; margin-bottom: 25px;">
                    <img src="${k.profilnaSlika || 'https://placehold.co/400x400?text=' + k.ime}" 
                        style="width: 75px; height: 75px; border-radius: 50%; border: 3px solid var(--accent); object-fit: cover; box-shadow: 0 0 15px rgba(0, 242, 254, 0.2);">
                    <div>
                        <h3 style="margin: 0; font-size: 1.4rem; color: #fff;">${k.ime} ${k.prezime}</h3>
                        <p style="margin: 0; font-size: 0.9rem; opacity: 0.5;">${k.email}</p>
                    </div>
                </div>
                
                <div style="background: rgba(0,0,0,0.3); border-radius: 15px; padding: 15px; border: 1px solid rgba(255,255,255,0.05);">
                    <div style="height: 200px; position: relative;">
                        <canvas id="grafikon-${k._id}"></canvas>
                    </div>
                </div>

                ${progresHtml}
            </div>`;
        }).join("");

        // Crtanje grafikona ostaje isto
        moji.forEach(k => {
            const merenja = savNapredak.filter(n => String(n.korisnikId?._id || n.korisnikId) === String(k._id));
            if (merenja.length > 0) setTimeout(() => inicijalizujGrafikon(k._id, merenja), 100);
        });

    } catch (err) { console.error(err); }
}
// --- 3. TERMINI ---
const terminForm = document.getElementById("terminForm");
if(terminForm) {
    terminForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const podaci = {
            korisnikId: document.getElementById("korisnikSelect").value,
            trenerId: mojTrenerProfilId,
            uslugaId: document.getElementById("uslugaSelect").value,
            datum: document.getElementById("datumTermina").value,
            vreme: document.getElementById("vremeTermina").value,
            napomena: document.getElementById("napomenaTermina").value
        };

        try {
            const res = await fetch(terminApiUrl, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(podaci)
            });

            // Čitamo odgovor servera bez obzira da li je 200 ili 400
            const rezultat = await res.json();

            if (res.ok) { 
                alert("✅ Zakazano!"); 
                terminForm.reset(); 
                getTermini(); 
            } else {
                // Ako server vrati grešku (npr. zbog razmaka manjeg od 1h)
                // Prikazujemo poruku koju smo poslali sa backenda
                alert("⚠️ " + (rezultat.error || rezultat.message || "Termin je zauzet ili neispravan"));
            }
        } catch (err) {
            console.error("Greška pri slanju:", err);
            alert("❌ Došlo je do greške u komunikaciji sa serverom.");
        }
    });
}
async function getTermini() {
    try {
        const res = await fetch(terminApiUrl);
        const termini = await res.json();
        
        // 1. Filtriramo i sortiramo (ostaje tvoja logika)
        sviTerminiPodaci = termini.filter(t => 
            String(t.trenerId?._id || t.trenerId) === String(mojTrenerProfilId) && t.korisnikId
        ).sort((a, b) => {
            const dateA = new Date(a.datum + 'T' + a.vreme);
            const dateB = new Date(b.datum + 'T' + b.vreme);
            return dateA - dateB;
        });

        // Pozivamo funkciju za crtanje
        renderujTermine();
    } catch (err) {
        console.error("Greška pri učitavanju termina:", err);
    }
}

function renderujTermine() {
    const listaElement = document.getElementById("terminLista");
    if (!listaElement) return;

    // Uzimamo samo onoliko termina koliko je dozvoljeno (slice)
    const trenutniPrikaz = sviTerminiPodaci.slice(0, prikazanoTermina);

    listaElement.style.display = "grid";
    listaElement.style.gridTemplateColumns = "repeat(auto-fill, minmax(300px, 1fr))";
    listaElement.style.gap = "20px";
    listaElement.style.padding = "20px 0";

    if (sviTerminiPodaci.length === 0) {
        listaElement.innerHTML = "<p style='color:white;'>Nema zakazanih termina.</p>";
        return;
    }

    const danas = new Date().toISOString().split('T')[0];

    listaElement.innerHTML = trenutniPrikaz.map(t => {
        const isDanas = t.datum.startsWith(danas);
        const status = t.status || 'zakazano';
        const jeOtkazan = status === 'otkazano';
        
        return `
        <div class="card" style="
            border: 1px solid ${isDanas ? 'var(--accent)' : 'rgba(255,255,255,0.1)'};
            position: relative;
            background: ${isDanas ? 'linear-gradient(145deg, #1a1a1a, #000)' : 'rgba(20,20,20,0.6)'};
            box-shadow: ${isDanas ? '0 0 15px rgba(0, 210, 255, 0.2)' : 'none'};
            opacity: ${jeOtkazan ? '0.6' : '1'};
        ">
            ${isDanas ? '<span style="position:absolute; top:10px; right:10px; background:var(--accent); color:#000; font-size:0.7rem; padding:3px 8px; border-radius:5px; font-weight:bold;">DANAS</span>' : ''}
            
            <div class="card-content" style="padding: 20px;">
                <h3 style="margin: 0 0 10px 0; color: #fff; font-size: 1.2rem;">
                    📅 ${new Date(t.datum).toLocaleDateString('sr-RS')} 
                    <span style="color: var(--accent);">at ${t.vreme}h</span>
                </h3>
                
                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 15px;">
                    <img src="${t.korisnikId?.profilnaSlika || 'https://placehold.co/40x40'}" 
                         style="width: 35px; height: 35px; border-radius: 50%; object-fit: cover;">
                    <div>
                        <p style="margin: 0; font-weight: bold; color: #eee;">${t.korisnikId?.ime} ${t.korisnikId?.prezime}</p>
                        <p style="margin: 0; font-size: 0.8rem; opacity: 0.5;">${t.uslugaId?.naziv || 'Trening'}</p>
                    </div>
                </div>

                <p style="font-size: 0.75rem; font-weight: bold; color: ${jeOtkazan ? '#e74c3c' : '#27ae60'}; margin-bottom: 10px;">
                    STATUS: ${status.toUpperCase()}
                </p>

                ${t.napomena ? `<p style="font-size: 0.85rem; color: #888; background: rgba(0,0,0,0.2); padding: 8px; border-radius: 5px;">📝 ${t.napomena}</p>` : ''}

                ${!jeOtkazan ? `
                    <button onclick="otkaziTermin('${t._id}', '${t.korisnikId?._id}')" class="btn-delete" style="
                        width: 100%; padding: 10px; margin-top: 10px; background: rgba(231, 76, 60, 0.1); 
                        border: 1px solid #e74c3c; color: #e74c3c; border-radius: 8px; cursor: pointer; transition: 0.3s;
                    ">Otkaži termin</button>
                ` : '<p style="text-align:center; color:#888; font-style:italic; font-size:0.8rem; margin-top:10px;">Ovaj termin je storniran</p>'}
            </div>
        </div>`;
    }).join("");

    // Dodavanje dugmeta "Učitaj još" ispod liste
    upravljajDugmetomZaTermine();
}

function upravljajDugmetomZaTermine() {
    const listaElement = document.getElementById("terminLista");
    let btn = document.getElementById("loadMoreTerminiBtn");

    if (prikazanoTermina < sviTerminiPodaci.length) {
        if (!btn) {
            btn = document.createElement("button");
            btn.id = "loadMoreTerminiBtn";
            btn.className = "btn-save"; // Koristi tvoju postojeću klasu za stil
            btn.style.cssText = "display: block; margin: 30px auto; padding: 12px 30px; border-radius: 50px; cursor: pointer;";
            btn.onclick = window.ucitajJosTermina;
            listaElement.after(btn); // Stavlja dugme odmah ISPOD liste
        }
        btn.innerText = `Prikaži još termina (${sviTerminiPodaci.length - prikazanoTermina} preostalo)`;
        btn.style.display = "block";
    } else if (btn) {
        btn.style.display = "none";
    }
}

// Funkcija koju dugme poziva
window.ucitajJosTermina = () => {
    prikazanoTermina += 3; // Povećava broj za još 3
    renderujTermine(); // Ponovo iscrtava listu sa novim brojem
};
// --- 4. NAPREDAK ---
const napredakForm = document.getElementById("napredakForm");
if(napredakForm) {
    napredakForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const podaci = {
            korisnikId: document.getElementById("korisnikNapredak").value,
            tezina: Number(document.getElementById("tezinaNapredak").value),
            obim: Number(document.getElementById("obimNapredak").value) || 0,
            datum: document.getElementById("datumNapredak").value,
            napomena: document.getElementById("napomenaNapredak")?.value || "Merenje"
        };
        const res = await fetch(napredakApiUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(podaci)
        });
        if (res.ok) { alert("Sačuvano!"); napredakForm.reset(); getNapredak(); }
    });
}

async function getNapredak() {
    try {
        const res = await fetch(napredakApiUrl);
        const data = await res.json();
        const lista = document.getElementById("napredakLista");

        // Filtriranje da trener vidi samo svoje klijente
        let moji = data.filter(n => {
            const tIdDirect = n.trenerId?._id || n.trenerId;
            const tIdDeep = n.korisnikId?.trenerId?._id || n.korisnikId?.trenerId;
            return String(tIdDirect) === String(mojTrenerProfilId) || String(tIdDeep) === String(mojTrenerProfilId);
        });

        moji.sort((a, b) => new Date(b.datum) - new Date(a.datum));

        if (moji.length === 0) {
            lista.innerHTML = "<p style='color:white; padding:20px;'>Trenutno nema unetih podataka o napretku za vaše klijente.</p>";
            return;
        }

        const meseci = ["JAN", "FEB", "MAR", "APR", "MAJ", "JUN", "JUL", "AVG", "SEP", "OKT", "NOV", "DEC"];

        // 1. STILOVI I STRUKTURA SLIDERA
        lista.innerHTML = ` 
        <style>
            #napredakLista {
                display: block !important;
                width: 100% !important;
                overflow: hidden;
                padding: 0 !important;
            }
            .slider-kontejner {
                display: flex !important;
                gap: 20px;
                overflow-x: auto !important;
                overflow-y: hidden !important;
                padding: 10px 10px 30px 10px !important;
                scroll-behavior: smooth;
                -webkit-overflow-scrolling: touch;
                list-style: none;
            }
            /* Lepši scrollbar za slider */
            .slider-kontejner::-webkit-scrollbar {
                height: 8px;
            }
            .slider-kontejner::-webkit-scrollbar-track {
                background: rgba(255, 255, 255, 0.05);
                border-radius: 10px;
            }
            .slider-kontejner::-webkit-scrollbar-thumb {
                background: var(--accent, #00d2ff);
                border-radius: 10px;
            }
        </style>
        
        <div class="slider-kontejner">
            ${moji.map((n) => {
                const d = new Date(n.datum);
                const formatiranDatum = `${d.getDate()}. ${meseci[d.getMonth()]} ${d.getFullYear()}.`;
                
                return `
                <div class="card napredak-card" data-klijent="${n.korisnikId?.ime?.toLowerCase()} ${n.korisnikId?.prezime?.toLowerCase()}" style="
    min-width: 350px !important;
                    min-width: 350px !important; 
                    flex-shrink: 0 !important;
                    padding: 25px; 
                    background: linear-gradient(145deg, #111 0%, #000 100%);
                    border-radius: 15px;
                    border: 1px solid rgba(0, 210, 255, 0.3);
                    box-shadow: 0 0 15px rgba(0, 210, 255, 0.1);
                    position: relative;
                ">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px;">
                        <div style="display: flex; flex-direction: column; gap: 4px;">
                            <span style="font-size: 0.7rem; color: var(--accent); font-weight: 900; letter-spacing: 2px;">
                                KLIJENT: ${n.korisnikId?.ime?.toUpperCase() || 'NEPOZNATO'}
                            </span>
                            <h3 style="margin: 0; font-size: 1.2rem; color: #fff; font-weight: bold;">${formatiranDatum}</h3>
                        </div>
                        <button onclick="obrisiNapredak('${n._id}')" 
                                style="background:none; border:none; color:#e74c3c; cursor:pointer; font-size:1.5rem; line-height:1;" 
                                title="Obriši zapis">×
                        </button>
                    </div>

                    <div style="display: flex; background: rgba(255,255,255,0.03); border-radius: 12px; padding: 15px; border: 1px solid rgba(255,255,255,0.05); margin-bottom:15px;">
                        <div style="flex: 1; text-align: center; border-right: 1px solid rgba(255,255,255,0.05);">
                            <small style="color: #666; text-transform: uppercase; font-size: 0.6rem; display: block; margin-bottom: 5px;">Težina</small>
                            <div style="display: flex; align-items: baseline; justify-content: center; gap: 3px;">
                                <span style="font-size: 1.8rem; font-weight: 900; color: #fff;">${n.tezina}</span>
                                <span style="color: var(--accent); font-size: 0.7rem; font-weight: 900;">KG</span>
                            </div>
                        </div>
                        <div style="flex: 1; text-align: center;">
                            <small style="color: #666; text-transform: uppercase; font-size: 0.6rem; display: block; margin-bottom: 5px;">Obim</small>
                            <div style="display: flex; align-items: baseline; justify-content: center; gap: 3px;">
                                <span style="font-size: 1.8rem; font-weight: 900; color: #fff;">${n.obim || '/'}</span>
                                <span style="color: var(--accent); font-size: 0.7rem; font-weight: 900;">CM</span>
                            </div>
                        </div>
                    </div>

                    <div style="background: rgba(0,0,0,0.3); padding: 10px; border-radius: 8px; font-size: 0.85rem; color: #bbb; border-left: 3px solid var(--accent); min-height: 50px;">
                        <small style="display:block; color:#555; margin-bottom:3px; font-weight:bold;">NAPOMENA:</small>
                        ${n.napomena || "Nema dodatnih napomena."}
                    </div>
                </div>
                `;
            }).join("")}
        </div>`;

    } catch (err) {
        console.error("Greška pri dobavljanju napretka:", err);
    }
}

// --- 5. BLOGOVI (VRAĆENO NA ORIGINAL) ---
const blogForm = document.getElementById("blogForm");
// Nađi tvoj postojeći listener i zameni ga ovim:
if(blogForm) {
    blogForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        
        const editId = blogForm.getAttribute("data-edit-id"); // Proveravamo da li editujemo
        
        const blogPodaci = {
            naslov: document.getElementById("naslov").value,
            slika: document.getElementById("blogSlika").value,
            tagovi: document.getElementById("blogTag").value,
            kratakopis: document.getElementById("kratakopis").value,
            tekst: document.getElementById("tekst").value,
            datum: new Date()
        };

        let res;
        if (editId) {
            // PUT metoda za ažuriranje
            res = await fetch(`${blogApiUrl}/${editId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(blogPodaci)
            });
        } else {
            // POST metoda za novi blog
            res = await fetch(blogApiUrl, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(blogPodaci)
            });
        }

        if (res.ok) {
            alert(editId ? "Blog izmenjen!" : "Blog objavljen!");
            blogForm.reset();
            blogForm.removeAttribute("data-edit-id"); // Resetuj ID
            const submitBtn = blogForm.querySelector("button[type='submit']");
            if(submitBtn) submitBtn.innerText = "Objavi Blog"; // Vrati tekst dugmeta
            getBlogs(); 
        }
    });
}

async function getBlogs() {
    try {
        const res = await fetch(blogApiUrl);
        sviBlogovi = await res.json();
        
        // Sortiramo da najnoviji budu prvi
        sviBlogovi.sort((a, b) => new Date(b.createdAt || b.datum) - new Date(a.datum));

        renderujBlogove();
    } catch (err) {
        console.error("Greška pri učitavanju blogova:", err);
    }
}

function renderujBlogove() {
    const lista = document.getElementById("blogLista");
    if (!lista) return;

    const trenutniPrikaz = sviBlogovi.slice(0, prikazanoBlogova);

    // Kontejner stilovi
    lista.style.display = "flex";
    lista.style.flexWrap = "wrap";
    lista.style.justifyContent = "center";
    lista.style.gap = "40px"; 

    let html = trenutniPrikaz.map(b => `
        <div class="blog-card" style="
            flex: 0 0 500px; /* Povećana širina na 500px */
            background: rgba(255, 255, 255, 0.03);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 25px;
            overflow: hidden;
            transition: transform 0.3s ease;
            display: flex;
            flex-direction: column;
            backdrop-filter: blur(15px);
            height: auto; /* Kartica raste sa tekstom */
        ">
            <div class="blog-image" style="
                width: 100%;
                height: 280px;
                background-image: url('${b.slika}');
                background-size: cover;
                background-position: center;
                position: relative;
            ">
                <span style="
                    position: absolute;
                    top: 20px;
                    left: 20px;
                    background: var(--accent, #00d2ff);
                    color: #000;
                    padding: 8px 18px;
                    border-radius: 50px;
                    font-size: 0.85rem;
                    font-weight: 800;
                    text-transform: uppercase;
                ">${b.tagovi || 'Fitness'}</span>
            </div>

            <div class="blog-body" style="padding: 35px; flex-grow: 1; display: flex; flex-direction: column;">
                <small style="color: #666; display: block; margin-bottom: 15px;">📅 ${new Date(b.createdAt || b.datum).toLocaleDateString('sr-RS')}</small>
                
                <h3 style="color: #fff; font-size: 2rem; margin-bottom: 20px; line-height: 1.2; font-weight: bold;">
                    ${b.naslov}
                </h3>

                <p style="color: var(--accent, #00d2ff); font-size: 1.1rem; font-weight: 600; margin-bottom: 15px; line-height: 1.5;">
                    ${b.kratakopis || ""}
                </p>

                <p style="color: #bbb; font-size: 1.05rem; line-height: 1.7; margin-bottom: 30px; white-space: pre-wrap; word-wrap: break-word;">
                    ${b.tekst || "Nema unetog sadržaja."}
                </p>

                <div class="blog-actions" style="margin-top: auto; display: flex; gap: 15px;">
                    <button onclick="pripremiUrediBlog('${b._id}')" style="
                        flex: 1;
                        padding: 14px;
                        border-radius: 12px;
                        border: 1px solid var(--accent, #00d2ff);
                        background: transparent;
                        color: var(--accent, #00d2ff);
                        cursor: pointer;
                        font-weight: bold;
                        transition: 0.3s;
                    ">Uredi</button>
                    
                    <button onclick="obrisiBlog('${b._id}')" style="
                        flex: 1;
                        padding: 14px;
                        border-radius: 12px;
                        border: none;
                        background: rgba(231, 76, 60, 0.15);
                        color: #e74c3c;
                        cursor: pointer;
                        font-weight: bold;
                        transition: 0.3s;
                    ">Obriši</button>
                </div>
            </div>
        </div>`).join("");

    if (prikazanoBlogova < sviBlogovi.length) {
        html += `
            <div id="loadMoreContainer" style="width: 100%; text-align: center; margin-top: 50px; margin-bottom: 50px;">
                <button onclick="window.ucitajJosBlogova()" class="btn-save" style="
                    padding: 16px 50px;
                    font-size: 1.1rem;
                    border-radius: 50px;
                    background: linear-gradient(90deg, #00d2ff, #3a7bd5);
                    color: #fff;
                    border: none;
                    cursor: pointer;
                    box-shadow: 0 10px 25px rgba(0, 210, 255, 0.3);
                ">
                    Prikaži još blogova
                </button>
            </div>`;
    }

    lista.innerHTML = html;
}

// Funkcija koja se poziva na klik dugmeta
window.ucitajJosBlogova = () => {
    prikazanoBlogova += 3; // Povećavamo za još 3
    renderujBlogove();     // Ponovo iscrtavamo listu
};

// --- 6. PROFIL (POPRAVLJENO DA MENJA EMAIL U OBE TABELE) ---
async function popuniProfilFormu() {
    if (!ulogovanKorisnik || !mojTrenerProfilId) return;
    document.getElementById("mojeIme").value = ulogovanKorisnik.ime || "";
    document.getElementById("mojePrezime").value = ulogovanKorisnik.prezime || "";
    document.getElementById("mojEmail").value = ulogovanKorisnik.email || "";

    try {
        const res = await fetch(`${trenerApiUrl}/${mojTrenerProfilId}`);
        const tPodaci = await res.json();
        document.getElementById("mojeIskustvo").value = tPodaci.iskustvo || "";
        document.getElementById("mojiSertifikati").value = tPodaci.sertifikati || "";
    } catch (err) { console.error(err); }
}

const profilForm = document.getElementById("profilForm");
if(profilForm) {
    profilForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const noviEmail = document.getElementById("mojEmail").value.trim();
        const ime = document.getElementById("mojeIme").value.trim();
        const prezime = document.getElementById("mojePrezime").value.trim();
        const iskustvo = document.getElementById("mojeIskustvo").value;
        const sertifikatiRaw = document.getElementById("mojiSertifikati").value;

        // Priprema podataka
        const podaciZaKorisnika = { ime, prezime, email: noviEmail };
        const pass = document.getElementById("mojaLozinka").value;
        if(pass) podaciZaKorisnika.password = pass;

        const podaciZaTrenera = {
            ime: ime,
            prezime: prezime,
            email: noviEmail,
            iskustvo: iskustvo,
            // Pretvaramo string u niz stringova kako šema zahteva
            sertifikati: sertifikatiRaw.split(',').map(s => s.trim()).filter(s => s !== "")
        };

        try {
            console.log("=== POKRETANJE UPDATE-A ===");

            // 1. AŽURIRANJE KORISNIKA
            const resK = await fetch(`${korisnikApiUrl}/${ulogovanKorisnik._id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(podaciZaKorisnika)
            });
            const rezultatK = await resK.json();
            console.log("Rezultat Korisnik:", rezultatK);

            // 2. AŽURIRANJE TRENERA
            const resT = await fetch(`${trenerApiUrl}/${mojTrenerProfilId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(podaciZaTrenera)
            });
            const rezultatT = await resT.json();
            console.log("Rezultat Trener:", rezultatT);

            if (resK.ok && resT.ok) {
                alert("Sve je uspešno sačuvano!");
                // OSVEŽAVAMO LOCALSTORAGE
                const noviUser = { ...ulogovanKorisnik, ...podaciZaKorisnika };
                localStorage.setItem('user', JSON.stringify(noviUser));
                window.location.reload();
            } else {
                console.error("Greška pri čuvanju:", { resK: resK.status, resT: resT.status });
                alert("Greška! Proveri konzolu (F12) za detalje.");
            }
        } catch (err) {
            console.error("Greška u izvršavanju:", err);
        }
    });
}

// --- POMOĆNE ---
window.obrisiTermin = async (id) => {
    if (!confirm("Da li ste sigurni da želite da otkažete ovaj termin?")) return;

    try {
        const res = await fetch(`${terminApiUrl}/${id}`, { 
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' }
        });

        if (res.ok) {
            // Umjesto alert-a, možemo samo osvježiti listu za bolji UX
            await getTermini();
            console.log("Termin uspješno obrisan");
        } else {
            alert("Greška pri brisanju termina sa servera.");
        }
    } catch (err) {
        console.error("Greška:", err);
        alert("Serverska greška pri pokušaju brisanja.");
    }
};
window.obrisiNapredak = async (id) => {
    if (!confirm("Da li ste sigurni da želite da obrišete ovaj podatak o napretku?")) return;

    try {
        console.log("Attempting to delete progress ID:", id); // Za proveru u konzoli
        
        const res = await fetch(`${napredakApiUrl}/${id}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' }
        });

        if (res.ok) {
            alert("Uspešno obrisano!");
            await getNapredak(); // Ovo je ključno da se lista osveži bez reloada cele stranice
        } else {
            const error = await res.json();
            alert("Server nije dozvolio brisanje: " + (error.message || "Nepoznata greška"));
        }
    } catch (err) {
        console.error("Greška pri brisanju napretka:", err);
        alert("Došlo je do greške u komunikaciji sa serverom.");
    }
};
window.prikaziSekciju = (id) => {
    const sveSekcije = document.querySelectorAll('.admin-section');
    
    sveSekcije.forEach(s => {
        // Koristimo kombinaciju koja "ubija" svaki layout
        s.style.display = 'none';
        s.style.maxHeight = '0';
        s.style.margin = '0';
        s.style.padding = '0';
        s.style.border = 'none';
    });

    const selektovana = document.getElementById(id);
    if (selektovana) {
        // Vraćamo aktivnu sekciju u život
        selektovana.style.display = 'block';
        selektovana.style.maxHeight = 'none';
        selektovana.style.margin = ''; // Vraća na CSS vrednosti
        selektovana.style.padding = ''; // Vraća na CSS vrednosti
        
        // Resetujemo skrol na tri nivoa - odmah!
        window.scrollTo(0, 0);
        document.body.scrollTop = 0;
        document.documentElement.scrollTop = 0;

        const contentArea = document.querySelector('.content-area');
        if (contentArea) {
            contentArea.scrollTop = 0;
        }
    }

    // Sidebar active klasa
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    const aktivniBtn = Array.from(document.querySelectorAll('.nav-btn'))
        .find(btn => btn.getAttribute('onclick')?.includes(id));
    if (aktivniBtn) aktivniBtn.classList.add('active');
};
function postaviPretragu() {
    // 1. Pretraga u sekciji KLIJENTI
    const inputKlijenti = document.getElementById('pretragaKlijenta');
    if (inputKlijenti) {
        inputKlijenti.addEventListener('input', (e) => {
            const val = e.target.value.toLowerCase().trim();
            document.querySelectorAll('#korisnikLista .card').forEach(card => {
                const tekst = card.innerText.toLowerCase();
                card.style.display = tekst.includes(val) ? "block" : "none";
            });
        });
    }

    // 2. Pretraga u sekciji TERMINI
    const inputTermini = document.getElementById('pretragaTermina');
    if (inputTermini) {
        inputTermini.addEventListener('input', (e) => {
            const val = e.target.value.toLowerCase().trim();
            document.querySelectorAll('#terminLista .card').forEach(card => {
                const tekst = card.innerText.toLowerCase();
                card.style.display = tekst.includes(val) ? "block" : "none";
            });
        });
    }

    // 3. Pretraga u sekciji NAPREDAK (Ovo je ono što te mučilo!)
    const inputNapredak = document.getElementById('pretragaNapretka');
    if (inputNapredak) {
        inputNapredak.addEventListener('input', (e) => {
            const val = e.target.value.toLowerCase().trim();
            document.querySelectorAll('#napredakLista .napredak-card').forEach(card => {
                // Koristimo data-klijent koji smo postavili u getNapredak()
                const imeKlijenta = card.getAttribute('data-klijent') || "";
                card.style.display = imeKlijenta.includes(val) ? "block" : "none";
            });
        });
    }

}
window.odjaviSe = () => { localStorage.clear(); window.location.href = 'login.html'; };

function inicijalizujGrafikon(canvasId, podaci) {
    const ctx = document.getElementById(`grafikon-${canvasId}`);
    if (!ctx) return;

    // Sortiramo merenja po datumu (od najstarijeg ka najnovijem za grafikon)
    const sortiraniPodaci = podaci.sort((a, b) => new Date(a.datum) - new Date(b.datum)).slice(-5); // Uzimamo zadnjih 5 merenja

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: sortiraniPodaci.map(p => new Date(p.datum).toLocaleDateString('sr-RS', {day:'2-digit', month:'2-digit'})),
            datasets: [{
                label: 'Težina (kg)',
                data: sortiraniPodaci.map(p => p.tezina),
                borderColor: '#3498db', // Boja tvoje teme
                backgroundColor: 'rgba(52, 152, 219, 0.2)',
                borderWidth: 2,
                tension: 0.3,
                fill: true,
                pointRadius: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false } // Sakrivamo legendu jer je mala kartica
            },
            scales: {
                y: { beginAtZero: false, display: true, ticks: { font: { size: 10 } } },
                x: { display: true, ticks: { font: { size: 10 } } }
            }
        }
    });
}
window.obrisiBlog = async (id) => {
    if (!confirm("Da li ste sigurni da želite da obrišete ovaj blog?")) return;

    try {
        const res = await fetch(`${blogApiUrl}/${id}`, {
            method: 'DELETE'
        });

        if (res.ok) {
            alert("Blog je uspešno obrisan!");
            // Ponovo povlačimo podatke sa servera da osvežimo listu
            await getBlogs(); 
        } else {
            alert("Greška pri brisanju bloga.");
        }
    } catch (err) {
        console.error("Greška:", err);
    }
};

window.pripremiUrediBlog = (id) => {
    // 1. Pronađi blog u našem nizu sviBlogovi
    const blog = sviBlogovi.find(b => b._id === id);
    if (!blog) return;

    // 2. Popuni formu podacima tog bloga
    document.getElementById("naslov").value = blog.naslov;
    document.getElementById("blogSlika").value = blog.slika;
    document.getElementById("blogTag").value = blog.tagovi;
    document.getElementById("kratakopis").value = blog.kratakopis;
    document.getElementById("tekst").value = blog.tekst;

    // 3. Promeni ponašanje submit dugmeta ili zapamti ID
    // Najlakši trik: dodajemo data-edit-id na formu
    const form = document.getElementById("blogForm");
    form.setAttribute("data-edit-id", id);
    
    // Skroluj do forme da trener vidi da se nešto desilo
    form.scrollIntoView({ behavior: 'smooth' });
    
    // Opciono: promeni tekst dugmeta na formi
    const submitBtn = form.querySelector("button[type='submit']");
    if(submitBtn) submitBtn.innerText = "Sačuvaj izmene";
};

async function obrisiMojProfil() {
    const potvrda = confirm("DA LI STE SIGURNI? Ova akcija će trajno obrisati vaš trenerski profil. Vaši klijenti će ostati bez dodeljenog trenera.");
    
    if (!potvrda) return;

    try {
        const res = await fetch(`${trenerApiUrl}/${mojTrenerProfilId}`, {
            method: "DELETE"
        });

        if (res.ok) {
            alert("Profil uspešno obrisan. Bićete odjavljeni.");
            // Opciono: Možeš ovde i korisnički nalog da mu obrišeš ako želiš potpunu destrukciju
            odjaviSe();
        }
    } catch (err) {
        console.error("Greška pri brisanju:", err);
    }
}

// --- FUNKCIJA ZA BRISANJE TERMINA ---
async function otkaziTermin(terminId) {
    // 1. Potvrda brisanja
    if (!confirm("Da li sigurno želite da trajno obrišete ovaj termin? Podatak će biti uklonjen i kod klijenta.")) return;

    try {
        // 2. Slanje DELETE zahteva na backend
        const res = await fetch(`${terminApiUrl}/${terminId}`, {
            method: "DELETE"
        });

        if (res.ok) {
            alert("✅ Termin je uspešno obrisan.");
            
            // 3. Osvežavamo lokalne podatke i ponovo iscrtavamo listu
            // Ovo će ukloniti termin sa ekrana trenera bez reload-a cele stranice
            sviTerminiPodaci = sviTerminiPodaci.filter(t => t._id !== terminId);
            renderujTermine();
            
            // Opciono: ako želiš da budeš siguran da je sve sinhronizovano sa bazom
            // await getTermini(); 
        } else {
            const errData = await res.json();
            alert("❌ Greška pri brisanju: " + (errData.error || "Nepoznata greška"));
        }
    } catch (err) {
        console.error("Greška:", err);
        alert("❌ Došlo je do greške u komunikaciji sa serverom.");
    }
}

// Obavezno dodaj na window objekat da bi HTML onclick mogao da je nađe
window.otkaziTermin = otkaziTermin;