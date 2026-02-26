import React from 'react';
import { Sparklines, SparklinesCurve } from 'react-sparklines';

const Stats = ({}) => {
    return (
        <div className="flex flex-col">
            <div className="stats grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="bg-white flex flex-col justify-between rounded-md p-5 text-sm min-h-[100px] gap-5 shadow border border-neutral-200">
                    <div>
                        <span className="text-black font-medium">Incoming Images</span> <span className="text-gray-500">/ Day</span>
                    </div>
                    <div className="flex justify-between items-end">
                        <div className="val font-bold text-2xl">100</div>
                        <Sparklines data={[1, 10, 5, 15, 20, 15, 25]} svgWidth={200}>
                            <SparklinesCurve color="#FFB823" />
                        </Sparklines>
                    </div>
                </div>
                <div className="bg-white flex flex-col justify-between rounded-md p-5 text-sm min-h-[100px] gap-5 shadow border border-neutral-200">
                    <div>
                        <span className="text-black font-medium">Valid Detections</span> <span className="text-gray-500">/ Day</span>
                    </div>
                    <div className="flex justify-between items-end">
                        <div className="val font-bold text-2xl">20</div>
                        <Sparklines data={[25, 10, 5, 15, 20, 15, 25]} svgWidth={200}>
                            <SparklinesCurve color="#5E936C" />
                        </Sparklines>
                    </div>
                </div>
                <div className="bg-white flex flex-col justify-between rounded-md p-5 text-sm min-h-[100px] gap-5 shadow border border-neutral-200">
                    <div>
                        <span className="text-black font-medium">Missed Detections</span> <span className="text-gray-500">/ Day</span>
                    </div>
                    <div className="flex justify-between items-end">
                        <div className="val font-bold text-2xl">80</div>
                        <Sparklines data={[1, 10, 5, 15, 20, 15, 25]} svgWidth={200}>
                            <SparklinesCurve color="#DC3C22" />
                        </Sparklines>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Stats;
