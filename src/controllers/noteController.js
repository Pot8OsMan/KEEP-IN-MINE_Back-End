import { prisma } from "../config/db.js"

const getAllNote = async (req,res) => {
    const { userId } = req.body;

    const note = await prisma.note.findMany({
        where: { userId: userId }
    });

    if (!note) {
        return res.status(404).json({ error: "User has no notes." })
    }

    res.status(200).json({
        status: "success",
        data: {
            note,
        },
    });
};

const addNote = async (req, res) => {
    const { title, content, taskId, isReminder, remindAt } = req.body;

    if (typeof content !== "string" || !content.trim()) {
        return res.status(400).json({
            error: "Note content is required."
        });
    }

    if (typeof isReminder !== "boolean") {
        return res.status(400).json({
            error: "isReminder must be a boolean."
        });
    }

    if (isReminder && !remindAt) {
        return res.status(400).json({
            error: "A reminder date is required."
        });
    }

    if (!isReminder && remindAt) {
        return res.status(400).json({
            error: "remindAt must be null when reminders are disabled."
        });
    }

    const note = await prisma.note.create({
        data: {
            userId: req.user.id,
            title: title?.trim() || null,
            content: content.trim(),
            taskId: taskId || null,

            isReminder,
            remindAt: isReminder ? new Date(remindAt) : null,
        },
    });

    res.status(200).json({
        status: "success",
        data: {
            note,
        },
    });
}

const updateNoteById = async (req,res) => {
    const { userId, title, content, taskId, isReminder, remindAt } = req.body;

    // Ensure note exists
    const note = await prisma.note.findUnique({
        where: { id: req.params.id, userId: userId },
    });

    if (!note) {
        return res.status(404).json({ error: "Note Not Found!" })
    }

    if (note.userId !== req.user.id) {
        return res
            .status(403)
            .json({error: "Not allowed to update this note."});
    }

    const noteItem = await prisma.note.update({
        where: {
            id: req.params.id,
        },
        data: {
            title: title?.trim() || null,
            content: content.trim(),
            taskId: taskId || null,

            isReminder,
            remindAt: isReminder ? new Date(remindAt) : null,
        }
    });

    res.status(201).json({
        status: "success",
        message: "Note updated successfully",
        data: {
            noteItem,
        }
    });
};

const removeNoteById = async (req, res) => {
    const noteItem = await prisma.note.findUnique({
        where: { id: req.params.id }
    });

    if (!noteItem) {
        return res.status(404).json({ error: "Note Not Found!" })
    }

    if (noteItem.userId !== req.user.id) {
        return res
            .status(403)
            .json({error: "Not allowed to remove this note."});
    }

    await prisma.note.delete({
        where: { id: req.params.id },
    });

    res.status(200).json({
        status: "success",
        message: "Note removed successfully.",
    });
}

const dueReminders = await prisma.note.findMany({
    where: {
        isReminder: true,
        remindAt: {
            lte: new Date(),
        },
        reminderSentAt: null,
    },
});

export { getAllNote, addNote, updateNoteById, removeNoteById };