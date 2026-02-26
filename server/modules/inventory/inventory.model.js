import mongoose from 'mongoose';

const inventorySchema = new mongoose.Schema(
    {
        barcode: {
            type: String,
            unique: true,
            index: true,
        },
        locations: [
            {
                _id: false,
                quantity: {
                    type: Number,
                    default: 1,
                },
                locationString: {
                    type: String,
                    required: true,
                    match: [/^Z\d+-A\d+-R\d+-L\d+(?:-P\d+)?$/, 'Invalid location format.'],
                },
            },
        ],
        quantity: {
            type: Number,
            default: 0,
        },
    },
    {
        timestamps: true,
    }
);

const InventoryModel = mongoose.models.Inventory || mongoose.model('Inventory', inventorySchema);

export { InventoryModel };
