import mongoose, { Schema, Document, Types } from "mongoose";

export interface IEnrollment extends Document {
  studentEmail: string; // aligning with existing Course instructor identifier style
  course: Types.ObjectId; // ref Course
  progress: number; // 0-100 percentage
  completedLessons: Types.ObjectId[]; // refs Lesson
  createdAt: Date;
}

const EnrollmentSchema: Schema = new Schema({
  studentEmail: {
    type: String,
    required: [true, "Student identifier is required"],
    lowercase: true,
    trim: true,
  },
  course: {
    type: Schema.Types.ObjectId,
    ref: "Course",
    required: [true, "Course reference is required"],
    index: true,
  },
  progress: {
    type: Number,
    default: 0,
    min: [0, "Progress cannot be less than 0"],
    max: [100, "Progress cannot exceed 100"],
  },
  completedLessons: [
    {
      type: Schema.Types.ObjectId,
      ref: "Lesson",
    }
  ],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

EnrollmentSchema.index({ studentEmail: 1, course: 1 }, { unique: true });

export default mongoose.models.Enrollment || mongoose.model<IEnrollment>("Enrollment", EnrollmentSchema);


