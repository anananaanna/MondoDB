import express from "express";
import { 
    getNapredak, 
    createNapredak, 
    getStatistika, 
    deleteNapredak ,
    getPoslednjaTezina
} from "../controllers/napredak.js";

const router = express.Router();

router.get("/", getNapredak);
router.post("/", createNapredak);
router.get("/statistika/:korisnikId", getStatistika);
router.get("/poslednjaTezina/:korisnikId", getPoslednjaTezina);
router.delete("/:id", deleteNapredak); 

export default router;