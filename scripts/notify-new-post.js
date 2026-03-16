require("dotenv").config();
const MongoClient = require("mongodb").MongoClient;

MongoClient.connect(`${process.env.MONGO_HOST}:${process.env.MONGO_PORT}/${process.env.MONGO_DATABASE}`, (err, db) => {
    const cursor = db.collection("users").find({});
    const uiNotifications = db.collection("uiNotifications");
    const promises = [];
    cursor.toArray((err, results) => {
        if (err) {
            console.error(err);
            process.exit(1);
        }
        for (let i = 0; i < results.length; i++) {
            const doc = results[i];
            if (doc) {
                promises.push(uiNotifications.insertOne({
                    component: "POSTS",
                    status: "UNREAD",
                    userId: doc._id.toString(),
                    title: `There have been updates since you last played!`
                }));
            }
        }
        Promise.all(promises)
        .then(() => {
            console.log(`${promises.length} uiNotification created (${results.length} users found).`);
            process.exit(0);
        });
    });
});
