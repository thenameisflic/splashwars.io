require("dotenv").config();
const mongo = require("mongodb");

mongo.MongoClient.connect(`${process.env.MONGO_HOST}:${process.env.MONGO_PORT}/${process.env.MONGO_DATABASE}`, (err, db) => {
    const requests = [];
    const cursor = db.collection("users").find({}).snapshot();

    cursor.count((err, total) => {
        cursor.forEach(document => { 
            requests.push( { 
                "updateOne": {
                    "filter": { "_id": document._id },
                    "update": { "$set": {
                        "auth.facebookId": document.facebookId ? document.facebookId : null
                    } }
                }
            });

            console.log({total, requests: requests.length});
            if (requests.length === total) {
                db.collection("users").bulkWrite(requests)
                .then(({matchedCount, modifiedCount, insertedCount}) => {
                    console.log({matchedCount, modifiedCount, insertedCount});
                    process.exit(0);
                });
            }
        });
    });
});
