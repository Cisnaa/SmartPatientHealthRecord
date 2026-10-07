import * as signalR from "@microsoft/signalr";
import type { EmergencyRequestDto } from "./emergencyService";

type EmergencyCallback = (request: EmergencyRequestDto) => void;

class EmergencySignalRService {
  private connection: signalR.HubConnection | null = null;
  private newEmergencyListeners: Set<EmergencyCallback> = new Set();
  private statusUpdateListeners: Set<EmergencyCallback> = new Set();
  private isConnecting: boolean = false;

  public async start(): Promise<signalR.HubConnection | null> {
    if (this.connection && this.connection.state === signalR.HubConnectionState.Connected) {
      return this.connection;
    }

    if (this.isConnecting) {
      return null;
    }

    this.isConnecting = true;

    try {
      if (!this.connection) {
        this.connection = new signalR.HubConnectionBuilder()
          .withUrl("http://localhost:5079/hubs/emergency", {
            accessTokenFactory: () => localStorage.getItem("token") || "",
          })
          .withAutomaticReconnect([0, 2000, 5000, 10000])
          .configureLogging(signalR.LogLevel.Warning)
          .build();

        this.connection.on("NewEmergencyRequest", (data: EmergencyRequestDto) => {
          this.newEmergencyListeners.forEach((callback) => {
            try {
              callback(data);
            } catch (err) {
              console.error("[EmergencyHub] Error in new emergency listener:", err);
            }
          });
        });

        this.connection.on("EmergencyStatusUpdated", (data: EmergencyRequestDto) => {
          this.statusUpdateListeners.forEach((callback) => {
            try {
              callback(data);
            } catch (err) {
              console.error("[EmergencyHub] Error in status updated listener:", err);
            }
          });
        });
      }

      if (this.connection.state === signalR.HubConnectionState.Disconnected) {
        await this.connection.start();
      }

      return this.connection;
    } catch (err) {
      console.warn("[EmergencyHub] Connection could not be established:", err);
      return null;
    } finally {
      this.isConnecting = false;
    }
  }

  public async joinDispatchGroup(): Promise<void> {
    try {
      if (!this.connection || this.connection.state !== signalR.HubConnectionState.Connected) {
        await this.start();
      }
      if (this.connection?.state === signalR.HubConnectionState.Connected) {
        await this.connection.invoke("JoinDispatchGroup");
      }
    } catch (err) {
      console.warn("[EmergencyHub] Failed to join dispatch group:", err);
    }
  }

  public subscribeNewEmergency(callback: EmergencyCallback): () => void {
    this.newEmergencyListeners.add(callback);
    // Ensure started
    this.start();
    return () => {
      this.newEmergencyListeners.delete(callback);
    };
  }

  public subscribeStatusUpdate(callback: EmergencyCallback): () => void {
    this.statusUpdateListeners.add(callback);
    // Ensure started
    this.start();
    return () => {
      this.statusUpdateListeners.delete(callback);
    };
  }

  public async stop(): Promise<void> {
    if (this.connection) {
      try {
        await this.connection.stop();
      } catch (err) {
        console.warn("[EmergencyHub] Error stopping connection:", err);
      }
      this.connection = null;
    }
  }
}

export const emergencyHub = new EmergencySignalRService();
