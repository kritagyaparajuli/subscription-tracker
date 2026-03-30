import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Subscription name is required."],
      trim: true,
      minlength: [2, "Subscription name must be at least 2 characters long."],
      maxlength: [100, "Subscription name cannot exceed 100 characters."],
    },
    price: {
      type: Number,
      required: [true, "Price is required."],
      min: [0, "Price must be greater than 0"],
    },
    currency: {
      type: String,
      enum: [
        "USD",
        "EUR",
        "GBP",
        "JPY",
        "AUD",
        "CAD",
        "CHF",
        "CNY",
        "SEK",
        "NZD",
      ],
      default: "USD",
      required: [true, "Currency is required."],
    },
    frequency: {
      type: String,
      enum: ["daily", "weekly", "monthly", "yearly"],
      required: [true, "Frequency is required."],
    },
    category: {
      type: String,
      enum: [
        "entertainment",
        "utilities",
        "software",
        "education",
        "health",
        "other",
      ],
      required: [true, "Category is required."],
    },
    paymentMethod: {
      type: String,
      required: [true, "Payment method is required."],
      trim: true,
    },
    status: {
      type: String,
      enum: ["active", "expired", "cancelled"],
      default: "active",
      required: [true, "Status is required."],
    },
    startDate: {
      type: Date,
      required: [true, "Start date is required."],
      validate: {
        validator: function (value) {
          return value <= new Date();
        },
        message: "Start date must be today or in the past",
      },
    },
    renewalDate: {
      type: Date,
      validate: {
        validator: function (value) {
          return value > this.startDate;
        },
        message: "Renewal date must be after the start date",
      },
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required."],
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

//Auto-calculate renewal date based on frequency
subscriptionSchema.pre("save", async function () {
  if (!this.renewalDate) {
    const renewalPeriods = {
      daily: 1,
      weekly: 7,
      monthly: 30,
      yearly: 365,
    };
    this.renewalDate = new Date(this.startDate);
    this.renewalDate.setDate(
      this.renewalDate.getDate() + renewalPeriods[this.frequency],
    );
  }

  //Auto-update status based on renewal date
  if (this.renewalDate < new Date()) {
    this.status = "expired";
  }
});

subscriptionSchema.index({ name: 1, user: 1 }, { unique: true }); // Compound index for efficient querying of user's subscriptions by name

const Subscription = mongoose.model("Subscription", subscriptionSchema);

export default Subscription;
