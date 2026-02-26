import webAppApi from '@/api/web-app';
import React, { useState, useEffect } from 'react';
import useWebSocket from 'react-use-websocket';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { format, parseISO } from 'date-fns';

const RACK_CAPACITY_PER_LEVEL = 50;

const getLevelColor = (itemCount) => {
    if (!itemCount && itemCount !== 0) return 'bg-gray-700';
    const percentage = Math.min(itemCount / RACK_CAPACITY_PER_LEVEL, 1);
    if (itemCount === 0) return 'bg-gray-500';
    if (percentage < 0.4) return 'bg-green-600 hover:bg-green-500';
    if (percentage < 0.8) return 'bg-yellow-500 hover:bg-yellow-400';
    return 'bg-red-600 hover:bg-red-500';
};

const LevelCell = ({ data, onClick }) => {
    const count = data?.count ?? 'N/A';
    const color = getLevelColor(data?.count);
    const tooltipText = data ? `${data.count} items` : 'No data';

    return (
        <div onClick={onClick} title={tooltipText} className={`w-full h-8 flex items-center justify-center text-white text-xs rounded cursor-pointer ${color}`}>
            {count}
        </div>
    );
};
const Rack = ({ aisleId, rackId, levelsPerRack, rackData, onLevelClick }) => (
    <div className="flex flex-col items-center space-y-2">
        <div className="text-sm font-bold text-cyan-400">{rackId}</div>
        <div className="bg-gray-800 p-2 rounded-lg w-20 space-y-1">
            {Array.from({ length: levelsPerRack }).map((_, i) => {
                const levelId = `L${levelsPerRack - i}`;
                return <LevelCell key={levelId} data={rackData?.[levelId]} onClick={() => onLevelClick(`${aisleId}-${rackId}-${levelId}`)} />;
            })}
        </div>
    </div>
);

export default function WarehouseViewer() {
    // Mock layout (replace with RTK Query in real app)
    const layout = {
        aisles: [
            { id: 'A1', rackCount: 10 },
            { id: 'A2', rackCount: 10 },
        ],
        levelsPerRack: 5,
    };

    const [inventory, setInventory] = useState({});
    const [dialogOpen, setDialogOpen] = useState(false);
    const [locationView, setLocationView] = useState(null);
    const [fetchScans, { data, isFetching }] = webAppApi.useLazyGetScansByLocationQuery();

    const WEBSOCKET_URL = 'ws://localhost:8000';
    const { lastJsonMessage } = useWebSocket(WEBSOCKET_URL, {
        onOpen: () => console.log('✅ WebSocket Connected'),
        shouldReconnect: () => true,
    });

    useEffect(() => {
        if (!lastJsonMessage) return;

        // Case 1: Initial snapshot from server on connection
        if (lastJsonMessage.channel === 'inventory:snapshot') {
            setInventory(lastJsonMessage.payload || {});
            console.log('📦 Initial inventory snapshot set');
        }

        // Case 2: Live updates (after scan/upload)
        if (lastJsonMessage.channel === 'inventory:updates') {
            const { event, fullInventory } = lastJsonMessage;

            if (event?.type === 'INVENTORY_ITEM_ADDED') {
                const { aisleId, rackId, levelId, item } = event.payload;

                toast.success(`📦 New item ${item} at ${aisleId}-${rackId}-${levelId}`);
            }
        }
    }, [lastJsonMessage]);

    const handleLevelClick = async (location) => {
        setLocationView(location);
        setDialogOpen(true);
        fetchScans({ location });
    };

    return (
        <div className="h-full w-full bg-gray-900 text-white p-4 rounded-lg overflow-x-auto">
            {layout.aisles.map((aisle) => (
                <div key={aisle.id} className="mb-8">
                    <h2 className="text-xl font-bold mb-4 border-b border-gray-700 pb-2">Aisle {aisle.id}</h2>
                    <div className="flex space-x-3">
                        {Array.from({ length: aisle.rackCount }).map((_, i) => {
                            const rackId = `R${i + 1}`;
                            const rackData = inventory?.[aisle.id]?.[rackId];
                            return <Rack key={rackId} aisleId={aisle.id} rackId={rackId} levelsPerRack={layout.levelsPerRack} rackData={rackData} onLevelClick={handleLevelClick} />;
                        })}
                    </div>
                </div>
            ))}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto bg-gray-900 text-white">
                    <DialogHeader>
                        <DialogTitle>Items in {locationView}</DialogTitle>
                    </DialogHeader>

                    {isFetching && <div className="py-4 text-center text-gray-300">Loading...</div>}

                    {!isFetching && data?.scans?.length === 0 && <div className="py-4 text-center text-gray-400">No items found.</div>}

                    {!isFetching && data?.scans?.length > 0 && (
                        <ul className="space-y-3">
                            {data.scans.map((scan) => (
                                <li key={scan._id} className="p-2 rounded bg-gray-800 border border-gray-700">
                                    <div className="text-sm font-medium">Barcode: {scan.barcode}</div>
                                    <div className="text-xs text-gray-400 mt-1">{format(parseISO(scan.createdAt), 'dd MMM yyyy, hh:mm a')}</div>
                                    <img src={'http://localhost:8000/' + scan.preview} className="mt-2 h-20 w-auto rounded object-cover" />
                                </li>
                            ))}
                        </ul>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
