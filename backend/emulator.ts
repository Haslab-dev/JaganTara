/**
 * Jagantara Data Ingestor 📡
 * Simplified script for streaming telemetry to existing devices.
 */
async function emulate() {
  const BASE_URL = "http://localhost:4000/api";

  // CONFIGURATION: Set your existing IDs here
  const projectId = "52d35a63-7bd2-4d9e-87c5-8f994ee79bd6";
  const deviceId = "64b6b2e8-d022-4d34-b394-15364a793e7e";

  console.log(
    `🚀 Starting Ingestor for Device: ${deviceId} (Project: ${projectId})`,
  );

  // Start ingestion loop (every 5 seconds)
  console.log("📡 Ingestion active. Sending telemetry every 5s...");

  setInterval(async () => {
    const temp = (20 + Math.random() * 15).toFixed(2); // 20-35 deg
    const hum = (40 + Math.random() * 20).toFixed(2); // 40-60%

    try {
      // Send temp
      await fetch(`${BASE_URL}/telemetry`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deviceId, datastreamId: "v_temp", value: temp }),
      });

      // Send humidity
      await fetch(`${BASE_URL}/telemetry`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deviceId, datastreamId: "v_hum", value: hum }),
      });

      console.log(
        `[${new Date().toLocaleTimeString()}] Sent -> Temp: ${temp}°C, Hum: ${hum}%`,
      );
    } catch (err: any) {
      console.error("❌ Failed to send telemetry:", err.message);
    }
  }, 5000);
}

emulate().catch(console.error);
