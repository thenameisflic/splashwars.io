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
      const medals = [];
      const userAuth = { ...document.auth };
      const userShips = document.ships || [];
      const userSkills = document.skills || [];
      if (userAuth.username) medals.push(1);
      if (userShips.length > 0) medals.push(2);
      if (userSkills.length > 0) medals.push(3);
      if (document.level >= 4) medals.push(4);
      if (document.level >= 9) medals.push(5);
      requests.push({
        updateOne: {
          filter: { _id: document._id },
          update: {
            $set: {
              medals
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
