require("dotenv").config();
import { seed } from "faker";

const n = Number(process.env.TEST_SEED) || Date.now();
seed(n);
console.log("Using seed " + n);
