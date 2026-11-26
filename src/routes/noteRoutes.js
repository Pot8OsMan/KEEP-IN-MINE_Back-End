import express from "express";
import { getAllNote, addNote, updateNoteById, removeNoteById } from "../controllers/noteController.js";
import { authMiddleWare } from "../middleware/authMiddleWare.js";

const router = express.Router();

router.use(authMiddleWare);

router.get("/getAllNote", getAllNote);

router.post("/addNote", addNote);

router.put("/updateNote/:id", updateNoteById);

router.delete("/removeNote/:id", removeNoteById);

export default router;