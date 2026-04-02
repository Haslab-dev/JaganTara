import { db } from "../db";
import { telemetry } from "../db/schema";

interface TelemetryItem {
  deviceId: string;
  datastreamId: string;
  value: string;
  timestamp: Date;
}

export class TelemetryStore {
  private buffer: TelemetryItem[] = [];
  private maxBufferSize = process.env.NODE_ENV === "test" ? 1 : 10;
  private flushInterval = process.env.NODE_ENV === "test" ? 50 : 2000;
  private timer: any = null;

  constructor() {
    this.startTimer();
  }

  private startTimer() {
    this.timer = setInterval(() => {
      this.flush();
    }, this.flushInterval);
  }

  async push(item: TelemetryItem) {
    this.buffer.push(item);
    if (this.buffer.length >= this.maxBufferSize) {
      this.flush();
    }
  }

  async flush() {
    if (this.buffer.length === 0) return;

    const itemsToSave = [...this.buffer];
    this.buffer = [];

    try {
      // Drizzle handles batch insert efficiently
      await db.insert(telemetry).values(
        itemsToSave.map((i) => ({
          deviceId: i.deviceId,
          datastreamId: i.datastreamId,
          value: i.value,
          timestamp: i.timestamp,
        })),
      );
      console.log(
        `[TelemetryStore] Saved ${itemsToSave.length} records to database.`,
      );
    } catch (error) {
      console.error(
        "[TelemetryStore] CRITICAL: Failed to flush telemetry:",
        error,
      );
      // Re-add items to buffer so we don't lose data
      this.buffer.push(...itemsToSave);
    }
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}

export const telemetryStore = new TelemetryStore();
