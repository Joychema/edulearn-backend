import mongoose, { Schema, Document, Types } from "mongoose";

export interface ILesson extends Document {
  title: string;
  description: string;
  videoUrl: string;
  duration: number; // seconds
  course: Types.ObjectId; // reference to Course
  createdAt: Date;
}

const LessonSchema: Schema = new Schema({
  title: {
    type: String,
    required: [true, "Lesson title is required"],
    trim: true,
    minlength: [3, "Title must be at least 3 characters long"],
    maxlength: [150, "Title cannot exceed 150 characters"]
  },
  description: {
    type: String,
    required: [true, "Lesson description is required"],
    trim: true,
    minlength: [10, "Description must be at least 10 characters long"],
    maxlength: [2000, "Description cannot exceed 2000 characters"]
  },
  videoUrl: {
    type: String,
    required: [true, "Video URL is required"],
    trim: true
  },
  duration: {
    type: Number,
    required: [true, "Duration is required"],
    min: [1, "Duration must be at least 1 second"],
  },
  course: {
    type: Schema.Types.ObjectId,
    ref: "Course",
    required: [true, "Course reference is required"],
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.models.Lesson || mongoose.model<ILesson>("Lesson", LessonSchema);


