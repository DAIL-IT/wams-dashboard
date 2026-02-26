import mongoose from 'mongoose';

const positionSchema = new mongoose.Schema(
    {
        x: { type: Number, required: true },
        z: { type: Number, required: true },
    },
    { _id: false }
);

const aisleSchema = new mongoose.Schema(
    {
        id: { type: String, required: true },
        rackCount: { type: Number, required: true },
        position: { type: positionSchema, required: true },
    },
    { _id: false }
);

const layoutSchema = new mongoose.Schema(
    {
        zoneId: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            index: true,
        },
        levelsPerRack: {
            type: Number,
            required: true,
            min: 1,
        },
        aisles: [aisleSchema],
    },
    {
        timestamps: true,
    }
);

const LayoutModel = mongoose.models.Layout || mongoose.model('Layout', layoutSchema);

export { LayoutModel };
