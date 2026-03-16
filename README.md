# FitPro - MongoDB Projekat

## Opis
Node.js aplikacija sa Express i MongoDB za upravljanje fitnes centrom. Tema: Napredne baze podataka.

## Struktura projekta
- `controllers/` - Logika za API endpoint-e
- `models/` - Mongoose šeme za MongoDB kolekcije
- `routes/` - Express rute
- `frontend/` - Statični HTML/JS fajlovi
- `db.js` - Konekcija na MongoDB
- `index.js` - Glavni server fajl
- `master_seed.js` - Skripta za popunjavanje baze

## Modeli (MongoDB kolekcije)
- **Korisnik**: ime, prezime, email, lozinka (hešovana), uloga (korisnik/trener), trenerId
- **Napredak**: korisnikId, tezina, obim, datum, napomena
- **Termin**: korisnikId, trenerId, uslugaId, datum, vreme, status
- **Trener**: ime, email, lozinka, opis
- **Usluga**: naziv, opis, cena
- **Blog**: naslov, sadrzaj, autorId, kategorija, datum

## API Endpoint-i
- `GET /api/korisnici` - Lista korisnika
- `POST /api/korisnici` - Kreiraj korisnika
- `PUT /api/korisnici/:id` - Ažuriraj korisnika
- `DELETE /api/korisnici/:id` - Obriši korisnika
- `GET /api/napredak` - Lista napretka
- `POST /api/napredak` - Kreiraj napredak (sa validacijom)
- `GET /api/napredak/statistika/:korisnikId` - Statistika napretka
- `GET /api/napredak/poslednjaTezina/:korisnikId` - Poslednja težina
- `DELETE /api/napredak/:id` - Obriši napredak
- `GET /api/termini` - Lista termina
- `POST /api/termini` - Kreiraj termin
- `GET /api/treneri` - Lista trenera
- `GET /api/usluge` - Lista usluga
- `GET /api/blogs` - Lista blogova
- `POST /api/blogs` - Kreiraj blog

## Tehnologije
- Backend: Node.js, Express, MongoDB, Mongoose, Joi (validacija), bcryptjs (lozinke)
- Frontend: HTML, CSS, JavaScript (fetch API)
- Dev: Nodemon, Jest (testovi u razvoju)

## Korak 1: Priprema baze podataka

### MongoDB Atlas (online cluster)
- Registrujte se ili prijavite na MongoDB Atlas.
- Kreirajte novi Cluster (Free Tier je dovoljan za razvoj).
- Kreirajte Database User sa korisničkim imenom i lozinkom.
- U sekciji Network Access, dodajte svoju IP adresu ili 0.0.0.0/0 (samo za razvoj).
- Kopirajte MongoDB URL iz Atlas-a (Connect → Connect your application).

Primer URL-ja za .env fajl:
```
MONGO_URL=mongodb+srv://<username>:<password>@cluster0.mongodb.net/<dbname>?retryWrites=true&w=majority
```

## Korak 2: Konfiguracija backend-a
- Uđite u root folder projekta u terminalu:
  ```
  cd <root-folder-projekta>
  ```
- Instalirajte sve zavisnosti:
  ```
  npm install
  ```
- Kreirajte .env fajl u root folderu i popunite svoje podatke:
  ```
  PORT=8800
  MONGO_URL=mongodb+srv://<username>:<password>@cluster0.mongodb.net/<dbname>?retryWrites=true&w=majority
  ```
- Pokrenite seed script da popunite bazu početnim podacima:
  ```
  node master_seed.js
  ```
  Seed script će kreirati: Korisnike, Trenere, Usluge, Blogove, Napredke, Termine.
- Pokrenite server:
  ```
  npm start
  ```
  Server će biti dostupan na http://localhost:8800.

## Korak 3: Konfiguracija frontenda
Frontend je statičan (HTML/JS), nema poseban server. Otvorite fajlove u browser-u:
- Admin panel: `frontend/admin.html`
- Korisnik panel: `frontend/korisnik_panel.html`
- Trener panel: `frontend/trener_panel.html`
- Login: `frontend/login.html`
- Register: `frontend/register.html`

## Napomene
- Ukoliko menjate .env ili seed script, obavezno restartujte server.
- Seed script ne pokrećite više puta u produkciji da ne biste duplicirali podatke.
- Za lokalni MongoDB, koristite `MONGO_URL=mongodb://localhost:27017/<dbname>`.