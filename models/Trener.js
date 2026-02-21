import mongoose from "mongoose";

const trenerSchema = new mongoose.Schema({
  korisnikId: { type: mongoose.Schema.Types.ObjectId, ref: "Korisnik", unique: true },
  ime: { type: String, required: true },
  prezime: { type: String, required: true },
  email: { type: String, required: true },
  iskustvo: { type: String },
  sertifikati: [{ type: String }],
  listaKlijenata: [{ type: mongoose.Schema.Types.ObjectId, ref: "Korisnik" }],
  treninzi: [
    {
      tip: String,
      datum: Date,
      trajanje: Number
    }
  ]
});

const Trener = mongoose.model("Trener", trenerSchema);
export default Trener;
