import { asyncHandler } from '../../lib/async-handler.js';
import { LayoutModel } from './layout.model.js';

/**
 * Saves or updates a warehouse layout configuration.
 * Uses upsert to create a new layout if one for the zoneId doesn't exist,
 * or updates it if it does.
 */
export const saveLayout = asyncHandler(async (req, res) => {
    const layoutConfig = req.body;

    // Basic validation
    if (!layoutConfig.zoneId || !layoutConfig.levelsPerRack || !layoutConfig.aisles) {
        return res.status(400).json({ success: false, message: 'Invalid layout configuration provided.' });
    }

    const updatedLayout = await LayoutModel.findOneAndUpdate(
        { zoneId: layoutConfig.zoneId }, // Filter by zoneId
        layoutConfig, // The new data to save
        {
            new: true, // Return the updated document
            upsert: true, // Create the document if it doesn't exist
            runValidators: true, // Ensure the data adheres to the schema
        }
    );

    res.status(201).json({
        success: true,
        message: `Layout for zone ${updatedLayout.zoneId} saved successfully.`,
        data: updatedLayout,
    });
});

/**
 * Retrieves a warehouse layout configuration for a given zoneId.
 */
export const getLayout = asyncHandler(async (req, res) => {
    const { zoneId } = req.params;
    const layout = await LayoutModel.findOne({ zoneId }).lean();

    if (!layout) {
        return res.status(404).json({ success: false, message: `Layout for zone ${zoneId} not found.` });
    }

    res.status(200).json({ success: true, data: layout });
});

export const getZones = asyncHandler(async (req, res) => {
    const layout = await LayoutModel.find({}).select('zoneId -_id').lean();

    res.status(200).json({ success: true, message: 'Zones fetched successfully', data: layout });
});
