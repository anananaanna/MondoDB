import Korisnik from "../models/Korisnik.js";
import Trener from "../models/Trener.js";
import bcrypt from "bcryptjs";

export const register = async (req, res) => {
    try {
        const { ime, prezime, email, password, uloga, visina, tezina } = req.body;

        
        const postoji = await Korisnik.findOne({ email });
        if (postoji) return res.status(400).json({ message: "Email je već zauzet." });

       
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

       
        const noviKorisnik = new Korisnik({
            ime,
            prezime,
            email,
            password: hashedPassword,
            uloga,
            visina,
            tezina
        });

        const sacuvanKorisnik = await noviKorisnik.save();
        console.log("✅ Korisnik kreiran u tabeli Korisnici:", sacuvanKorisnik._id);

       
        if (uloga && uloga.toLowerCase() === "trener") {
            console.log("Sistem detektovao trenera, pravim profil...");
            const profilTrenera = new Trener({
                korisnikId: sacuvanKorisnik._id,
                ime: sacuvanKorisnik.ime,
                prezime: sacuvanKorisnik.prezime,
                email: sacuvanKorisnik.email,
                iskustvo: "", 
                sertifikati: []
            });
            
            await profilTrenera.save();
            console.log("✅ Profil trenera uspešno dodat u tabelu Treneri!");
        }

        return res.status(201).json(sacuvanKorisnik);

    } catch (err) {
        console.error("❌ GREŠKA PRI REGISTRACIJI:", err.message);
        return res.status(500).json({ error: err.message });
    }
};


export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        
        
        const korisnik = await Korisnik.findOne({ email })
            .populate("trenerId")
            .populate("clanarina"); 
        
        if (!korisnik) {
            return res.status(404).json({ message: "Korisnik sa tim email-om ne postoji." });
        }

        const isMatch = await bcrypt.compare(password, korisnik.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Pogrešna lozinka." });
        }

     
        
        const { password: _, ...ostatakPodataka } = korisnik._doc;

        return res.status(200).json(ostatakPodataka);

    } catch (err) {
        console.error("❌ GREŠKA PRI LOGINU:", err.message);
        return res.status(500).json({ error: err.message });
    }
};