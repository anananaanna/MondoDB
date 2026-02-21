import mongoose from "mongoose";

const napredakSchema = new mongoose.Schema({
    korisnikId: { type: mongoose.Schema.Types.ObjectId, ref: "Korisnik", required: true },
    tezina: { type: Number, required: true },
    obim: { type: Number }, // Proveri da li je ovo tu!
    datum: { type: Date, required: true },
    napomena: { type: String }
});

// BITNO: Mora pisati "export default", ne "module.exports ="
const Napredak = mongoose.model("Napredak", napredakSchema, "napredak"); // <-- Dodaj treći parametar!
export default Napredak;