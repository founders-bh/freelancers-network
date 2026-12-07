/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

export class ChatDurableObject {
  state: DurableObjectState;

  constructor(state: DurableObjectState) {
    this.state = state;
  }

  async fetch(request: Request): Promise<Response> {
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("WebSocket expected", { status: 426 });
    }

    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];

    this.state.acceptWebSocket(server);

    return new Response(null, {
      status: 101,
      webSocket: client,
    });
  }

  webSocketMessage(webSocket: WebSocket, message: ArrayBuffer | string): void {
    for (const socket of this.state.getWebSockets()) {
      if (socket === webSocket) {
        continue;
      }

      socket.send(message);
    }
  }

  webSocketClose(webSocket: WebSocket): void {
    webSocket.close();
  }
}
