declare module "web-push" {
  type PushSubscriptionInput = {
    endpoint: string;
    keys: { p256dh: string; auth: string };
  };

  type SendNotificationOptions = {
    TTL?: number;
    urgency?: "very-low" | "low" | "normal" | "high";
  };

  export function setVapidDetails(
    subject: string,
    publicKey: string,
    privateKey: string
  ): void;

  export function sendNotification(
    subscription: PushSubscriptionInput,
    payload?: string,
    options?: SendNotificationOptions
  ): Promise<unknown>;
}
