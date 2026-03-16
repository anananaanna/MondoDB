import mongoose from "mongoose";

const NapredakSchema = new mongoose.Schema({
    datum: { type: Date, required: true },
    tezina: Number,
    procenatMasti: Number
});

const ClanarinaSchema = new mongoose.Schema({
    naziv: String,
    cena: Number,
    datumPocetka: Date,
    datumKraja: Date
});

const KorisnikSchema = new mongoose.Schema({
    ime: { type: String, required: true },
    prezime: { type: String, required: true },
    email: { type: String, required: true, unique: true },


    password: { type: String, required: true }, 
    uloga: { type: String, enum: ["korisnik", "trener"], default: "korisnik" }, 
    // -----------------------------
    visina: Number,
    tezina: Number,
    zeljenaTezina: Number,
    trenerId: { type: mongoose.Schema.Types.ObjectId, ref: "Trener" },
    usluge: [{ type: mongoose.Schema.Types.ObjectId, ref: "Usluga" }], 
    clanarina: ClanarinaSchema,
    napredak: [NapredakSchema],
    probniTrening: { type: Boolean, default: false },
    profilnaSlika: String,
    napomena: String
}, { timestamps: true });

export default mongoose.model("Korisnik", KorisnikSchema, "korisnici");
