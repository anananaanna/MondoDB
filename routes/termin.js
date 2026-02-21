import express from "express";
import { getTermini, createTermin, updateTermin, deleteTermin, getRangLista } from "../controllers/termin.js";

const router = express.Router();

router.get("/", getTermini);
router.post("/", createTermin);
router.put("/:id", updateTermin);
router.delete("/:id", deleteTermin);
router.get("/rang-lista", getRangLista);

export default router;