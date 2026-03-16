import { DataStore } from "../../../src/server/stores/datastores";
import * as faker from "faker";
import { expect } from "chai";

interface TestEntity {
  strValue: string;
  arrValue: number[];
  numValue: number;
  dateValue: Date;
}

class TestStore extends DataStore<TestEntity> {
  constructor() {
    super("tanksplash-test", "testEntity");
  }
}

function getTestEntity(): TestEntity {
  return {
    strValue: faker.hacker.phrase(),
    arrValue: [
      faker.random.number(),
      faker.random.number(),
      faker.random.number()
    ],
    numValue: faker.random.number(),
    dateValue: faker.date.recent()
  };
}

xdescribe("DataStore", () => {
  const db = new TestStore();

  it("should call onLoad", done => {
    const db = new TestStore();
    db.onLoaded().then(() => done());
  });

  describe("insert", () => {
    it("should return inserted doc", done => {
      const e = getTestEntity();
      db.onLoaded().then(() => {
        db
          .insert(e)
          .then(doc => {
            delete (<any>doc)._id;
            delete (<any>e)._id;
            expect(doc).to.eql(e);
            done();
          })
          .catch(done);
      });
    });

    it("inserted doc should have _id property", done => {
      db.onLoaded().then(() => {
        db.insert(getTestEntity()).then((doc: any) => {
          expect(doc._id).to.be.a("string");
          done();
        });
      });
    });
  });

  describe("update", () => {
    it("should return updated doc", done => {
      const e = <any>getTestEntity();
      db
        .insert(e)
        .then((doc: any) => {
          const upd = {
            $set: {
              strValue: "hello"
            }
          };
          db
            .updateOne({ _id: doc._id }, upd)
            .then((final: any) => {
              delete final._id;
              delete e._id;
              expect(final).to.eql({ ...e, strValue: "hello" });
              done();
            })
            .catch(done);
        })
        .catch(done);
    });

    it("should upsert if _id is falsy", done => {
      const e = getTestEntity();
      db.updateOne({ _id: null }, { $set: { ...e } }).then((doc: any) => {
        expect(doc._id).to.be.a("string");
        delete doc._id;
        delete (<any>e)._id;
        expect(doc).to.eql(e);
        done();
      });
    });
  });

  describe("findOne", () => {
    it("should return previously inserted doc", () => {});
  });
});
