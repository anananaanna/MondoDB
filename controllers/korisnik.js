import Korisnik from "../models/Korisnik.js";
import Termin from "../models/Termin.js"; 
import Napredak from "../models/Napredak.js";
import bcrypt from "bcryptjs";

export const vratiKorisnike = async (req, res) => {
    try {
    const korisnici = await Korisnik.find()
                                    .populate("trenerId")   // ubacuje detalje o treneru
                                    .populate("usluge");    // ubacuje detalje o uslugama

        res.status(200).json(korisnici);
    } catch (err) {
        res.status(500).json({ message: "Greška pri dohvatanju korisnika", error: err });
    }
};

export const dodajKorisnika = async (req, res) => {
    try {
        const podaci = req.body;

        // Gledamo šta je stiglo sa frontenda (tipClanarine)
        const nazivPaketa = podaci.tipClanarine || "Standard"; 
        const cenaPaketa = nazivPaketa === "PREMIUM" ? 3500 : 2500;

        podaci.clanarina = {
            naziv: nazivPaketa,
            cena: cenaPaketa,
            datumPocetka: new Date(),
            datumKraja: new Date(new Date().setMonth(new Date().getMonth() + 1))
        };
        
        // Ako trener dodaje klijenta i ne unese lozinku, stavljamo privremenu
        if (!podaci.password) {
            const salt = await bcrypt.genSalt(10);
            podaci.password = await bcrypt.hash("teretana123", salt); // Privremena lozinka
        } else {
            // Ako lozinka postoji (iz registracije), kriptujemo je
            const salt = await bcrypt.genSalt(10);
            podaci.password = await bcrypt.hash(podaci.password, salt);
        }

        const noviKorisnik = new Korisnik(podaci);
        const savedKorisnik = await noviKorisnik.save();
        res.status(201).json(savedKorisnik);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const izmeniKorisnika = async (req, res) => {
    try {
        const { trenerId, usluge, password, tipClanarine, ...rest } = req.body;

        const updateObj = {
            ...rest,
            trenerId: (trenerId === "" || trenerId === "null" || !trenerId) ? null : trenerId,
            usluge: Array.isArray(usluge) ? usluge : []
        };

        // --- DODATO: Logika za članarinu pri IZMENI ---
        if (tipClanarine) {
            const cenaPaketa = tipClanarine.toUpperCase() === "PREMIUM" ? 3500 : 2500;
            updateObj.clanarina = {
                naziv: tipClanarine,
                cena: cenaPaketa,
                // Možemo zadržati stari datum ili staviti novi ako se paket menja
                datumPocetka: new Date(),
                datumKraja: new Date(new Date().setMonth(new Date().getMonth() + 1))
            };
        }

        if (password && password.trim() !== "") {
            const salt = await bcrypt.genSalt(10);
            updateObj.password = await bcrypt.hash(password, salt);
        }

        const izmenjenKorisnik = await Korisnik.findByIdAndUpdate(
            req.params.id,
            updateObj,
            { new: true, runValidators: true }
        ).populate("trenerId").populate("usluge");

        res.status(200).json(izmenjenKorisnik);
    } catch (err) {
        res.status(500).json({ message: "Greška pri izmeni korisnika", error: err.message });
    }
};


export const obrisiKorisnika = async (req, res) => {
    try {
        const id = req.params.id;

        // 1. Brišemo sve termine vezane za tog korisnika
        await Termin.deleteMany({ korisnikId: id });

        // 2. Brišemo sav napredak vezan za tog korisnika
        await Napredak.deleteMany({ korisnikId: id });

        // 3. Na kraju brišemo samog korisnika
        const obrisanKorisnik = await Korisnik.findByIdAndDelete(id);

        if (!obrisanKorisnik) {
            return res.status(404).json({ message: "Korisnik nije pronađen" });
        }

        res.status(200).json({ message: "Korisnik i svi njegovi podaci su uspešno obrisani" });
    } catch (err) {
        console.error("Greška pri brisanju:", err);
        res.status(500).json({ message: "Greška na serveru pri brisanju", error: err.message });
    }
};