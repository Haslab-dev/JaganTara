const BASE_URL = "http://localhost:4000/api";

export const api = {
  projects: {
    list: () => fetch(`${BASE_URL}/projects`).then((r) => r.json()),
    get: (id: string) =>
      fetch(`${BASE_URL}/projects/${id}`).then((r) => {
        if (!r.ok) throw new Error("Project not found");
        return r.json();
      }),

    create: (data: { name: string; description?: string }) =>
      fetch(`${BASE_URL}/projects`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }).then((r) => r.json()),
    update: (id: string, data: { name?: string; description?: string }) =>
      fetch(`${BASE_URL}/projects/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }).then((r) => r.json()),
    delete: (id: string) =>
      fetch(`${BASE_URL}/projects/${id}`, { method: "DELETE" }).then((r) =>
        r.json(),
      ),
    telemetry: (id: string) =>
      fetch(`${BASE_URL}/projects/${id}/telemetry`).then((r) => r.json()),
    devices: (id: string) =>
      fetch(`${BASE_URL}/projects/${id}/devices`).then((r) => r.json()),
    createDevice: (projectId: string, data: { name: string; type: string }) =>
      fetch(`${BASE_URL}/projects/${projectId}/devices`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }).then((r) => r.json()),
    dashboards: (id: string) =>
      fetch(`${BASE_URL}/projects/${id}/dashboards`).then((r) => r.json()),
    createDashboard: (
      projectId: string,
      data: { name: string; type: string; config: any },
    ) =>
      fetch(`${BASE_URL}/projects/${projectId}/dashboards`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }).then((r) => r.json()),
    logs: (projectId: string) =>
      fetch(`${BASE_URL}/projects/${projectId}/telemetry`).then((r) =>
        r.json(),
      ),
    flows: (projectId: string) =>
      fetch(`${BASE_URL}/projects/${projectId}/flows`).then((r) => r.json()),
    createFlow: (projectId: string, data: { name: string; config?: any }) =>
      fetch(`${BASE_URL}/projects/${projectId}/flows`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }).then((r) => r.json()),
  },

  dashboards: {
    get: (id: string, token?: string) =>
      fetch(
        `${BASE_URL}/dashboards/${id}${token ? `?token=${token}` : ""}`,
      ).then((r) => r.json()),
    update: (
      id: string,
      data: { name?: string; config?: any; isPublic?: boolean },
    ) =>
      fetch(`${BASE_URL}/dashboards/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }).then((r) => r.json()),
    delete: (id: string) =>
      fetch(`${BASE_URL}/dashboards/${id}`, { method: "DELETE" }).then((r) =>
        r.json(),
      ),
  },

  devices: {
    createDatastream: (deviceId: string, data: any) =>
      fetch(`${BASE_URL}/devices/${deviceId}/datastreams`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }).then((r) => r.json()),
    update: (id: string, data: { name?: string; type?: string }) =>
      fetch(`${BASE_URL}/devices/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }).then((r) => r.json()),
    delete: (id: string) =>
      fetch(`${BASE_URL}/devices/${id}`, { method: "DELETE" }).then((r) =>
        r.json(),
      ),
  },
  telemetry: {
    send: (data: { deviceId: string; datastreamId: string; value: string }) =>
      fetch(`${BASE_URL}/telemetry`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }).then((r) => r.json()),
  },
  flows: {
    list: (projectId: string) =>
      fetch(`${BASE_URL}/projects/${projectId}/flows`).then((r) => r.json()),
    get: (id: string) => fetch(`${BASE_URL}/flows/${id}`).then((r) => r.json()),
    create: (projectId: string, data: { name: string; config?: any }) =>
      fetch(`${BASE_URL}/projects/${projectId}/flows`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }).then((r) => r.json()),
    update: (id: string, data: { name?: string; config?: any }) =>
      fetch(`${BASE_URL}/flows/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }).then((r) => r.json()),
    delete: (id: string) =>
      fetch(`${BASE_URL}/flows/${id}`, { method: "DELETE" }).then((r) =>
        r.json(),
      ),
  },
};
