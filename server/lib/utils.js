import fs from 'fs/promises';
import path from 'path';
import { logger } from './logger.js';

export const objectId = (value, helpers) => {
    if (!value.match(/^[0-9a-fA-F]{24}$/)) {
        return helpers.message('{{#label}} must be a valid mongo id');
    }
    return value;
};

export async function safeUnlink(relativePath) {
    if (!relativePath) return;
    const absolutePath = path.join(process.cwd(), relativePath);
    try {
        await fs.unlink(absolutePath);
        logger.debug('Deleted:', absolutePath);
    } catch (err) {
        if (err.code === 'ENOENT') {
            logger.warn('File already missing:', absolutePath);
        } else {
            logger.error('Failed to delete:', absolutePath, err);
        }
    }
}
