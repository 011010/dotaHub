export type PlatformAccountId = {
  twitch?: string
  youtube?: string
  kick?: string
  trovo?: string
  facebook?: string
  tiktok?: string
}

export interface StreamerData {
  // Serialized as a string over JSON (BigInt is not JSON-safe)
  steamAccountId: string
  displayName?: string
  platformIds: PlatformAccountId
  verified?: boolean
}