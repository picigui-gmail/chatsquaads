/**
 * Snowflake ID Generator for ChatSquaads (2026)
 * Generates 64-bit unique, time-sortable IDs.
 */
export class Snowflake {
  private static readonly EPOCH = 1704067200000; // 2024-01-01T00:00:00Z
  private static readonly WORKER_ID_BITS = 5;
  private static readonly DATACENTER_ID_BITS = 5;
  private static readonly SEQUENCE_BITS = 12;

  private static readonly MAX_WORKER_ID = -1 ^ (-1 << Snowflake.WORKER_ID_BITS);
  private static readonly MAX_DATACENTER_ID = -1 ^ (-1 << Snowflake.DATACENTER_ID_BITS);

  private static lastTimestamp = -1;
  private static sequence = 0;

  static generate(workerId = 1, datacenterId = 1): string {
    let timestamp = Date.now();

    if (timestamp < Snowflake.lastTimestamp) {
      throw new Error("Clock moved backwards");
    }

    if (timestamp === Snowflake.lastTimestamp) {
      Snowflake.sequence = (Snowflake.sequence + 1) & ((1 << Snowflake.SEQUENCE_BITS) - 1);
      if (Snowflake.sequence === 0) {
        while (timestamp <= Snowflake.lastTimestamp) {
          timestamp = Date.now();
        }
      }
    } else {
      Snowflake.sequence = 0;
    }

    Snowflake.lastTimestamp = timestamp;

    const id = ((BigInt(timestamp - Snowflake.EPOCH)) << BigInt(Snowflake.WORKER_ID_BITS + Snowflake.DATACENTER_ID_BITS + Snowflake.SEQUENCE_BITS)) |
               (BigInt(datacenterId) << BigInt(Snowflake.WORKER_ID_BITS + Snowflake.SEQUENCE_BITS)) |
               (BigInt(workerId) << BigInt(Snowflake.SEQUENCE_BITS)) |
               BigInt(Snowflake.sequence);

    return id.toString();
  }
}
