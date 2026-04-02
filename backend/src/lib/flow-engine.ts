import { db } from "../db";
import { flows, datastreams, telemetry } from "../db/schema";
import { eq } from "drizzle-orm";

interface FlowEvent {
  deviceId: string;
  datastreamId: string;
  value: any;
  timestamp: Date;
}

export async function processFlows(event: FlowEvent) {
  // 1. Find the datastream details (using deviceId and key)
  const ds = await db.query.datastreams.findFirst({
    where: (d, { eq, and }) =>
      and(eq(d.deviceId, event.deviceId), eq(d.key, event.datastreamId)),
    with: {
      device: true,
    },
  });

  if (!ds) return;

  // 2. Fetch all flows for this project
  const projectFlows = await db.query.flows.findMany({
    where: eq(flows.projectId, ds.device.projectId),
  });

  for (const flow of projectFlows) {
    const config = flow.config as any;
    if (!config || !config.nodes) continue;

    // ReactFlow structure: node.data.type holds the actual node class
    // Find trigger nodes
    const triggerNodes = config.nodes.filter(
      (n: any) =>
        n.data?.type === "telemetry_in" &&
        n.data?.config?.datastreamId === event.datastreamId,
    );

    if (triggerNodes.length === 0) continue;

    console.log(
      `\n⚡️ [Flow Engine] Starting flow "${flow.name}" (triggered by: ${ds.key} = ${event.value})`,
    );

    // Graph Traversal Execution
    const executeNode = async (
      nodeId: string,
      value: any,
      deviceId: string,
    ) => {
      const node = config.nodes.find((n: any) => n.id === nodeId);
      if (!node || !node.data) return;

      const type = node.data.type;
      const nodeConfig = node.data.config || {};
      let nextValue = value;

      try {
        if (type === "condition") {
          const operator = nodeConfig.operator || ">";
          const threshold = parseFloat(nodeConfig.threshold || "0");
          const numericVal = parseFloat(value);

          let pass = false;
          if (operator === ">") pass = numericVal > threshold;
          else if (operator === "<") pass = numericVal < threshold;
          else if (operator === "==") pass = numericVal === threshold;
          else if (operator === "!=") pass = numericVal !== threshold;

          console.log(
            `  [Condition] ${numericVal} ${operator} ${threshold} -> ${pass ? "PASS" : "FAIL"}`,
          );
          if (!pass) return; // Halt execution path
        } else if (type === "transform") {
          const expr = nodeConfig.expression || "value";
          // Security note: In a real prod app, use isolated VM (e.g. strict VM2) instead of Function
          const f = new Function("value", `return Number(${expr})`);
          nextValue = f(value);
          console.log(`  [Transform] f(${value}) -> ${nextValue}`);
        } else if (type === "notify") {
          const msg = (nodeConfig.message || "Alert").replace(
            "{{value}}",
            value,
          );
          console.log(`  🔔 [NOTIFICATION TRIGGERED]: ${msg}`);
        } else if (type === "webhook") {
          console.log(`  🌐 [WEBHOOK TRIGGERED]: (not implemented)`);
        } else if (type === "telemetry_out") {
          const targetKey = nodeConfig.datastreamId;
          if (targetKey && targetKey !== event.datastreamId) {
            console.log(
              `  💾 [TELEMETRY OUT] Injecting virtual stream: ${targetKey} = ${value}`,
            );
            // Fire back into the system (this will recursive-loop if you bounce between 2 tags, careful)
            fetch("http://localhost:4000/api/telemetry", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                deviceId,
                datastreamId: targetKey,
                value: String(value),
              }),
            }).catch((e) => console.error("Flow Telemetry loopback error", e));
          }
        }

        // Find and trigger connected downstream nodes
        const edges = config.edges || [];
        const nextEdges = edges.filter((e: any) => e.source === nodeId);

        for (const edge of nextEdges) {
          await executeNode(edge.target, nextValue, deviceId);
        }
      } catch (err: any) {
        console.error(`  ❌ [Flow Engine] Error in node ${type}:`, err.message);
      }
    };

    // Bootstrap execution from each matching trigger node
    for (const startNode of triggerNodes) {
      await executeNode(startNode.id, event.value, event.deviceId);
    }
  }
}
