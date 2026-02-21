import mongoose from "mongoose";

const UslugaSchema = new mongoose.Schema({
    naziv: { type: String, required: true },
    opis: { type: String },
    cena: { type: Number, required: true },
    trajanje: { type: String },
    slika: { type: String }
});

export default mongoose.model("Usluga", UslugaSchema);
