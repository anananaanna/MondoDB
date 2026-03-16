import Usluga from "../models/Usluga.js";

export const getUsluge = async (req, res) => {
  try {
    const usluge = await Usluga.find();
    res.status(200).json(usluge);
  } catch (err) {
    res.status(500).json({ message: "Greška pri dohvatanju usluga", error: err.message });
  }
};

export const getUslugaById = async (req, res) => {
  try {
    const usluga = await Usluga.findById(req.params.id);
    if (!usluga) return res.status(404).json({ message: "Usluga nije pronađena" });
    res.status(200).json(usluga);
  } catch (err) {
    res.status(500).json({ message: "Greška pri dohvatanju usluge", error: err.message });
  }
};

export const createUsluga = async (req, res) => {
  try {
    const novaUsluga = new Usluga(req.body);
    const savedUsluga = await novaUsluga.save();
    res.status(201).json(savedUsluga);
  } catch (err) {
    res.status(400).json({ message: "Greška pri kreiranju usluge", error: err.message });
  }
};

export const updateUsluga = async (req, res) => {
  try {
    const updatedUsluga = await Usluga.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedUsluga) return res.status(404).json({ message: "Usluga nije pronađena" });
    res.status(200).json(updatedUsluga);
  } catch (err) {
    res.status(400).json({ message: "Greška pri izmeni usluge", error: err.message });
  }
};

export const deleteUsluga = async (req, res) => {
  try {
    const usluga = await Usluga.findByIdAndDelete(req.params.id);
    if (!usluga) return res.status(404).json({ message: "Usluga nije pronađena" });
    res.status(200).json({ message: "Usluga obrisana" });
  } catch (err) {
    res.status(500).json({ message: "Greška pri brisanju usluge", error: err.message });
  }
};


export const getSkupeUsluge = async (req, res) => {
    try {
        const skupe = await Usluga.find({ cena: { $gt: 5000 } }); 
        res.status(200).json(skupe);
    } catch (err) {
        res.status(500).json({ greska: err.message });
    }
};
