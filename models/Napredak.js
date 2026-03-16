import mongoose from "mongoose";

const napredakSchema = new mongoose.Schema({
    korisnikId: { type: mongoose.Schema.Types.ObjectId, ref: "Korisnik", required: true },
    tezina: { type: Number, required: true },
    obim: { type: Number }, 
    datum: { type: Date, required: true },
    napomena: { type: String }
});


const Napredak = mongoose.model("Napredak", napredakSchema, "napredak"); 
export default Napredak;