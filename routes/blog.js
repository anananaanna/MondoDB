import express from "express";
const router = express.Router();
import { vratiBlogove, vratiBlogTag, izmeniBlog, obrisiBlog, dodajBlog } from "../controllers/blog.js";

router.get("/", vratiBlogove);
router.get("/tag/:tag", vratiBlogTag);
router.post("/", dodajBlog);
router.put("/:id", izmeniBlog);
router.delete("/:id", obrisiBlog);


export default router;
