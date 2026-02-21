import express from "express";
import { 
    getNapredak, 
    createNapredak, 
    getStatistika, 
    deleteNapredak // 1. Dodajemo import kontrolera
} from "../controllers/napredak.js";

const router = express.Router();

router.get("/", getNapredak);
router.post("/", createNapredak);
router.get("/statistika/:korisnikId", getStatistika);

// 2. DODAJ OVU LINIJU ISPOD:
router.delete("/:id", deleteNapredak); 

export default router;