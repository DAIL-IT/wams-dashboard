import ProductStats from '@/components/inventory/product-stats';
import Products from '@/components/inventory/products';
import React from 'react';
import { Sparklines, SparklinesCurve } from 'react-sparklines';

const Inventory = ({}) => {
    return (
        <div className="flex flex-col gap-5 mt-10">
            <ProductStats />
            <Products />
        </div>
    );
};

export default Inventory;
