import * as Agenda from "agenda";
import { JobType } from "../../shared/enums";

export default class JobQueue {
  public agenda: Agenda;
  onReadyPromise: Promise<boolean>;

  constructor() {
    this.agenda = new Agenda({
      db: {
        address: `${process.env.MONGO_HOST}:${process.env.MONGO_PORT}/${process
          .env.MONGO_DATABASE}`
      }
    });
    this.onReadyPromise = new Promise((resolve, reject) => {
      this.agenda.on("ready", () => {
        resolve();
        this.agenda.start();
      });
    });
  }

  create(type: JobType, data, delay = new Date()) {
    return this.agenda.schedule(delay, type, data);
  }

  define(
    type: JobType,
    callback: (job: Agenda.Job, done: Function) => void,
    concurrency = 20
  ) {
    this.agenda.define(type, { concurrency }, <any>callback);
  }

  jobs(query) {
    return new Promise<Agenda.Job[]>((resolve, reject) => {
      this.agenda.jobs(query, (err, jobs) => {
        if (err) return reject(err);
        resolve(jobs);
      });
    });
  }
}
