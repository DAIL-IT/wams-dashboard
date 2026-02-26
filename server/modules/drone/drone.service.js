import { DroneModel } from './drone.model.js';

export const createDrone = async (droneData) => {
    const drone = await DroneModel.create(droneData);
    return drone;
};

export const getDrones = async (query) => {
    const page = parseInt(query.page, 10) || 1;
    const limit = parseInt(query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const drones = await DroneModel.find()
        .skip(skip)
        .limit(limit)
        .populate('addedBy', 'name email');

    const total = await DroneModel.countDocuments();

    return {
        drones,
        pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit),
        },
    };
};

