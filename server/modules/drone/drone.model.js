import mongoose from 'mongoose';

const droneSchema = new mongoose.Schema(
    {
        addedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        name: {
            type: String,
            required: [true, 'Please provide a drone name.'],
        },
        model: {
            type: String,
            required: [true, 'Please provide a drone model.'],
        },
        serialNumber: {
            type: String,
            required: [true, 'Please provide a serial number.'],
            unique: true,
        },
        description: {
            type: String,
        },
        status: {
            type: String,
            enum: ['active', 'inactive', 'maintenance'],
            default: 'active',
        },
    },
    {
        timestamps: true,
        optimisticConcurrency: true,
    }
);

const DroneModel = mongoose.models.Drone || mongoose.model('Drone', droneSchema);

export { DroneModel };
