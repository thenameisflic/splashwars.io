import { User, PlaySection, Experiment, Session, Arena, IdentifiableSession, IdentifiableUser, IdentifiablePlaySection, IdentifiableExperiment, IdentifiableArena } from "../../shared/entities";
import { MongoClient, Db, ObjectID } from "mongodb";
import * as pinoLogger from "pino";
const pino = pinoLogger();

export abstract class DataStore<T, IdentifiableT> {
  connection: Db;
  onLoadedPromise: Promise<boolean>;

  constructor(database: string, public collection: string) {
    this.onLoadedPromise = new Promise((resolve, reject) => {
      MongoClient.connect(
        `${process.env.MONGO_HOST}:${process.env.MONGO_PORT}/${database}`,
        (err, db) => {
          if (err) {
            pino.error(err);
            reject(err);
          }
          this.connection = db;
          resolve(true);
        }
      );
    });
  }

  onLoaded() {
    return this.onLoadedPromise;
  }

  insert(data: T): Promise<IdentifiableT> {
    return new Promise<IdentifiableT>((resolve, reject) => {
      // We have to cast to any because of https://github.com/Microsoft/TypeScript/issues/10727
      this.connection
        .collection(this.collection)
        .insertOne(
          { ...<any>data, createdAt: new Date(), updatedAt: new Date() },
          (err, doc) => {
            if (err) return reject(err);
            else
              return resolve({
                ...doc.ops[0],
                _id: doc.ops[0]._id.toString()
              });
          }
        );
    });
  }

  findAll(
    query: any,
    options?: DataStoreFindAllOpts
  ): Promise<IdentifiableT[]> {
    const dbQuery = { ...query };

    if (
      dbQuery._id &&
      typeof dbQuery._id === "string" &&
      dbQuery._id.trim().length > 0 &&
      dbQuery._id.length === 24
    )
      dbQuery._id = new ObjectID(query._id);
    if (dbQuery._id && dbQuery._id.$in)
      dbQuery._id.$in = dbQuery._id.$in.map(i => new ObjectID(i));
    return new Promise<IdentifiableT[]>((resolve, reject) => {
      const cursor = this.connection.collection(this.collection).find(dbQuery);
      if (options && options.skip) cursor.skip(options.skip);
      if (options && options.limit) cursor.limit(options.limit);
      if (options && options.sort) cursor.sort(options.sort);
      cursor
        .toArray()
        .then(docs => {
          return resolve(
            docs.map(doc => {
              return {
                ...doc,
                _id: doc ? doc._id.toString() : undefined
              };
            })
          );
        })
        .catch(err => {
          return reject(err);
        });
    });
  }

  findOne(query: any): Promise<IdentifiableT> {
    const dbQuery = Object.assign({}, query);
    if (
      dbQuery._id &&
      dbQuery._id.trim().length > 0 &&
      dbQuery._id.length === 24
    )
      dbQuery._id = new ObjectID(query._id);
    if (dbQuery._id && dbQuery._id.$in)
      dbQuery._id.$in = dbQuery._id.$in.map(i => new ObjectID(i));
    return new Promise<IdentifiableT>((resolve, reject) => {
      if (
        dbQuery._id &&
        typeof dbQuery._id === "string" &&
        dbQuery._id.trim().length === 0
      )
        return resolve();
      this.connection
        .collection(this.collection)
        .findOne(dbQuery, (err, doc) => {
          if (err) return reject(err);
          if (doc) {
            return resolve({
              ...doc,
              _id: doc ? doc._id.toString() : undefined
            });
          }
          return resolve(doc);
        });
    });
  }

  updateOne(
    query: any,
    update: DataStoreUpdate,
    options: DataStoreUpdateOpts = {}
  ): Promise<IdentifiableT> {
    if (!query._id) delete query._id;
    const dbQuery = Object.assign({}, query);
    if (
      dbQuery._id &&
      dbQuery._id.trim().length > 0 &&
      dbQuery._id.length === 24
    )
      dbQuery._id = new ObjectID(query._id);
    else {
      // we have no id: we must insert
      return this.insert(<T>update.$set);
    }
    return new Promise<IdentifiableT>((resolve, reject) => {
      this.connection
        .collection(this.collection)
        .findOneAndUpdate(
          dbQuery,
          update,
          Object.assign({}, options, { returnOriginal: false, upsert: true }),
          (err, docs) => {
            if (err) return reject(err);
            return resolve(
              Object.assign({}, docs.value, {
                _id: docs.value._id.toString()
              })
            );
          }
        );
    });
  }

  updateAll(
    query: any,
    update: DataStoreUpdate,
    options: DataStoreUpdateOpts = {}
  ): Promise<number> {
    if (!query._id) delete query._id;
    const dbQuery = Object.assign({}, query);
    if (dbQuery._id && dbQuery._id.$in)
      dbQuery._id.$in = dbQuery._id.$in.map(i => new ObjectID(i));
    return new Promise<number>((resolve, reject) => {
      this.connection
        .collection(this.collection)
        .updateMany(
          dbQuery,
          update,
          Object.assign({}, options, { returnOriginal: false, upsert: false }),
          (err, docs) => {
            if (err) return reject(err);
            return resolve(docs.modifiedCount);
          }
        );
    });
  }
}

export class UserStore extends DataStore<User, IdentifiableUser> {
  constructor() {
    super(process.env.MONGO_DATABASE, "users");
  }
}

export class PlaySectionStore extends DataStore<PlaySection, IdentifiablePlaySection> {
  constructor() {
    super(process.env.MONGO_DATABASE, "playSections");
  }
}

export class ShipStore extends DataStore<any, any> {
  constructor() {
    super(process.env.MONGO_DATABASE, "ships");
  }
}

export class UINotificationStore extends DataStore<any, any> {
  constructor() {
    super(process.env.MONGO_DATABASE, "uiNotifications");
  }
}

export class PostStore extends DataStore<any, any> {
  constructor() {
    super(process.env.MONGO_DATABASE, "posts");
  }
}

export class SurveyAnswerStore extends DataStore<any, any> {
  constructor() {
    super(process.env.MONGO_DATABASE, "surveyAnswers");
  }
}

export class ClaimedRewardStore extends DataStore<any, any> {
  constructor() {
    super(process.env.MONGO_DATABASE, "claimedRewards");
  }
}

export class ExperimentStore extends DataStore<Experiment, IdentifiableExperiment> {
  constructor() {
    super(process.env.MONGO_DATABASE, "experiments");
  }
}

export class SessionStore extends DataStore<Session, IdentifiableSession> {
  constructor() {
    super(process.env.MONGO_DATABASE, "sessions");
  }
}

export class ArenaStore extends DataStore<Arena, IdentifiableArena> {
  constructor() {
    super(process.env.MONGO_DATABASE, "arenas");
  }
}

export interface GameStores {
  users: UserStore;
  playSections: PlaySectionStore;
  ships: ShipStore;
  uiNotifications: UINotificationStore;
  posts: PostStore;
  surveyAnswers: SurveyAnswerStore;
  claimedRewards: ClaimedRewardStore;
  experiments: ExperimentStore;
  sessions: SessionStore;
  arenas: ArenaStore;
}

export interface DataStoreQuery {
  _id?: string;
}

export interface DataStoreUpdate {
  $set?: Object;
  $push?: Object;
  $pull?: Object;
  $inc?: Object;
}

export interface DataStoreUpdateOpts {
  upsert?: boolean;
  returnUpdatedDocs?: boolean;
  multi?: boolean;
}

export interface DataStoreFindAllOpts  { skip?: number; limit: number; sort: any }