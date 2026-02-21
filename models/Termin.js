import mongoose from "mongoose";

const terminSchema = new mongoose.Schema({
    korisnikId: { type: mongoose.Schema.Types.ObjectId, ref: 'Korisnik', required: true },
    trenerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Trener', required: true },
    uslugaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Usluga', required: true },
    datum: { type: Date, required: true },
    vreme: { type: String, required: true }, // npr. "12:30"
    napomena: { type: String },
    status: { type: String, enum: ['Zakazano', 'Završeno', 'Otkazano'], default: 'Zakazano' }
}, { timestamps: true });

export default mongoose.model("Termin", terminSchema, "termini");