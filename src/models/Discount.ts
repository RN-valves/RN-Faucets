import mongoose, { Schema, Document, Model } from "mongoose";

export interface IDiscount extends Document {
  id?: string;
  legacyId?: number;
  name: string;
  code?: string;
  aliases?: string[];
  type: string;
  value: number;
  startValue: number;
  endValue: number;
  startsAt?: Date | string;
  expiredAt?: Date | string;
  prepaidOnly?: boolean;
  freeShipping?: boolean;
  manualOnly?: boolean;
  status: "Active" | "Inactive" | "InActive" | (string & {});
}

const DiscountSchema = new Schema<IDiscount>(
  {
    id: { type: String },
    legacyId: { type: Number },
    name: { type: String, required: true },
    code: { type: String },
    aliases: { type: [String], default: [] },
    type: { type: String, default: "Percentage" },
    value: { type: Number, required: true },
    startValue: { type: Number, default: 0 },
    endValue: { type: Number, default: 999999 },
    startsAt: { type: Schema.Types.Mixed },
    expiredAt: { type: Schema.Types.Mixed },
    prepaidOnly: { type: Boolean, default: false },
    freeShipping: { type: Boolean, default: false },
    manualOnly: { type: Boolean, default: false },
    status: { type: String, default: "Active" },
  },
  { timestamps: true, strict: false }
);

DiscountSchema.index({ code: 1, status: 1 });
DiscountSchema.index({ name: 1, status: 1 });
DiscountSchema.index({ status: 1, startValue: 1 });

const Discount: Model<IDiscount> =
  mongoose.models.Discount || mongoose.model<IDiscount>("Discount", DiscountSchema);

export default Discount;
