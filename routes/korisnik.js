import express from "express";
import {
    vratiKorisnike,
    dodajKorisnika,
    izmeniKorisnika,
    obrisiKorisnika
} from "../controllers/korisnik.js";

const router = express.Router();

router.get("/", vratiKorisnike);
router.post("/", dodajKorisnika);
router.put("/:id", izmeniKorisnika);
router.delete("/:id", obrisiKorisnika);

export default router;
