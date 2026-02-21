import express from "express";
import { getUsluge, getUslugaById, createUsluga, updateUsluga, deleteUsluga, getSkupeUsluge } from "../controllers/usluga.js";

const router = express.Router();

router.get("/", getUsluge);
router.get("/premium", getSkupeUsluge);
router.get("/:id", getUslugaById);
router.post("/", createUsluga);
router.put("/:id", updateUsluga);
router.delete("/:id", deleteUsluga);

export default router;
