import express from "express";
const router = express.Router();
import { vratiBlogove, vratiBlogTag, izmeniBlog, obrisiBlog, dodajBlog } from "../controllers/blog.js";

// GET svih blogova
router.get("/", vratiBlogove);


// GET blogova po tagu
router.get("/tag/:tag", vratiBlogTag);

// POST dodavanje novog bloga
router.post("/", dodajBlog);

// PUT izmena bloga po id
router.put("/:id", izmeniBlog);

// DELETE brisanje bloga po id
router.delete("/:id", obrisiBlog);


export default router;
