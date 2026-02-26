#!/bin/bash
echo "MongoDB restore for 'wams' started."

# Step 1: Drop only the "wams" database
docker exec mongodb mongosh --eval "db.getSiblingDB('wams').dropDatabase();"

# Step 2: Restore only the "wams" database from backup
docker exec mongodb mongorestore --uri="mongodb://localhost:27017" --db wams /data/backup/wams

echo "MongoDB restore for 'wams' completed."
