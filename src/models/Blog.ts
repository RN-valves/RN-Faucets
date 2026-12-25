import mongoose, { Schema, Document, Model } from "mongoose";

export interface IBlog extends Document {
  id: string;
  title: string;
  slug: string;
  author: string;
  category: string;
  image: string;
  imageAlt?: string;
  summary: string;
  content: string;
  status: "Published" | "Draft" | "Pending Review";
  publishedAt: string;
  // Yoast-style SEO & Structured Metadata fields
  focusKeyword?: string;
  seoTitle?: string;
  metaDescription?: string;
  canonicalUrl?: string;
  robots?: string;
  tags?: string[];
  seoScore?: number;
  readabilityScore?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const BlogSchema = new Schema<IBlog>(
  {
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    author: { type: String, default: "RN Architectural Team" },
    category: { type: String, default: "Bath Design & Care" },
    image: { type: String, default: "" },
    imageAlt: { type: String, default: "" },
    summary: { type: String, default: "" },
    content: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Published", "Draft", "Pending Review"],
      default: "Published",
    },
    publishedAt: { type: String, required: true },
    focusKeyword: { type: String, default: "" },
    seoTitle: { type: String, default: "" },
    metaDescription: { type: String, default: "" },
    canonicalUrl: { type: String, default: "" },
    robots: { type: String, default: "index, follow" },
    tags: { type: [String], default: [] },
    seoScore: { type: Number, default: 0 },
    readabilityScore: { type: Number, default: 0 },
  },
  { timestamps: true, strict: false }
);

const Blog: Model<IBlog> =
  mongoose.models.Blog || mongoose.model<IBlog>("Blog", BlogSchema);

export default Blog;
