/**
 * Jagantara Complete Smoke Test 🚀
 * Generates continuous dummy data to verify the complete E2E ingestion pipeline,
 * triggering visual updates on the dashbaord and triggering flows.
 */

async function runSmokeTest() {
  const BASE_URL = "http://localhost:4000/api";

  const projectId = "52d35a63-7bd2-4d9e-87c5-8f994ee79bd6";
  const deviceId = "0c2beb00-af21-4c5f-8f7f-606d26cb69d6";
  const dashboardId = "339aeb22-9ac5-4735-8ce8-3910a5109987";
  const flowId = "1069506a-4dd4-4e3e-a689-0ec73c1e11cc";

  console.log("==========================================");
  console.log("🔥  JAGANTARA SMOKE TEST INIT FIRE  🔥");
  console.log("==========================================");
  console.log(`Target Project:   ${projectId}`);
  console.log(`Target Device:    ${deviceId}`);
  console.log(`Target Dashboard: ${dashboardId}`);
  console.log(`Target Flow:      ${flowId}`);
  console.log("==========================================");

  // Initial Check (Verify if Project and Device exist)
  try {
    const projectRes = await fetch(`${BASE_URL}/projects/${projectId}`);
    if (!projectRes.ok)
      console.warn("⚠️ Warning: Project might not exist yet!");
    else console.log("✅ Project check passed!");
  } catch (err: any) {
    console.error("❌ Failed to reach backend:", err.message);
    return;
  }

  // Initialize flow configuration
  try {
    const flowRes = await fetch(`${BASE_URL}/flows/${flowId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        config: {
          nodes: [
            {
              id: "node-1",
              type: "datastream_input",
              datastreamId: "v_temp", // The engine looks for this exact key since we updated it
              label: "Temperature Input",
            },
          ],
        },
      }),
    });
    if (flowRes.ok) console.log("✅ Flow configuration injected successfully!");
    else console.warn("⚠️ Warning: Could not inject flow configuration.");
  } catch (err: any) {
    console.error("❌ Failed to reach backend for flow config:", err.message);
  }

  console.log("⏱ Starting continuous telemetry broadcast every 2.5s...");

  let cycleCounter = 0;

  setInterval(async () => {
    cycleCounter++;
    // Generate realistic fluctuating data
    const temp = (
      22 +
      Math.sin(cycleCounter * 0.5) * 5 +
      Math.random() * 2
    ).toFixed(1); // 17 - 29
    const hum = (
      55 +
      Math.cos(cycleCounter * 0.3) * 10 +
      Math.random() * 5
    ).toFixed(1); // 45 - 70
    const switchState = cycleCounter % 10 < 5 ? "1" : "0"; // Toggles every 5 cycles

    // Simulate flow logic trigger condition: Critical Temp
    const isCritical = parseFloat(temp) > 27.5;

    try {
      // 1. Send Temperature
      await fetch(`${BASE_URL}/telemetry`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deviceId, datastreamId: "v_temp", value: temp }),
      });

      // 2. Send Humidity
      await fetch(`${BASE_URL}/telemetry`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deviceId, datastreamId: "v_hum", value: hum }),
      });

      // 3. Send Boolean Switch state to test boolean-based widgets
      await fetch(`${BASE_URL}/telemetry`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deviceId,
          datastreamId: "v_switch",
          value: switchState,
        }),
      });

      const timeStr = new Date().toLocaleTimeString();
      let logOutput = `[${timeStr}] 📡 TX -> Temp: ${temp}°C | Hum: ${hum}% | Switch: ${switchState}`;

      if (isCritical) {
        logOutput += ` 🚨 [Simulated Critical Flow Trigger!]`;
      }

      console.log(logOutput);
    } catch (err: any) {
      console.error(
        `[${new Date().toLocaleTimeString()}] ❌ Transmission Failed:`,
        err.message,
      );
    }
  }, 2500);
}

runSmokeTest().catch(console.error);
