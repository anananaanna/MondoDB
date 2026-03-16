import mongoose from "mongoose";
import Napredak from "../models/Napredak.js";
import Joi from "joi";

const napredakSchema = Joi.object({
    korisnikId: Joi.string().required(),
    tezina: Joi.number().min(0).required(),
    obim: Joi.number().min(0).optional(),
    datum: Joi.date().required(),
    napomena: Joi.string().optional()
});


export const getNapredak = async (req, res) => {
    try {
        const napredak = await Napredak.find().populate("korisnikId");
        res.status(200).json(napredak);
    } catch (error) {
        res.status(404).json({ message: error.message });
    }
};

export const createNapredak = async (req, res) => {
    const { error } = napredakSchema.validate(req.body);
    if (error) {
        return res.status(400).json({ message: error.details[0].message });
    }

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

export const getStatistika = async (req, res) => {
    try {
        const stats = await Napredak.aggregate([

            { $match: { korisnikId: new mongoose.Types.ObjectId(req.params.korisnikId) } },
            

            { $sort: { datum: 1 } },
   
            { $group: {
                _id: "$korisnikId",
                prosecnaTezina: { $avg: "$tezina" },
                brojMerenja: { $sum: 1 },
                sveTezine: { $push: "$tezina" } 
            }},
            
            { $project: {
                prosecnaTezina: { $round: ["$prosecnaTezina", 1] },
                brojMerenja: 1,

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

export const getPoslednjaTezina = async (req, res) => {
    try {
        const poslednje = await Napredak.findOne({
            korisnikId: req.params.korisnikId
        })
        .sort({ datum: -1 }) 
        .select("tezina datum");

        res.status(200).json(poslednje || { tezina: null });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
