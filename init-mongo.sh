#!/bin/bash

# Connect to MongoDB and initiate the replica set
mongosh --host mongodb:27017 -u "divyam" -p "divyam" --authenticationDatabase "admin" <<EOF
rs.initiate({
  _id: "rs0",
  members: [
    { _id: 0, host: "localhost:27017" }
  ]
})
rs.status();
EOF
