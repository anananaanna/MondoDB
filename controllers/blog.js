import Blog from "../models/Blog.js";

export const vratiBlogove = async (req, res) => {
    try {
        const blogovi = await Blog.find();
        res.status(200).json(blogovi);
    } catch (err) {
        res.status(500).json({ message: "Greška pri dohvatanju blogova", error: err });
    }
};


export const dodajBlog = async (req, res) => {
  try {
    const noviBlog = new Blog(req.body); // koristi JSON iz body-ja
    const savedBlog = await noviBlog.save();
    res.status(201).json(savedBlog);
  } catch (err) {
    console.error("Greška prilikom dodavanja bloga:", err);
    res.status(500).json({ error: err.message });
  }
};

export const izmeniBlog = async (req, res) => {
    try {
        const izmenjenBlog = await Blog.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.status(200).json(izmenjenBlog);
    } catch (err) {
        res.status(500).json({ message: "Greška pri izmeni bloga", error: err });
    }
};

export const obrisiBlog = async (req, res) => {
    try {
        await Blog.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Blog obrisan" });
    } catch (err) {
        res.status(500).json({ message: "Greška pri brisanju bloga", error: err });
    }
};

export const vratiBlogTag = async (req, res) => {
    try {
        const blogovi = await Blog.find({ tagovi: req.params.tag });
        res.status(200).json(blogovi);
    } catch (err) {
        res.status(500).json({ message: "Greška pri dohvatanju blogova po tagu", error: err });
    }
};


