import mongoose from 'mongoose';

const cameraSchema = new mongoose.Schema(
    {
        addedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        uin: {
            type: String,
            required: [true, 'Please provide a uin.'],
        },
        uploadUrl: {
            type: String,
            required: true,
        },
        token: {
            type: String,
            required: true,
        },
        status: {
            type: String,
            enum: ['allowed', 'blocked'],
            default: 'allowed',
        },
    },
    {
        timestamps: true,
        optimisticConcurrency: true,
    }
);

const CameraModel = mongoose.models.Camera || mongoose.model('Camera', cameraSchema);

export { CameraModel };
