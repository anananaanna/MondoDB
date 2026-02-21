import express from "express";
import { getTreneri, getTrenerById, createTrener, updateTrener, deleteTrener } from "../controllers/trener.js";

const router = express.Router();

router.get("/", getTreneri);
router.get("/:id", getTrenerById);
router.post("/", createTrener);
router.put("/:id", updateTrener);
router.delete("/:id", deleteTrener);

export default router;
