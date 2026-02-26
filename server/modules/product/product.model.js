import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
    {
        barcode: {
            type: String,
            required: [true, 'Please provide a barcode.'],
            unique: true,
            index: true,
        },
        sku: {
            type: String,
            required: [true, 'Please provide a sku.'],
        },
        name: {
            type: String,
            required: [true, 'Please provide a name.'],
        },
        brand: {
            type: String,
            required: [true, 'Please provide a brand.'],
        },
        category: {
            type: String,
            required: [true, 'Please provide category.'],
        },
        description: {
            type: String,
            required: [true, 'Please provide description.'],
        },
        currency: {
            type: String,
            enum: {
                values: ['INR', 'USD'],
                message: '{VALUE} is not a valid currency',
            },
            default: 'INR',
        },
        amount: {
            type: Number,
            required: [true, 'Please provide price.'],
        },
        units: {
            type: Number,
            required: [true, 'Please provide number of units.'],
        },
        unit_of_measure: {
            type: String,
            enum: {
                values: ['pcs', 'kg', 'g'],
                message: '{VALUE} is not a valid unit',
            },
            required: [true, 'Please provide unit of measure.'],
        },
        metadata: {
            type: Object,
        },
    },
    {
        timestamps: true,
    }
);

const ProductModel = mongoose.models.Product || mongoose.model('Product', productSchema);

export { ProductModel };
