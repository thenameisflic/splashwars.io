require("dotenv").config();
const mongo = require("mongodb");
const GameConfig = require("../game-config").GameConfig;
const ProgressBar = require("ascii-progress");

mongo.MongoClient.connect(
  `${process.env.MONGO_HOST}:${process.env.MONGO_PORT}/${process.env
    .MONGO_DATABASE}`,
  async (err, db) => {
    const collection = db.collection("users");
    const totalDocs = await collection.count();
    const bar = new ProgressBar({
      schema: `${collection.collectionName} :bar :current/:total :percent :elapseds :etas`,
      total: totalDocs
    });

    let requests = [];
    const promises = [];
    let currentDoc = 0;
    const cursor = collection.find({}).snapshot();

    cursor.forEach(document => {
      currentDoc++;
      requests.push({
        updateOne: {
          filter: { _id: document._id },
          update: {
            $set: {
              "settings.titleId":
                GameConfig.userEvolution[document.level || 0].titleId
            }
          }
        }
      });

      if (currentDoc % 1000 === 0 || currentDoc === totalDocs) {
        const promise = collection.bulkWrite(requests);
        const length = requests.length;
        promise.then(() => bar.tick(length));
        promises.push(promise);
        requests = [];
      }

      if (currentDoc === totalDocs)
        Promise.all(promises).then(() => {
          console.log("Done.");
          process.exit(0);
        });
    });
  }
);
