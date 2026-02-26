import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Box, Grid, DragControls } from '@react-three/drei';

// --- 3D Components --- //

function Rack({ position, levels }) {
    const RACK_HEIGHT = 5,
        RACK_WIDTH = 2,
        RACK_DEPTH = 2;
    return (
        <Box args={[RACK_WIDTH, RACK_HEIGHT, RACK_DEPTH]} position={position}>
            <meshStandardMaterial color="#6B7280" />
        </Box>
    );
}

function Aisle({ aisleData, levelsPerRack, onPositionUpdate }) {
    const groupRef = useRef();

    const RACK_WIDTH = 2,
        RACK_SPACING = 1;
    const aisleWidth = aisleData.rackCount * (RACK_WIDTH + RACK_SPACING) - RACK_SPACING;

    return (
        <DragControls
            axisLock="y"
            onDragEnd={() => {
                // Update the React state only when the drag is complete.
                const pos = groupRef.current.position;
                const snappedX = Math.round(pos.x / 2) * 2;
                const snappedZ = Math.round(pos.z / 2) * 2;

                // Only call the state update handler. React's re-render
                // will correctly position the object.
                onPositionUpdate(aisleData.id, { x: snappedX, z: snappedZ });
            }}
        >
            {/* The position of this group is now driven purely by React state */}
            <group ref={groupRef} position={[aisleData.position.x, 0, aisleData.position.z]} castShadow>
                <Text position={[aisleWidth / 2 - RACK_WIDTH / 2, 6, 0]} fontSize={0.8} color="white">
                    Aisle {aisleData.label}
                </Text>
                {Array.from({ length: aisleData.rackCount }).map((_, i) => (
                    <Rack key={i} levels={levelsPerRack} position={[i * (RACK_WIDTH + RACK_SPACING), 2.5, 0]} />
                ))}
            </group>
        </DragControls>
    );
}

function LayoutPreview({ layoutConfig, onUpdateAislePosition }) {
    return (
        <div className="w-full h-[500px] bg-gray-900 rounded-lg mt-4 border border-gray-700">
            <Canvas shadows camera={{ position: [20, 30, 20], fov: 50 }}>
                <ambientLight intensity={0.7} />
                <directionalLight position={[10, 20, 5]} castShadow intensity={1.2} />
                <OrbitControls makeDefault />
                <Grid infiniteGrid args={[10, 100]} sectionColor={'#4A5568'} cellColor={'#2D3748'} />

                {layoutConfig.aisles.map((aisle) => (
                    <Aisle key={aisle.id} aisleData={aisle} levelsPerRack={layoutConfig.levelsPerRack} onPositionUpdate={onUpdateAislePosition} />
                ))}
            </Canvas>
        </div>
    );
}

// --- Main Builder Component --- //
export default function WarehouseBuilder() {
    const [aisles, setAisles] = useState([{ id: 1, rackCount: 4, label: '1', position: { x: 0, z: 0 } }]);
    const [levelsPerRack, setLevelsPerRack] = useState(3);
    const [generatedConfig, setGeneratedConfig] = useState(null);
    const [isPreviewing, setIsPreviewing] = useState(false);

    const handleAddAisle = () => {
        const nextId = aisles.length > 0 ? Math.max(...aisles.map((a) => a.id)) + 1 : 1;
        const nextLabel = (aisles.length + 1).toString();
        const newPosition = { x: (aisles.length % 4) * 10 - 15, z: Math.floor(aisles.length / 4) * 10 };
        setAisles([...aisles, { id: nextId, rackCount: 4, label: nextLabel, position: newPosition }]);
    };

    // Logic Change: Wrap the handler in useCallback to stabilize the function
    // passed to the 3D components. This prevents stale closures.
    const handleUpdateAislePosition = useCallback((id, newPosition) => {
        setAisles((currentAisles) => currentAisles.map((aisle) => (aisle.id === id ? { ...aisle, position: newPosition } : aisle)));
    }, []); // Empty dependency array is correct because we use the functional update form of setAisles.

    const handleGenerateConfig = () => {
        const config = {
            zoneId: 'Z1',
            levelsPerRack: levelsPerRack,
            aisles: aisles.map((aisle) => ({
                id: `A${aisle.label}`,
                rackCount: aisle.rackCount,
                position: aisle.position,
            })),
        };
        setGeneratedConfig(JSON.stringify(config, null, 2));
    };

    const handleRemoveAisle = (idToRemove) => setAisles(aisles.filter((aisle) => aisle.id !== idToRemove));
    const handleRackCountChange = (id, value) => {
        setAisles(aisles.map((aisle) => (aisle.id === id ? { ...aisle, rackCount: parseInt(value, 10) || 0 } : aisle)));
    };

    return (
        <div className="w-full min-h-screen bg-gray-900 text-white p-8 font-sans">
            <div className="max-w-6xl mx-auto">
                <h1 className="text-3xl font-bold text-cyan-400 mb-6">Interactive Warehouse Layout Builder</h1>

                <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
                    <div className="flex justify-between items-center">
                        <h2 className="text-xl font-semibold mb-4">1. Layout Configuration</h2>
                        <button
                            onClick={() => setIsPreviewing(!isPreviewing)}
                            className={`px-4 py-2 rounded-md font-semibold transition-colors ${isPreviewing ? 'bg-yellow-500 hover:bg-yellow-600' : 'bg-blue-600 hover:bg-blue-700'}`}
                        >
                            {isPreviewing ? 'Back to Config' : 'Show 3D Preview'}
                        </button>
                    </div>

                    {!isPreviewing && (
                        <>
                            <div className="mb-6 mt-4">
                                <label className="block text-gray-300 mb-2 font-semibold">Default Levels per Rack</label>
                                <input
                                    type="number"
                                    value={levelsPerRack}
                                    onChange={(e) => setLevelsPerRack(parseInt(e.target.value, 10) || 1)}
                                    className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 text-white"
                                    min="1"
                                />
                            </div>

                            <div className="mb-4">
                                <h3 className="text-lg font-semibold text-gray-300 mb-3">Aisles</h3>
                                <div className="space-y-4">
                                    {aisles.map((aisle) => (
                                        <div key={aisle.id} className="flex items-center space-x-4 bg-gray-700/50 p-3 rounded-md">
                                            <span className="font-bold text-cyan-500 w-24">Aisle {aisle.label}</span>
                                            <label className="text-gray-400">Racks:</label>
                                            <input
                                                type="number"
                                                value={aisle.rackCount}
                                                onChange={(e) => handleRackCountChange(aisle.id, e.target.value)}
                                                className="w-24 bg-gray-600 border border-gray-500 rounded-md p-1 text-center"
                                                min="1"
                                            />
                                            <button onClick={() => handleRemoveAisle(aisle.id)} className="ml-auto px-3 py-1 bg-red-600 hover:bg-red-700 rounded-md text-sm">
                                                Remove
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <button onClick={handleAddAisle} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-md font-semibold transition-colors">
                                + Add Aisle
                            </button>
                        </>
                    )}

                    {isPreviewing && (
                        <div>
                            <h2 className="text-xl font-semibold my-4">2. Drag Aisles to Position</h2>
                            <LayoutPreview layoutConfig={{ aisles, levelsPerRack }} onUpdateAislePosition={handleUpdateAislePosition} />
                        </div>
                    )}
                </div>

                <div className="mt-6">
                    <button onClick={handleGenerateConfig} className="w-full px-4 py-3 bg-green-600 hover:bg-green-700 rounded-md font-bold text-lg transition-colors">
                        Generate & Export Layout Configuration
                    </button>
                </div>

                {generatedConfig && (
                    <div className="mt-6 bg-gray-800 p-4 rounded-lg shadow-lg">
                        <h3 className="text-lg font-semibold text-gray-300 mb-2">Generated JSON</h3>
                        <pre className="bg-gray-900 p-4 rounded-md text-cyan-300 overflow-x-auto text-sm">
                            <code>{generatedConfig}</code>
                        </pre>
                    </div>
                )}
            </div>
        </div>
    );
}
