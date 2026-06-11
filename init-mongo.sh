#!/bin/bash

# Wait for MongoDB to be ready
echo "Waiting for MongoDB to start..."
sleep 5

# Connect to MongoDB and initiate the replica set
mongosh --host localhost:27017 -u "divyam" -p "divyam" --authenticationDatabase "admin" <<EOF
rs.initiate({
  _id: "rs0",
  members: [
    { _id: 0, host: "mongodb:27017" }
  ]
})
rs.status();
EOF

echo "Replica set initialization complete"
