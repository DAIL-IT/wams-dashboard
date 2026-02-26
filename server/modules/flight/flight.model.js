
import mongoose from 'mongoose';

const flightSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        rackId: {
            type: String, // Assuming Rack UIN is a string
            required: true,
        },
        flightStartTime: {
            type: Date,
            required: true,
            default: Date.now,
        },
        flightEndTime: {
            type: Date,
        },
        flightDuration: { // in minutes
            type: Number,
        },
        droneId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Drone',
            required: true,
        },
        batteryUsed: { // in mAh
            type: Number,
        },
        totalBattery: { // in mAh
            type: Number,
        },
        status: {
            type: String,
            enum: ['pending', 'in-progress', 'completed', 'cancelled'],
            default: 'pending',
        }
    },
    {
        timestamps: true,
    }
);

const FlightModel = mongoose.models.Flight || mongoose.model('Flight', flightSchema);

export { FlightModel };
