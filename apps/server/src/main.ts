import Fastify from "fastify";
import cors from "@fastify/cors";
import { drizzle } from "drizzle-orm/node-postgres";
import { eq, desc } from "drizzle-orm";
import pg from "pg";
import * as schema from "./db/schema";
import "dotenv/config";

const fastify = Fastify({ logger: true });

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});
const db = drizzle(pool, { schema });

const start = async () => {
  try {
    await fastify.register(cors, {
      origin: "*",
      methods: ["GET", "POST", "PUT", "DELETE"],
    });

    // 1. GET: Fetch sorted vehicles
    fastify.get("/vehicles", async () => {
      return await db
        .select()
        .from(schema.vehicles)
        .orderBy(desc(schema.vehicles.createdAt));
    });

    // 2. POST: Add vehicle with Validation
    fastify.post("/vehicles", async (request, reply) => {
      const body = request.body as any;

      if (!body.ownerName || !body.make || !body.model) {
        return reply.status(400).send({ error: "All fields are required" });
      }

      try {
        const newVehicle = await db
          .insert(schema.vehicles)
          .values({
            make: body.make,
            model: body.model,
            year: Number(body.year),
            ownerName: body.ownerName,
          })
          .returning();
        return newVehicle[0];
      } catch (error) {
        return reply.status(500).send({ error: "Database Insert Failed" });
      }
    });

    // 3. DELETE: Remove record
    fastify.delete("/vehicles/:id", async (request, reply) => {
      const { id } = request.params as { id: string };
      try {
        await db
          .delete(schema.vehicles)
          .where(eq(schema.vehicles.id, Number(id)));
        return { success: true };
      } catch (error) {
        return reply.status(500).send({ error: "Delete Failed" });
      }
    });

    await fastify.listen({ port: 3000, host: "0.0.0.0" });
    console.log("🏁 Backend Live: http://localhost:3000");
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
