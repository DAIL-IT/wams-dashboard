
import { FlightModel } from './flight.model.js';
import { ErrorHandler } from '../../middlewares/error-handler.js';
import { ERROR } from '../../lib/errorConstants.js';

export const createFlight = async (data) => {
    const newFlight = new FlightModel(data);
    await newFlight.save();
    return newFlight;
};

export const getAllFlights = async (query = {}) => {
    const { page = 1, limit = 10, ...filters } = query;
    const skip = (page - 1) * limit;

    const flights = await FlightModel.find(filters)
        .populate('droneId', 'name model')
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit));

    const total = await FlightModel.countDocuments(filters);

    return {
        flights,
        pagination: {
            total,
            page: Number(page),
            pages: Math.ceil(total / limit),
        },
    };
};

export const getFlightById = async (id) => {
    const flight = await FlightModel.findById(id)
        .populate('droneId', 'name model')
        .populate('user', 'name email');
    
    if (!flight) {
        throw new ErrorHandler(ERROR.RESOURCE.NOT_FOUND);
    }
    return flight;
};

export const updateFlight = async (id, data) => {
    const flight = await FlightModel.findByIdAndUpdate(id, data, { new: true });
    if (!flight) {
        throw new ErrorHandler(ERROR.RESOURCE.NOT_FOUND);
    }
    return flight;
};
