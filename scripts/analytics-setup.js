require("dotenv").config();
const mongo = require("mongodb");
const ProgressBar = require("ascii-progress");

const buildUri = dbName =>
  `${process.env.MONGO_HOST}:${process.env.MONGO_PORT}/${dbName}?socketTimeoutMS=120000`;

setup();
async function setup() {
  const analyticsDb = await mongo.MongoClient.connect(
    buildUri(process.env.MONGO_ANALYTICS_DATABASE)
  ).catch(() => {
    console.log("Failed to connect to Analytics Database.");
    process.exit(1);
  });
  analyticsDb.dropDatabase();
  const sourceDb = await mongo.MongoClient.connect(
    buildUri(process.env.MONGO_DATABASE)
  ).catch(() => {
    console.log("Failed to connect to Game Database.");
    process.exit(1);
  });
  const copyCommand = {
    copydb: 1,
    fromhost: "localhost",
    fromdb: process.env.MONGO_DATABASE,
    todb: process.env.MONGO_ANALYTICS_DATABASE
  };
  console.log(
    `Copying ${process.env.MONGO_DATABASE} into ${process.env
      .MONGO_ANALYTICS_DATABASE}`
  );
  await sourceDb.admin().command(copyCommand)
  .catch(error => {
    console.error("Errored while copying database.");
    console.error(error);
    process.exit(1);
  });

  console.log("Copied successfully.");
  sourceDb.close();

  // Update play sections
  await Promise.all([
    updateCollection(analyticsDb.collection("playSections")),
    updateCollection(analyticsDb.collection("ships")),
    updateCollection(analyticsDb.collection("claimedRewards")),
    updateCollection(analyticsDb.collection("uiNotifications"))
  ]);
  console.log("Done.");
  process.exit(0);
}

/**
 * @param {Collection} collectionName
 **/
function updateCollection(collection) {
  return new Promise(async (resolve, reject) => {
    let requests = [];
    const promises = [];
    const cursor = collection.find({}).snapshot();
    const totalDocs = await collection.count();
    const bar = new ProgressBar({
      schema: `${collection.collectionName} :bar :current/:total :percent :elapseds :etas`,
      total: totalDocs
    });
    let currentDoc = 0;

    cursor.forEach(async doc => {
      currentDoc++;
      requests.push({
        updateOne: {
          filter: { _id: doc._id },
          update: {
            $set: {
              userId: mongo.ObjectId(doc.userId)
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
      if (currentDoc === totalDocs) {
        Promise.all(promises).then(resolve);
      }
    });
  });
}
