import mongoose from "mongoose";
import Napredak from "../models/Napredak.js";

// 1. Postojeća funkcija za listanje
export const getNapredak = async (req, res) => {
    try {
        const napredak = await Napredak.find().populate("korisnikId");
        res.status(200).json(napredak);
    } catch (error) {
        res.status(404).json({ message: error.message });
    }
};

// 2. Postojeća funkcija za kreiranje (sa obimom)
export const createNapredak = async (req, res) => {
    const { korisnikId, tezina, obim, datum, napomena } = req.body;
    const noviNapredak = new Napredak({
        korisnikId,
        tezina,
        obim,
        datum,
        napomena
    });

    try {
        await noviNapredak.save();
        const saCuvan = await Napredak.findById(noviNapredak._id).populate("korisnikId");
        res.status(201).json(saCuvan);
    } catch (error) {
        res.status(409).json({ message: error.message });
    }
};

// 3. NOVA FUNKCIJA ZA PROFESORA (MONGO ANALITIKA)
// Ova funkcija koristi Aggregation Framework - najjači alat MongoDB-a
export const getStatistika = async (req, res) => {
    try {
        const stats = await Napredak.aggregate([
            // Faza 1: Filtriranje podataka za konkretnog klijenta
            { $match: { korisnikId: new mongoose.Types.ObjectId(req.params.korisnikId) } },
            
            // Faza 2: Sortiranje po datumu da bismo znali šta je prvi, a šta poslednji trening
            { $sort: { datum: 1 } },
            
            // Faza 3: Grupisanje i kalkulacija (sve se dešava u RAM-u baze, ultra brzo)
            { $group: {
                _id: "$korisnikId",
                prosecnaTezina: { $avg: "$tezina" },
                brojMerenja: { $sum: 1 },
                sveTezine: { $push: "$tezina" } 
            }},
            
            // Faza 4: Projektovanje finalnog rezultata za Frontend
            { $project: {
                prosecnaTezina: { $round: ["$prosecnaTezina", 1] },
                brojMerenja: 1,
                // Računamo razliku između prvog ($arrayElemAt 0) i poslednjeg ($arrayElemAt -1) unosa
                razlika: { 
                    $subtract: [
                        { $arrayElemAt: ["$sveTezine", 0] }, 
                        { $arrayElemAt: ["$sveTezine", -1] }
                    ] 
                }
            }}
        ]);

        res.status(200).json(stats[0] || { prosecnaTezina: 0, brojMerenja: 0, razlika: 0 });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

export const deleteNapredak = async (req, res) => {
    try {
        const { id } = req.params;
        const obrisano = await Napredak.findByIdAndDelete(id);

        if (!obrisano) {
            return res.status(404).json({ message: "Zapis nije pronađen." });
        }

        res.status(200).json({ message: "Uspešno obrisano iz baze!" });
    } catch (err) {
        res.status(500).json({ message: "Greška na serveru pri brisanju: " + err.message });
    }
};