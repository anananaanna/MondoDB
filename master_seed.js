import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

import Korisnik from "./models/Korisnik.js";
import Trener from "./models/Trener.js";
import Usluga from "./models/Usluga.js";
import Termin from "./models/Termin.js";
import Napredak from "./models/Napredak.js";
import Blog from "./models/Blog.js";

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    console.log("Connected to DB:", mongoose.connection.name);
    console.log("🚀 POVEZIVANJE I ČIŠĆENJE BAZE...");

    await Promise.all([
      Korisnik.deleteMany({}),
      Trener.deleteMany({}),
      Usluga.deleteMany({}),
      Termin.deleteMany({}),
      Napredak.deleteMany({}),
      Blog.deleteMany({})
    ]);

    const hashedPw = await bcrypt.hash("test1234", 10);

    // ---------------- USLUGE ----------------
    const usluge = await Usluga.insertMany([
      {
        naziv: "Personalni Trening 1-na-1",
        opis: "Individualni trening prilagođen ciljevima uz nadzor licenciranog trenera.",
        cena: 3500,
        trajanje: "60 min",
        slika: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=900"
      },
      {
        naziv: "Program Mršavljenja",
        opis: "Kombinacija treninga i ishrane za zdrav i stabilan gubitak kilograma.",
        cena: 5000,
        trajanje: "90 min",
        slika: "https://images.unsplash.com/photo-1558611848-73f7eb4001a1?w=900"
      },
      {
        naziv: "Grupni Funkcionalni Trening",
        opis: "Visoko intenzivni grupni treninzi za snagu i kondiciju.",
        cena: 2000,
        trajanje: "60 min",
        slika: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=900"
      }
    ]);

    // ---------------- TRENERI ----------------
    const trenerMarkoUser = await new Korisnik({
      ime: "Marko",
      prezime: "Nikolić",
      email: "marko.nikolic@fitlife.rs",
      password: hashedPw,
      uloga: "trener",
      profilnaSlika: "https://images.unsplash.com/photo-1603415526960-f7e0328d35f9?w=300"
    }).save();

    const trenerJelenaUser = await new Korisnik({
      ime: "Jelena",
      prezime: "Kostić",
      email: "jelena.kostic@fitlife.rs",
      password: hashedPw,
      uloga: "trener",
      profilnaSlika: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300"
    }).save();

    const trenerStefanUser = await new Korisnik({
      ime: "Stefan",
      prezime: "Petrović",
      email: "stefan.petrovic@fitlife.rs",
      password: hashedPw,
      uloga: "trener",
      profilnaSlika: "https://images.unsplash.com/photo-1595152772835-219674b2a8a6?w=300"
    }).save();

    const trenerMarko = await new Trener({
      korisnikId: trenerMarkoUser._id,
      ime: "Marko",
      prezime: "Nikolić",
      email: "marko.nikolic@fitlife.rs",
      iskustvo: "10 godina iskustva u radu sa sportistima"
    }).save();

    const trenerJelena = await new Trener({
      korisnikId: trenerJelenaUser._id,
      ime: "Jelena",
      prezime: "Kostić",
      email: "jelena.kostic@fitlife.rs",
      iskustvo: "Specijalista za ženski fitness – 8 godina iskustva"
    }).save();

    const trenerStefan = await new Trener({
      korisnikId: trenerStefanUser._id,
      ime: "Stefan",
      prezime: "Petrović",
      email: "stefan.petrovic@fitlife.rs",
      iskustvo: "Kondicioni trener i nutricionista – 12 godina iskustva"
    }).save();

    // ---------------- KLIJENTI ----------------
    const jovan = await new Korisnik({
      ime: "Jovan",
      prezime: "Stojanović",
      email: "jovan.stojanovic@mail.com",
      password: hashedPw,
      visina: 182,
      tezina: 96,
      zeljenaTezina: 85,
      trenerId: trenerMarko._id,
      profilnaSlika: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300"
    }).save();

    const milica = await new Korisnik({
      ime: "Milica",
      prezime: "Petrović",
      email: "milica.petrovic@mail.com",
      password: hashedPw,
      visina: 168,
      tezina: 78,
      zeljenaTezina: 65,
      trenerId: trenerJelena._id,
      profilnaSlika: "https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?w=300"
    }).save();

    const nikola = await new Korisnik({
      ime: "Nikola",
      prezime: "Marković",
      email: "nikola.markovic@mail.com",
      password: hashedPw,
      visina: 185,
      tezina: 102,
      zeljenaTezina: 90,
      trenerId: trenerStefan._id,
      profilnaSlika: "https://images.unsplash.com/photo-1552058544-f2b08422138a?w=300"
    }).save();

    // ---------------- NAPREDAK ----------------
    await Napredak.insertMany([
      { korisnikId: jovan._id, tezina: 96, obim: 105, datum: new Date("2025-09-01") },
      { korisnikId: jovan._id, tezina: 93, obim: 102, datum: new Date("2025-10-01") },
      { korisnikId: jovan._id, tezina: 90, obim: 98, datum: new Date("2025-11-01") },

      { korisnikId: milica._id, tezina: 78, obim: 88, datum: new Date("2025-09-01") },
      { korisnikId: milica._id, tezina: 74, obim: 85, datum: new Date("2025-10-01") },
      { korisnikId: milica._id, tezina: 70, obim: 82, datum: new Date("2025-11-01") },

      { korisnikId: nikola._id, tezina: 102, obim: 110, datum: new Date("2025-09-01") },
      { korisnikId: nikola._id, tezina: 98, obim: 106, datum: new Date("2025-10-01") },
      { korisnikId: nikola._id, tezina: 94, obim: 102, datum: new Date("2025-11-01") }
    ]);

    // ---------------- TERMINI ----------------
   // ---------------- TERMINI ----------------
await Termin.insertMany([
  // ---------- JOVAN (6 termina) ----------
  {
    korisnikId: jovan._id,
    trenerId: trenerMarko._id,
    uslugaId: usluge[0]._id,
    datum: new Date("2025-11-05"),
    vreme: "10:00",
    status: "Završeno"
  },
  {
    korisnikId: jovan._id,
    trenerId: trenerMarko._id,
    uslugaId: usluge[0]._id,
    datum: new Date("2025-11-10"),
    vreme: "10:00",
    status: "Završeno"
  },
  {
    korisnikId: jovan._id,
    trenerId: trenerMarko._id,
    uslugaId: usluge[1]._id,
    datum: new Date("2025-11-15"),
    vreme: "11:30",
    status: "Završeno"
  },
  {
    korisnikId: jovan._id,
    trenerId: trenerMarko._id,
    uslugaId: usluge[0]._id,
    datum: new Date("2025-11-20"),
    vreme: "10:00",
    status: "Završeno"
  },
  {
    korisnikId: jovan._id,
    trenerId: trenerMarko._id,
    uslugaId: usluge[2]._id,
    datum: new Date("2025-11-25"),
    vreme: "18:00",
    status: "Završeno"
  },
  {
    korisnikId: jovan._id,
    trenerId: trenerMarko._id,
    uslugaId: usluge[0]._id,
    datum: new Date(Date.now() + 2 * 86400000),
    vreme: "10:00",
    status: "Zakazano"
  },

  // ---------- MILICA (4 termina) ----------
  {
    korisnikId: milica._id,
    trenerId: trenerJelena._id,
    uslugaId: usluge[1]._id,
    datum: new Date("2025-11-06"),
    vreme: "18:00",
    status: "Završeno"
  },
  {
    korisnikId: milica._id,
    trenerId: trenerJelena._id,
    uslugaId: usluge[1]._id,
    datum: new Date("2025-11-12"),
    vreme: "18:00",
    status: "Završeno"
  },
  {
    korisnikId: milica._id,
    trenerId: trenerJelena._id,
    uslugaId: usluge[2]._id,
    datum: new Date("2025-11-18"),
    vreme: "19:00",
    status: "Završeno"
  },
  {
    korisnikId: milica._id,
    trenerId: trenerJelena._id,
    uslugaId: usluge[1]._id,
    datum: new Date(Date.now() + 4 * 86400000),
    vreme: "18:00",
    status: "Zakazano"
  },

  // ---------- NIKOLA (2 termina) ----------
  {
    korisnikId: nikola._id,
    trenerId: trenerStefan._id,
    uslugaId: usluge[2]._id,
    datum: new Date("2025-11-08"),
    vreme: "19:30",
    status: "Završeno"
  },
  {
    korisnikId: nikola._id,
    trenerId: trenerStefan._id,
    uslugaId: usluge[0]._id,
    datum: new Date(Date.now() + 3 * 86400000),
    vreme: "20:00",
    status: "Zakazano"
  }
]);

    // ---------------- BLOG ----------------
    await Blog.insertMany([
      {
        naslov: "Kako započeti fitness transformaciju",
        tekst: "Postepena promena navika, realni ciljevi i kontinuitet su ključ dugoročnog uspeha.",
        tagovi: "Fitness",
        slika: "https://images.unsplash.com/photo-1518611012118-f0c5cfc67cf5?w=900",
        kratakopis: "Prvi koraci ka zdravijem životu.",
        datum: new Date()
      },
      {
        naslov: "Greške u ishrani koje sabotiraju rezultate",
        tekst: "Preskakanje obroka, ekstremne dijete i nedovoljan unos proteina.",
        tagovi: "Ishrana",
        slika: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=900",
        kratakopis: "Kako se pravilno hraniti.",
        datum: new Date()
      }
    ]);

    console.log("\n🔥 BAZA JE SAVRŠENO POPUNJENA — PROFESIONALNI SEED!");
    process.exit();
  } catch (err) {
    console.error("❌ GREŠKA:", err);
    process.exit(1);
  }
};

seedDB();