/**
 * Jagantara Complete Logic Flow Engine Smoke Test 🚀
 * Generates continuous dummy data routed through all major ReactFlow nodes
 * (Telemetry In -> Condition -> Transform -> Notify -> Virtual Out).
 */

async function runFlowTest() {
  const BASE_URL = "http://localhost:4000/api";

  const projectId = "52d35a63-7bd2-4d9e-87c5-8f994ee79bd6";
  const deviceId = "0c2beb00-af21-4c5f-8f7f-606d26cb69d6";
  const flowId = "1069506a-4dd4-4e3e-a689-0ec73c1e11cc";

  console.log("==========================================");
  console.log("🔥  JAGANTARA FLOW ENGINE SMOKE TEST  🔥");
  console.log("==========================================");

  // Initialize a complex flow
  try {
    const flowRes = await fetch(`${BASE_URL}/flows/${flowId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        config: {
          nodes: [
            {
              id: "node-1",
              type: "telemetry_in",
              data: {
                type: "telemetry_in",
                config: { datastreamId: "v_temp" },
              },
            },
            {
              id: "node-2",
              type: "condition",
              data: {
                type: "condition",
                config: { operator: ">", threshold: "25" },
              },
            },
            {
              id: "node-3",
              type: "transform",
              data: { type: "transform", config: { expression: "value * 2" } },
            },
            {
              id: "node-4",
              type: "notify",
              data: {
                type: "notify",
                config: {
                  message:
                    "CRITICAL: Temp exceeded threshold! Processed value: {{value}}",
                },
              },
            },
            {
              id: "node-5",
              type: "telemetry_out",
              data: {
                type: "telemetry_out",
                config: { datastreamId: "v_temp_doubled" },
              },
            },
          ],
          edges: [
            { id: "e1-2", source: "node-1", target: "node-2" },
            { id: "e2-3", source: "node-2", target: "node-3" },
            { id: "e3-4", source: "node-3", target: "node-4" },
            { id: "e3-5", source: "node-3", target: "node-5" },
          ],
        },
      }),
    });
    if (flowRes.ok) console.log("✅ Flow configuration injected successfully!");
  } catch (err: any) {
    console.error("❌ Failed to reach backend for flow config:", err.message);
  }

  console.log("⏱ Firing telemetry logic spikes every 3s...");

  setInterval(async () => {
    // Generate data alternating between passing the condition (> 25) and failing the condition (< 25)
    // to prove the Flow Engine respects graph logic gates.
    const willTrip = Math.random() > 0.5;
    const temp = willTrip
      ? (28 + Math.random() * 5).toFixed(1)
      : (18 + Math.random() * 5).toFixed(1);

    try {
      console.log(`\n\n-------------------`);
      console.log(`📡 TX -> Temp: ${temp}°C`);
      await fetch(`${BASE_URL}/telemetry`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deviceId, datastreamId: "v_temp", value: temp }),
      });
    } catch (err: any) {
      console.error(`❌ Transmission Failed:`, err.message);
    }
  }, 3000);
}

runFlowTest().catch(console.error);
