import { cert, initializeApp } from "firebase-admin/app";
import fs from "fs";

const keyPath = fs.existsSync("/etc/secrets/serviceAccountKey.json")
    ? "/etc/secrets/serviceAccountKey.json"
    : "./serviceAccountKey.json";

const serviceAccount = JSON.parse(fs.readFileSync(keyPath, "utf-8"));

export const app = initializeApp({
    credential: cert(serviceAccount),
});