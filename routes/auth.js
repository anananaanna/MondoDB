import express from "express";
import { register, login } from "../controllers/auth.js"; // Uvoziš register, ne dodajKorisnika

const router = express.Router();

// OVDE PROMENI: umesto dodajKorisnika stavi register
router.post("/register", register);

// Putanja za login
router.post("/login", login);

export default router;