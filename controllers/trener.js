import Trener from "../models/Trener.js";
import Korisnik from "../models/Korisnik.js";

export const getTreneri = async (req, res) => {
  try {
    const treneri = await Trener.find();
    res.status(200).json(treneri);
  } catch (err) {
    res.status(500).json({ message: "Greška pri dohvatanju trenera", error: err.message });
  }
};

export const getTrenerById = async (req, res) => {
  try {
    const trener = await Trener.findById(req.params.id);
    if (!trener) return res.status(404).json({ message: "Trener nije pronađen" });
    res.status(200).json(trener);
  } catch (err) {
    res.status(500).json({ message: "Greška pri dohvatanju trenera", error: err.message });
  }
};

export const createTrener = async (req, res) => {
  try {
    const noviTrener = new Trener(req.body);
    const savedTrener = await noviTrener.save();
    res.status(201).json(savedTrener);
  } catch (err) {
    res.status(400).json({ message: "Greška pri kreiranju trenera", error: err.message });
  }
};

export const updateTrener = async (req, res) => {
  try {
    const updatedTrener = await Trener.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedTrener) return res.status(404).json({ message: "Trener nije pronađen" });
    res.status(200).json(updatedTrener);
  } catch (err) {
    res.status(400).json({ message: "Greška pri izmeni trenera", error: err.message });
  }
};

export const deleteTrener = async (req, res) => {
  try {
    const trenerIdZaBrisanje = req.params.id;

    await Korisnik.updateMany(
      { trenerId: trenerIdZaBrisanje },
      { $set: { trenerId: null } }
    );

    const trener = await Trener.findByIdAndDelete(trenerIdZaBrisanje);

    if (!trener) return res.status(404).json({ message: "Trener nije pronađen" });

    res.status(200).json({ message: "Trener obrisan, a klijenti su sada slobodni." });
  } catch (err) {
    res.status(500).json({ message: "Greška pri brisanju", error: err.message });
  }
};
