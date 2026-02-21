import express from "express";
import dotenv from "dotenv";
import connectDB from "./db.js";
import korisnikRoutes from "./routes/korisnik.js";
import blogRoutes from "./routes/blog.js";
import trenerRoutes from "./routes/trener.js";
import uslugaRoutes from "./routes/usluga.js";
import terminRoutes from "./routes/termin.js";
import napredakRoutes from "./routes/napredak.js";
import authRoutes from "./routes/auth.js";
import cors from "cors";

dotenv.config();
const app = express();
app.use(express.json());
app.use(cors());

// Poveži bazu
connectDB();

// Rute
app.use("/api/korisnici", korisnikRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/treneri", trenerRoutes);
app.use("/api/usluge", uslugaRoutes);
app.use("/api/termini", terminRoutes);
app.use("/api/napredak", napredakRoutes);
app.use("/api/auth", authRoutes);


const PORT = process.env.PORT || 8800;
app.listen(PORT, () => console.log(`Backend server radi na portu ${PORT}`));
