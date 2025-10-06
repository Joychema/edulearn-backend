import mongoose, { Schema, Document } from "mongoose";

// Define the Course interface
export interface ICourse extends Document {
  title: string;
  description: string;
  category?: string;
  instructor: string;
  createdAt: Date;
}

// Define the Course schema
const CourseSchema: Schema = new Schema({
  title: {
    type: String,
    required: [true, "Course title is required"],
    trim: true,
    minlength: [3, "Title must be at least 3 characters long"],
    maxlength: [100, "Title cannot exceed 100 characters"]
  },
  description: {
    type: String,
    required: [true, "Course description is required"],
    trim: true,
    minlength: [10, "Description must be at least 10 characters long"],
    maxlength: [1000, "Description cannot exceed 1000 characters"]
  },
  category: {
    type: String,
    trim: true,
    maxlength: [50, "Category cannot exceed 50 characters"]
  },
  instructor: {
    type: String,
    required: [true, "Instructor is required"],
    trim: true,
    minlength: [2, "Instructor name must be at least 2 characters long"],
    maxlength: [50, "Instructor name cannot exceed 50 characters"]
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Export the model with proper Next.js compatibility
export default mongoose.models.Course || mongoose.model<ICourse>("Course", CourseSchema);
