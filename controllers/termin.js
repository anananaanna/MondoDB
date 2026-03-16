import Termin from "../models/Termin.js";

export const getTermini = async (req, res) => {
    try {
        const termini = await Termin.find()
            .populate('korisnikId', 'ime prezime')
            .populate('trenerId', 'ime prezime')
            .populate('uslugaId', 'naziv');
        res.status(200).json(termini);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const createTermin = async (req, res) => {
    try {
        const { trenerId, datum, vreme } = req.body;

        const [sati, minuti] = vreme.split(':').map(Number);
        const novoVremeUMinutima = sati * 60 + minuti;

const datumDate = new Date(datum);

const postojeciTermini = await Termin.find({
    trenerId,
    datum: datumDate
});
        for (let t of postojeciTermini) {
            const [pSati, pMinuti] = t.vreme.split(':').map(Number);
            const postojeceVremeUMinutima = pSati * 60 + pMinuti;

            const razlika = Math.abs(novoVremeUMinutima - postojeceVremeUMinutima);

            if (razlika < 60) {
                return res.status(400).json({ 
                    error: `Zauzet termin! Postoji zakazan trening u ${t.vreme}. Razmak između treninga mora biti najmanje 1h.` 
                });
            }
        }

        const noviTermin = new Termin(req.body);
        const saved = await noviTermin.save();
        res.status(201).json(saved);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

export const updateTermin = async (req, res) => {
    try {
        const updated = await Termin.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.status(200).json(updated);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};


export const deleteTermin = async (req, res) => {
    try {
        await Termin.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Termin obrisan" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getRangLista = async (req, res) => {
    try {
        const rangLista = await Termin.aggregate([
            { 
              $match: { status: "Završeno" } 
            },
            { 
              $group: { 
                _id: "$korisnikId", 
                brojTreninga: { $sum: 1 } 
              }
            },
            { 
              $lookup: {
                from: "korisnici",
                localField: "_id",
                foreignField: "_id",
                as: "detalji"
              }
            },
            { $unwind: "$detalji" },
            { $sort: { brojTreninga: -1 } },
            { $limit: 10 },
            { 
              $project: {
                brojTreninga: 1,
                ime: "$detalji.ime",
                prezime: "$detalji.prezime",
                profilnaSlika: "$detalji.profilnaSlika", 
                clanarina: "$detalji.clanarina",
                napredak: "$detalji.napredak"
              }
            }
        ]);

        res.status(200).json(rangLista);
    } catch (err) {
        console.error("Rang lista error:", err);
        res.status(500).json({ error: err.message });
    }
};