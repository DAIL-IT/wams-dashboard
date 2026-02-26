
import * as FlightService from './flight.service.js';
import { asyncHandler } from '../../lib/async-handler.js';

export const createFlight = asyncHandler(async (req, res) => {
    const flightData = { ...req.body, user: req.user.id };
    const flight = await FlightService.createFlight(flightData);
    
    res.status(201).json({
        success: true,
        message: 'Flight created successfully',
        data: flight,
    });
});

export const getFlights = asyncHandler(async (req, res) => {
    const result = await FlightService.getAllFlights(req.query);

    res.status(200).json({
        success: true,
        message: 'Flights retrieved successfully',
        data: result.flights,
        pagination: result.pagination,
    });
});

export const getFlight = asyncHandler(async (req, res) => {
    const flight = await FlightService.getFlightById(req.params.id);

    res.status(200).json({
        success: true,
        message: 'Flight details retrieved',
        data: flight,
    });
});

export const updateFlight = asyncHandler(async (req, res) => {
    const flight = await FlightService.updateFlight(req.params.id, req.body);

    res.status(200).json({
        success: true,
        message: 'Flight updated successfully',
        data: flight,
    });
});
