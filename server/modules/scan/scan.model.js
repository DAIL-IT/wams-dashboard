import mongoose from 'mongoose';

const scanSchema = new mongoose.Schema(
    {
        barcode: {
            type: String,
        },
        locationString: {
            type: String,
            required: true,
            // Example format: A1-R1-L1-P1 or Z1-A1-R1-L1
            match: [/^A\d+-R\d+-L\d+(?:-P\d+)?$/, 'Invalid location format.'],
        },
        photo: {
            type: String,
            required: true,
        },
        preview: {
            type: String,
            required: true,
        },
        flagged: {
            type: Boolean,
            default: false,
        },
        metadata: {
            type: Object,
        },
        flightId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Flight',
        },
    },
    {
        timestamps: true,
    }
);

const ScanModel = mongoose.models.Scan || mongoose.model('Scan', scanSchema);

export { ScanModel };
