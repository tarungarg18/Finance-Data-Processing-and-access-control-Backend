import mongoose from "mongoose";
import { RECORD_TYPE_VALUES } from "../utils/common.js";

const financialRecordSchema = new mongoose.Schema(
  {
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0.01, "Amount must be greater than 0"]
    },
    type: {
      type: String,
      enum: RECORD_TYPE_VALUES,
      required: [true, "Type is required"]
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
      minlength: 2,
      maxlength: 80
    },
    date: {
      type: Date,
      required: [true, "Date is required"],
      default: Date.now
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ""
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "CreatedBy user id is required"]
    }
  },
  {
    timestamps: true
  }
);

const FinancialRecord = mongoose.model("FinancialRecord", financialRecordSchema);

export default FinancialRecord;
