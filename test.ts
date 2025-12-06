import { db } from "./db";
import { profiles } from "./db/schema";

async function test() {
  const result = await db.select().from(profiles).limit(1);
  console.log(result);
}

test();
