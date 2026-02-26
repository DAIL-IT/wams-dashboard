import React from 'react';

const ProductStats = ({}) => {
    return (
        <div className="flex flex-col">
            <div className="stats grid grid-cols-1 gap-5">
                <div className="bg-white flex flex-col justify-between rounded-md p-5 text-sm min-h-[100px] gap-5 shadow-sm border border-gray-300">
                    <span className="text-black font-medium">Products Listed</span>
                    <div className="val font-bold text-2xl">100</div>
                </div>
            </div>
        </div>
    );
};

export default ProductStats;
