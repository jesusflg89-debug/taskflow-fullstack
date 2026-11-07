// ==========================================
// MODELO DE TAREA
// ==========================================

const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {

    title: {
      type: String,
      required: [
        true,
        "El título de la tarea es obligatorio"
      ],
      trim: true,
      minlength: 3,
      maxlength: 120
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ""
    },

    completed: {
      type: Boolean,
      default: false
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }

  },
  {
    timestamps: true
  }
);


module.exports = mongoose.model(
  "Task",
  taskSchema
);