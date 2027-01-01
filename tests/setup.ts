import fs from "fs";
import dotenv from "dotenv";

if (!fs.existsSync(".env.test")) {
  throw new Error("Missing .env.test. Create it with the test database URLs.");
}

const real = fs.existsSync(".env")
  ? dotenv.parse(fs.readFileSync(".env"))
  : {};
const test = dotenv.parse(fs.readFileSync(".env.test"));

if (!test.DATABASE_URL) {
  throw new Error(".env.test must contain DATABASE_URL.");
}
if (!test.DIRECT_URL) {
  throw new Error(".env.test must contain DIRECT_URL (the non-pooled address).");
}

const host = (url: string) => new URL(url).host;

// Never run tests against the real database
if (real.DATABASE_URL && host(real.DATABASE_URL) === host(test.DATABASE_URL)) {
  throw new Error(
    "Refusing to run tests: DATABASE_URL in .env.test matches the real database."
  );
}
if (real.DIRECT_URL && host(real.DIRECT_URL) === host(test.DIRECT_URL)) {
  throw new Error(
    "Refusing to run tests: DIRECT_URL in .env.test matches the real database."
  );
}

// Tests use the direct (non-pooled) address, which Prisma handles reliably
process.env.DATABASE_URL = test.DIRECT_URL;
process.env.DIRECT_URL = test.DIRECT_URL;
process.env.JWT_SECRET = "test-secret-not-real";
process.env.CLIENT_URL = "http://localhost:3000";