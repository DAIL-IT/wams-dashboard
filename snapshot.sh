#!/bin/bash
echo "MongoDB backup for 'wams' started."

# Run mongodump inside container (dump only the 'wams' database to /data/backup/wams)
docker exec mongodb mongodump --uri="mongodb://localhost:27017" --db wams --out /data/backup

echo "MongoDB backup for 'wams' completed."
