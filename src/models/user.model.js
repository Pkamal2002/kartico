import mongoose from "mongoose";

const { Schema } = mongoose;

// ------------------- Address Subdocument -------------------
const AddressSchema = new Schema(
    {
        label: {
            type: String,
            enum: ["Home", "Work", "Other"],
            default: "Home",
            trim: true,
        },
        name: {
            type: String,
            trim: true
        }, // recipient
        street: {
            type: String,
            trim: true
        },
        city: {
            type: String,
            trim: true
        },
        state: {
            type: String,
            trim: true
        },
        country: {
            type: String,
            trim: true
        },
        postalCode: {
            type: String,
            trim: true
        },
        phone: {
            type: String,
            validate: {
                validator: (v) => /^(\+91)?[6-9]\d{9}$/.test(v),
                message: (props) => `${props.value} is not a valid Indian phone number!`,
            },
        },
        isDefault: { type: Boolean, default: false },
    },
    { _id: true }
);

// ------------------- User Schema -------------------
const UserSchema = new Schema(
    {
        email: {
            type: String,
            required: true,
            unique: true,
            index: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, "Invalid email format"],
        },

        passwordHash: {
            type: String,
            select: false, // never return password hash by default
        },

        firstName: { 
            type: String, 
            trim: true, 
            maxlength: 50 
        },
        lastName: { 
            type: String, 
            trim: true, 
            maxlength: 50 
        },

        phone: {
            type: String,
            sparse: true,
            validate: {
                validator: (v) => !v || /^(\+?\d{7,15})$/.test(v),
                message: (props) => `${props.value} is not a valid phone number!`,
            },
        },

        preferences: {
            currency: {
                type: String,
                default: "INR",
                uppercase: true,
                maxlength: 5,
            },
            lang: { 
                type: String, 
                default: "en", 
                minlength: 2, 
                maxlength: 5 },
        },

        addresses: [AddressSchema],

        roles: {
            type: [String],
            enum: ["customer", "admin", "seller", "support"],
            default: ["customer"],
        },

        isEmailVerified: { 
            type: Boolean, 
            default: false },

        metadata: {
            type: Schema.Types.Mixed,
            default: {},
        },
    },
    { timestamps: true }
);

// ------------------- Indexes -------------------
UserSchema.index({ email: 1, isEmailVerified: 1 });
// UserSchema.index({ phone: 1 });
UserSchema.index({ roles: 1 });

// ------------------- Middleware / Hooks -------------------
// Ensure only one default address
UserSchema.pre("save", function (next) {
    if (this.addresses?.length) {
        let defaultCount = this.addresses.filter((a) => a.isDefault).length;
        if (defaultCount > 1) {
            this.addresses.forEach((a, i) => {
                if (i > 0) a.isDefault = false; // keep only first
            });
        }
    }
    next();
});

// Hide sensitive fields in JSON
UserSchema.methods.toJSON = function () {
    const obj = this.toObject();
    delete obj.passwordHash;
    return obj;
};

// ------------------- Export -------------------
export default mongoose.model("User", UserSchema);
